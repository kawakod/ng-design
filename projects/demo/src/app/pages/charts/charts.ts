import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  KwBarChart,
  KwButton,
  KwChartGroup,
  KwChartOrientation,
  KwChartSeries,
  KwLineChart,
  KwPieChart,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CHARTS_I18N, ChartsTexts } from './charts.i18n';

interface MonthData {
  readonly key: keyof ChartsTexts['months'];
  readonly revenue: { readonly solid: number; readonly soft?: number };
  readonly expense: { readonly solid: number; readonly soft?: number };
}

interface CategoryData {
  readonly key: keyof ChartsTexts['categories'];
  readonly solid: number;
  readonly soft?: number;
  readonly color?: string;
}

@Component({
  selector: 'app-charts-page',
  imports: [KwBarChart, KwLineChart, KwPieChart, KwButton],
  templateUrl: './charts.html',
  styleUrl: './charts.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsPage {
  protected readonly t = inject(I18n).pick(CHARTS_I18N);

  private static readonly CURRENCY = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });

  /** Três meses realizados, um misto (abril) e dois só previstos. */
  private static readonly MONTHS: readonly MonthData[] = [
    { key: 'jan', revenue: { solid: 18400 }, expense: { solid: 15200 } },
    { key: 'fev', revenue: { solid: 17100 }, expense: { solid: 18300 } },
    { key: 'mar', revenue: { solid: 21000 }, expense: { solid: 16800 } },
    {
      key: 'abr',
      revenue: { solid: 12000, soft: 7500 },
      expense: { solid: 9800, soft: 7200 },
    },
    {
      key: 'mai',
      revenue: { solid: 0, soft: 20500 },
      expense: { solid: 0, soft: 17900 },
    },
    {
      key: 'jun',
      revenue: { solid: 0, soft: 22300 },
      expense: { solid: 0, soft: 19400 },
    },
  ];

  /** Despesas por categoria, com previsto em duas delas. */
  private static readonly CATEGORIES: readonly CategoryData[] = [
    { key: 'pessoal', solid: 5400, soft: 600 },
    { key: 'aluguel', solid: 3200 },
    { key: 'impostos', solid: 2200, soft: 300 },
    { key: 'marketing', solid: 1800 },
    { key: 'software', solid: 1200 },
    { key: 'multas', solid: 400 },
  ];

  protected readonly series = computed<readonly KwChartSeries[]>(() => [
    { key: 'receita', label: this.t().revenue },
    { key: 'despesa', label: this.t().expense },
  ]);

  protected readonly goodBadSeries = computed<readonly KwChartSeries[]>(() => [
    { key: 'receita', label: this.t().revenue, color: 'success' },
    { key: 'despesa', label: this.t().expense, color: 'danger' },
  ]);

  protected readonly categorySeries = computed<readonly KwChartSeries[]>(() => [
    { key: 'despesa', label: this.t().expense },
  ]);

  protected readonly months = computed(() => ChartsPage.buildMonthGroups(this.t()));
  protected readonly categories = computed(() => ChartsPage.buildCategoryGroups(this.t()));
  protected readonly categoriesWithDanger = computed(() =>
    ChartsPage.buildCategoryGroups(this.t(), 'multas', 'danger'),
  );
  protected readonly zeroCategories = computed(() => ChartsPage.buildZeroGroups(this.t()));
  protected readonly noGroups: readonly KwChartGroup[] = [];

  protected readonly selected = signal<string | null>(null);
  protected readonly lastSelect = signal<string | null>(null);
  protected readonly orientation = signal<KwChartOrientation>('vertical');

  protected readonly formatValue = (value: number): string => ChartsPage.formatCurrency(value);

  protected onGroupSelect(key: string): void {
    this.lastSelect.set(key);
    this.selected.update((current) => (current === key ? null : key));
  }

  protected setOrientation(orientation: KwChartOrientation): void {
    this.orientation.set(orientation);
  }

  private static formatCurrency(value: number): string {
    return ChartsPage.CURRENCY.format(value);
  }

  /** Resultado com sinal no texto (`+R$ 3.200`, `−R$ 1.200`), para não depender só da cor. */
  private static formatResult(value: number): string {
    const sign = value < 0 ? '−' : '+';
    return `${sign}${ChartsPage.formatCurrency(Math.abs(value))}`;
  }

  private static buildMonthGroups(t: ChartsTexts): readonly KwChartGroup[] {
    return ChartsPage.MONTHS.map((month) => {
      const result =
        month.revenue.solid +
        (month.revenue.soft ?? 0) -
        month.expense.solid -
        (month.expense.soft ?? 0);

      return {
        key: month.key,
        label: t.months[month.key],
        caption: ChartsPage.formatResult(result),
        captionTone: result < 0 ? 'negative' : 'positive',
        values: { receita: month.revenue, despesa: month.expense },
      };
    });
  }

  private static buildCategoryGroups(
    t: ChartsTexts,
    dangerKey?: string,
    color?: string,
  ): readonly KwChartGroup[] {
    return ChartsPage.CATEGORIES.map((category) => ({
      key: category.key,
      label: t.categories[category.key],
      ...(category.key === dangerKey && color ? { color } : {}),
      values: { despesa: { solid: category.solid, soft: category.soft } },
    }));
  }

  private static buildZeroGroups(t: ChartsTexts): readonly KwChartGroup[] {
    return ChartsPage.CATEGORIES.map((category) => ({
      key: category.key,
      label: t.categories[category.key],
      values: { despesa: { solid: 0 } },
    }));
  }
}
