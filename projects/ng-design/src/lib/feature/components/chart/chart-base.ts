import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  LOCALE_ID,
  Renderer2,
  Signal,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChildren,
} from '@angular/core';

import {
  KwChartGroup,
  KwChartGroupInfo,
  KwChartLegendItem,
  KwChartOrientation,
  KwChartSeries,
  KwChartTick,
  KwChartTooltipPlacement,
} from './types/chart.types';
import { KwChartMath } from './utils/chart-math';

/**
 * Base dos gráficos da lib (`kw-bar-chart`, `kw-line-chart`, `kw-pie-chart`): inputs comuns, escala
 * do eixo de valores, cores das séries, legenda, tooltip, estado vazio e navegação por teclado entre
 * os grupos. Uso interno: não é exportada no `public-api.ts`.
 *
 * O host é uma `role="toolbar"` com `aria-orientation` vindo de `ariaOrientation`, que cada gráfico
 * sobrescreve conforme a disposição dos grupos.
 *
 * Contrato do template de cada gráfico:
 * - Exatamente um elemento `#groupElement` por grupo, na mesma ordem de `groups`. Ele é o alvo
 *   `role="button"` com `aria-pressed`, `[attr.tabindex]` vindo de `tabbableKey` e os handlers
 *   `select`, `onKeydown`, `onFocus`, `onBlur`, `onMouseEnter` e `onMouseLeave`.
 * - Clique, Enter e Espaço emitem `groupSelect`; as setas, Home e End movem o foco (tabindex móvel);
 *   hover e foco mostram o tooltip; Escape o fecha, inclusive quando aberto pelo hover.
 * - Com `empty()` verdadeiro, o gráfico mostra `emptyText` no lugar do eixo e dos grupos.
 *
 * Medidas de DOM só acontecem em handlers de evento e no `ResizeObserver`, criado em
 * `afterNextRender` (só no cliente), então a base é segura no SSR.
 */
@Directive({
  host: {
    role: 'toolbar',
    '[attr.aria-label]': 'label()',
    '[attr.aria-orientation]': 'ariaOrientation()',
  },
})
export abstract class KwChartBase {
  /** Distância, em pixels, entre o grupo e o tooltip. */
  protected static readonly TOOLTIP_GAP = 8;

  /** Margem mínima, em pixels, entre o tooltip e as bordas do gráfico. */
  protected static readonly TOOLTIP_EDGE = 4;

  /** Formatador padrão dos valores, no `LOCALE_ID` da aplicação. */
  private readonly numberFormat = new Intl.NumberFormat(inject(LOCALE_ID));

  /** Nome acessível do gráfico. */
  readonly label = input.required<string>();

  /**
   * Séries do gráfico. Nas barras e linhas, a de índice N (a partir de 1) usa `color`, se houver, ou
   * `--kw-chart-N`, com a cor de intenção como fallback.
   */
  readonly series = input<readonly KwChartSeries[]>([]);

  /** Grupos do gráfico, com os valores de cada série. */
  readonly groups = input<readonly KwChartGroup[]>([]);

  /**
   * Formata os valores do eixo, do tooltip e do texto acessível. Padrão: `Intl.NumberFormat` no
   * `LOCALE_ID`.
   */
  readonly formatValue = input<(value: number) => string>((value) =>
    this.numberFormat.format(value),
  );

  /** Chave do grupo destacado (`aria-pressed="true"`). */
  readonly selected = input<string | null>(null);

  /** Rótulo da parte sólida, na legenda, no tooltip e no texto acessível. */
  readonly solidLabel = input('Realizado');

  /** Rótulo da parte suave, na legenda, no tooltip e no texto acessível. */
  readonly softLabel = input('Previsto');

  /** Texto exibido quando não há grupos ou séries para desenhar. */
  readonly emptyText = input('Sem dados');

  /** Emitido com a `key` do grupo ao clicar ou ao pressionar Enter ou Espaço nele. */
  readonly groupSelect = output<string>();

  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Eixo em que os grupos estão dispostos, para o `aria-orientation` da toolbar. Padrão
   * `horizontal` (grupos lado a lado); os gráficos com outra disposição sobrescrevem.
   */
  protected readonly ariaOrientation: Signal<KwChartOrientation> = computed(() => 'horizontal');

  /** Alvos de foco dos grupos: exatamente um `#groupElement` por grupo, na ordem de `groups`. */
  protected readonly groupElements = viewChildren<ElementRef<HTMLElement>>('groupElement');

