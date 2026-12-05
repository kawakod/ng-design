import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterEveryRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

import { injectKwStyles } from '../../../core/styles/inject-styles';
import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwTooltipStyles } from './tooltip-styles';
import { KwTooltipPosition } from './types/tooltip.types';

/**
 * Mostra um rótulo curto ao lado do host no hover do mouse e no foco por teclado.
 *
 * O balão é um elemento `popover="manual"` com `role="tooltip"`, criado só no cliente, anexado ao
 * `body` e posicionado com `getBoundingClientRect`; sem espaço no lado pedido, abre no oposto. Ele
 * fica aberto enquanto houver hover (no host ou no próprio balão) ou foco de teclado no host, fecha
 * com Esc e é removido quando a diretiva é destruída. Os listeners da janela e do `document` só
 * existem com o balão aberto.
 *
 * O tooltip não substitui o nome acessível nem deve levar informação essencial: no toque ele não
 * abre.
 */
@Directive({
  selector: '[kwTooltip]',
  host: {
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class KwTooltip {
  /** Distância, em px, entre o host e o balão. */
  private static readonly GAP = 8;

  /** Margem mínima, em px, entre o balão e as bordas da janela. */
  private static readonly EDGE = 8;

  /** Espera, em ms, antes de fechar pelo hover, para o ponteiro chegar ao balão. */
  private static readonly HIDE_DELAY = 100;

  private static readonly OPPOSITE: Record<KwTooltipPosition, KwTooltipPosition> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
  };

  /** Texto do tooltip. Vazio desabilita a exibição. */
  readonly kwTooltip = input<string>('');

  /** Lado do host em que o tooltip aparece. Sem espaço nele, usa o lado oposto. */
  readonly kwTooltipPosition = input<KwTooltipPosition>('top');

  /** Impede a exibição enquanto `true`. */
  readonly kwTooltipDisabled = input(false, { transform: booleanAttribute });

  /** Atraso, em ms, antes de mostrar no hover. O foco por teclado mostra na hora. */
  readonly kwTooltipDelay = input(300, { transform: numberAttribute });

  private readonly document = inject(DOCUMENT);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly id = inject(KwIdGenerator).getId('kw-tooltip');

  private readonly text = computed(() => this.kwTooltip().trim());
  private readonly active = computed(() => !this.kwTooltipDisabled() && this.text() !== '');

  /** Balão, criado na primeira renderização no cliente. */
  private tooltip: HTMLElement | null = null;

  /** Ponteiro do mouse sobre o host ou sobre o balão. */
  private hovered = false;

  /** Foco de teclado (`:focus-visible`) dentro do host. */
  private keyboardFocused = false;

  /** Temporizador pendente de abrir ou fechar. */
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Listeners da janela e do `document` ligados (só com o balão aberto). */
  private globalBound = false;

  private readonly onTooltipPointerEnter = (event: PointerEvent): void => {
    if (!this.isMouse(event)) return;
    this.hovered = true;
    this.clearTimer();
  };

  private readonly onTooltipPointerLeave = (event: PointerEvent): void => {
    this.leave(event);
  };

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.isOpen()) return;

    // Sem preventDefault nem stopPropagation: um diálogo ou menu aberto também recebe o Esc.
    this.hovered = false;
    this.keyboardFocused = false;
    this.hide();
  };

  private readonly onViewportChange = (): void => {
    if (!this.isOpen()) return;

    if (this.isHostOutOfView()) this.hide();
    else this.place();
  };

  constructor() {
    injectKwStyles(KwTooltipStyles);

    // Só no cliente: cria o balão na primeira execução e mantém texto, classe e aria-describedby
    // alinhados aos inputs.
    afterRenderEffect(() => {
      const text = this.text();
      const active = this.active();
      const position = this.kwTooltipPosition();
      const tooltip = this.tooltip ?? this.createTooltip();

      tooltip.textContent = text;
      tooltip.className = `kw-tooltip kw-tooltip--${position}`;
      this.linkDescription(active ? text : null);

      if (!active) this.hide();
      else if (this.isOpen()) this.place();
    });

    // Um `[attr.aria-describedby]` dinâmico (do consumidor ou do KwFieldControl) sobrescreve o
    // atributo inteiro quando muda; depois de cada renderização, o id do balão é recolocado.
    const describedByRef = afterEveryRender({
      write: () => {
        if (this.tooltip) this.linkDescription(this.active() ? this.text() : null);
      },
    });

    inject(DestroyRef).onDestroy(() => {
      describedByRef.destroy();
      this.clearTimer();
      this.bindGlobal(false);

      const tooltip = this.tooltip;
      if (!tooltip) return;

      tooltip.removeEventListener('pointerenter', this.onTooltipPointerEnter);
      tooltip.removeEventListener('pointerleave', this.onTooltipPointerLeave);
      this.linkDescription(null);
      tooltip.remove();
      this.tooltip = null;
    });
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (!this.tooltip || !this.isMouse(event)) return;

    this.hovered = true;
    this.clearTimer();
    if (this.isOpen()) return;

    const delay = this.kwTooltipDelay();
    if (!(delay > 0)) {
      this.show();
      return;
    }
    this.timer = setTimeout(() => this.show(), delay);
  }

  protected onPointerLeave(event: PointerEvent): void {
    this.leave(event);
  }

  /** Só o foco de teclado abre: o foco por clique do mouse não casa com `:focus-visible`. */
  protected onFocusIn(event: FocusEvent): void {
    if (!this.tooltip) return;

    const target = event.target;
    if (!(target instanceof Element) || !target.matches(':focus-visible')) return;

    this.keyboardFocused = true;
    this.show();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.tooltip) return;

    const next = event.relatedTarget;
    if (next instanceof Node && this.host.contains(next)) return;

    this.keyboardFocused = false;
    if (!this.hovered) this.hide();
  }

  /** Saída do mouse do host ou do balão: fecha depois de `HIDE_DELAY`, se não houver foco. */
  private leave(event: PointerEvent): void {
    if (!this.tooltip || !this.isMouse(event)) return;

    this.hovered = false;
    this.clearTimer();
    if (this.keyboardFocused || !this.isOpen()) return;

    this.timer = setTimeout(() => {
      if (!this.hovered && !this.keyboardFocused) this.hide();
    }, KwTooltip.HIDE_DELAY);
  }

  private show(): void {
    this.clearTimer();

    const tooltip = this.tooltip;
    if (!tooltip || !this.active() || this.isOpen()) return;

    tooltip.showPopover();
    this.bindGlobal(true);
    this.place();
  }

  private hide(): void {
    this.clearTimer();

    if (this.isOpen()) this.tooltip?.hidePopover();
    this.bindGlobal(false);
  }

  private createTooltip(): HTMLElement {
    const tooltip = this.document.createElement('div');
    tooltip.id = this.id;
    tooltip.setAttribute('popover', 'manual');
    tooltip.setAttribute('role', 'tooltip');
    tooltip.addEventListener('pointerenter', this.onTooltipPointerEnter);
    tooltip.addEventListener('pointerleave', this.onTooltipPointerLeave);
    this.document.body.append(tooltip);
    this.tooltip = tooltip;
    return tooltip;
  }

  /** Liga `scroll`, `resize` e `keydown` ao abrir e os solta ao fechar. */
  private bindGlobal(bind: boolean): void {
    if (bind === this.globalBound) return;
    this.globalBound = bind;

    const view = this.document.defaultView;
    if (bind) {
      view?.addEventListener('scroll', this.onViewportChange, { capture: true, passive: true });
      view?.addEventListener('resize', this.onViewportChange, { passive: true });
      this.document.addEventListener('keydown', this.onDocumentKeydown);
    } else {
      view?.removeEventListener('scroll', this.onViewportChange, { capture: true });
      view?.removeEventListener('resize', this.onViewportChange);
      this.document.removeEventListener('keydown', this.onDocumentKeydown);
    }
  }

  /**
   * Liga o host ao balão por `aria-describedby`, sem duplicar a leitura quando o host já tem
   * `aria-label` igual ao texto. Preserva os outros ids e só escreve quando o valor muda.
   */
  private linkDescription(text: string | null): void {
    const value = this.host.getAttribute('aria-describedby');
    const others = (value ?? '').split(/\s+/).filter((id) => id !== '' && id !== this.id);
    const shouldLink = text !== null && this.host.getAttribute('aria-label') !== text;
    const ids = shouldLink ? [...others, this.id] : others;
    const next = ids.length > 0 ? ids.join(' ') : null;

    if (next === value) return;
    if (next === null) this.host.removeAttribute('aria-describedby');
    else this.host.setAttribute('aria-describedby', next);
  }

  /**
   * Posiciona no lado pedido ou, se não couber e o oposto couber, no oposto. No eixo cruzado,
   * centraliza no host e limita à janela.
   */
  private place(): void {
    const tooltip = this.tooltip;
    if (!tooltip) return;

    const { GAP, EDGE } = KwTooltip;
    const anchor = this.host.getBoundingClientRect();
    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    const viewportWidth = this.document.documentElement.clientWidth;
    const viewportHeight = this.document.documentElement.clientHeight;

    const space: Record<KwTooltipPosition, number> = {
      top: anchor.top,
      bottom: viewportHeight - anchor.bottom,
      left: anchor.left,
      right: viewportWidth - anchor.right,
    };
    const fits = (side: KwTooltipPosition): boolean => {
      const size = side === 'top' || side === 'bottom' ? height : width;
      return space[side] >= size + GAP + EDGE;
    };

    const requested = this.kwTooltipPosition();
    const opposite = KwTooltip.OPPOSITE[requested];
    const side = !fits(requested) && fits(opposite) ? opposite : requested;

    let top: number;
    let left: number;

    if (side === 'top' || side === 'bottom') {
      top = side === 'top' ? anchor.top - height - GAP : anchor.bottom + GAP;
      left = KwTooltip.clamp(
        anchor.left + anchor.width / 2 - width / 2,
        EDGE,
        viewportWidth - width - EDGE,
      );
    } else {
      left = side === 'left' ? anchor.left - width - GAP : anchor.right + GAP;
      top = KwTooltip.clamp(
        anchor.top + anchor.height / 2 - height / 2,
        EDGE,
        viewportHeight - height - EDGE,
      );
    }

    tooltip.className = `kw-tooltip kw-tooltip--${side}`;
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  }

  private isHostOutOfView(): boolean {
    const anchor = this.host.getBoundingClientRect();
    const viewportWidth = this.document.documentElement.clientWidth;
    const viewportHeight = this.document.documentElement.clientHeight;

    return (
      anchor.bottom <= 0 ||
      anchor.right <= 0 ||
      anchor.top >= viewportHeight ||
      anchor.left >= viewportWidth
    );
  }

  private isOpen(): boolean {
    return this.tooltip?.matches(':popover-open') ?? false;
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  /** Só o mouse abre pelo hover: no toque, o navegador emula a entrada e o balão ficaria preso. */
  private isMouse(event: PointerEvent): boolean {
    return event.pointerType === 'mouse';
  }

  private static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }
}
