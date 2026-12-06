import {
  KwCropArea,
  KwCropHandle,
  KwCropRatio,
  KwCropRect,
  KwCropSize,
} from '../types/image-cropper.types';

/**
 * Matemática do recorte, pura e sem DOM, em pixels da imagem original.
 *
 * `ratio` é largura ÷ altura (`null` no modo livre). `minSize` vale para o lado menor do recorte e
 * encolhe quando a imagem não comporta o mínimo. Nenhum método deixa o recorte sair de `bounds`.
 */
export class KwCropGeometry {
  /** Direção de cada alça: −1 puxa a borda de início (esquerda/topo), +1 a de fim, 0 não mexe. */
  private static readonly DIRECTIONS: Readonly<Record<KwCropHandle, readonly [number, number]>> = {
    n: [0, -1],
    ne: [1, -1],
    e: [1, 0],
    se: [1, 1],
    s: [0, 1],
    sw: [-1, 1],
    w: [-1, 0],
    nw: [-1, -1],
  };

  static parseRatio(ratio: KwCropRatio): number {
    const [width, height] = ratio.split(':').map(Number);
    return width / height;
  }

  /** Menor recorte permitido, já respeitando a proporção e o tamanho da imagem. */
  static minimum(bounds: KwCropSize, ratio: number | null, minSize: number): KwCropSize {
    const min = Math.max(1, minSize);
    if (ratio === null) {
      return { width: Math.min(min, bounds.width), height: Math.min(min, bounds.height) };
    }

    let width = ratio >= 1 ? min * ratio : min;
    const maxWidth = KwCropGeometry.maxWidth(bounds, ratio);
    if (width > maxWidth) width = maxWidth;
    return { width, height: width / ratio };
  }

  /** O maior recorte centralizado que cabe na imagem; no modo livre, a imagem inteira. */
  static largest(bounds: KwCropSize, ratio: number | null): KwCropRect {
    if (ratio === null) return { x: 0, y: 0, width: bounds.width, height: bounds.height };

    const width = KwCropGeometry.maxWidth(bounds, ratio);
    const height = width / ratio;
    return {
      x: (bounds.width - width) / 2,
      y: (bounds.height - height) / 2,
      width,
      height,
    };
  }

  /** Faixa de larguras do controle de tamanho, na proporção dada ou na atual do recorte. */
  static widthRange(
    rect: KwCropRect,
    bounds: KwCropSize,
    ratio: number | null,
    minSize: number,
  ): { readonly min: number; readonly max: number } {
    const effective = ratio ?? rect.width / rect.height;
    return {
      min: KwCropGeometry.minimum(bounds, effective, minSize).width,
      max: KwCropGeometry.maxWidth(bounds, effective),
    };
  }

  static move(rect: KwCropRect, dx: number, dy: number, bounds: KwCropSize): KwCropRect {
    return KwCropGeometry.clampPosition({ ...rect, x: rect.x + dx, y: rect.y + dy }, bounds);
  }

  /** Leva o centro do recorte ao ponto, sem sair da imagem. */
  static centerOn(rect: KwCropRect, cx: number, cy: number, bounds: KwCropSize): KwCropRect {
    return KwCropGeometry.clampPosition(
      { ...rect, x: cx - rect.width / 2, y: cy - rect.height / 2 },
      bounds,
    );
  }

  static center(rect: KwCropRect, bounds: KwCropSize): KwCropRect {
    return KwCropGeometry.centerOn(rect, bounds.width / 2, bounds.height / 2, bounds);
  }

  /**
   * Redimensiona puxando uma alça, a partir do recorte do início do gesto. A borda (ou o canto)
   * oposta fica parada; com proporção, as alças laterais crescem a partir do centro do outro eixo,
   * e nos cantos vale o eixo que o ponteiro mais deslocou.
   */
  static resize(
    start: KwCropRect,
    handle: KwCropHandle,
    dx: number,
    dy: number,
    bounds: KwCropSize,
    ratio: number | null,
    minSize: number,
  ): KwCropRect {
    const [sx, sy] = KwCropGeometry.DIRECTIONS[handle];
    const min = KwCropGeometry.minimum(bounds, ratio, minSize);
    const ax = KwCropGeometry.anchor(start.x, start.width, sx);
    const ay = KwCropGeometry.anchor(start.y, start.height, sy);
    const limitX = KwCropGeometry.limit(ax, bounds.width, sx);
    const limitY = KwCropGeometry.limit(ay, bounds.height, sy);

    let width: number;
    let height: number;

    if (ratio === null) {
      width =
        sx === 0 ? start.width : KwCropGeometry.clamp(start.width + sx * dx, min.width, limitX);
      height =
        sy === 0 ? start.height : KwCropGeometry.clamp(start.height + sy * dy, min.height, limitY);
    } else {
      const fromX = sx === 0 ? null : start.width + sx * dx;
      const fromY = sy === 0 ? null : (start.height + sy * dy) * ratio;
      let candidate: number;
      if (fromX !== null && fromY !== null) {
        candidate = Math.abs(fromX - start.width) >= Math.abs(fromY - start.width) ? fromX : fromY;
      } else {
        candidate = fromX ?? fromY ?? start.width;
      }
      const maxWidth = Math.min(limitX, limitY * ratio);
      width = KwCropGeometry.clamp(candidate, Math.min(min.width, maxWidth), maxWidth);
      height = width / ratio;
    }

    return {
      x: KwCropGeometry.place(ax, width, sx, start, 'x'),
      y: KwCropGeometry.place(ay, height, sy, start, 'y'),
      width,
      height,
    };
  }

