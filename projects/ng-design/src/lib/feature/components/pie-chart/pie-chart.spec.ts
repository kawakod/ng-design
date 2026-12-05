import { Component, LOCALE_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwChartGroup, KwChartSeries } from '../chart/types/chart.types';
import { KwPieChart } from './pie-chart';

@Component({
  selector: 'kw-test-host',
  imports: [KwPieChart],
  template: `
    <kw-pie-chart
      [label]="label()"
      [series]="series()"
      [groups]="groups()"
      [selected]="selected()"
      [seriesKey]="seriesKey()"
      [emptyText]="emptyText()"
      (groupSelect)="selections.update((list) => [...list, $event])"
    />
  `,
})
class TestHost {
  readonly label = signal('Despesas');
  readonly series = signal<KwChartSeries[]>([
    { key: 'despesa', label: 'Despesa' },
    { key: 'receita', label: 'Receita' },
  ]);
  readonly groups = signal<KwChartGroup[]>([
    { key: 'folha', label: 'Folha', values: { despesa: { solid: 9200 }, receita: { solid: 1 } } },
    { key: 'multas', label: 'Multas', values: { despesa: { solid: 800 }, receita: { solid: 3 } } },
  ]);
  readonly selected = signal<string | null>(null);
  readonly seriesKey = signal<string | null>(null);
  readonly emptyText = signal('Sem dados');
  readonly selections = signal<string[]>([]);
}

