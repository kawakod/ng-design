import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChildren,
} from '@angular/core';

/**
 * Esboços de componentes girando num carrossel 3D atrás do hero. Só decoração.
 *
 * Os esboços ficam num anel em volta do centro. O anel gira devagar sozinho e avança com o scroll.
 * Cada esboço fica de frente para a tela; a profundidade vem da perspectiva do host. A opacidade é
 * maior nas laterais e menor no centro, para não disputar com o título e o terminal.
 * Com prefers-reduced-motion o anel fica parado.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-deco',
  templateUrl: './hero-deco.html',
  styleUrl: './hero-deco.css',
  host: {
    'aria-hidden': 'true',
  },
})
export class HeroDeco {
  /** Giro automático, em graus por segundo. */
  private static readonly AUTO_DEG_PER_SECOND = 4;
  /** Giro extra por pixel de scroll. */
  private static readonly SCROLL_DEG_PER_PX = 0.2;
  /** Raio horizontal máximo do anel, em px. */
  private static readonly RADIUS_X_MAX = 1400;
  /**
   * Fração da largura do hero usada como raio horizontal. Passa de 0,5 porque a perspectiva
   * encolhe e aproxima do centro os esboços das laterais (que estão mais ao fundo).
   */
  private static readonly RADIUS_X_RATIO = 0.6;
  /** Profundidade do anel, em px. */
  private static readonly RADIUS_Z = 460;
  /** Escala dos esboços. */
  private static readonly SCALE = 1.15;
  /** Inclinação máxima de cada esboço nas laterais, em graus. */
  private static readonly MAX_TILT_DEG = 28;
  /** Altura de cada esboço em relação ao centro, em fração da altura do hero. */
  private static readonly ROWS = [-0.3, 0.22, -0.08, 0.3, -0.24, 0.1, 0.27, -0.16];

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly sketches = viewChildren<ElementRef<HTMLElement>>('sketch');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const start = performance.now();
      let frame = 0;
      let visible = false;

      const tick = (now: number): void => {
        const angle = reduceMotion
          ? 0
          : ((now - start) / 1000) * HeroDeco.AUTO_DEG_PER_SECOND +
            window.scrollY * HeroDeco.SCROLL_DEG_PER_PX;
        this.layout(angle);
        frame = visible && !reduceMotion ? requestAnimationFrame(tick) : 0;
      };

      // Só anima enquanto o hero está na tela (e nada roda quando o deco está oculto no mobile).
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) {
          frame = requestAnimationFrame(tick);
        }
      });
      observer.observe(this.host.nativeElement);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }

  /** Posiciona os esboços no anel, com o anel girado `angle` graus. */
  private layout(angle: number): void {
    const { clientWidth: width, clientHeight: height } = this.host.nativeElement;
    const radiusX = Math.min(width * HeroDeco.RADIUS_X_RATIO, HeroDeco.RADIUS_X_MAX);
    const radiusZ = HeroDeco.RADIUS_Z;
    const items = this.sketches();
    const step = 360 / items.length;
    const rows = HeroDeco.ROWS;

    items.forEach((item, index) => {
      const radians = ((angle + index * step) * Math.PI) / 180;
      const sin = Math.sin(radians);
      const cos = Math.cos(radians);
      const x = radiusX * sin;
      const y = rows[index % rows.length] * height;
      const z = radiusZ * (cos - 1);
      const front = (cos + 1) / 2;
      const opacity = 0.16 + 0.84 * Math.abs(sin) * (0.4 + 0.6 * front);

      const style = item.nativeElement.style;
      style.transform =
        `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
        `rotateY(${(sin * HeroDeco.MAX_TILT_DEG).toFixed(1)}deg) scale(${HeroDeco.SCALE})`;
      style.opacity = opacity.toFixed(3);
      style.zIndex = String(Math.round(z + 2 * radiusZ));
    });
  }
}
