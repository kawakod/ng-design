import { KwFileTypes } from './file-types';
import {
  KwFileMagic,
  KwFileRejectReason,
  KwFileType,
  KwFileTypeDefinition,
} from './types/file-upload.types';

/**
 * Validação de arquivo no cliente, a mesma usada pelo `KwFileUpload`. É defesa em profundidade e
 * melhora a experiência, mas **não substitui a validação do servidor**: tudo o que roda no navegador
 * pode ser contornado (DevTools, requisição feita à mão). O servidor precisa repetir as checagens,
 * inspecionar o conteúdo completo e servir os arquivos com `Content-Type` correto,
 * `X-Content-Type-Options: nosniff` e `Content-Disposition: attachment` quando couber.
 *
 * Ordem: vazio, tamanho, extensão, MIME informado e assinatura (primeiros bytes).
 */
export class KwFileValidator {
  /** Bytes lidos do começo do arquivo para conferir a assinatura e, em texto, os caracteres. */
  static readonly HEADER_BYTES = 512;

  /** Bytes de controle permitidos em texto: tab, LF, FF e CR. */
  private static readonly TEXT_CONTROLS: readonly number[] = [0x09, 0x0a, 0x0c, 0x0d];

  /** Espaços que o sniffing do navegador pula antes de procurar marcação. */
  private static readonly WHITESPACE: readonly number[] = [0x09, 0x0a, 0x0c, 0x0d, 0x20];

  /** Bytes que encerram o nome de uma tag: espaços, `/` e `>`. */
  private static readonly TAG_TERMINATORS: readonly number[] = [
    0x09, 0x0a, 0x0c, 0x0d, 0x20, 0x2f, 0x3e,
  ];

  /**
   * Começos que o navegador pode tratar como HTML/XML ao adivinhar o tipo (WHATWG MIME Sniffing).
   * Um `.txt` ou `.csv` assim, servido sem `nosniff`, vira página com script.
   */
  private static readonly MARKUP_PREFIXES: readonly string[] = [
    '<!doctype html',
    '<html',
    '<head',
    '<script',
    '<iframe',
    '<h1',
    '<div',
    '<font',
    '<table',
    '<a',
    '<style',
    '<title',
    '<b',
    '<body',
    '<br',
    '<p',
    '<!--',
    '<svg',
  ];

  /**
   * Valida o arquivo por completo, inclusive a assinatura. Devolve o motivo da recusa ou `null`.
   * Use também antes de enviar, para revalidar o que veio do componente.
   *
   * `maxSize` em bytes, finito e maior que zero; outro valor recusa tudo como `too-large`.
   */
  static async validate(
    file: File,
    accept: readonly KwFileType[],
    maxSize: number,
  ): Promise<KwFileRejectReason | null> {
    const metadata = KwFileValidator.validateMetadata(file, accept, maxSize);
    if (metadata) return metadata;

    const type = KwFileTypes.typeOfName(file.name, accept);
    if (!type) return 'extension';

    let header: Uint8Array;
    try {
      const buffer = await file.slice(0, KwFileValidator.HEADER_BYTES).arrayBuffer();
      header = new Uint8Array(buffer);
    } catch {
      return 'read-error';
    }

    return KwFileValidator.matchesContent(header, KwFileTypes.registry[type])
      ? null
      : 'signature';
  }

  /**
   * Só as verificações que não leem o conteúdo: vazio, tamanho, extensão e MIME informado. Não
   * basta sozinha; o `validate` completo confere também a assinatura.
   */
  static validateMetadata(
    file: File,
    accept: readonly KwFileType[],
    maxSize: number,
  ): KwFileRejectReason | null {
    if (!(file instanceof Blob)) return 'read-error';
    if (file.size === 0) return 'empty';
    if (!Number.isFinite(maxSize) || maxSize <= 0 || file.size > maxSize) return 'too-large';

    const type = KwFileTypes.typeOfName(file.name, accept);
    if (!type) return 'extension';

    // MIME vazio é comum (alguns SOs não informam); aí a assinatura decide.
    const mime = typeof file.type === 'string' ? file.type.toLowerCase() : '';
    if (mime && !KwFileTypes.registry[type].mimeTypes.includes(mime)) return 'mime';

    return null;
  }

