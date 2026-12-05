import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  ViewEncapsulation,
  computed,
  isDevMode,
  inject,
  input,
} from '@angular/core';

import { KwChartBase } from '../chart/chart-base';
import { KwChartOrientation, KwChartTooltipPlacement } from '../chart/types/chart.types';
import { KwChartMath } from '../chart/utils/chart-math';
import { KwPieChartSliceView } from './types/pie-chart.types';

/**
 * Gráfico de pizza em rosca, em SVG próprio: cada grupo é uma fatia, com o valor de uma única série
 * (`seriesKey`, padrão a primeira). A fatia N usa o token `--kw-chart-N`. O valor da fatia é o total
 * (`solid + soft`); a parte `soft` aparece no fim da fatia, em versão clara e tracejada.
 *
 * Ao lado da rosca fica a lista das fatias, com rótulo, valor e porcentagem: cada item é o alvo de
 * foco e de clique (`role="button"`), e clicar na fatia também seleciona. O centro da rosca mostra
 * a fatia sob o ponteiro ou com foco, senão a selecionada, senão o total.
 */
@Component({
  selector: 'kw-pie-chart',
  templateUrl: './pie-chart.html',
  styleUrls: ['../chart/chart.css', './pie-chart.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'kw-pie-chart' },
})
export class KwPieChart extends KwChartBase {
  /** Raio externo da rosca, na viewBox de -50 a 50. */
  private static readonly OUTER = 46;

  /** Raio externo da fatia selecionada, que avança para fora. */
  private static readonly OUTER_SELECTED = 50;

  /** Raio interno (furo da rosca). */
  private static readonly INNER = 30;

  /** Espaço, em radianos, de cada lado da fatia quando há mais de uma. */
  private static readonly PAD = 0.012;

  /** Ângulo inicial: o topo do círculo. */
  private static readonly START = -Math.PI / 2;

  /** Chave da série desenhada. Padrão: a primeira de `series`. */
  readonly seriesKey = input<string | null>(null);

  /** Rótulo do total, no centro da rosca. */
  readonly totalLabel = input('Total');

  /** Formata a fração (0 a 1) da fatia. Padrão: porcentagem com até 1 casa, no `LOCALE_ID`. */
  readonly formatPercent = input<((ratio: number) => string) | null>(null);

  private readonly locale = inject(LOCALE_ID);

  private readonly defaultPercent = new Intl.NumberFormat(this.locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  });

  /** Valores de `seriesKey` inexistente já avisados, para avisar uma vez por valor. */
  private readonly warnedSeriesKeys = new Set<string>();

  /** Os alvos de foco são os itens da lista, empilhados. */
  protected override readonly ariaOrientation = computed<KwChartOrientation>(() => 'vertical');

  /** Série desenhada: a de `seriesKey` ou a primeira; `null` se não existir em `series`. */
  private readonly activeSeries = computed(() => {
    const key = this.seriesKey();
    const series = this.series();
    const found = (key !== null ? series.find((item) => item.key === key) : series[0]) ?? null;

    if (key !== null && found === null && series.length > 0) this.warnSeriesKey(key);
    return found;
  });

  /** Valor (sólido e suave) de cada grupo na série desenhada. */
  private readonly values = computed(() => {
    const series = this.activeSeries();

    return this.groups().map((group) => {
      const value = series ? group.values[series.key] : undefined;
      return {
        solid: KwChartMath.amount(value?.solid),
        soft: KwChartMath.amount(value?.soft),
        hasSoft: KwChartMath.hasSoft(value),
      };
    });
  });

  protected readonly pieHasSoft = computed(() => this.values().some((value) => value.hasSoft));

  private readonly total = computed(() =>
    this.values().reduce((sum, value) => sum + value.solid + value.soft, 0),
  );

  /** Sem grupos, sem séries ou com `seriesKey` que não existe em `series`: nada a desenhar. */
  protected override readonly empty = computed(
    () => this.groups().length === 0 || this.activeSeries() === null,
  );

  /** Há dados, mas o total é zero: anel cinza, centro com o total e lista com os zeros. */
  protected readonly zeroTotal = computed(() => !this.empty() && this.total() <= 0);

  /** Cor de cada fatia: `color` do grupo, depois `--kw-chart-N`, depois a intenção. */
  private readonly sliceColors = computed(() => {
    const groups = this.groups();
    const repeated = groups.filter(
      (group, index) => index >= KwChartMath.PALETTE_SIZE && !group.color?.trim(),
    );

    if (repeated.length > 0 && isDevMode()) {
      console.warn(
        `[kw-pie-chart] ${groups.length} fatias para uma paleta de ${KwChartMath.PALETTE_SIZE} ` +
          `cores: a partir da ${KwChartMath.PALETTE_SIZE + 1}ª as cores se repetem. Informe ` +
          `\`color\` nas fatias excedentes (${repeated.map((group) => group.key).join(', ')}).`,
      );
    }

    return groups.map((group, index) => KwChartMath.color(index, group.color));
  });

  protected readonly totalText = computed(() => this.formatValue()(this.total()));

  protected readonly slices = computed<KwPieChartSliceView[]>(() => {
    const groups = this.groups();
    const values = this.values();
    const total = this.total();
    const format = this.formatValue();
    const percent = this.formatPercent() ?? ((ratio: number) => this.defaultPercent.format(ratio));
    const solidLabel = this.solidLabel();
    const softLabel = this.softLabel();
    const selected = this.selected();
    const colors = this.sliceColors();
    const drawn = values.filter((value) => value.solid + value.soft > 0).length;
    let angle = KwPieChart.START;

    return groups.map((group, index) => {
      const { solid, soft, hasSoft } = values[index];
      const value = solid + soft;
      const ratio = total > 0 ? value / total : 0;
      const span = ratio * Math.PI * 2;
      const start = angle;
      angle += span;

      const pad = drawn > 1 && span > KwPieChart.PAD * 4 ? KwPieChart.PAD : 0;
      const from = start + pad;
      const to = start + span - pad;
      const middle = value > 0 ? from + (to - from) * (solid / value) : from;
      const outer = group.key === selected ? KwPieChart.OUTER_SELECTED : KwPieChart.OUTER;

      const valueText = format(value);
      const percentText = percent(ratio);
      const caption = group.caption?.trim() ? group.caption : null;
      const spoken = [`${group.label}: ${valueText}, ${percentText}`];
      if (hasSoft) spoken.push(`${solidLabel} ${format(solid)}, ${softLabel} ${format(soft)}`);
      if (caption) spoken.push(caption);

      return {
        key: group.key,
        label: group.label,
        color: colors[index],
        caption,
        captionTone: group.captionTone ?? 'default',
        valueText,
        percentText,
        ariaLabel: spoken.join('. '),
        solidPath: KwPieChart.sector(from, middle, outer, KwPieChart.INNER),
        softPath: soft > 0 ? KwPieChart.sector(middle, to, outer, KwPieChart.INNER) : null,
      };
    });
  });

  /** Fatia sob o ponteiro ou com foco. */
  protected readonly highlighted = computed(() => this.tooltipPlacement()?.key ?? null);

  /** Fatia exibida no centro: a destacada, senão a selecionada. Sem nenhuma, o centro mostra o total. */
  protected readonly centerSlice = computed(() => {
    const key = this.highlighted() ?? this.selected();
    return key === null ? null : (this.slices().find((slice) => slice.key === key) ?? null);
  });

  /** Na pizza não há tooltip flutuante: o destaque aparece no centro da rosca. */
  protected override placeTooltip(key: string): KwChartTooltipPlacement {
    return { key, top: null, bottom: null, left: null, right: null, maxWidth: 0 };
  }

  private warnSeriesKey(key: string): void {
    if (!isDevMode() || this.warnedSeriesKeys.has(key)) return;

    this.warnedSeriesKeys.add(key);
    console.warn(`[kw-pie-chart] seriesKey "${key}" não existe em series.`);
  }

  /**
   * Caminho de um setor de rosca entre os ângulos `from` e `to` (radianos, sentido horário). Um
   * setor de volta inteira vira dois anéis concêntricos, preenchidos com `fill-rule: evenodd`.
   */
  private static sector(from: number, to: number, outer: number, inner: number): string {
    const span = to - from;
    if (!(span > 0)) return '';

    if (span >= Math.PI * 2 - 1e-6) {
      return [KwPieChart.circle(outer, from), KwPieChart.circle(inner, from)].join(' ');
    }

    const large = span > Math.PI ? 1 : 0;
    const [x1, y1] = KwPieChart.polar(outer, from);
    const [x2, y2] = KwPieChart.polar(outer, to);
    const [x3, y3] = KwPieChart.polar(inner, to);
    const [x4, y4] = KwPieChart.polar(inner, from);

    return (
      `M ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} ` +
      `L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`
    );
  }

  /** Círculo completo de raio `radius`, em dois arcos a partir do ângulo `from`. */
  private static circle(radius: number, from: number): string {
    const [x1, y1] = KwPieChart.polar(radius, from);
    const [x2, y2] = KwPieChart.polar(radius, from + Math.PI);

    return (
      `M ${x1} ${y1} A ${radius} ${radius} 0 1 1 ${x2} ${y2} ` +
      `A ${radius} ${radius} 0 1 1 ${x1} ${y1} Z`
    );
  }

  private static polar(radius: number, angle: number): [number, number] {
    return [
      Math.round(radius * Math.cos(angle) * 1000) / 1000,
      Math.round(radius * Math.sin(angle) * 1000) / 1000,
    ];
  }
}
