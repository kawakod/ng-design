import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  KwBarChart,
  KwButton,
  KwChartGroup,
  KwChartOrientation,
  KwChartSeries,
  KwLineChart,
  KwPieChart,
} from '@kawakod/ng-design';

interface MonthData {
  readonly key: string;
  readonly label: string;
  readonly revenue: { readonly solid: number; readonly soft?: number };
  readonly expense: { readonly solid: number; readonly soft?: number };
}

interface CategoryData {
  readonly key: string;
  readonly label: string;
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
  private static readonly CURRENCY = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });

  /** Três meses realizados, um misto (abril) e dois só previstos. */
  private static readonly MONTHS: readonly MonthData[] = [
    { key: 'jan', label: 'jan/26', revenue: { solid: 18400 }, expense: { solid: 15200 } },
    { key: 'fev', label: 'fev/26', revenue: { solid: 17100 }, expense: { solid: 18300 } },
    { key: 'mar', label: 'mar/26', revenue: { solid: 21000 }, expense: { solid: 16800 } },
    {
      key: 'abr',
      label: 'abr/26',
      revenue: { solid: 12000, soft: 7500 },
      expense: { solid: 9800, soft: 7200 },
    },
    {
      key: 'mai',
      label: 'mai/26',
      revenue: { solid: 0, soft: 20500 },
      expense: { solid: 0, soft: 17900 },
    },
    {
      key: 'jun',
      label: 'jun/26',
      revenue: { solid: 0, soft: 22300 },
      expense: { solid: 0, soft: 19400 },
    },
  ];

  /** Despesas por categoria, com previsto em duas delas. */
  private static readonly CATEGORIES: readonly CategoryData[] = [
    { key: 'pessoal', label: 'Pessoal', solid: 5400, soft: 600 },
    { key: 'aluguel', label: 'Aluguel', solid: 3200 },
    { key: 'impostos', label: 'Impostos', solid: 2200, soft: 300 },
    { key: 'marketing', label: 'Marketing', solid: 1800 },
    { key: 'software', label: 'Software', solid: 1200 },
    { key: 'multas', label: 'Multas', solid: 400 },
  ];

  protected readonly series: readonly KwChartSeries[] = [
    { key: 'receita', label: 'Receita' },
    { key: 'despesa', label: 'Despesa' },
  ];

  protected readonly goodBadSeries: readonly KwChartSeries[] = [
    { key: 'receita', label: 'Receita', color: 'success' },
    { key: 'despesa', label: 'Despesa', color: 'danger' },
  ];

  protected readonly categorySeries: readonly KwChartSeries[] = [
    { key: 'despesa', label: 'Despesa' },
  ];

  protected readonly months = ChartsPage.buildMonthGroups();
  protected readonly categories = ChartsPage.buildCategoryGroups();
  protected readonly categoriesWithDanger = ChartsPage.buildCategoryGroups('multas', 'danger');
  protected readonly zeroCategories = ChartsPage.buildZeroGroups();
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

  private static buildMonthGroups(): readonly KwChartGroup[] {
    return ChartsPage.MONTHS.map((month) => {
      const result =
        month.revenue.solid +
        (month.revenue.soft ?? 0) -
        month.expense.solid -
        (month.expense.soft ?? 0);

      return {
        key: month.key,
        label: month.label,
        caption: ChartsPage.formatResult(result),
        captionTone: result < 0 ? 'negative' : 'positive',
        values: { receita: month.revenue, despesa: month.expense },
      };
    });
  }

  private static buildCategoryGroups(dangerKey?: string, color?: string): readonly KwChartGroup[] {
    return ChartsPage.CATEGORIES.map((category) => ({
      key: category.key,
      label: category.label,
      ...(category.key === dangerKey && color ? { color } : {}),
      values: { despesa: { solid: category.solid, soft: category.soft } },
    }));
  }

  private static buildZeroGroups(): readonly KwChartGroup[] {
    return ChartsPage.CATEGORIES.map((category) => ({
      key: category.key,
      label: category.label,
      values: { despesa: { solid: 0 } },
    }));
  }
}