  private static matchesContent(header: Uint8Array, definition: KwFileTypeDefinition): boolean {
    const rule = definition.content;
    switch (rule.kind) {
      case 'magic':
        return rule.signatures.some((signature) => KwFileValidator.matchesMagic(header, signature));
      case 'ftyp':
        return KwFileValidator.matchesFtyp(header, rule.brands);
      case 'text':
        return KwFileValidator.isText(header);
    }
  }

  private static matchesMagic(header: Uint8Array, signature: KwFileMagic): boolean {
    return signature.every((part) =>
      part.bytes.every((byte, index) => header[part.offset + index] === byte),
    );
  }

  /**
   * Caixa `ftyp` do ISO BMFF: tamanho (4 bytes, big-endian), `ftyp`, marca principal, versão e
   * marcas compatíveis. Aceita se alguma marca (principal ou compatível) estiver na lista.
   */
  private static matchesFtyp(header: Uint8Array, brands: readonly string[]): boolean {
    if (header.length < 16 || KwFileValidator.ascii(header, 4, 4) !== 'ftyp') return false;

    const view = new DataView(header.buffer, header.byteOffset, header.byteLength);
    const size = view.getUint32(0);
    // Tamanho 0 (até o fim) e 1 (64 bits) não aparecem numa `ftyp` legítima.
    if (size < 16) return false;

    const end = Math.min(size, header.length);
    const found = [KwFileValidator.ascii(header, 8, 4)];
    for (let offset = 16; offset + 4 <= end; offset += 4) {
      found.push(KwFileValidator.ascii(header, offset, 4));
    }
    return found.some((brand) => brands.includes(brand));
  }

  /**
   * Texto: sem bytes de controle (NUL incluído) além de tab, quebras de linha e FF, sem começar com
   * a assinatura de um formato binário do registro e sem começar com marcação HTML/XML/SVG.
   */
  private static isText(header: Uint8Array): boolean {
    for (const byte of header) {
      if (byte < 0x20 && !KwFileValidator.TEXT_CONTROLS.includes(byte)) return false;
    }
    if (KwFileValidator.startsWithBinarySignature(header)) return false;
    return !KwFileValidator.startsWithMarkup(header);
  }

  private static startsWithBinarySignature(header: Uint8Array): boolean {
    if (header.length >= 8 && KwFileValidator.ascii(header, 4, 4) === 'ftyp') return true;

    return Object.values(KwFileTypes.registry).some(
      (definition) =>
        definition.content.kind === 'magic' &&
        definition.content.signatures.some((signature) =>
          KwFileValidator.matchesMagic(header, signature),
        ),
    );
  }

  private static startsWithMarkup(header: Uint8Array): boolean {
    let start = 0;
    if (header[0] === 0xef && header[1] === 0xbb && header[2] === 0xbf) start = 3;
    while (start < header.length && KwFileValidator.WHITESPACE.includes(header[start])) start++;

    if (KwFileValidator.ascii(header, start, 5).toLowerCase() === '<?xml') return true;

    return KwFileValidator.MARKUP_PREFIXES.some((prefix) => {
      if (KwFileValidator.ascii(header, start, prefix.length).toLowerCase() !== prefix) {
        return false;
      }
      if (prefix === '<!--') return true;
      // O prefixo precisa terminar o nome da tag, senão `<abc` contaria como `<a`. A lista é mais
      // larga que a do sniffing (espaço e `>`) para incluir quebras de linha e `/`.
      return KwFileValidator.TAG_TERMINATORS.includes(header[start + prefix.length]);
    });
  }

  private static ascii(bytes: Uint8Array, offset: number, length: number): string {
    let text = '';
    for (let index = offset; index < offset + length && index < bytes.length; index++) {
      text += String.fromCharCode(bytes[index]);
    }
    return text;
  }
}