  /** Grupo que recebe o foco pelo Tab. Volta ao selecionado quando `selected` muda. */
  protected readonly activeKey = linkedSignal<string | null>(() => this.selected());

  protected readonly tooltipPlacement = signal<KwChartTooltipPlacement | null>(null);

  /** Indica que não há o que desenhar: sem grupos ou sem séries. */
  protected readonly empty = computed(
    () => this.groups().length === 0 || this.series().length === 0,
  );

  /** Cor de cada série, na ordem das séries: `color`, depois `--kw-chart-N`, depois a intenção. */
  protected readonly colors = computed(() => KwChartMath.seriesColors(this.series()));

  protected readonly legend = computed<KwChartLegendItem[]>(() =>
    this.series().map((series, index) => ({
      key: series.key,
      label: series.label,
      color: this.colors()[index],
    })),
  );

  /** Indica se algum valor tem parte suave: só então a legenda mostra as partes. */
  protected readonly hasSoft = computed(() => {
    const series = this.series();
    return this.groups().some((group) =>
      series.some((item) => KwChartMath.hasSoft(group.values[item.key])),
    );
  });

  /** Topo e passo do eixo de valores, a partir do maior total (sólido + suave). */
  protected readonly scale = computed(() => {
    const series = this.series();
    let max = 0;

    for (const group of this.groups()) {
      for (const item of series) {
        max = Math.max(max, KwChartMath.total(group.values[item.key]));
      }
    }

    return KwChartMath.niceScale(max);
  });

  /** Linhas de grade, do zero ao topo. */
  protected readonly ticks = computed<KwChartTick[]>(() =>
    KwChartMath.ticks(this.scale(), this.formatValue()),
  );

  /** Rótulos do eixo, do topo ao zero (eixo vertical). */
  protected readonly axisTicks = computed(() => [...this.ticks()].reverse());

  /** Dados de cada grupo para o tooltip e o nome acessível. */
  protected readonly groupInfos = computed<KwChartGroupInfo[]>(() => {
    const series = this.series();
    const colors = this.colors();
    const format = this.formatValue();
    const solidLabel = this.solidLabel();
    const softLabel = this.softLabel();

    return this.groups().map((group) => {
      const spoken: string[] = [group.label];
      const rows = series.map((item, index) => {
        const value = group.values[item.key];
        const solid = format(KwChartMath.amount(value?.solid));
        const soft = KwChartMath.hasSoft(value) ? format(KwChartMath.amount(value?.soft)) : null;

        spoken.push(
          soft === null
            ? `${item.label}: ${solidLabel} ${solid}`
            : `${item.label}: ${solidLabel} ${solid}, ${softLabel} ${soft}`,
        );

        return { key: item.key, label: item.label, color: colors[index], solid, soft };
      });

      const caption = group.caption?.trim() ? group.caption : null;
      if (caption) spoken.push(caption);

      return {
        key: group.key,
        label: group.label,
        caption,
        captionTone: group.captionTone ?? 'default',
        ariaLabel: spoken.join('. '),
        rows,
      };
    });
  });

  /** Grupo que entra no Tab: o ativo, se ainda existir, ou o primeiro. */
  protected readonly tabbableKey = computed(() => {
    const groups = this.groups();
    const active = this.activeKey();

    if (active !== null && groups.some((group) => group.key === active)) return active;
    return groups[0]?.key ?? null;
  });

  protected readonly tooltip = computed(() => {
    const placement = this.tooltipPlacement();
    if (!placement) return null;

    const group = this.groupInfos().find((item) => item.key === placement.key);
    return group ? { placement, group } : null;
  });

  private readonly document = inject(DOCUMENT);

  private readonly renderer = inject(Renderer2);

  private readonly destroyRef = inject(DestroyRef);

  /** Remove o listener de Escape no document, registrado enquanto o tooltip de hover está aberto. */
  private removeEscapeListener: (() => void) | null = null;

  constructor() {
    afterNextRender(() => this.observeResize());
    this.destroyRef.onDestroy(() => this.stopEscapeListener());
  }

  protected select(key: string): void {
    this.activeKey.set(key);
    this.groupSelect.emit(key);
  }

