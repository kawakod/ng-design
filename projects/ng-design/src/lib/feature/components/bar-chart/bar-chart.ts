import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

import { KwChartBase } from '../chart/chart-base';
import { KwChartOrientation, KwChartTooltipPlacement } from '../chart/types/chart.types';
import { KwChartMath } from '../chart/utils/chart-math';
import { KwBarChartBarView, KwBarChartGroupView } from './types/bar-chart.types';

/**
 * Gráfico de barras agrupadas e empilhadas, em SVG próprio. Cada série vira uma barra em cada
 * grupo: a parte `solid` primeiro e a `soft` empilhada em seguida, na mesma cor em versão clara e
 * com contorno tracejado. O eixo de valores usa valores "redondos" (1, 2, 2,5 e 5 × 10ⁿ) a partir
 * do maior total empilhado.
 *
 * `orientation="vertical"` (padrão) desenha colunas, com os grupos lado a lado e rolagem horizontal
 * quando não cabem; `orientation="horizontal"` desenha uma linha por grupo, com o rótulo à
 * esquerda e as barras crescendo para a direita.
 *
 * Interação e acessibilidade vêm de `KwChartBase`. Valores negativos não são suportados: viram zero.
 */
@Component({
  selector: 'kw-bar-chart',
  templateUrl: './bar-chart.html',
  styleUrls: ['../chart/chart.css', './bar-chart.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-bar-chart',
    '[class.kw-bar-chart--horizontal]': 'horizontal()',
  },
})
export class KwBarChart extends KwChartBase {
  /** Colunas: margem lateral, em % da largura do grupo, antes da primeira e depois da última barra. */
  private static readonly BAR_INSET = 12;

  /** Colunas: espaço, em % da largura do grupo, entre as barras de um mesmo grupo. */
  private static readonly BAR_GAP = 8;

  /** Linhas: espessura, em px, de cada barra. */
  private static readonly ROW_BAR = 14;

  /** Linhas: espaço, em px, entre as barras de um mesmo grupo. */
  private static readonly ROW_GAP = 4;

  /** Linhas: margem, em px, acima da primeira e abaixo da última barra. */
  private static readonly ROW_INSET = 10;

  /** Direção das barras. Padrão `vertical`. */
  readonly orientation = input<KwChartOrientation>('vertical');

  protected readonly horizontal = computed(() => this.orientation() === 'horizontal');

  /** Nas colunas os grupos ficam lado a lado; nas linhas, empilhados. */
  protected override readonly ariaOrientation = computed<KwChartOrientation>(() =>
    this.horizontal() ? 'vertical' : 'horizontal',
  );

  /** Altura, em px, da área de barras de cada grupo no modo horizontal. */
  protected readonly rowHeight = computed(() => {
    const count = this.series().length;
    if (count <= 0) return KwBarChart.ROW_INSET * 2;

    return KwBarChart.ROW_INSET * 2 + count * KwBarChart.ROW_BAR + (count - 1) * KwBarChart.ROW_GAP;
  });

  /** Linhas de grade com a posição já no eixo da direção: `y` nas colunas, `x` nas linhas. */
  protected readonly gridLines = computed(() => {
    const horizontal = this.horizontal();

    return this.ticks().map((tick) => ({
      value: tick.value,
      text: tick.text,
      base: tick.value === 0,
      offset: KwChartMath.percent(horizontal ? tick.position : 100 - tick.position),
    }));
  });

  protected readonly groupViews = computed<KwBarChartGroupView[]>(() => {
    const series = this.series();
    const colors = this.colors();
    const infos = this.groupInfos();
    const { top } = this.scale();
    const horizontal = this.horizontal();
    const slotWidth = KwBarChart.slotWidth(series.length);

    return this.groups().map((group, groupIndex) => {
      const bars = series.map<KwBarChartBarView>((item, index) => {
        const value = group.values[item.key];
        const solidSize = (KwChartMath.amount(value?.solid) / top) * 100;
        const softSize = (KwChartMath.amount(value?.soft) / top) * 100;
        const hasSoft = KwChartMath.hasSoft(value);

        if (horizontal) {
          const y = String(
            KwBarChart.ROW_INSET + index * (KwBarChart.ROW_BAR + KwBarChart.ROW_GAP),
          );
          const height = String(KwBarChart.ROW_BAR);

          return {
            key: item.key,
            color: colors[index],
            hasSoft,
            solid: { x: '0%', y, width: KwChartMath.percent(solidSize), height },
            soft: {
              x: KwChartMath.percent(solidSize),
              y,
              width: KwChartMath.percent(softSize),
              height,
            },
          };
        }

        const x = KwChartMath.percent(
          KwBarChart.BAR_INSET + index * (slotWidth + KwBarChart.BAR_GAP),
        );
        const width = KwChartMath.percent(slotWidth);

        return {
          key: item.key,
          color: colors[index],
          hasSoft,
          solid: {
            x,
            y: KwChartMath.percent(100 - solidSize),
            width,
            height: KwChartMath.percent(solidSize),
          },
          soft: {
            x,
            y: KwChartMath.percent(100 - solidSize - softSize),
            width,
            height: KwChartMath.percent(softSize),
          },
        };
      });

      const info = infos[groupIndex];

      return {
        key: group.key,
        label: group.label,
        caption: info.caption,
        captionTone: info.captionTone,
        ariaLabel: info.ariaLabel,
        bars,
      };
    });
  });

  /** No modo horizontal, o tooltip fica abaixo da linha (ou acima, se houver mais espaço). */
  protected override placeTooltip(key: string, element: HTMLElement): KwChartTooltipPlacement {
    if (!this.horizontal()) return super.placeTooltip(key, element);

    const host = this.host.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const gap = KwChartBase.TOOLTIP_GAP;
    const edge = KwChartBase.TOOLTIP_EDGE;
    const below = host.bottom - rect.bottom >= rect.top - host.top;
    const left = Math.max(edge, rect.left - host.left);

    return {
      key,
      top: below ? rect.bottom - host.top + gap : null,
      bottom: below ? null : host.bottom - rect.top + gap,
      left,
      right: null,
      maxWidth: Math.max(0, Math.floor(host.width - left - edge)),
    };
  }

  /** Largura de cada barra, em porcentagem do grupo, para `count` séries (colunas). */
  private static slotWidth(count: number): number {
    if (count <= 0) return 0;
    const available = 100 - 2 * KwBarChart.BAR_INSET - (count - 1) * KwBarChart.BAR_GAP;
    return Math.max(available / count, 0);
  }
}
