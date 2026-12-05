import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwChartGroup, KwChartSeries } from '../chart/types/chart.types';
import { KwLineChart } from './line-chart';

@Component({
  selector: 'kw-test-host',
  imports: [KwLineChart],
  template: `
    <kw-line-chart
      [label]="label()"
      [series]="series()"
      [groups]="groups()"
      [selected]="selected()"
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
  readonly emptyText = signal('Sem dados');
  readonly selections = signal<string[]>([]);
}

describe('KwLineChart', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let chart: HTMLElement;

  const groupElements = (): HTMLElement[] =>
    Array.from(chart.querySelectorAll<HTMLElement>('[role=button]'));

  const tooltip = (): HTMLElement | null => chart.querySelector('.kw-chart__tooltip');

  const seriesGroups = (): SVGGElement[] =>
    Array.from(chart.querySelectorAll<SVGGElement>('.kw-line-chart__series'));

  const boxes = (index: number): SVGSVGElement[] =>
    Array.from(seriesGroups()[index].querySelectorAll<SVGSVGElement>('.kw-line-chart__point-box'));

  const points = (index: number): SVGPathElement[] =>
    Array.from(seriesGroups()[index].querySelectorAll<SVGPathElement>('.kw-line-chart__point'));

  const segments = (index: number): SVGLineElement[] =>
    Array.from(seriesGroups()[index].querySelectorAll<SVGLineElement>('.kw-line-chart__segment'));

  const legendItems = (): HTMLElement[] =>
    Array.from(
      chart.querySelectorAll<HTMLElement>(
        '.kw-chart__legend-item:not(.kw-chart__legend-item--part)',
      ),
    );

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    chart = fixture.nativeElement.querySelector('kw-line-chart');
  });

  it('é uma toolbar horizontal com um grupo focável por grupo e um único tabindex 0', () => {
    expect(chart.getAttribute('role')).toBe('toolbar');
    expect(chart.getAttribute('aria-orientation')).toBe('horizontal');
    expect(groupElements()).toHaveLength(2);
    expect(groupElements().map((item) => item.getAttribute('tabindex'))).toEqual(['0', '-1']);
  });

  it('posiciona os pontos no centro de cada coluna, com y proporcional ao total', async () => {
    host.groups.set([
      { key: 'jan', label: 'jan', values: { receita: { solid: 40, soft: 10 } } },
      { key: 'fev', label: 'fev', values: { receita: { solid: 100 } } },
    ]);
    host.series.set([{ key: 'receita', label: 'Receita' }]);
    await fixture.whenStable();

    const [jan, fev] = boxes(0);
    expect(jan.getAttribute('x')).toBe('25%');
    expect(fev.getAttribute('x')).toBe('75%');
    expect(jan.getAttribute('y')).toBe('50%');
    expect(fev.getAttribute('y')).toBe('0%');
  });

  it('desenha um trecho a menos que os grupos e tracejado só com soft maior que zero', async () => {
    expect(segments(0)).toHaveLength(1);
    expect(segments(0)[0].classList.contains('kw-line-chart__segment--soft')).toBe(false);
    expect(points(0).some((item) => item.classList.contains('kw-line-chart__point--soft'))).toBe(
      false,
    );

    host.groups.set([
      { key: 'jan', label: 'jan', values: { receita: { solid: 50, soft: 0 } } },
      { key: 'fev', label: 'fev', values: { receita: { solid: 50, soft: 5 } } },
    ]);
    await fixture.whenStable();

    expect(segments(0)[0].classList.contains('kw-line-chart__segment--soft')).toBe(true);
    expect(points(0).map((item) => item.classList.contains('kw-line-chart__point--soft'))).toEqual([
      false,
      true,
    ]);
  });

  it('usa um marcador por série, repetindo a partir da 7ª, também na legenda', async () => {
    expect(points(0)[0].classList.contains('kw-line-chart__point--circle')).toBe(true);
    expect(points(1)[0].classList.contains('kw-line-chart__point--square')).toBe(true);

    host.series.set(Array.from({ length: 7 }, (_, i) => ({ key: `s${i}`, label: `S${i}` })));
    await fixture.whenStable();

    const expected = [
      'circle',
      'square',
      'diamond',
      'triangle',
      'triangle-down',
      'hexagon',
      'circle',
    ];
    expect(points(0).length).toBeGreaterThan(0);
    expected.forEach((marker, index) => {
      expect(points(index)[0].classList.contains(`kw-line-chart__point--${marker}`)).toBe(true);
      const swatch = legendItems()[index].querySelector('.kw-line-chart__swatch-point');
      expect(swatch?.classList.contains(`kw-line-chart__swatch-point--${marker}`)).toBe(true);
    });
  });

  it('usa o caminho maior no ponto do grupo selecionado', async () => {
    const normal = points(0)[1].getAttribute('d');
    expect(points(0)[0].getAttribute('d')).toBe(normal);

    host.selected.set('fev');
    await fixture.whenStable();

    expect(points(0)[0].getAttribute('d')).toBe(normal);
    expect(points(0)[1].getAttribute('d')).not.toBe(normal);
  });

  it('usa a cor da série na linha e na legenda', async () => {
    host.series.set([{ key: 'receita', label: 'Receita', color: 'success' }]);
    await fixture.whenStable();

    expect(seriesGroups()[0].style.getPropertyValue('--kw-chart-series')).toBe(
      'var(--kw-color-success)',
    );
    expect(legendItems()[0].style.getPropertyValue('--kw-chart-series')).toBe(
      'var(--kw-color-success)',
    );
  });

  it('com um grupo só, desenha um ponto em 50% e nenhum trecho', async () => {
    host.groups.set([{ key: 'jan', label: 'jan', values: { receita: { solid: 10 } } }]);
    host.series.set([{ key: 'receita', label: 'Receita' }]);
    await fixture.whenStable();

    expect(boxes(0)).toHaveLength(1);
    expect(boxes(0)[0].getAttribute('x')).toBe('50%');
    expect(segments(0)).toHaveLength(0);
  });

  it('mostra o estado vazio com emptyText', async () => {
    host.groups.set([]);
    host.emptyText.set('Nada por aqui');
    await fixture.whenStable();

    expect(chart.querySelector('.kw-chart__empty')?.textContent?.trim()).toBe('Nada por aqui');
    expect(groupElements()).toHaveLength(0);
  });

  it('abre o tooltip no hover e fecha com Escape no document', async () => {
    groupElements()[0].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(tooltip()).not.toBeNull();
    expect(tooltip()!.querySelectorAll('.kw-line-chart__swatch-point--square')).toHaveLength(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(tooltip()).toBeNull();
  });
});
