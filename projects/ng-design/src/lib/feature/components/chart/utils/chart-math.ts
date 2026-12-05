import { isDevMode } from '@angular/core';

import { KwColor } from '../../../../core/theme/types/kw-color';
import { KwChartScale, KwChartSeries, KwChartTick, KwChartValue } from '../types/chart.types';

/** Cálculos compartilhados pelos gráficos: cores, escala "redonda" e números desenháveis. */
export class KwChartMath {
  /** Quantidade de cores da paleta categórica dos temas (`--kw-chart-1` a `--kw-chart-6`). */
  static readonly PALETTE_SIZE = 6;

  /** Cores de intenção usadas quando o tema não define `--kw-chart-N`, nesta ordem. */
  private static readonly FALLBACK_COLORS: readonly KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  /** Multiplicadores "redondos" do passo do eixo, dentro de cada potência de 10. */
  private static readonly STEP_FACTORS = [1, 2, 2.5, 5, 10] as const;

  /** Quantidade alvo de intervalos do eixo; o resultado fica entre 3 e 4 (4 ou 5 linhas). */
  private static readonly TARGET_INTERVALS = 4;

  /** Limite de linhas de grade aceito por `ticks`; acima dele, a escala é recalculada. */
  private static readonly MAX_TICKS = 100;

  /** Escala usada sem valores positivos ou com escala inválida: de 0 a 4, de 1 em 1. */
  private static readonly EMPTY_SCALE: KwChartScale = { top: 4, step: 1 };

  /**
   * Cor da série de índice `index` (base 0). A precedência é: `custom` (nome de `KwColor` vira
   * `var(--kw-color-<nome>)`, outro valor é usado como cor CSS), depois `--kw-chart-N` e, por fim, a
   * cor de intenção. Da 7ª série em diante, sem `--kw-chart-N` próprio, a paleta se repete.
   */
  static color(index: number, custom?: string | null): string {
    const value = custom?.trim();
    if (value) {
      return KwChartMath.isKwColor(value) ? `var(--kw-color-${value})` : value;
    }

    const size = KwChartMath.PALETTE_SIZE;
    const fallback = `var(--kw-color-${KwChartMath.FALLBACK_COLORS[index % size]})`;
    const own = `--kw-chart-${index + 1}`;

    if (index < size) return `var(${own}, ${fallback})`;
    return `var(${own}, var(--kw-chart-${(index % size) + 1}, ${fallback}))`;
  }

  /**
   * Cor de cada série, na ordem. Em modo de desenvolvimento, avisa quando há mais séries sem `color`
   * do que cores na paleta, porque a partir da 7ª as cores se repetem.
   */
  static seriesColors(series: readonly KwChartSeries[]): string[] {
    const repeated = series.filter(
      (item, index) => index >= KwChartMath.PALETTE_SIZE && !item.color?.trim(),
    );

    if (repeated.length > 0 && isDevMode()) {
      console.warn(
        `[kw-chart] ${series.length} séries para uma paleta de ${KwChartMath.PALETTE_SIZE} cores: ` +
          `a partir da ${KwChartMath.PALETTE_SIZE + 1}ª as cores se repetem. Informe \`color\` nas ` +
          `séries excedentes (${repeated.map((item) => item.key).join(', ')}) ou defina ` +
          `--kw-chart-${KwChartMath.PALETTE_SIZE + 1} em diante.`,
      );
    }

    return series.map((item, index) => KwChartMath.color(index, item.color));
  }

  /**
   * Valor desenhável: números finitos e positivos; o resto vira zero. Negativos não são suportados e
   * geram um aviso no console em modo de desenvolvimento.
   */
  static amount(value: number | null | undefined): number {
    if (typeof value !== 'number') return 0;

    if (value < 0 && isDevMode()) {
      console.warn(
        `[kw-chart] Valor negativo (${value}) não é suportado e foi desenhado como zero.`,
      );
    }

    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  /** Total desenhado de um valor: parte sólida mais a suave. */
  static total(value: KwChartValue | undefined): number {
    return KwChartMath.amount(value?.solid) + KwChartMath.amount(value?.soft);
  }

  /** Indica se o valor tem parte suave desenhável (maior que zero), a mesma regra do desenho. */
  static hasSoft(value: KwChartValue | undefined): boolean {
    return KwChartMath.amount(value?.soft) > 0;
  }

  /**
   * Topo e passo do eixo: o passo é o menor valor "redondo" (1, 2, 2,5, 5 × 10ⁿ) que cobre o maior
   * total em até 4 intervalos. Sem valores positivos, ou quando o cálculo não dá um passo positivo e
   * um topo finito (ex.: denormais, valores perto de `Number.MAX_VALUE`), usa a escala mínima fixa.
   */
  static niceScale(max: number): KwChartScale {
    if (!(max > 0) || !Number.isFinite(max)) return { ...KwChartMath.EMPTY_SCALE };

    const rough = max / KwChartMath.TARGET_INTERVALS;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const factor =
      KwChartMath.STEP_FACTORS.find((item) => item * magnitude >= rough * (1 - 1e-9)) ?? 10;
    const step = KwChartMath.round(factor * magnitude);
    const top = KwChartMath.round(Math.ceil(KwChartMath.round(max / step)) * step);

    if (!KwChartMath.isValidScale({ top, step })) return { ...KwChartMath.EMPTY_SCALE };
    return { top, step };
  }

  /**
   * Linhas de grade da escala, do zero ao topo. Uma escala inválida (passo não positivo, topo não
   * finito ou não positivo) vira a escala mínima fixa; uma escala com linhas demais é recalculada por
   * `niceScale`. Assim o laço sempre termina e nenhuma posição sai `NaN`.
   */
  static ticks(scale: KwChartScale, format: (value: number) => string): KwChartTick[] {
    const safe = KwChartMath.safeScale(scale);
    const count = Math.round(safe.top / safe.step);
    const ticks: KwChartTick[] = [];

    for (let index = 0; index <= count; index++) {
      const value = KwChartMath.round(index * safe.step);
      ticks.push({ value, text: format(value), position: (value / safe.top) * 100 });
    }

    return ticks;
  }

  /** Remove o ruído de ponto flutuante (ex.: `0.30000000000000004`). */
  static round(value: number): number {
    return Number(value.toPrecision(12));
  }

  static percent(value: number): string {
    return `${KwChartMath.round(value)}%`;
  }

  private static isKwColor(value: string): value is KwColor {
    return (KwChartMath.FALLBACK_COLORS as readonly string[]).includes(value);
  }

  private static isValidScale(scale: KwChartScale): boolean {
    return (
      scale.step > 0 && Number.isFinite(scale.step) && scale.top > 0 && Number.isFinite(scale.top)
    );
  }

  private static safeScale(scale: KwChartScale): KwChartScale {
    if (!KwChartMath.isValidScale(scale)) return { ...KwChartMath.EMPTY_SCALE };
    if (scale.top / scale.step > KwChartMath.MAX_TICKS) return KwChartMath.niceScale(scale.top);
    return scale;
  }
}
