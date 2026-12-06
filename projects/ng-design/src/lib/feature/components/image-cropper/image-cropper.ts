import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwButton } from '../button/button';
import {
  KwCropArea,
  KwCropExportOptions,
  KwCropGesture,
  KwCropHandle,
  KwCropMode,
  KwCropRatio,
  KwCropRect,
  KwCropSize,
  KwImageCropperError,
  KwImageCropperErrorReason,
} from './types/image-cropper.types';
import { KwCropGeometry } from './utils/crop-geometry';

/**
 * Editor de recorte de imagem raster: o usuário move e redimensiona o recorte sobre a imagem, e o
 * componente informa a área em pixels da imagem original (`crop`) e exporta o resultado com
 * `toBlob()` ou `toFile()`.
 *
 * Modos: `free` (retângulo livre), `aspect` (proporção de `aspectRatios`, com seletor quando há
 * mais de uma) e `profile` (1:1 com máscara redonda; a imagem exportada continua quadrada).
 *
 * Aceita `File`/`Blob` (via object URL, revogado na troca e no destroy) ou URL `blob:`,
 * `data:image/...` ou http(s) (carregada com `crossOrigin="anonymous"`). SVG fica de fora.
 * Nada roda no servidor: carregamento, ponteiro e canvas só existem no navegador.
 */
