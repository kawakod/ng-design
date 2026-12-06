import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { KwImageCropper } from './image-cropper';
import {
  KwCropArea,
  KwCropMode,
  KwCropRatio,
  KwImageCropperError,
} from './types/image-cropper.types';

/**
 * O jsdom não carrega imagens nem tem canvas real. Este dublê de `Image` dispara `load` (ou
 * `error`) com as dimensões configuradas; o canvas é espionado nos testes de exportação.
 */
class FakeImage {
  static width = 400;
  static height = 200;
  static fail = false;
  static instances: FakeImage[] = [];

  naturalWidth = 0;
  naturalHeight = 0;
  decoding = 'auto';
  crossOrigin: string | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private current = '';

  constructor() {
    FakeImage.instances.push(this);
  }

  get src(): string {
    return this.current;
  }

  set src(value: string) {
    this.current = value;
    setTimeout(() => {
      if (FakeImage.fail) {
        this.onerror?.();
        return;
      }
      this.naturalWidth = FakeImage.width;
      this.naturalHeight = FakeImage.height;
      this.onload?.();
    });
  }
}

@Component({
  selector: 'kw-test-image-cropper-host',
  imports: [KwImageCropper],
  template: `
    <kw-image-cropper
      [src]="src()"
      [mode]="mode()"
      [aspectRatios]="ratios()"
      [(aspectRatio)]="ratio"
      [(crop)]="crop"
      [minSize]="minSize()"
      [maxPixels]="maxPixels()"
      (loadError)="errors.push($event)"
    />
  `,
})
class CropperHost {
  readonly src = signal<File | Blob | string | null>('https://example.com/foto.jpg');
  readonly mode = signal<KwCropMode>('aspect');
  readonly ratios = signal<readonly KwCropRatio[]>(['1:1']);
  readonly ratio = signal<KwCropRatio | undefined>(undefined);
  readonly crop = signal<KwCropArea | null>(null);
  readonly minSize = signal(32);
  readonly maxPixels = signal(50_000_000);
  readonly errors: KwImageCropperError[] = [];
}

