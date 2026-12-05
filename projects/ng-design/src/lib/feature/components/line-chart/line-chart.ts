import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed } from '@angular/core';

import { KwChartBase } from '../chart/chart-base';
import { KwChartMath } from '../chart/utils/chart-math';
import {
  KwLineChartMarker,
  KwLineChartPoint,
  KwLineChartSegment,
  KwLineChartSeriesView,
} from './types/line-chart.types';

/**
 * Gráfico de linhas, em SVG próprio: uma linha por série, com um ponto em cada grupo. O valor
 * desenhado é o total (`solid + soft`); quando o grupo tem parte prevista (`soft` maior que zero),
 * o ponto fica vazado e o trecho que chega ou sai dele fica tracejado.
 *
 * Cada série tem também um marcador com forma própria (círculo, quadrado, losango, triângulo,
 * triângulo invertido, hexágono), repetida na legenda e no tooltip, para que as linhas não dependam
 * só da cor.
 *
 * Os grupos são colunas de mesma largura, lado a lado, com rolagem horizontal quando não cabem. Cada
 * coluna inteira é o alvo de clique e de foco. Interação e acessibilidade vêm de `KwChartBase`.
 */
@Component({
  selector: 'kw-line-chart',
  templateUrl: './line-chart.html',
  styleUrls: ['../chart/chart.css', './line-chart.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'kw-line-chart' },
})
export class KwLineChart extends KwChartBase {
  /** Marcador de cada série, por índice (módulo 6, o tamanho da paleta). */
  private static readonly MARKERS: readonly KwLineChartMarker[] = [
    'circle',
    'square',
    'diamond',
    'triangle',
    'triangle-down',
    'hexagon',
  ];

  /** Raio, em px, do marcador de um ponto. */
  private static readonly POINT_RADIUS = 3.5;

  /** Raio, em px, do marcador do ponto do grupo selecionado. */
  private static readonly POINT_RADIUS_SELECTED = 5;

  /** Raio, em px, do marcador na legenda e no tooltip (viewBox de 12 por 12). */
  private static readonly SWATCH_RADIUS = 3;

  /** Linhas de grade com a posição vertical (`y`) já calculada. */
  protected readonly gridLines = computed(() =>
    this.ticks().map((tick) => ({
      value: tick.value,
      base: tick.value === 0,
      y: KwChartMath.percent(100 - tick.position),
    })),
  );

  protected readonly lines = computed<KwLineChartSeriesView[]>(() => {
    const groups = this.groups();
    const colors = this.colors();
    const { top } = this.scale();
    const count = groups.length;

    return this.series().map((item, index) => {
      const marker = KwLineChart.markerOf(index);
      const points = groups.map<KwLineChartPoint>((group, groupIndex) => {
        const value = group.values[item.key];

        return {
          key: group.key,
          x: KwChartMath.percent(((groupIndex + 0.5) / count) * 100),
          y: KwChartMath.percent(100 - (KwChartMath.total(value) / top) * 100),
          soft: KwChartMath.hasSoft(value),
        };
      });

      const segments = points.slice(1).map<KwLineChartSegment>((point, pointIndex) => {
        const previous = points[pointIndex];
        return {
          x1: previous.x,
          y1: previous.y,
          x2: point.x,
          y2: point.y,
          soft: previous.soft || point.soft,
        };
      });

      return {
        key: item.key,
        color: colors[index],
        marker,
        markerPath: KwLineChart.markerPath(marker, KwLineChart.POINT_RADIUS),
        markerPathSelected: KwLineChart.markerPath(marker, KwLineChart.POINT_RADIUS_SELECTED),
        points,
        segments,
      };
    });
  });

  /** Marcador e caminho da amostra (legenda e tooltip) de cada série, na ordem das séries. */
  protected readonly swatches = computed(() =>
    this.series().map((_, index) => {
      const marker = KwLineChart.markerOf(index);
      return { marker, path: KwLineChart.markerPath(marker, KwLineChart.SWATCH_RADIUS) };
    }),
  );

  private static markerOf(index: number): KwLineChartMarker {
    return KwLineChart.MARKERS[index % KwChartMath.PALETTE_SIZE];
  }

  /**
   * Caminho SVG do marcador, centrado em (0, 0), com área aproximadamente igual à de um círculo de
   * raio `radius`, para nenhuma série parecer maior que outra.
   */
  private static markerPath(marker: KwLineChartMarker, radius: number): string {
    switch (marker) {
      case 'circle':
        return (
          `M ${KwLineChart.num(-radius)} 0 A ${radius} ${radius} 0 1 0 ${radius} 0 ` +
          `A ${radius} ${radius} 0 1 0 ${KwLineChart.num(-radius)} 0 Z`
        );
      case 'square': {
        const half = radius * 0.886;
        return KwLineChart.polygon([
          [-half, -half],
          [half, -half],
          [half, half],
          [-half, half],
        ]);
      }
      case 'diamond': {
        const half = radius * 1.253;
        return KwLineChart.polygon([
          [0, -half],
          [half, 0],
          [0, half],
          [-half, 0],
        ]);
      }
      case 'triangle':
        return KwLineChart.triangle(radius, 1);
      case 'triangle-down':
        return KwLineChart.triangle(radius, -1);
      case 'hexagon': {
        const outer = radius * 1.1;
        const points: [number, number][] = [];
        for (let step = 0; step < 6; step++) {
          const angle = -Math.PI / 2 + (step * Math.PI) / 3;
          points.push([outer * Math.cos(angle), outer * Math.sin(angle)]);
        }
        return KwLineChart.polygon(points);
      }
    }
  }

  /** Triângulo equilátero de mesma área que o círculo, centrado no baricentro; `up` -1 inverte. */
  private static triangle(radius: number, up: 1 | -1): string {
    const outer = radius * 1.555;
    const sin = (outer * Math.sqrt(3)) / 2;

    return KwLineChart.polygon([
      [0, -outer * up],
      [sin, (outer / 2) * up],
      [-sin, (outer / 2) * up],
    ]);
  }

  private static polygon(points: readonly (readonly [number, number])[]): string {
    return (
      points
        .map(
          ([x, y], index) =>
            `${index === 0 ? 'M' : 'L'} ${KwLineChart.num(x)} ${KwLineChart.num(y)}`,
        )
        .join(' ') + ' Z'
    );
  }

  private static num(value: number): number {
    return Math.round(value * 1000) / 1000;
  }
}
