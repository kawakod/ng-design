import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwChartBase } from './chart-base';
import { KwChartGroup, KwChartOrientation, KwChartSeries } from './types/chart.types';

/** Gráfico mínimo que estende a base, com o contrato de template documentado nela. */
@Component({
  selector: 'kw-test-chart',
  styleUrl: './chart.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-bar-chart',
    style: '--kw-chart-plot-height: 200px',
  },
  template: `
    <ul class="kw-chart__legend">
      @for (item of legend(); track item.key) {
        <li class="kw-chart__legend-item" [style.--kw-chart-series]="item.color">
          {{ item.label }}
        </li>
      }
      @if (hasSoft()) {
        <li class="kw-chart__legend-item kw-chart__legend-item--part">{{ softLabel() }}</li>
      }
    </ul>

    @if (empty()) {
      <p class="kw-chart__empty">{{ emptyText() }}</p>
    } @else {
      @for (group of groupInfos(); track group.key; let index = $index) {
        <div
          #groupElement
          class="kw-chart__group"
          [class.kw-chart__group--selected]="group.key === selected()"
          role="button"
          [attr.tabindex]="group.key === tabbableKey() ? 0 : -1"
          [attr.aria-pressed]="group.key === selected() ? 'true' : 'false'"
          [attr.aria-label]="group.ariaLabel"
          (click)="select(group.key)"
          (keydown)="onKeydown($event, index, group.key)"
          (focus)="onFocus(group.key, groupElement)"
          (blur)="onBlur(group.key)"
          (mouseenter)="onMouseEnter(group.key, groupElement)"
          (mouseleave)="onMouseLeave(group.key)"
        >
          <span class="kw-chart__label">{{ group.label }}</span>
        </div>
      }
    }

    @if (tooltip(); as current) {
      <div
        class="kw-chart__tooltip"
        aria-hidden="true"
        [style.top.px]="current.placement.top"
        [style.bottom.px]="current.placement.bottom"
        [style.left.px]="current.placement.left"
        [style.right.px]="current.placement.right"
        [style.max-width.px]="current.placement.maxWidth"
      >
        <span class="kw-chart__tooltip-title">{{ current.group.label }}</span>
      </div>
    }
  `,
})
class TestChart extends KwChartBase {
  readonly vertical = input(false);

  protected override readonly ariaOrientation = computed<KwChartOrientation>(() =>
    this.vertical() ? 'vertical' : 'horizontal',
  );
}

@Component({
  selector: 'kw-test-chart-host',
  imports: [TestChart],
  template: `
    <kw-test-chart
      [label]="label()"
      [series]="series()"
      [groups]="groups()"
      [selected]="selected()"
      [vertical]="vertical()"
      (groupSelect)="selections.update((list) => [...list, $event])"
    />
  `,
})
class ChartHost {
  readonly label = signal('Receita por mês');
  readonly series = signal<KwChartSeries[]>([{ key: 'receita', label: 'Receita' }]);
  readonly groups = signal<KwChartGroup[]>([
    { key: 'jan', label: 'jan', values: { receita: { solid: 1234.5 } } },
    { key: 'fev', label: 'fev', values: { receita: { solid: 10, soft: 5 } }, caption: '+5' },
    { key: 'mar', label: 'mar', values: { receita: { solid: 10, soft: 0 } } },
  ]);
  readonly selected = signal<string | null>(null);
  readonly vertical = signal(false);
  readonly selections = signal<string[]>([]);
}

/** `ResizeObserver` falso: o jsdom não o implementa e o teste precisa disparar o callback. */
class FakeResizeObserver {
  static readonly instances: FakeResizeObserver[] = [];

  readonly observed: Element[] = [];
  disconnected = false;

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  unobserve(): void {
    // Sem uso nos testes.
  }

  disconnect(): void {
    this.disconnected = true;
  }

  resize(width: number, height: number): void {
    const entry = { contentRect: { width, height } } as ResizeObserverEntry;
    this.callback([entry], this as unknown as ResizeObserver);
  }
}

