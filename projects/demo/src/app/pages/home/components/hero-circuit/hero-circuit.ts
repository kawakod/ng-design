import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/**
 * Fundo de circuito do hero: barramentos de trilhas que entram pelas bordas, com um pulso de luz
 * correndo em cada trilha até o pad da ponta, que acende quando o pulso chega. Só decoração.
 *
 * As trilhas ficam fracas e o centro é mascarado, para o destaque continuar nos esboços girando,
 * no título e no terminal. Os pulsos param quando o hero sai da tela e somem com
 * prefers-reduced-motion.
 */
@Component({
  selector: 'app-hero-circuit',
  templateUrl: './hero-circuit.html',
  styleUrl: './hero-circuit.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.is-paused]': 'paused()',
  },
})
export class HeroCircuit {
  /**
   * Trilhas no viewBox 1440×900, geradas por script: cada barramento entra pela borda, faz curvas
   * de 45° e termina num pad antes do centro. `duration` (s) acompanha o comprimento, para todos os
   * pulsos andarem na mesma velocidade; `delay` (s) espalha as partidas.
   */
  private static readonly TRACES: readonly {
    readonly d: string;
    readonly end: readonly [number, number];
    readonly duration: number;
    readonly delay: number;
  }[] = [
    {
      d: 'M-30.0 126.0 L175.8 126.0 L255.8 206.0 L330.0 206.0',
      end: [330.0, 206.0],
      duration: 6.6,
      delay: 3.4,
    },
    {
      d: 'M-30.0 140.0 L170.0 140.0 L250.0 220.0 L330.0 220.0',
      end: [330.0, 220.0],
      duration: 6.6,
      delay: 1.6,
    },
    {
      d: 'M-30.0 154.0 L164.2 154.0 L244.2 234.0 L330.0 234.0',
      end: [330.0, 234.0],
      duration: 6.6,
      delay: 6.9,
    },
    {
      d: 'M-30.0 434.0 L101.3 434.0 L181.3 354.0 L290.0 354.0',
      end: [290.0, 354.0],
      duration: 5.9,
      delay: 0.7,
    },
    {
      d: 'M-30.0 448.0 L107.1 448.0 L187.1 368.0 L290.0 368.0',
      end: [290.0, 368.0],
      duration: 5.9,
      delay: 5.1,
    },
    {
      d: 'M-30.0 462.0 L112.9 462.0 L192.9 382.0 L290.0 382.0',
      end: [290.0, 382.0],
      duration: 5.9,
      delay: 3.5,
    },
    {
      d: 'M-30.0 476.0 L118.7 476.0 L198.7 396.0 L290.0 396.0',
      end: [290.0, 396.0],
      duration: 5.9,
      delay: 0.5,
    },
    {
      d: 'M-30.0 676.0 L205.8 676.0 L285.8 756.0 L420.0 756.0',
      end: [420.0, 756.0],
      duration: 8.1,
      delay: 6.6,
    },
    {
      d: 'M-30.0 690.0 L200.0 690.0 L280.0 770.0 L420.0 770.0',
      end: [420.0, 770.0],
      duration: 8.1,
      delay: 0.5,
    },
    {
      d: 'M-30.0 704.0 L194.2 704.0 L274.2 784.0 L420.0 784.0',
      end: [420.0, 784.0],
      duration: 8.1,
      delay: 5.6,
    },
    {
      d: 'M137.0 -30.0 L137.0 37.1 L207.0 107.1 L207.0 180.0',
      end: [207.0, 180.0],
      duration: 4.0,
      delay: 0.4,
    },
    {
      d: 'M123.0 -30.0 L123.0 42.9 L193.0 112.9 L193.0 180.0',
      end: [193.0, 180.0],
      duration: 4.0,
      delay: 0.6,
    },
    {
      d: 'M243.0 930.0 L243.0 867.1 L313.0 797.1 L313.0 760.0',
      end: [313.0, 760.0],
      duration: 3.3,
      delay: 2.2,
    },
    {
      d: 'M257.0 930.0 L257.0 872.9 L327.0 802.9 L327.0 760.0',
      end: [327.0, 760.0],
      duration: 3.3,
      delay: 4.4,
    },
    {
      d: 'M1470.0 184.0 L1295.8 184.0 L1215.8 264.0 L1120.0 264.0',
      end: [1120.0, 264.0],
      duration: 6.4,
      delay: 1.3,
    },
    {
      d: 'M1470.0 170.0 L1290.0 170.0 L1210.0 250.0 L1120.0 250.0',
      end: [1120.0, 250.0],
      duration: 6.4,
      delay: 2.3,
    },
    {
      d: 'M1470.0 156.0 L1284.2 156.0 L1204.2 236.0 L1120.0 236.0',
      end: [1120.0, 236.0],
      duration: 6.4,
      delay: 6.4,
    },
    {
      d: 'M1470.0 451.0 L1348.7 451.0 L1268.7 531.0 L1170.0 531.0',
      end: [1170.0, 531.0],
      duration: 5.6,
      delay: 8.5,
    },
    {
      d: 'M1470.0 437.0 L1342.9 437.0 L1262.9 517.0 L1170.0 517.0',
      end: [1170.0, 517.0],
      duration: 5.6,
      delay: 5.2,
    },
    {
      d: 'M1470.0 423.0 L1337.1 423.0 L1257.1 503.0 L1170.0 503.0',
      end: [1170.0, 503.0],
      duration: 5.6,
      delay: 3.6,
    },
    {
      d: 'M1470.0 409.0 L1331.3 409.0 L1251.3 489.0 L1170.0 489.0',
      end: [1170.0, 489.0],
      duration: 5.6,
      delay: 8.7,
    },
    {
      d: 'M1470.0 714.0 L1254.2 714.0 L1184.2 644.0 L1120.0 644.0',
      end: [1120.0, 644.0],
      duration: 6.4,
      delay: 0.5,
    },
    {
      d: 'M1470.0 700.0 L1260.0 700.0 L1190.0 630.0 L1120.0 630.0',
      end: [1120.0, 630.0],
      duration: 6.4,
      delay: 8.8,
    },
    {
      d: 'M1470.0 686.0 L1265.8 686.0 L1195.8 616.0 L1120.0 616.0',
      end: [1120.0, 616.0],
      duration: 6.4,
      delay: 3.0,
    },
    {
      d: 'M1317.0 -30.0 L1317.0 52.9 L1247.0 122.9 L1247.0 170.0',
      end: [1247.0, 170.0],
      duration: 3.8,
      delay: 0.9,
    },
    {
      d: 'M1303.0 -30.0 L1303.0 47.1 L1233.0 117.1 L1233.0 170.0',
      end: [1233.0, 170.0],
      duration: 3.8,
      delay: 0.7,
    },
    {
      d: 'M1173.0 930.0 L1173.0 862.9 L1107.1 797.0 L1060.0 797.0',
      end: [1060.0, 797.0],
      duration: 3.5,
      delay: 1.7,
    },
    {
      d: 'M1187.0 930.0 L1187.0 857.1 L1112.9 783.0 L1060.0 783.0',
      end: [1060.0, 783.0],
      duration: 3.9,
      delay: 5.1,
    },
    { d: 'M-30 300 L60 300 L110 250', end: [110, 250], duration: 2.7, delay: 0.8 },
    { d: 'M1470 590 L1390 590 L1350 550', end: [1350, 550], duration: 2.3, delay: 2.1 },
    { d: 'M560 -30 L560 40 L620 100', end: [620, 100], duration: 2.6, delay: 2.7 },
    { d: 'M900 -30 L900 30 L850 80', end: [850, 80], duration: 2.2, delay: 1.3 },
  ];

  protected readonly traces = HeroCircuit.TRACES;
  protected readonly paused = signal(true);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(([entry]) =>
        this.paused.set(!entry.isIntersecting),
      );
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
