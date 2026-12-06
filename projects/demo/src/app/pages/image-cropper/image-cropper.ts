import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  KwButton,
  KwCropArea,
  KwCropRatio,
  KwImageCropper,
  KwImageCropperError,
  KwImageCropperErrorReason,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { IMAGE_CROPPER_I18N } from './image-cropper.i18n';

@Component({
  selector: 'app-image-cropper-page',
  imports: [KwButton, KwImageCropper],
  templateUrl: './image-cropper.html',
  styleUrl: './image-cropper.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageCropperPage {
  protected readonly t = inject(I18n).pick(IMAGE_CROPPER_I18N);

  private static readonly SAMPLE_WIDTH = 1200;
  private static readonly SAMPLE_HEIGHT = 800;
  private static readonly PREVIEW_SIZE = 256;
  private static readonly ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif';

  private readonly document = inject(DOCUMENT);

  protected readonly accept = ImageCropperPage.ACCEPT;
  protected readonly ratios: readonly KwCropRatio[] = ['1:1', '4:3', '16:9'];

  protected readonly src = signal<File | Blob | null>(null);
  protected readonly fileName = signal<string | null>(null);
  /**
   * Erro de carga guardado pelo motivo, para a mensagem acompanhar o idioma. Falha ao exportar a
   * prévia guarda a mensagem do próprio erro.
   */
  protected readonly error = signal<
    | { readonly reason: KwImageCropperErrorReason; readonly megapixels: number }
    | { readonly message: string }
    | null
  >(null);
  protected readonly errorMessage = computed(() => {
    const error = this.error();
    if (!error) return null;
    if ('message' in error) return error.message;
    const messages = this.t().errors;
    switch (error.reason) {
      case 'unsupported':
        return messages.unsupported;
      case 'decode':
        return messages.decode;
      case 'too-large':
        return messages.tooLarge(error.megapixels);
    }
  });

  protected readonly freeCrop = signal<KwCropArea | null>(null);
  protected readonly aspectCrop = signal<KwCropArea | null>(null);
  protected readonly ratio = signal<KwCropRatio>('4:3');
  protected readonly profileCrop = signal<KwCropArea | null>(null);
  protected readonly preview = signal<string | null>(null);

  /** Evita que uma prévia antiga, mais lenta, sobrescreva a mais nova. */
  private previewRequest = 0;

  constructor() {
    // A imagem de exemplo é desenhada no navegador, com as cores do tema, para a demo funcionar
    // sem arquivo e sem rede.
    afterNextRender(() => this.createSample());
    inject(DestroyRef).onDestroy(() => this.setPreview(null));
  }

  protected onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.error.set(null);
    this.fileName.set(file.name);
    this.src.set(file);
  }

  protected onLoadError(error: KwImageCropperError, cropper: KwImageCropper): void {
    this.error.set({
      reason: error.reason,
      megapixels: Math.round(cropper.maxPixels() / 1_000_000),
    });
    this.setPreview(null);
  }

  protected describe(crop: KwCropArea | null): string {
    return crop ? `x ${crop.x}, y ${crop.y}, ${crop.width} × ${crop.height} px` : this.t().noCrop;
  }

  protected async onProfileCrop(crop: KwCropArea | null, cropper: KwImageCropper): Promise<void> {
    this.profileCrop.set(crop);
    const request = ++this.previewRequest;
    if (!crop) {
      this.setPreview(null);
      return;
    }
    try {
      const blob = await cropper.toBlob({
        type: 'image/png',
        maxSize: ImageCropperPage.PREVIEW_SIZE,
      });
      if (request === this.previewRequest) this.setPreview(URL.createObjectURL(blob));
    } catch (error) {
      this.error.set({ message: error instanceof Error ? error.message : String(error) });
    }
  }

  private setPreview(url: string | null): void {
    const previous = this.preview();
    if (previous) URL.revokeObjectURL(previous);
    this.preview.set(url);
  }

  private createSample(): void {
    const canvas = this.document.createElement('canvas');
    canvas.width = ImageCropperPage.SAMPLE_WIDTH;
    canvas.height = ImageCropperPage.SAMPLE_HEIGHT;
    const context = canvas.getContext('2d');
    const view = this.document.defaultView;
    if (!context || !view) return;

    const styles = view.getComputedStyle(this.document.documentElement);
    const token = (name: string) => styles.getPropertyValue(name).trim() || 'gray';
    const { width, height } = canvas;

    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, token('--kw-chart-1'));
    sky.addColorStop(1, token('--kw-chart-3'));
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    context.fillStyle = token('--kw-chart-2');
    context.beginPath();
    context.arc(width * 0.72, height * 0.3, height * 0.14, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = token('--kw-chart-6');
    context.beginPath();
    context.moveTo(0, height);
    context.lineTo(width * 0.3, height * 0.45);
    context.lineTo(width * 0.55, height * 0.75);
    context.lineTo(width * 0.8, height * 0.5);
    context.lineTo(width, height * 0.8);
    context.lineTo(width, height);
    context.closePath();
    context.fill();

    context.fillStyle = token('--kw-color-surface');
    context.beginPath();
    context.arc(width * 0.4, height * 0.62, height * 0.12, 0, Math.PI * 2);
    context.fill();

    canvas.toBlob((blob) => {
      if (blob && !this.src()) this.src.set(blob);
    }, 'image/png');
  }
}