  /**
   * Muda a largura mantendo o centro e a proporção (a dada ou a atual do recorte). Se o novo
   * tamanho não couber em volta do centro, o recorte desliza para dentro da imagem.
   */
  static scale(
    rect: KwCropRect,
    width: number,
    bounds: KwCropSize,
    ratio: number | null,
    minSize: number,
  ): KwCropRect {
    const effective = ratio ?? rect.width / rect.height;
    const range = KwCropGeometry.widthRange(rect, bounds, effective, minSize);
    const nextWidth = KwCropGeometry.clamp(width, range.min, range.max);
    const nextHeight = nextWidth / effective;
    return KwCropGeometry.clampPosition(
      {
        x: rect.x + (rect.width - nextWidth) / 2,
        y: rect.y + (rect.height - nextHeight) / 2,
        width: nextWidth,
        height: nextHeight,
      },
      bounds,
    );
  }

  /**
   * Ajusta um recorte vindo de fora: aplica a proporção (pela largura), o mínimo e o máximo, e
   * traz para dentro da imagem.
   */
  static normalize(
    rect: KwCropRect,
    bounds: KwCropSize,
    ratio: number | null,
    minSize: number,
  ): KwCropRect {
    const min = KwCropGeometry.minimum(bounds, ratio, minSize);
    const safe = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);
    let width: number;
    let height: number;

    if (ratio === null) {
      width = KwCropGeometry.clamp(safe(rect.width, bounds.width), min.width, bounds.width);
      height = KwCropGeometry.clamp(safe(rect.height, bounds.height), min.height, bounds.height);
    } else {
      const maxWidth = KwCropGeometry.maxWidth(bounds, ratio);
      width = KwCropGeometry.clamp(safe(rect.width, maxWidth), min.width, maxWidth);
      height = width / ratio;
    }

    return KwCropGeometry.clampPosition(
      { x: safe(rect.x, 0), y: safe(rect.y, 0), width, height },
      bounds,
    );
  }

  /**
   * Arredonda para pixels inteiros sem sair da imagem. Com proporção, a altura sai da largura
   * arredondada, para que `1:1` seja sempre um quadrado exato.
   */
  static round(rect: KwCropRect, bounds: KwCropSize, ratio: number | null): KwCropArea {
    const imageWidth = Math.max(1, Math.round(bounds.width));
    const imageHeight = Math.max(1, Math.round(bounds.height));
    let width: number;
    let height: number;

    if (ratio === null) {
      const x0 = KwCropGeometry.clamp(Math.round(rect.x), 0, imageWidth - 1);
      const y0 = KwCropGeometry.clamp(Math.round(rect.y), 0, imageHeight - 1);
      width = KwCropGeometry.clamp(Math.round(rect.x + rect.width) - x0, 1, imageWidth - x0);
      height = KwCropGeometry.clamp(Math.round(rect.y + rect.height) - y0, 1, imageHeight - y0);
      return { x: x0, y: y0, width, height };
    }

    width = KwCropGeometry.clamp(Math.round(rect.width), 1, imageWidth);
    height = Math.max(1, Math.round(width / ratio));
    if (height > imageHeight) {
      height = imageHeight;
      width = KwCropGeometry.clamp(Math.round(height * ratio), 1, imageWidth);
    }
    return {
      x: KwCropGeometry.clamp(Math.round(rect.x), 0, imageWidth - width),
      y: KwCropGeometry.clamp(Math.round(rect.y), 0, imageHeight - height),
      width,
      height,
    };
  }

  /** Tamanho da imagem exportada: o do recorte, reduzido na proporção se passar de `maxSize`. */
  static outputSize(area: KwCropArea, maxSize: number): KwCropSize {
    const limit = Number.isFinite(maxSize) && maxSize >= 1 ? maxSize : Infinity;
    const factor = Math.min(1, limit / Math.max(area.width, area.height));
    return {
      width: Math.max(1, Math.round(area.width * factor)),
      height: Math.max(1, Math.round(area.height * factor)),
    };
  }

  static clampPosition(rect: KwCropRect, bounds: KwCropSize): KwCropRect {
    return {
      ...rect,
      x: KwCropGeometry.clamp(rect.x, 0, Math.max(0, bounds.width - rect.width)),
      y: KwCropGeometry.clamp(rect.y, 0, Math.max(0, bounds.height - rect.height)),
    };
  }

  /** Maior largura possível com a proporção dentro da imagem. */
  private static maxWidth(bounds: KwCropSize, ratio: number): number {
    return Math.min(bounds.width, bounds.height * ratio);
  }

  /** Ponto fixo do eixo: a borda oposta à alça ou, se a alça não mexe no eixo, o centro. */
  private static anchor(start: number, size: number, direction: number): number {
    if (direction > 0) return start;
    if (direction < 0) return start + size;
    return start + size / 2;
  }

  /** Quanto o eixo pode crescer a partir do ponto fixo sem sair da imagem. */
  private static limit(anchor: number, extent: number, direction: number): number {
    if (direction > 0) return extent - anchor;
    if (direction < 0) return anchor;
    return 2 * Math.min(anchor, extent - anchor);
  }

  private static place(
    anchor: number,
    size: number,
    direction: number,
    start: KwCropRect,
    axis: 'x' | 'y',
  ): number {
    if (direction > 0) return anchor;
    if (direction < 0) return anchor - size;
    const startSize = axis === 'x' ? start.width : start.height;
    return size === startSize ? start[axis] : anchor - size / 2;
  }

  private static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }
}
