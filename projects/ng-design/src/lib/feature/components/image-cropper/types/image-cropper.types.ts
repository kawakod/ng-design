/**
 * Modo do recorte: `free` (retângulo livre), `aspect` (proporção fixa, escolhida em
 * `aspectRatios`) ou `profile` (quadrado com máscara redonda, como num avatar).
 */
export type KwCropMode = 'free' | 'aspect' | 'profile';

/** Proporções aceitas no modo `aspect`, no formato `largura:altura`. */
export type KwCropRatio = '1:1' | '4:3' | '3:4' | '3:2' | '2:3' | '16:9' | '9:16' | '4:5' | '5:4';

/** Área do recorte em pixels inteiros da imagem original (já com a orientação EXIF aplicada). */
export interface KwCropArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Formatos de saída de `toBlob` e `toFile`. */
export type KwCropOutputType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface KwCropExportOptions {
  /** Formato do Blob. Padrão `image/jpeg`. */
  readonly type?: KwCropOutputType;
  /** Qualidade de 0 a 1 para JPEG e WebP. Padrão `0.92`. */
  readonly quality?: number;
  /** Maior lado da saída, em px. Recortes maiores são reduzidos na proporção. Padrão `2048`. */
  readonly maxSize?: number;
  /**
   * Cor de fundo pintada antes da imagem. Padrão `#ffffff` em JPEG (que não tem transparência) e
   * nenhuma nos outros formatos.
   */
  readonly background?: string;
}

/**
 * Motivo do `loadError`: `unsupported` (fonte recusada: SVG, `data:` que não é imagem raster,
 * protocolo não aceito), `decode` (o navegador não carregou ou não decodificou a imagem, como HEIC
 * no Chrome) e `too-large` (acima de `maxPixels`).
 */
export type KwImageCropperErrorReason = 'unsupported' | 'decode' | 'too-large';

export interface KwImageCropperError {
  readonly reason: KwImageCropperErrorReason;
  /** Mensagem em pt-BR, pronta para exibir. */
  readonly message: string;
}

/** Alça de redimensionamento, pelos pontos cardeais. */
export type KwCropHandle = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

/** Retângulo em pixels da imagem original, com casas decimais durante a interação. */
export interface KwCropRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Tamanho em pixels. */
export interface KwCropSize {
  readonly width: number;
  readonly height: number;
}

/** Estado interno do gesto de ponteiro em andamento (mover ou redimensionar por uma alça). */
export interface KwCropGesture {
  readonly pointerId: number;
  readonly kind: 'move' | KwCropHandle;
  readonly startX: number;
  readonly startY: number;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly start: KwCropRect;
}
