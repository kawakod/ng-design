/**
 * Tipos de arquivo aceitos pelo `KwFileUpload`, em lista fechada. Cada chave aponta para um item do
 * registro `KwFileTypes.registry`, com extensões, MIME types e assinatura do conteúdo.
 *
 * SVG fica de fora de propósito: é XML que pode carregar `<script>` e handlers de evento, e vira XSS
 * quando servido do mesmo domínio ou aberto direto no navegador.
 */
export type KwFileType =
  | 'png'
  | 'jpeg'
  | 'webp'
  | 'gif'
  | 'avif'
  | 'heic'
  | 'pdf'
  | 'docx'
  | 'xlsx'
  | 'pptx'
  | 'csv'
  | 'txt'
  | 'zip';

/** Motivo da recusa de um arquivo, na ordem em que as verificações acontecem. */
export type KwFileRejectReason =
  | 'empty'
  | 'too-large'
  | 'extension'
  | 'mime'
  | 'signature'
  | 'too-many'
  | 'duplicate'
  | 'read-error';

/** Arquivo recusado, com o motivo e a mensagem já resolvida (texto puro, nunca HTML). */
export interface KwFileRejection {
  readonly file: File;
  readonly reason: KwFileRejectReason;
  readonly message: string;
}

/**
 * Mensagens próprias por motivo. Aceitam os marcadores `{name}` (nome do arquivo), `{maxSize}`
 * (ex.: "10 MB"), `{maxFiles}` (ex.: "3 arquivos") e `{types}` (ex.: "PNG, JPEG ou WebP").
 */
export type KwFileUploadMessages = Partial<Record<KwFileRejectReason, string>>;

/** Trecho da assinatura: os bytes esperados a partir de `offset`. */
export interface KwFileMagicPart {
  readonly offset: number;
  readonly bytes: readonly number[];
}

/** Assinatura completa: todos os trechos precisam bater. */
export type KwFileMagic = readonly KwFileMagicPart[];

/**
 * Como conferir o conteúdo do arquivo:
 * - `magic`: o começo precisa bater com uma das assinaturas;
 * - `ftyp`: contêiner ISO BMFF (AVIF, HEIC) com caixa `ftyp` e uma das marcas (`brands`);
 * - `text`: formatos sem assinatura (CSV, TXT); o começo precisa ser texto.
 */
export type KwFileContentRule =
  | { readonly kind: 'magic'; readonly signatures: readonly KwFileMagic[] }
  | { readonly kind: 'ftyp'; readonly brands: readonly string[] }
  | { readonly kind: 'text' };

/** Item do registro de tipos. */
export interface KwFileTypeDefinition {
  /** Nome curto mostrado na dica, ex.: "PNG". */
  readonly label: string;
  /** Extensões em minúsculas, sem ponto. */
  readonly extensions: readonly string[];
  /** MIME types que o navegador pode informar para esse tipo, em minúsculas. */
  readonly mimeTypes: readonly string[];
  readonly content: KwFileContentRule;
  /** O navegador desenha a imagem num `<img>`, então dá para mostrar miniatura. */
  readonly preview: boolean;
}