  /** Setas para a direita e para baixo avançam; para a esquerda e para cima voltam. */
  protected onKeydown(event: KeyboardEvent, index: number, key: string): void {
    const last = this.groups().length - 1;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        this.moveFocus(event, Math.min(index + 1, last));
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        this.moveFocus(event, Math.max(index - 1, 0));
        break;
      case 'Home':
        this.moveFocus(event, 0);
        break;
      case 'End':
        this.moveFocus(event, last);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!event.repeat) this.select(key);
        break;
      case 'Escape':
        if (this.tooltipPlacement()) {
          event.stopPropagation();
          this.hideTooltip();
        }
        break;
    }
  }

  protected onFocus(key: string, element: HTMLElement): void {
    this.activeKey.set(key);
    this.showTooltip(key, element);
  }

  protected onBlur(key: string): void {
    if (this.tooltipPlacement()?.key === key) this.hideTooltip();
  }

  /**
   * Hover: mostra o tooltip e passa a ouvir Escape no document, para que ele possa ser fechado sem
   * mover o ponteiro nem o foco (WCAG 1.4.13).
   */
  protected onMouseEnter(key: string, element: HTMLElement): void {
    this.showTooltip(key, element);
    this.startEscapeListener();
  }

  /** Ao sair do hover, o tooltip volta para o grupo com foco, se houver. */
  protected onMouseLeave(key: string): void {
    if (this.tooltipPlacement()?.key === key) this.followFocus();
  }

  /** A rolagem desloca os grupos: o tooltip acompanha o grupo com foco e some nos demais casos. */
  protected onScroll(): void {
    if (this.tooltipPlacement()) this.followFocus();
  }

  protected showTooltip(key: string, element: HTMLElement): void {
    this.tooltipPlacement.set(this.placeTooltip(key, element));
  }

  protected hideTooltip(): void {
    this.stopEscapeListener();
    if (this.tooltipPlacement()) this.tooltipPlacement.set(null);
  }

  /**
   * Posição padrão: ao lado do grupo, no lado com mais espaço e sempre dentro do gráfico. Os
   * gráficos com outra disposição sobrescrevem.
   */
  protected placeTooltip(key: string, element: HTMLElement): KwChartTooltipPlacement {
    const host = this.host.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const gap = KwChartBase.TOOLTIP_GAP;
    const edge = KwChartBase.TOOLTIP_EDGE;
    const spaceRight = host.right - rect.right - gap - edge;
    const spaceLeft = rect.left - host.left - gap - edge;
    const toRight = spaceRight >= spaceLeft;

    return {
      key,
      top: rect.top - host.top + gap,
      bottom: null,
      left: toRight ? rect.right - host.left + gap : null,
      right: toRight ? null : host.right - rect.left + gap,
      maxWidth: Math.max(0, Math.floor(toRight ? spaceRight : spaceLeft)),
    };
  }

  /** Mostra o tooltip do grupo que tem o foco ou, sem foco em um grupo, esconde o tooltip. */
  private followFocus(): void {
    const elements = this.groupElements();
    const index = elements.findIndex(
      (ref) => ref.nativeElement === ref.nativeElement.ownerDocument.activeElement,
    );
    const key = this.groups()[index]?.key;

    if (index >= 0 && key !== undefined) {
      this.showTooltip(key, elements[index].nativeElement);
    } else {
      this.hideTooltip();
    }
  }

  private moveFocus(event: KeyboardEvent, index: number): void {
    event.preventDefault();

    const group = this.groups()[index];
    const element = this.groupElements()[index]?.nativeElement;
    if (!group || !element) return;

    this.activeKey.set(group.key);
    element.focus();
  }

  /**
   * Esconde o tooltip quando o tamanho do host muda (janela ou contêiner), já que a posição foi
   * calculada para o tamanho anterior. A primeira notificação, com o tamanho inicial, é ignorada.
   */
  private observeResize(): void {
    if (typeof ResizeObserver === 'undefined') return;

    let size: string | null = null;
    const observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (!box) return;

      const next = `${box.width}x${box.height}`;
      if (size !== null && size !== next) this.hideTooltip();
      size = next;
    });

    observer.observe(this.host);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private startEscapeListener(): void {
    if (this.removeEscapeListener) return;

    this.removeEscapeListener = this.renderer.listen(
      this.document,
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key === 'Escape') this.hideTooltip();
      },
    );
  }

  private stopEscapeListener(): void {
    this.removeEscapeListener?.();
    this.removeEscapeListener = null;
  }
}