@Component({
  selector: 'kw-image-cropper',
  templateUrl: './image-cropper.html',
  styleUrl: './image-cropper.css',
  imports: [KwButton],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-image-cropper',
    '[class.kw-image-cropper--profile]': 'mode() === "profile"',
    '[class.kw-image-cropper--interacting]': 'interacting()',
  },
})
export class KwImageCropper {
  private static readonly DEFAULT_MAX_PIXELS = 50_000_000;
  private static readonly DEFAULT_MIN_SIZE = 32;
  private static readonly DEFAULT_TYPE = 'image/jpeg';
  private static readonly DEFAULT_QUALITY = 0.92;
  private static readonly DEFAULT_MAX_SIZE = 2048;
  /** JPEG não tem transparência; sem fundo, os pixels transparentes sairiam pretos. */
  private static readonly JPEG_BACKGROUND = '#ffffff';
  private static readonly RASTER_DATA_URL = /^data:image\/(?!svg\+xml)[a-z0-9.+-]+[;,]/i;
  private static readonly SVG_PATH = /\.svgz?$/i;
  private static readonly HANDLES: readonly KwCropHandle[] = [
    'nw',
    'n',
    'ne',
    'e',
    'se',
    's',
    'sw',
    'w',
  ];
  private static readonly ARROWS: Readonly<Record<string, readonly [number, number]>> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };

  /** Imagem a recortar. `null` limpa o editor. */
  readonly src = input.required<File | Blob | string | null>();
  readonly mode = input<KwCropMode>('aspect');
  /** Proporções do modo `aspect`. Com mais de uma, aparece o seletor. */
  readonly aspectRatios = input<readonly KwCropRatio[]>(['1:1']);
  /** Proporção escolhida no modo `aspect`. Fora de `aspectRatios`, vale a primeira da lista. */
  readonly aspectRatio = model<KwCropRatio | undefined>(undefined);
  /** Área do recorte em pixels inteiros da imagem original. Atualiza ao fim de cada gesto. */
  readonly crop = model<KwCropArea | null>(null);
  /** Lado menor mínimo do recorte, em pixels da imagem original. */
  readonly minSize = input(KwImageCropper.DEFAULT_MIN_SIZE, { transform: numberAttribute });
  /** Limite de pixels (largura × altura) aceito, para não travar o navegador. Padrão 50 MP. */
  readonly maxPixels = input(KwImageCropper.DEFAULT_MAX_PIXELS, { transform: numberAttribute });
  /** Grade de terços sobre o recorte durante o arraste. */
  readonly guides = input(true, { transform: booleanAttribute });
  /** Controle deslizante de tamanho: a alternativa de um ponteiro só ao arraste das alças. */
  readonly sizeControl = input(true, { transform: booleanAttribute });

  readonly label = input('Área de recorte');
  readonly imageAlt = input('Imagem a ser recortada');
  readonly ratioLabel = input('Proporção');
  readonly sizeLabel = input('Tamanho do recorte');
  readonly instructions = input(
    'Use as setas para mover o recorte e Shift com as setas para redimensionar. Alt, Page Up e Page Down aumentam o passo. Home centraliza.',
  );

  /** A imagem carregou; informa o tamanho original (com a orientação EXIF aplicada). */
  readonly imageLoaded = output<KwCropSize>();
  /** A fonte foi recusada, não decodificou ou passou de `maxPixels`. */
  readonly loadError = output<KwImageCropperError>();

  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly hintId = inject(KwIdGenerator).getId('kw-image-cropper-hint');
  protected readonly handles = KwImageCropper.HANDLES;

  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly cropBox = viewChild<ElementRef<HTMLElement>>('cropBox');

  protected readonly displayUrl = signal<string | null>(null);
  protected readonly crossOrigin = signal<'anonymous' | null>(null);
  protected readonly natural = signal<KwCropSize | null>(null);
  private readonly rect = signal<KwCropRect | null>(null);
  protected readonly interacting = signal(false);
  protected readonly announcement = signal('');

  private loadedImage: HTMLImageElement | null = null;
  private sourceBlob: Blob | null = null;
  private gesture: KwCropGesture | null = null;
  /** Último valor escrito em `crop` pelo próprio componente, para distinguir escrita externa. */
  private lastCommitted: KwCropArea | null = null;

  protected readonly activeRatio = computed<KwCropRatio>(() => {
    const ratios = this.aspectRatios();
    const chosen = this.aspectRatio();
    return chosen && ratios.includes(chosen) ? chosen : (ratios[0] ?? '1:1');
  });

  /** Largura ÷ altura do recorte, ou `null` no modo livre. */
  private readonly ratio = computed<number | null>(() => {
    const mode = this.mode();
    if (mode === 'free') return null;
    if (mode === 'profile') return 1;
    return KwCropGeometry.parseRatio(this.activeRatio());
  });

  protected readonly showRatioPicker = computed(
    () => this.mode() === 'aspect' && this.aspectRatios().length > 1,
  );

  protected readonly aspect = computed(() => {
    const natural = this.natural();
    return natural ? natural.width / natural.height : 1;
  });

  /** Posição do recorte em % da imagem: a tela acompanha o tamanho renderizado sem medir. */
  protected readonly box = computed(() => {
    const rect = this.rect();
    const natural = this.natural();
    if (!rect || !natural) return null;
    return {
      left: (rect.x / natural.width) * 100,
      top: (rect.y / natural.height) * 100,
      width: (rect.width / natural.width) * 100,
      height: (rect.height / natural.height) * 100,
    };
  });

  protected readonly area = computed<KwCropArea | null>(() => {
    const rect = this.rect();
    const natural = this.natural();
    return rect && natural ? KwCropGeometry.round(rect, natural, this.ratio()) : null;
  });

  protected readonly sizeRange = computed(() => {
    const rect = this.rect();
    const natural = this.natural();
    if (!rect || !natural) return null;
    const range = KwCropGeometry.widthRange(rect, natural, this.ratio(), this.minSize());
    return {
      min: Math.floor(range.min),
      max: Math.ceil(range.max),
      value: Math.round(rect.width),
      disabled: range.max - range.min < 1,
    };
  });

  protected readonly sizeText = computed(() => {
    const area = this.area();
    return area ? `${area.width} × ${area.height} px` : '';
  });

  constructor() {
    effect((onCleanup) => {
      const src = this.src();
      if (!this.isBrowser) return;
      untracked(() => this.load(src, onCleanup));
    });

    // Imagem nova, troca de modo ou de proporção: volta ao maior recorte centralizado.
    effect(() => {
      const natural = this.natural();
      const ratio = this.ratio();
      if (!natural) return;
      untracked(() => {
        this.rect.set(KwCropGeometry.largest(natural, ratio));
        this.commit(false);
      });
    });

    // Escrita externa em `crop` (por `[(crop)]`): ajusta à proporção, ao mínimo e à imagem.
    effect(() => {
      const value = this.crop();
      untracked(() => {
        const natural = this.natural();
        if (!value || value === this.lastCommitted || !natural) return;
        this.rect.set(KwCropGeometry.normalize(value, natural, this.ratio(), this.minSize()));
        this.commit(false);
      });
    });
  }

  /**
   * Desenha o recorte num canvas e devolve o Blob. Padrão: JPEG com qualidade 0.92 e maior lado de
   * até 2048px. Rejeita se não houver imagem carregada ou se o canvas ficar "tainted" (URL de
   * outra origem servida sem CORS).
   */
  async toBlob(options: KwCropExportOptions = {}): Promise<Blob> {
    const natural = this.natural();
    const rect = this.rect();
    const image = this.loadedImage;
    if (!this.isBrowser || !natural || !rect || !image) {
      throw new Error('kw-image-cropper: não há imagem carregada para exportar.');
    }

    const area = KwCropGeometry.round(rect, natural, this.ratio());
    const type = options.type ?? KwImageCropper.DEFAULT_TYPE;
    const quality = options.quality ?? KwImageCropper.DEFAULT_QUALITY;
    const output = KwCropGeometry.outputSize(
      area,
      options.maxSize ?? KwImageCropper.DEFAULT_MAX_SIZE,
    );
    const background =
      options.background ?? (type === 'image/jpeg' ? KwImageCropper.JPEG_BACKGROUND : null);

    const source = await this.drawable(this.sourceBlob, natural, image);
    const canvas = this.document.createElement('canvas');
    try {
      canvas.width = output.width;
      canvas.height = output.height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('kw-image-cropper: o navegador não oferece canvas 2D.');

      if (background) {
        context.fillStyle = background;
        context.fillRect(0, 0, output.width, output.height);
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(
        source.image,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        output.width,
        output.height,
      );
      return await this.encode(canvas, type, quality);
    } finally {
      source.release();
    }
  }

  /** Igual a `toBlob`, embrulhado num `File` com o nome dado (a extensão é responsabilidade do app). */
  async toFile(name: string, options: KwCropExportOptions = {}): Promise<File> {
    const blob = await this.toBlob(options);
    return new File([blob], name, { type: blob.type, lastModified: Date.now() });
  }

  protected selectRatio(ratio: KwCropRatio): void {
    this.aspectRatio.set(ratio);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.gesture || !event.isPrimary || event.button !== 0) return;
    const natural = this.natural();
    let rect = this.rect();
    const stage = this.stage()?.nativeElement;
    if (!natural || !rect || !stage) return;

    const bounds = stage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const scaleX = natural.width / bounds.width;
    const scaleY = natural.height / bounds.height;

    const target = event.target instanceof Element ? event.target : null;
    const handle = target?.closest('[data-handle]')?.getAttribute('data-handle') as
      KwCropHandle | null | undefined;
    let kind: KwCropGesture['kind'] = 'move';
    if (handle) {
      kind = handle;
    } else if (!target?.closest('.kw-image-cropper__crop')) {
      // Toque fora do recorte o centraliza ali: alternativa de um toque só ao arraste.
      rect = KwCropGeometry.centerOn(
        rect,
        (event.clientX - bounds.left) * scaleX,
        (event.clientY - bounds.top) * scaleY,
        natural,
      );
      this.rect.set(rect);
    }

    // Sem o padrão, o navegador inicia seleção de texto ou o arraste nativo da imagem.
    event.preventDefault();
    this.cropBox()?.nativeElement.focus({ preventScroll: true });
    stage.setPointerCapture?.(event.pointerId);
    this.gesture = {
      pointerId: event.pointerId,
      kind,
      startX: event.clientX,
      startY: event.clientY,
      scaleX,
      scaleY,
      start: rect,
    };
    this.interacting.set(true);
  }

  protected onPointerMove(event: PointerEvent): void {
    const gesture = this.gesture;
    const natural = this.natural();
    if (!gesture || event.pointerId !== gesture.pointerId || !natural) return;

    const dx = (event.clientX - gesture.startX) * gesture.scaleX;
    const dy = (event.clientY - gesture.startY) * gesture.scaleY;
    this.rect.set(
      gesture.kind === 'move'
        ? KwCropGeometry.move(gesture.start, dx, dy, natural)
        : KwCropGeometry.resize(
            gesture.start,
            gesture.kind,
            dx,
            dy,
            natural,
            this.ratio(),
            this.minSize(),
          ),
    );
  }

  protected onPointerEnd(event: PointerEvent): void {
    if (!this.gesture || event.pointerId !== this.gesture.pointerId) return;
    this.gesture = null;
    this.interacting.set(false);
    this.commit(true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const natural = this.natural();
    const rect = this.rect();
    if (!natural || !rect) return;

    const step = Math.max(1, Math.round(Math.min(natural.width, natural.height) / 100));
    const largeStep = step * 10;
    let next: KwCropRect;

    const arrow = KwImageCropper.ARROWS[event.key];
    if (arrow) {
      const amount = event.altKey ? largeStep : step;
      const [x, y] = arrow;
      next = event.shiftKey
        ? this.resizeBy(rect, x * amount, y * amount, natural)
        : KwCropGeometry.move(rect, x * amount, y * amount, natural);
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      const direction = event.key === 'PageUp' ? -1 : 1;
      next = event.shiftKey
        ? this.resizeBy(rect, 0, direction * largeStep, natural)
        : KwCropGeometry.move(rect, 0, direction * largeStep, natural);
    } else if (event.key === 'Home') {
      next = KwCropGeometry.center(rect, natural);
    } else {
      return;
    }

    event.preventDefault();
    this.rect.set(next);
    this.commit(true);
  }

  protected onSizeInput(event: Event): void {
    const natural = this.natural();
    const rect = this.rect();
    if (!natural || !rect) return;
    const width = Number((event.target as HTMLInputElement).value);
    this.rect.set(KwCropGeometry.scale(rect, width, natural, this.ratio(), this.minSize()));
  }

  protected onSizeChange(): void {
    this.commit(true);
  }

  /**
   * Teclado com Shift: → e ↓ aumentam, ← e ↑ diminuem. No modo livre mexe na borda direita ou de
   * baixo; com proporção, escala a partir do centro.
   */
  private resizeBy(rect: KwCropRect, dx: number, dy: number, natural: KwCropSize): KwCropRect {
    const ratio = this.ratio();
    const minSize = this.minSize();
    if (ratio === null) {
      return dx !== 0
        ? KwCropGeometry.resize(rect, 'e', dx, 0, natural, null, minSize)
        : KwCropGeometry.resize(rect, 's', 0, dy, natural, null, minSize);
    }
    const delta = dx !== 0 ? dx : dy * ratio;
    return KwCropGeometry.scale(rect, rect.width + delta, natural, ratio, minSize);
  }

  /** Publica a área arredondada em `crop` (se mudou) e, ao fim de um gesto, anuncia. */
  private commit(announce: boolean): void {
    const area = this.area();
    if (!area) return;

    const current = untracked(this.crop);
    if (current && KwImageCropper.sameArea(current, area)) {
      this.lastCommitted = current;
    } else {
      this.lastCommitted = area;
      this.crop.set(area);
    }
    if (announce) {
      this.announcement.set(
        `Recorte de ${area.width} × ${area.height} px, a ${area.x} px da esquerda e ${area.y} px do topo.`,
      );
    }
  }

  private load(src: File | Blob | string | null, onCleanup: (cleanup: () => void) => void): void {
    this.loadedImage = null;
    this.sourceBlob = null;
    this.gesture = null;
    this.interacting.set(false);
    this.displayUrl.set(null);
    this.natural.set(null);
    this.rect.set(null);
    this.lastCommitted = null;
    this.crop.set(null);
    if (src === null || src === undefined) return;

    let url: string;
    let crossOrigin: 'anonymous' | null = null;
    let revoke = false;

    if (src instanceof Blob) {
      if (!KwImageCropper.isRasterType(src.type)) {
        this.fail('unsupported');
        return;
      }
      url = URL.createObjectURL(src);
      revoke = true;
    } else {
      const kind = this.classify(src);
      if (!kind) {
        this.fail('unsupported');
        return;
      }
      url = src.trim();
      if (kind === 'remote') crossOrigin = 'anonymous';
    }

    let active = true;
    const image = new Image();
    image.decoding = 'async';
    if (crossOrigin) image.crossOrigin = crossOrigin;
    // Só o `load` (sem `decode()`): as dimensões chegam pelo cabeçalho, antes de decodificar tudo.
    image.onload = () => {
      if (active) this.onImageLoad(image, url, crossOrigin, src instanceof Blob ? src : null);
    };
    image.onerror = () => {
      if (active) this.fail('decode', crossOrigin !== null);
    };
    image.src = url;

    onCleanup(() => {
      active = false;
      image.onload = null;
      image.onerror = null;
      if (revoke) URL.revokeObjectURL(url);
    });
  }

  private onImageLoad(
    image: HTMLImageElement,
    url: string,
    crossOrigin: 'anonymous' | null,
    blob: Blob | null,
  ): void {
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) {
      this.fail('decode');
      return;
    }
    if (width * height > this.maxPixels()) {
      this.fail('too-large');
      return;
    }

    this.loadedImage = image;
    this.sourceBlob = blob;
    this.crossOrigin.set(crossOrigin);
    this.displayUrl.set(url);
    this.natural.set({ width, height });
    this.imageLoaded.emit({ width, height });
  }

  /** `remote`: a falha pode ser CORS (URL de outra origem sem `Access-Control-Allow-Origin`). */
  private fail(reason: KwImageCropperErrorReason, remote = false): void {
    const messages: Record<KwImageCropperErrorReason, string> = {
      unsupported: 'Formato não suportado. Use uma imagem JPEG, PNG, WebP, GIF ou AVIF.',
      decode: remote
        ? 'Não foi possível carregar a imagem. Se ela vem de outro domínio, o servidor precisa liberar o acesso por CORS.'
        : 'Não foi possível abrir a imagem. O arquivo pode estar corrompido ou num formato que este navegador não lê (como HEIC).',
      'too-large': `A imagem é grande demais. O limite é de ${Math.round(this.maxPixels() / 1_000_000)} megapixels.`,
    };
    this.loadError.emit({ reason, message: messages[reason] });
  }

  /** `blob:` e `data:image/` raster são locais; http(s) é remoto e carrega com CORS. */
  private classify(src: string): 'local' | 'remote' | null {
    const value = src.trim();
    if (/^blob:/i.test(value)) return 'local';
    if (/^data:/i.test(value)) return KwImageCropper.RASTER_DATA_URL.test(value) ? 'local' : null;

    let url: URL;
    try {
      url = new URL(value, this.document.baseURI);
    } catch {
      return null;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (KwImageCropper.SVG_PATH.test(url.pathname)) return null;
    return 'remote';
  }

  /**
   * Fonte do desenho. Com `File`/`Blob`, `createImageBitmap` com `imageOrientation: 'from-image'`
   * garante a orientação EXIF que o usuário vê; se o bitmap não bater com as dimensões exibidas
   * (navegador antigo que ignora a opção), volta ao `<img>`, que os navegadores atuais desenham já
   * orientado.
   */
  private async drawable(
    blob: Blob | null,
    natural: KwCropSize,
    image: HTMLImageElement,
  ): Promise<{ readonly image: CanvasImageSource; readonly release: () => void }> {
    if (blob && typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
        if (bitmap.width === natural.width && bitmap.height === natural.height) {
          return { image: bitmap, release: () => bitmap.close() };
        }
        bitmap.close();
      } catch {
        // Sem suporte ao Blob ou à opção: o `<img>` já carregado serve.
      }
    }
    return { image, release: () => undefined };
  }

  private encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(blob)
              : reject(new Error('kw-image-cropper: o navegador não gerou a imagem.')),
          type,
          quality,
        );
      } catch (error) {
        const tainted = error instanceof DOMException && error.name === 'SecurityError';
        reject(
          tainted
            ? new Error(
                'kw-image-cropper: a imagem vem de outra origem sem CORS, e o navegador bloqueou a exportação. Sirva a imagem com Access-Control-Allow-Origin ou envie um File/Blob.',
                { cause: error },
              )
            : error,
        );
      }
    });
  }

  /** Tipo vazio passa (o decodificador decide); SVG e o que não é imagem são recusados. */
  private static isRasterType(type: string): boolean {
    if (!type) return true;
    const normalized = type.toLowerCase();
    return normalized.startsWith('image/') && normalized !== 'image/svg+xml';
  }

  private static sameArea(a: KwCropArea, b: KwCropArea): boolean {
    return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  }
}