describe('KwPieChart', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let chart: HTMLElement;

  const items = (): HTMLElement[] =>
    Array.from(chart.querySelectorAll<HTMLElement>('[role=button]'));

  const slices = (): SVGGElement[] =>
    Array.from(chart.querySelectorAll<SVGGElement>('.kw-pie-chart__slice'));

  const centerText = (): string =>
    Array.from(chart.querySelectorAll('.kw-pie-chart__center > span'))
      .map((span) => (span.textContent ?? '').replace(/\s+/g, ' ').trim())
      .join(' ');

  const keydown = (target: HTMLElement, key: string): void => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  };

  const create = async (): Promise<void> => {
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    chart = fixture.nativeElement.querySelector('kw-pie-chart');
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('com o LOCALE_ID padrão', () => {
    beforeEach(async () => {
      await create();
    });

    it('é uma toolbar vertical com um item focável por grupo e setas que movem o foco', async () => {
      expect(chart.getAttribute('role')).toBe('toolbar');
      expect(chart.getAttribute('aria-orientation')).toBe('vertical');
      expect(items().map((item) => item.getAttribute('tabindex'))).toEqual(['0', '-1']);

      items()[0].focus();
      keydown(items()[0], 'ArrowDown');
      await fixture.whenStable();
      expect(document.activeElement).toBe(items()[1]);

      keydown(items()[1], 'Home');
      await fixture.whenStable();
      expect(document.activeElement).toBe(items()[0]);

      keydown(items()[0], 'End');
      await fixture.whenStable();
      expect(document.activeElement).toBe(items()[1]);
    });

    it('inclui realizado e previsto no aria-label só com soft maior que zero', async () => {
      expect(items()[0].getAttribute('aria-label')).not.toContain('Previsto');

      host.groups.set([
        { key: 'a', label: 'A', values: { despesa: { solid: 80, soft: 20 } } },
        { key: 'b', label: 'B', values: { despesa: { solid: 10, soft: 0 } } },
      ]);
      await fixture.whenStable();

      expect(items()[0].getAttribute('aria-label')).toContain('Realizado 80, Previsto 20');
      expect(items()[1].getAttribute('aria-label')).not.toContain('Previsto');
    });

    it('escolhe a série por seriesKey', async () => {
      host.seriesKey.set('receita');
      await fixture.whenStable();

      expect(items()[0].getAttribute('aria-label')).toBe('Folha: 1, 25%');
    });

    it('mostra emptyText e avisa uma vez quando seriesKey não existe', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      host.seriesKey.set('inexistente');
      await fixture.whenStable();
      host.groups.update((list) => [...list]);
      await fixture.whenStable();

      expect(chart.querySelector('.kw-chart__empty')?.textContent?.trim()).toBe('Sem dados');
      expect(items()).toHaveLength(0);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('seriesKey "inexistente"');
    });

    it('mostra emptyText sem grupos', async () => {
      host.groups.set([]);
      await fixture.whenStable();

      expect(chart.querySelector('.kw-chart__empty')).not.toBeNull();
      expect(chart.querySelector('.kw-pie-chart__svg')).toBeNull();
    });

    it('com todos os valores zero, mantém o anel cinza, a lista e o total no centro', async () => {
      host.groups.set([
        { key: 'a', label: 'A', values: { despesa: { solid: 0 } } },
        { key: 'b', label: 'B', values: {} },
      ]);
      await fixture.whenStable();

      expect(chart.querySelector('.kw-chart__empty')).toBeNull();
      expect(chart.querySelector('.kw-pie-chart__empty')).not.toBeNull();
      expect(items()).toHaveLength(2);
      expect(centerText()).toBe('0 Total');
    });

    it('desenha a fatia única como volta inteira, em dois anéis', async () => {
      host.groups.set([
        { key: 'a', label: 'A', values: { despesa: { solid: 100 } } },
        { key: 'b', label: 'B', values: { despesa: { solid: 0 } } },
      ]);
      await fixture.whenStable();

      const paths = chart.querySelectorAll('.kw-pie-chart__slice-solid');
      expect(paths).toHaveLength(1);
      expect(paths[0].getAttribute('d')!.match(/M /g)).toHaveLength(2);
      expect(chart.querySelector('.kw-pie-chart__empty')).toBeNull();
    });

    it('pinta a fatia pela paleta e pela cor do grupo, na fatia e na amostra', async () => {
      host.groups.update((list) => [{ ...list[0] }, { ...list[1], color: 'danger' }]);
      await fixture.whenStable();

      const color = (element: Element): string =>
        (element as HTMLElement | SVGElement).style.getPropertyValue('--kw-chart-series');

      expect(color(slices()[0])).toBe('var(--kw-chart-1, var(--kw-color-primary))');
      expect(color(slices()[1])).toBe('var(--kw-color-danger)');
      expect(color(items()[1])).toBe('var(--kw-color-danger)');
    });

    it('avisa em dev com 7 fatias sem cor', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      host.groups.set(
        Array.from({ length: 7 }, (_, i) => ({
          key: `g${i}`,
          label: `G${i}`,
          values: { despesa: { solid: 1 } },
        })),
      );
      await fixture.whenStable();

      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('fatias');
      expect(warn.mock.calls[0][0]).toContain('g6');
    });

    it('destaca a fatia no hover, mostra-a no centro e volta ao total com Escape', async () => {
      expect(centerText()).toBe('10,000 Total');

      slices()[1].dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();

      expect(centerText()).toBe('800 Multas · 8%');
      expect(slices()[1].classList.contains('kw-pie-chart__slice--highlight')).toBe(true);
      expect(slices()[0].classList.contains('kw-pie-chart__slice--highlight')).toBe(false);
      expect(
        chart
          .querySelector('.kw-pie-chart__svg')!
          .classList.contains('kw-pie-chart__svg--highlight'),
      ).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await fixture.whenStable();

      expect(centerText()).toBe('10,000 Total');
    });

    it('aumenta o raio da fatia selecionada e emite groupSelect no clique e no Enter', async () => {
      host.selected.set('multas');
      await fixture.whenStable();

      const solid = (index: number): string =>
        slices()[index].querySelector('.kw-pie-chart__slice-solid')!.getAttribute('d')!;

      expect(solid(1)).toContain('A 50 50');
      expect(solid(0)).toContain('A 46 46');
      expect(items()[1].getAttribute('aria-pressed')).toBe('true');
      expect(items()[0].getAttribute('aria-pressed')).toBe('false');

      items()[0].click();
      keydown(items()[1], 'Enter');
      slices()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await fixture.whenStable();

      expect(host.selections()).toEqual(['folha', 'multas', 'multas']);
    });
  });

  it('formata valor e porcentagem pelo LOCALE_ID', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }] });
    await create();

    expect(items()[0].getAttribute('aria-label')).toBe('Folha: 9.200, 92%');
    expect(items()[1].getAttribute('aria-label')).toBe('Multas: 800, 8%');
  });
});
