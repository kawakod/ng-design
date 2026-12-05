import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwChartGroup, KwChartOrientation, KwChartSeries } from '../chart/types/chart.types';
import { KwBarChart } from './bar-chart';

@Component({
  selector: 'kw-test-host',
  imports: [KwBarChart],
  template: `
    <kw-bar-chart
      [label]="label()"
      [series]="series()"
      [groups]="groups()"
      [selected]="selected()"
      [orientation]="orientation()"
      [emptyText]="emptyText()"
      (groupSelect)="selections.update((list) => [...list, $event])"
    />
  `,
})
class TestHost {
  readonly label = signal('Receita por mês');
  readonly series = signal<KwChartSeries[]>([
    { key: 'receita', label: 'Receita' },
    { key: 'custo', label: 'Custo' },
  ]);
  readonly groups = signal<KwChartGroup[]>([
    { key: 'jan', label: 'jan', values: { receita: { solid: 50 }, custo: { solid: 20 } } },
    { key: 'fev', label: 'fev', values: { receita: { solid: 100 }, custo: { solid: 10 } } },
  ]);
  readonly selected = signal<string | null>(null);
  readonly orientation = signal<KwChartOrientation>('vertical');
  readonly emptyText = signal('Sem dados');
  readonly selections = signal<string[]>([]);
}

describe('KwBarChart', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let chart: HTMLElement;

  const groupElements = (): HTMLElement[] =>
    Array.from(chart.querySelectorAll<HTMLElement>('[role=button]'));

  const tooltip = (): HTMLElement | null => chart.querySelector('.kw-chart__tooltip');

  const solids = (): SVGRectElement[] =>
    Array.from(chart.querySelectorAll<SVGRectElement>('.kw-bar-chart__bar-solid'));

  const softs = (): SVGRectElement[] =>
    Array.from(chart.querySelectorAll<SVGRectElement>('.kw-bar-chart__bar-soft'));

  const rect = (left: number, top: number, right: number, bottom: number): DOMRect =>
    ({
      left,
      top,
      right,
      bottom,
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
      toJSON: () => ({}),
    }) as DOMRect;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    chart = fixture.nativeElement.querySelector('kw-bar-chart');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('é uma toolbar horizontal nas colunas e vertical nas linhas', async () => {
    expect(chart.getAttribute('role')).toBe('toolbar');
    expect(chart.getAttribute('aria-label')).toBe('Receita por mês');
    expect(chart.getAttribute('aria-orientation')).toBe('horizontal');
    expect(chart.classList.contains('kw-bar-chart--horizontal')).toBe(false);

    host.orientation.set('horizontal');
    await fixture.whenStable();

    expect(chart.getAttribute('aria-orientation')).toBe('vertical');
    expect(chart.classList.contains('kw-bar-chart--horizontal')).toBe(true);
  });

  it('desenha um grupo focável por grupo nos dois modos, com um único tabindex 0', async () => {
    for (const orientation of ['vertical', 'horizontal'] as const) {
      host.orientation.set(orientation);
      await fixture.whenStable();

      const groups = groupElements();
      expect(groups).toHaveLength(2);
      expect(groups.map((item) => item.getAttribute('tabindex'))).toEqual(['0', '-1']);
    }
  });

  it('dimensiona a parte sólida pelo topo da escala nas colunas', () => {
    const [receitaJan] = solids();

    expect(receitaJan.getAttribute('height')).toBe('50%');
    expect(receitaJan.getAttribute('y')).toBe('50%');
  });

  it('dimensiona a parte sólida pelo topo da escala nas linhas', async () => {
    host.orientation.set('horizontal');
    await fixture.whenStable();
    const [receitaJan] = solids();

    expect(receitaJan.getAttribute('width')).toBe('50%');
    expect(receitaJan.getAttribute('x')).toBe('0%');
  });

  it('desenha a parte suave só quando soft é maior que zero', async () => {
    expect(softs()).toHaveLength(0);

    host.groups.set([
      {
        key: 'jan',
        label: 'jan',
        values: { receita: { solid: 50, soft: 5 }, custo: { solid: 10, soft: 0 } },
      },
    ]);
    await fixture.whenStable();

    expect(softs()).toHaveLength(1);
  });

  it('usa a cor da série, com a paleta como padrão', async () => {
    host.series.set([
      { key: 'receita', label: 'Receita' },
      { key: 'custo', label: 'Custo', color: 'danger' },
    ]);
    await fixture.whenStable();

    const bars = Array.from(chart.querySelectorAll<SVGGElement>('.kw-bar-chart__bar'));
    expect(bars[0].style.getPropertyValue('--kw-chart-series')).toBe(
      'var(--kw-chart-1, var(--kw-color-primary))',
    );
    expect(bars[1].style.getPropertyValue('--kw-chart-series')).toBe('var(--kw-color-danger)');
  });

  it('abre o tooltip no hover e fecha com Escape no document', async () => {
    groupElements()[0].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(tooltip()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(tooltip()).toBeNull();
  });

  it('posiciona o tooltip abaixo da linha no modo horizontal quando há mais espaço embaixo', async () => {
    host.orientation.set('horizontal');
    await fixture.whenStable();
    const [first] = groupElements();
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 400, 300));
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(rect(0, 10, 400, 60));

    first.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();

    const style = tooltip()!.style;
    expect(style.top).toBe('68px');
    expect(style.bottom).toBe('');
  });

  it('posiciona o tooltip acima da linha no modo horizontal quando há mais espaço em cima', async () => {
    host.orientation.set('horizontal');
    await fixture.whenStable();
    const [first] = groupElements();
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 400, 300));
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(rect(0, 240, 400, 290));

    first.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();

    const style = tooltip()!.style;
    expect(style.top).toBe('');
    expect(style.bottom).toBe('68px');
  });

  it('mostra o estado vazio sem grupos ou sem séries, mas desenha valores zero', async () => {
    expect(chart.querySelector('.kw-chart__empty')).toBeNull();

    host.groups.set([]);
    host.emptyText.set('Nada por aqui');
    await fixture.whenStable();
    expect(chart.querySelector('.kw-chart__empty')?.textContent?.trim()).toBe('Nada por aqui');
    expect(groupElements()).toHaveLength(0);

    host.groups.set([{ key: 'jan', label: 'jan', values: {} }]);
    host.series.set([]);
    await fixture.whenStable();
    expect(chart.querySelector('.kw-chart__empty')).not.toBeNull();
    expect(groupElements()).toHaveLength(0);

    host.series.set([{ key: 'receita', label: 'Receita' }]);
    host.groups.set([{ key: 'jan', label: 'jan', values: { receita: { solid: 0 } } }]);
    await fixture.whenStable();
    expect(chart.querySelector('.kw-chart__empty')).toBeNull();
    expect(groupElements()).toHaveLength(1);
  });

  it('emite groupSelect no clique e no Enter', async () => {
    const [jan, fev] = groupElements();

    jan.click();
    fev.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(host.selections()).toEqual(['jan', 'fev']);
  });
});