describe('KwImageCropper', () => {
  let fixture: ComponentFixture<CropperHost>;
  let host: CropperHost;
  let createObjectURL: ReturnType<typeof vi.fn>;
  let revokeObjectURL: ReturnType<typeof vi.fn>;

  const settle = async () => {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };

  const cropper = (): KwImageCropper =>
    fixture.debugElement.query(By.directive(KwImageCropper)).componentInstance as KwImageCropper;
  const query = <T extends Element = HTMLElement>(selector: string): T | null =>
    fixture.nativeElement.querySelector(selector) as T | null;
  const cropBox = () => query('.kw-image-cropper__crop') as HTMLElement;

  /** Palco medido com 1px de tela = `scale` px da imagem, a partir de (0, 0). */
  const measureStage = (scale = 1) => {
    const stage = query('.kw-image-cropper__stage') as HTMLElement;
    stage.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: FakeImage.width / scale,
        height: FakeImage.height / scale,
      }) as DOMRect;
    return stage;
  };

  const pointer = (target: Element, type: string, clientX: number, clientY: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX,
        clientY,
        pointerId: 1,
        isPrimary: true,
        button: 0,
      }),
    );

  /** Arrasta de `from` a `to` começando em `target` (o palco recebe o resto, como na captura). */
  const drag = async (target: Element, from: [number, number], to: [number, number]) => {
    const stage = measureStage();
    pointer(target, 'pointerdown', ...from);
    pointer(stage, 'pointermove', ...to);
    pointer(stage, 'pointerup', ...to);
    await fixture.whenStable();
  };

  const key = async (keyName: string, init: KeyboardEventInit = {}) => {
    cropBox().dispatchEvent(
      new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true, ...init }),
    );
    await fixture.whenStable();
  };

  beforeEach(() => {
    FakeImage.width = 400;
    FakeImage.height = 200;
    FakeImage.fail = false;
    FakeImage.instances = [];
    vi.stubGlobal('Image', FakeImage);
    createObjectURL = vi.fn(() => `blob:fake-${createObjectURL.mock.calls.length}`);
    revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });

    fixture = TestBed.createComponent(CropperHost);
    host = fixture.componentInstance;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('recorte inicial', () => {
    it('em aspect 1:1 é o maior quadrado central', async () => {
      await settle();

      expect(host.crop()).toEqual({ x: 100, y: 0, width: 200, height: 200 });
      expect(cropBox().style.left).toBe('25%');
      expect(cropBox().style.width).toBe('50%');
      const stage = query('.kw-image-cropper__stage') as HTMLElement;
      expect(stage.style.getPropertyValue('--_kw-aspect')).toBe('2');
    });

    it('em aspect 16:9 é o maior 16:9 central', async () => {
      host.ratios.set(['16:9']);
      await settle();

      expect(host.crop()).toEqual({ x: 22, y: 0, width: 356, height: 200 });
    });

    it('em free é a imagem inteira', async () => {
      host.mode.set('free');
      await settle();

      expect(host.crop()).toEqual({ x: 0, y: 0, width: 400, height: 200 });
    });

    it('em profile é o maior quadrado, com máscara redonda e 1:1 travado', async () => {
      host.mode.set('profile');
      host.ratios.set(['16:9', '4:3']);
      await settle();

      expect(host.crop()).toEqual({ x: 100, y: 0, width: 200, height: 200 });
      expect(fixture.nativeElement.querySelector('kw-image-cropper').classList).toContain(
        'kw-image-cropper--profile',
      );
      expect(query('.kw-image-cropper__mask .kw-image-cropper__hole')).not.toBeNull();
      expect(query('.kw-image-cropper__ratios')).toBeNull();

      await drag(query('[data-handle="w"]')!, [100, 100], [160, 100]);
      const crop = host.crop()!;
      expect(crop.width).toBe(crop.height);
    });

    it('aplica crossOrigin anonymous a URL http(s)', async () => {
      await settle();

      expect(FakeImage.instances[0].crossOrigin).toBe('anonymous');
      expect(query<HTMLImageElement>('.kw-image-cropper__image')!.getAttribute('crossorigin')).toBe(
        'anonymous',
      );
    });
  });

  describe('seletor de proporção', () => {
    it('não aparece com uma proporção só', async () => {
      await settle();
      expect(query('.kw-image-cropper__ratios')).toBeNull();
    });

    it('com várias, troca a proporção, marca aria-pressed e refaz o recorte', async () => {
      host.ratios.set(['1:1', '4:3', '16:9']);
      await settle();

      const buttons = Array.from(
        fixture.nativeElement.querySelectorAll('.kw-image-cropper__ratio'),
      ) as HTMLButtonElement[];
      expect(buttons.map((b) => b.textContent?.trim())).toEqual(['1:1', '4:3', '16:9']);
      expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual([
        'true',
        'false',
        'false',
      ]);
      expect(query('.kw-image-cropper__ratios')!.getAttribute('role')).toBe('group');

      buttons[2].click();
      await fixture.whenStable();

      expect(host.ratio()).toBe('16:9');
      expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual([
        'false',
        'false',
        'true',
      ]);
      expect(host.crop()).toEqual({ x: 22, y: 0, width: 356, height: 200 });
    });
  });

  describe('ponteiro', () => {
    it('arrastar move o recorte sem sair da imagem', async () => {
      await settle();

      await drag(cropBox(), [200, 100], [1200, 100]);

      expect(host.crop()).toEqual({ x: 200, y: 0, width: 200, height: 200 });
    });

    it('a alça mantém a proporção e respeita o mínimo', async () => {
      FakeImage.width = 800;
      FakeImage.height = 600;
      host.ratios.set(['4:3']);
      await settle();

      await drag(query('[data-handle="nw"]')!, [0, 0], [100, 10]);
      expect(host.crop()).toEqual({ x: 100, y: 75, width: 700, height: 525 });

      await drag(query('[data-handle="se"]')!, [800, 600], [-2000, -2000]);
      const crop = host.crop()!;
      expect(crop.height).toBe(32);
      expect(crop.width).toBe(43);
    });

    it('em free a alça lateral muda só um lado', async () => {
      host.mode.set('free');
      await settle();

      await drag(query('[data-handle="e"]')!, [400, 100], [300, 150]);

      expect(host.crop()).toEqual({ x: 0, y: 0, width: 300, height: 200 });
    });

    it('converte a distância da tela para pixels da imagem', async () => {
      await settle();
      const stage = measureStage(2);

      pointer(cropBox(), 'pointerdown', 100, 50);
      pointer(stage, 'pointermove', 125, 50);
      pointer(stage, 'pointerup', 125, 50);
      await fixture.whenStable();

      expect(host.crop()!.x).toBe(150);
    });

    it('um toque fora do recorte o centraliza ali e anuncia ao soltar', async () => {
      await settle();
      const stage = measureStage();

      pointer(stage, 'pointerdown', 390, 100);
      pointer(stage, 'pointerup', 390, 100);
      await fixture.whenStable();

      expect(host.crop()!.x).toBe(200);
      const live = query('[aria-live="polite"]')!;
      expect(live.textContent).toContain('200 × 200 px');
      expect(live.textContent).toContain('200 px da esquerda');
    });
  });

  describe('teclado', () => {
    beforeEach(async () => {
      await settle();
    });

    it('o recorte é focável e descrito', () => {
      const box = cropBox();
      expect(box.tabIndex).toBe(0);
      expect(box.getAttribute('role')).toBe('application');
      expect(box.getAttribute('aria-label')).toContain('Área de recorte');
      const hint = document.getElementById(box.getAttribute('aria-describedby')!);
      expect(hint?.textContent).toContain('Shift');
    });

    it('setas movem; Alt e PageUp/PageDown dão passo maior; Home centraliza', async () => {
      await key('ArrowRight');
      expect(host.crop()!.x).toBe(102);

      await key('ArrowLeft', { altKey: true });
      expect(host.crop()!.x).toBe(82);

      await key('Home');
      expect(host.crop()!.x).toBe(100);

      await key('PageDown');
      expect(host.crop()!.y).toBe(0);
    });

    it('Shift+setas redimensionam mantendo a proporção', async () => {
      await key('ArrowLeft', { shiftKey: true });
      expect(host.crop()).toEqual({ x: 101, y: 1, width: 198, height: 198 });

      await key('ArrowDown', { shiftKey: true });
      const crop = host.crop()!;
      expect(crop.width).toBe(200);
      expect(crop.height).toBe(200);
      expect(query('[aria-live="polite"]')!.textContent).toContain('200 × 200 px');
    });

    it('em free, Shift+← estreita só a largura', async () => {
      host.mode.set('free');
      await fixture.whenStable();

      await key('ArrowLeft', { shiftKey: true });

      expect(host.crop()).toEqual({ x: 0, y: 0, width: 398, height: 200 });
    });

    it('ignora as outras teclas', async () => {
      const event = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true });
      cropBox().dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });
  });

  describe('controle de tamanho e escrita externa', () => {
    it('o controle deslizante escala a partir do centro', async () => {
      await settle();
      const range = query<HTMLInputElement>('.kw-image-cropper__range')!;
      expect(range.min).toBe('32');
      expect(range.max).toBe('200');

      range.value = '100';
      range.dispatchEvent(new Event('input'));
      range.dispatchEvent(new Event('change'));
      await fixture.whenStable();

      expect(host.crop()).toEqual({ x: 150, y: 50, width: 100, height: 100 });
      expect(range.getAttribute('aria-valuetext')).toBe('100 × 100 px');
    });

    it('[(crop)] vindo de fora é ajustado à proporção e à imagem', async () => {
      await settle();

      host.crop.set({ x: -50, y: 0, width: 150, height: 10 });
      await fixture.whenStable();

      expect(host.crop()).toEqual({ x: 0, y: 0, width: 150, height: 150 });
    });
  });

  describe('fonte', () => {
    it('recusa SVG, data: que não é imagem e protocolos estranhos', async () => {
      for (const src of [
        'data:image/svg+xml,<svg></svg>',
        'data:text/html,oi',
        'javascript:alert(1)',
        'https://example.com/logo.svg',
        new Blob(['<svg/>'], { type: 'image/svg+xml' }),
        new Blob(['%PDF'], { type: 'application/pdf' }),
      ]) {
        host.src.set(src);
        await settle();
      }

      expect(host.errors.map((e) => e.reason)).toEqual(Array(6).fill('unsupported'));
      expect(query('.kw-image-cropper__stage')).toBeNull();
      expect(host.crop()).toBeNull();
    });

    it('aceita data:image raster sem crossOrigin', async () => {
      host.src.set('data:image/png;base64,iVBORw0KGgo=');
      await settle();

      expect(host.errors).toEqual([]);
      expect(FakeImage.instances[0].crossOrigin).toBeNull();
      expect(host.crop()).not.toBeNull();
    });

    it('File vira object URL, revogado na troca e no destroy', async () => {
      host.src.set(new File(['x'], 'a.png', { type: 'image/png' }));
      await settle();
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(query<HTMLImageElement>('.kw-image-cropper__image')!.getAttribute('src')).toBe(
        'blob:fake-1',
      );

      host.src.set(new File(['y'], 'b.png', { type: 'image/png' }));
      await settle();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake-1');

      fixture.destroy();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake-2');
    });

    it('emite decode quando a imagem não carrega, citando CORS só para URL remota', async () => {
      FakeImage.fail = true;
      await settle();
      host.src.set(new File(['x'], 'foto.heic', { type: 'image/heic' }));
      await settle();

      expect(host.errors.map((e) => e.reason)).toEqual(['decode', 'decode']);
      expect(host.errors[0].message).toContain('CORS');
      expect(host.errors[1].message).toContain('HEIC');
    });

    it('emite too-large acima de maxPixels', async () => {
      host.maxPixels.set(10_000);
      await settle();

      expect(host.errors.map((e) => e.reason)).toEqual(['too-large']);
      expect(query('.kw-image-cropper__stage')).toBeNull();
    });

    it('null limpa o editor', async () => {
      await settle();
      host.src.set(null);
      await settle();

      expect(query('.kw-image-cropper__stage')).toBeNull();
      expect(host.crop()).toBeNull();
    });
  });

  describe('exportação', () => {
    let drawImage: ReturnType<typeof vi.fn>;
    let fillRect: ReturnType<typeof vi.fn>;
    let encoded: { width: number; height: number; type: string; quality: number } | null;

    beforeEach(() => {
      drawImage = vi.fn();
      fillRect = vi.fn();
      encoded = null;
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        () =>
          ({
            drawImage,
            fillRect,
            fillStyle: '',
            imageSmoothingEnabled: false,
            imageSmoothingQuality: 'low',
          }) as unknown as CanvasRenderingContext2D,
      );
      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
        this: HTMLCanvasElement,
        callback: BlobCallback,
        type?: string,
        quality?: number,
      ) {
        encoded = {
          width: this.width,
          height: this.height,
          type: type ?? '',
          quality: quality ?? 0,
        };
        callback(new Blob(['x'], { type }));
      });
    });

    it('toBlob reduz ao maxSize padrão e usa JPEG 0.92 com fundo', async () => {
      FakeImage.width = 4000;
      FakeImage.height = 3000;
      host.mode.set('free');
      await settle();

      const blob = await cropper().toBlob();

      expect(blob.type).toBe('image/jpeg');
      expect(encoded).toEqual({ width: 2048, height: 1536, type: 'image/jpeg', quality: 0.92 });
      expect(fillRect).toHaveBeenCalledWith(0, 0, 2048, 1536);
      expect(drawImage).toHaveBeenCalledWith(
        FakeImage.instances[0],
        0,
        0,
        4000,
        3000,
        0,
        0,
        2048,
        1536,
      );
    });

    it('toBlob desenha só o recorte, no tamanho dele, em PNG sem fundo', async () => {
      await settle();

      await cropper().toBlob({ type: 'image/png', maxSize: 1000 });

      expect(encoded).toMatchObject({ width: 200, height: 200, type: 'image/png' });
      expect(fillRect).not.toHaveBeenCalled();
      expect(drawImage.mock.calls[0].slice(1)).toEqual([100, 0, 200, 200, 0, 0, 200, 200]);
    });

    it('com File usa createImageBitmap orientado e libera o bitmap', async () => {
      const close = vi.fn();
      const bitmap = { width: 400, height: 200, close };
      const createImageBitmap = vi.fn(async () => bitmap);
      vi.stubGlobal('createImageBitmap', createImageBitmap);
      host.src.set(new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
      await settle();

      await cropper().toBlob({ maxSize: 100 });

      expect(createImageBitmap).toHaveBeenCalledWith(expect.any(File), {
        imageOrientation: 'from-image',
      });
      expect(drawImage.mock.calls[0][0]).toBe(bitmap);
      expect(encoded).toMatchObject({ width: 100, height: 100 });
      expect(close).toHaveBeenCalled();
    });

    it('toFile embrulha o Blob com o nome dado', async () => {
      await settle();

      const file = await cropper().toFile('avatar.webp', { type: 'image/webp' });

      expect(file.name).toBe('avatar.webp');
      expect(file.type).toBe('image/webp');
    });

    it('canvas "tainted" rejeita com erro claro', async () => {
      vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation(() => {
        throw new DOMException('Tainted canvases may not be exported.', 'SecurityError');
      });
      await settle();

      await expect(cropper().toBlob()).rejects.toThrow(/CORS/);
    });

    it('sem imagem carregada rejeita', async () => {
      host.src.set(null);
      await settle();

      await expect(cropper().toBlob()).rejects.toThrow(/não há imagem/);
    });
  });
});
