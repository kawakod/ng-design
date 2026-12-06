import {
  KwFileMagic,
  KwFileType,
  KwFileTypeDefinition,
} from './types/file-upload.types';

/**
 * Registro fechado dos tipos aceitos pelo `KwFileUpload` e pelo `KwFileValidator`. O registro é
 * congelado: nenhuma chave nova entra em tempo de execução, e chaves desconhecidas (inclusive
 * `__proto__`, `constructor` ou um `'svg'` forçado com `as`) são ignoradas.
 */
export class KwFileTypes {
  private static readonly ZIP: KwFileMagic = [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }];

  static readonly registry: Readonly<Record<KwFileType, KwFileTypeDefinition>> =
    KwFileTypes.freeze({
      png: {
        label: 'PNG',
        extensions: ['png'],
        mimeTypes: ['image/png'],
        content: {
          kind: 'magic',
          signatures: [[{ offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }]],
        },
        preview: true,
      },
      jpeg: {
        label: 'JPEG',
        extensions: ['jpg', 'jpeg'],
        mimeTypes: ['image/jpeg'],
        content: { kind: 'magic', signatures: [[{ offset: 0, bytes: [0xff, 0xd8, 0xff] }]] },
        preview: true,
      },
      webp: {
        label: 'WebP',
        extensions: ['webp'],
        mimeTypes: ['image/webp'],
        content: {
          kind: 'magic',
          signatures: [
            [
              { offset: 0, bytes: KwFileTypes.ascii('RIFF') },
              { offset: 8, bytes: KwFileTypes.ascii('WEBP') },
            ],
          ],
        },
        preview: true,
      },
      gif: {
        label: 'GIF',
        extensions: ['gif'],
        mimeTypes: ['image/gif'],
        content: {
          kind: 'magic',
          signatures: [
            [{ offset: 0, bytes: KwFileTypes.ascii('GIF87a') }],
            [{ offset: 0, bytes: KwFileTypes.ascii('GIF89a') }],
          ],
        },
        preview: true,
      },
      avif: {
        label: 'AVIF',
        extensions: ['avif'],
        mimeTypes: ['image/avif'],
        content: { kind: 'ftyp', brands: ['avif', 'avis'] },
        preview: true,
      },
      heic: {
        label: 'HEIC',
        extensions: ['heic', 'heif'],
        mimeTypes: ['image/heic', 'image/heif'],
        // Só marcas de HEVC: `mif1` sozinha é HEIF genérico e também aparece em AVIF.
        content: {
          kind: 'ftyp',
          brands: ['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'hevm', 'hevs'],
        },
        preview: false,
      },
      pdf: {
        label: 'PDF',
        extensions: ['pdf'],
        mimeTypes: ['application/pdf'],
        content: { kind: 'magic', signatures: [[{ offset: 0, bytes: KwFileTypes.ascii('%PDF-') }]] },
        preview: false,
      },
      docx: {
        label: 'DOCX',
        extensions: ['docx'],
        mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        content: { kind: 'magic', signatures: [KwFileTypes.ZIP] },
        preview: false,
      },
      xlsx: {
        label: 'XLSX',
        extensions: ['xlsx'],
        mimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
        content: { kind: 'magic', signatures: [KwFileTypes.ZIP] },
        preview: false,
      },
      pptx: {
        label: 'PPTX',
        extensions: ['pptx'],
        mimeTypes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
        content: { kind: 'magic', signatures: [KwFileTypes.ZIP] },
        preview: false,
      },
      csv: {
        label: 'CSV',
        extensions: ['csv'],
        // O Windows com Excel instalado informa `application/vnd.ms-excel` para `.csv`.
        mimeTypes: [
          'text/csv',
          'text/plain',
          'text/x-csv',
          'application/csv',
          'application/vnd.ms-excel',
        ],
        content: { kind: 'text' },
        preview: false,
      },
      txt: {
        label: 'TXT',
        extensions: ['txt'],
        mimeTypes: ['text/plain'],
        content: { kind: 'text' },
        preview: false,
      },
      zip: {
        label: 'ZIP',
        extensions: ['zip'],
        mimeTypes: ['application/zip', 'application/x-zip-compressed', 'application/x-zip'],
        content: { kind: 'magic', signatures: [KwFileTypes.ZIP] },
        preview: false,
      },
    });

  /**
   * Tipos permitidos de fato: só chaves próprias do registro, sem repetição e na ordem recebida.
   * Qualquer outro valor é descartado, para falhar fechado.
   */
  static resolve(accept: readonly KwFileType[] | null | undefined): readonly KwFileType[] {
    if (!Array.isArray(accept)) return [];

    const known: KwFileType[] = [];
    for (const value of accept as readonly unknown[]) {
      if (typeof value !== 'string' || !Object.hasOwn(KwFileTypes.registry, value)) continue;
      const type = value as KwFileType;
      if (!known.includes(type)) known.push(type);
    }
    return known;
  }

  /**
   * Última extensão do nome, em minúsculas e sem o ponto. `foto.png.exe` dá `exe`. Devolve `null`
   * sem extensão, com ponto só no começo (`.png`, arquivo oculto) ou com ponto no fim (`foto.`).
   */
  static extensionOf(name: string): string | null {
    if (typeof name !== 'string') return null;

    const dot = name.lastIndexOf('.');
    if (dot <= 0 || dot === name.length - 1) return null;
    return name.slice(dot + 1).toLowerCase();
  }

  /** Tipo permitido cuja lista de extensões contém a última extensão do nome, ou `null`. */
  static typeOfName(name: string, accept: readonly KwFileType[]): KwFileType | null {
    const extension = KwFileTypes.extensionOf(name);
    if (!extension) return null;

    for (const type of KwFileTypes.resolve(accept)) {
      if (KwFileTypes.registry[type].extensions.includes(extension)) return type;
    }
    return null;
  }

  /**
   * Valor do atributo `accept` do `<input type="file">`: extensões com ponto e MIME types. É só uma
   * dica para o seletor do sistema; o usuário pode trocar o filtro, então não vale como validação.
   */
  static acceptAttribute(accept: readonly KwFileType[]): string {
    const tokens = new Set<string>();
    for (const type of KwFileTypes.resolve(accept)) {
      const definition = KwFileTypes.registry[type];
      definition.extensions.forEach((extension) => tokens.add(`.${extension}`));
      definition.mimeTypes.forEach((mime) => tokens.add(mime));
    }
    return [...tokens].join(',');
  }

  /** Nomes curtos dos tipos permitidos, para a dica e as mensagens. */
  static labels(accept: readonly KwFileType[]): readonly string[] {
    return KwFileTypes.resolve(accept).map((type) => KwFileTypes.registry[type].label);
  }

  private static ascii(text: string): number[] {
    return [...text].map((char) => char.charCodeAt(0));
  }

  private static freeze<T>(value: T): T {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach((child) => KwFileTypes.freeze(child));
      Object.freeze(value);
    }
    return value;
  }
}