describe('KwChartBase', () => {
  let fixture: ComponentFixture<ChartHost>;
  let host: ChartHost;
  let chart: HTMLElement;

  const groupElements = (): HTMLElement[] =>
    Array.from(chart.querySelectorAll<HTMLElement>('.kw-chart__group'));

  const tooltip = (): HTMLElement | null => chart.querySelector('.kw-chart__tooltip');

  const keydown = (
    target: EventTarget,
    key: string,
    init: KeyboardEventInit = {},
  ): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };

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

  const create = async (): Promise<void> => {
    fixture = TestBed.createComponent(ChartHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    chart = fixture.nativeElement.querySelector('kw-test-chart');
  };

  beforeEach(() => {
    FakeResizeObserver.instances.length = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('com o LOCALE_ID padrão', () => {
    beforeEach(async () => {
      await create();
    });

    it('é uma toolbar com aria-label e aria-orientation vindo do membro sobrescrito', async () => {
      expect(chart.getAttribute('role')).toBe('toolbar');
      expect(chart.getAttribute('aria-label')).toBe('Receita por mês');
      expect(chart.getAttribute('aria-orientation')).toBe('horizontal');

      host.vertical.set(true);
      host.label.set('Despesas');
      await fixture.whenStable();

      expect(chart.getAttribute('aria-orientation')).toBe('vertical');
      expect(chart.getAttribute('aria-label')).toBe('Despesas');
    });

    it('tem um único tabindex=0, no primeiro grupo quando não há selecionado válido', async () => {
      const tabbable = (): string[] =>
        groupElements()
          .filter((element) => element.getAttribute('tabindex') === '0')
          .map((element) => element.textContent?.trim() ?? '');

      expect(tabbable()).toEqual(['jan']);

      host.selected.set('fev');
      await fixture.whenStable();
      expect(tabbable()).toEqual(['fev']);
      expect(groupElements()[1].getAttribute('aria-pressed')).toBe('true');

      host.selected.set('inexistente');
      await fixture.whenStable();
      expect(tabbable()).toEqual(['jan']);
    });

    it('as setas, Home e End movem o foco e o tabindex', async () => {
      const [jan, fev, mar] = groupElements();
      jan.focus();
      await fixture.whenStable();

      const right = keydown(jan, 'ArrowRight');
      await fixture.whenStable();
      expect(right.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(fev);
      expect(fev.getAttribute('tabindex')).toBe('0');
      expect(jan.getAttribute('tabindex')).toBe('-1');

      keydown(fev, 'ArrowDown');
      await fixture.whenStable();
      expect(document.activeElement).toBe(mar);

      keydown(mar, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(mar);

      keydown(mar, 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(fev);

      keydown(fev, 'ArrowUp');
      await fixture.whenStable();
      expect(document.activeElement).toBe(jan);

      keydown(jan, 'End');
      await fixture.whenStable();
      expect(document.activeElement).toBe(mar);

      keydown(mar, 'Home');
      await fixture.whenStable();
      expect(document.activeElement).toBe(jan);
      expect(jan.getAttribute('tabindex')).toBe('0');
    });

    it('Enter e Espaço emitem uma vez e ignoram repeat', async () => {
      const [jan, fev] = groupElements();

      const enter = keydown(jan, 'Enter');
      keydown(jan, 'Enter', { repeat: true });
      keydown(fev, ' ');
      keydown(fev, ' ', { repeat: true });
      await fixture.whenStable();

      expect(enter.defaultPrevented).toBe(true);
      expect(host.selections()).toEqual(['jan', 'fev']);
    });

    it('o clique emite groupSelect', async () => {
      groupElements()[2].click();
      await fixture.whenStable();

      expect(host.selections()).toEqual(['mar']);
    });

    it('foco mostra o tooltip do grupo e blur o esconde', async () => {
      const [, fev] = groupElements();

      fev.focus();
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('fev');

      fev.blur();
      await fixture.whenStable();
      expect(tooltip()).toBeNull();
    });

    it('Escape no grupo com foco fecha o tooltip sem propagar', async () => {
      const [jan] = groupElements();
      const outside = vi.fn();
      document.addEventListener('keydown', outside);

      jan.focus();
      await fixture.whenStable();
      expect(tooltip()).not.toBeNull();

      keydown(jan, 'Escape');
      await fixture.whenStable();
      document.removeEventListener('keydown', outside);

      expect(tooltip()).toBeNull();
      expect(outside).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(jan);
    });

    it('Escape no document fecha o tooltip aberto pelo hover e o listener é removido', async () => {
      const [jan, fev] = groupElements();

      jan.dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('jan');

      keydown(document.body, 'Escape');
      await fixture.whenStable();
      expect(tooltip()).toBeNull();

      fev.focus();
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('fev');

      keydown(document.body, 'Escape');
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('fev');
    });

    it('ao sair do hover, o tooltip volta ao grupo com foco ou some', async () => {
      const [jan, fev] = groupElements();

      fev.dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      fev.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();
      expect(tooltip()).toBeNull();

      jan.focus();
      fev.dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('fev');

      fev.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();
      expect(tooltip()?.textContent).toContain('jan');
    });

    it('remove o listener de Escape no document ao destruir', async () => {
      const remove = vi.spyOn(document, 'removeEventListener');
      groupElements()[0].dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();

      fixture.destroy();

      expect(remove.mock.calls.some(([type]) => type === 'keydown')).toBe(true);
    });

    it('aria-label do grupo inclui a parte suave só quando ela é maior que zero', () => {
      const labels = groupElements().map((element) => element.getAttribute('aria-label'));

      expect(labels).toEqual([
        'jan. Receita: Realizado 1,234.5',
        'fev. Receita: Realizado 10, Previsto 5. +5',
        'mar. Receita: Realizado 10',
      ]);
    });

    it('a legenda mostra a parte suave e usa a cor da série com precedência', async () => {
      const legend = (): HTMLElement[] =>
        Array.from(chart.querySelectorAll<HTMLElement>('.kw-chart__legend-item'));

      expect(legend().map((item) => item.textContent?.trim())).toEqual(['Receita', 'Previsto']);
      expect(legend()[0].style.getPropertyValue('--kw-chart-series')).toBe(
        'var(--kw-chart-1, var(--kw-color-primary))',
      );

      host.series.set([
        { key: 'receita', label: 'Receita' },
        { key: 'prejuizo', label: 'Prejuízo', color: 'danger' },
      ]);
      await fixture.whenStable();

      expect(legend()[1].style.getPropertyValue('--kw-chart-series')).toBe(
        'var(--kw-color-danger)',
      );
    });

    it('activeKey volta ao selecionado quando selected muda', async () => {
      const [jan, , mar] = groupElements();

      jan.focus();
      keydown(jan, 'End');
      await fixture.whenStable();
      expect(mar.getAttribute('tabindex')).toBe('0');

      host.selected.set('fev');
      await fixture.whenStable();

      expect(groupElements()[1].getAttribute('tabindex')).toBe('0');
      expect(mar.getAttribute('tabindex')).toBe('-1');
    });

    it('mostra o estado vazio sem grupos ou sem séries', async () => {
      expect(chart.querySelector('.kw-chart__empty')).toBeNull();

      host.groups.set([]);
      await fixture.whenStable();
      expect(chart.querySelector('.kw-chart__empty')?.textContent?.trim()).toBe('Sem dados');
      expect(groupElements()).toHaveLength(0);

      host.groups.set([{ key: 'jan', label: 'jan', values: {} }]);
      host.series.set([]);
      await fixture.whenStable();
      expect(chart.querySelector('.kw-chart__empty')).not.toBeNull();
      expect(groupElements()).toHaveLength(0);
    });

    it('observa o host com ResizeObserver, esconde o tooltip ao redimensionar e desconecta', async () => {
      const [observer] = FakeResizeObserver.instances;
      expect(FakeResizeObserver.instances).toHaveLength(1);
      expect(observer.observed).toEqual([chart]);

      groupElements()[0].focus();
      await fixture.whenStable();
      observer.resize(400, 300);
      await fixture.whenStable();
      expect(tooltip()).not.toBeNull();

      observer.resize(500, 300);
      await fixture.whenStable();
      expect(tooltip()).toBeNull();

      expect(observer.disconnected).toBe(false);
      fixture.destroy();
      expect(observer.disconnected).toBe(true);
    });

    it('posiciona o tooltip no lado com mais espaço, dentro do host', async () => {
      const [jan, fev] = groupElements();
      vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 400, 300));
      vi.spyOn(jan, 'getBoundingClientRect').mockReturnValue(rect(50, 20, 100, 220));
      vi.spyOn(fev, 'getBoundingClientRect').mockReturnValue(rect(300, 20, 350, 220));

      jan.focus();
      await fixture.whenStable();
      let style = tooltip()!.style;
      expect(style.top).toBe('28px');
      expect(style.left).toBe('108px');
      expect(style.right).toBe('');
      expect(style.maxWidth).toBe('288px');

      fev.focus();
      await fixture.whenStable();
      style = tooltip()!.style;
      expect(style.top).toBe('28px');
      expect(style.left).toBe('');
      expect(style.right).toBe('108px');
      expect(style.maxWidth).toBe('288px');
    });
  });

  it('formata os valores pelo LOCALE_ID', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }] });
    await create();

    expect(groupElements()[0].getAttribute('aria-label')).toBe('jan. Receita: Realizado 1.234,5');
  });
});
