import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

import { KwMenu } from './menu';
import { KwMenuPosition } from './types/menu.types';

/**
 * Gatilho de `kw-menu`: `button[kwMenuTriggerFor]`. Abre e fecha o painel, sincroniza
 * `aria-expanded`, devolve o foco ao gatilho ao fechar e posiciona o painel sob (ou sobre) o botão,
 * ou ao lado dele nas posições `right-*`. Com `kwMenuOpenOnHover`, o ponteiro do mouse sobre o
 * gatilho também abre o menu, que fecha pouco depois de o ponteiro sair do gatilho e do painel.
 *
 * Os listeners do painel são ligados depois da renderização, só no cliente, e acompanham a troca
 * de `kwMenuTriggerFor`; os de rolagem e redimensionamento da janela só existem com o menu aberto.
 */
@Directive({
  selector: 'button[kwMenuTriggerFor]',
  host: {
    class: 'kw-menu-trigger',
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'expanded() ? "true" : "false"',
    '[attr.aria-controls]': 'kwMenuTriggerFor().menuId',
    '(click)': 'onClick()',
    '(pointerdown)': 'onPointerDown()',
    '(keydown)': 'onKeydown($event)',
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave($event)',
  },
})
export class KwMenuTrigger {
  /** Distância, em px, entre o gatilho e o menu (e entre o menu e a borda da janela). */
  private static readonly GAP = 4;

  /** Espera, em ms, antes de abrir pelo hover (evita abrir ao só passar o ponteiro). */
  private static readonly HOVER_OPEN_DELAY = 80;

  /** Espera, em ms, antes de fechar pelo hover, para o ponteiro chegar ao painel. */
  private static readonly HOVER_CLOSE_DELAY = 200;

  private static nextId = 0;

  /** Menu controlado por este gatilho. Pode ser declarado antes ou depois do gatilho. */
  readonly kwMenuTriggerFor = input.required<KwMenu>();
  readonly kwMenuPosition = input<KwMenuPosition>('bottom-end');

  /** Abre com o ponteiro do mouse sobre o gatilho (toque e caneta seguem só com o clique). */
  readonly kwMenuOpenOnHover = input(false, { transform: booleanAttribute });

  protected readonly expanded = signal(false);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  /** Id gerado para o gatilho quando o consumidor não informa um (nomeia o menu sem cabeçalho). */
  private readonly generatedId = `kw-menu-trigger-${++KwMenuTrigger.nextId}`;

  /** Marca que o painel estava aberto quando o ponteiro foi pressionado no gatilho. */
  private wasOpenOnPress = false;

  /** Temporizador pendente de abrir ou fechar pelo hover. */
  private hoverTimer: ReturnType<typeof setTimeout> | undefined;

  /** Fechamento pelo hover: o foco não volta ao gatilho, porque o usuário só afastou o ponteiro. */
  private closingByHover = false;

  /** Listeners de rolagem e redimensionamento ligados (só com o menu aberto). */
  private viewportBound = false;

  private readonly onPanelPointerEnter = (event: PointerEvent): void => {
    if (this.isHoverPointer(event)) this.clearHoverTimer();
  };

  private readonly onPanelPointerLeave = (event: PointerEvent): void => {
    if (this.isHoverPointer(event)) this.scheduleHoverClose();
  };

  private readonly onToggle = (): void => {
    const isOpen = this.isOpen();
    this.expanded.set(isOpen);
    this.bindViewport(isOpen);
    if (!isOpen && !this.closingByHover) this.restoreFocus();
    this.closingByHover = false;
  };

  private readonly onPanelKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
        this.moveFocus(1);
        break;
      case 'ArrowUp':
        this.moveFocus(-1);
        break;
      case 'Home':
        this.focusItem(0);
        break;
      case 'End':
        this.focusItem(-1);
        break;
      case 'Tab':
        // Tab fecha o menu e segue a navegação a partir do gatilho.
        this.host.focus();
        this.close();
        return;
      case 'ArrowLeft':
        // No menu ao lado, seta para a esquerda volta ao gatilho.
        if (!this.isSide()) return;
        this.host.focus();
        this.close();
        break;
      case ' ': {
        // O `<a>` não reage ao Espaço: aciona o link e impede a rolagem da página.
        const anchor = (event.target as Element | null)?.closest?.('a[kw-menu-item]');
        if (!(anchor instanceof HTMLElement)) return;
        anchor.click();
        break;
      }
      default:
        if (!this.typeahead(event)) return;
    }
    event.preventDefault();
  };

  private readonly reposition = (): void => {
    if (this.isOpen()) this.position();
  };

  private get panel(): HTMLElement {
    return this.kwMenuTriggerFor().panel().nativeElement;
  }

  constructor() {
    // Roda só no cliente, depois de o menu estar renderizado (declarado antes ou depois do gatilho),
    // e de novo quando `kwMenuTriggerFor` muda: a limpeza solta o painel anterior.
    afterRenderEffect((onCleanup) => {
      const menu = this.kwMenuTriggerFor();
      const panel = menu.panel().nativeElement;

      untracked(() => {
        if (!this.host.id) this.host.id = this.generatedId;
        menu.setTrigger(this.host.id);
        this.expanded.set(this.isOpen());
      });

      panel.addEventListener('toggle', this.onToggle);
      panel.addEventListener('keydown', this.onPanelKeydown);
      panel.addEventListener('pointerenter', this.onPanelPointerEnter);
      panel.addEventListener('pointerleave', this.onPanelPointerLeave);

      onCleanup(() => {
        panel.removeEventListener('toggle', this.onToggle);
        panel.removeEventListener('keydown', this.onPanelKeydown);
        panel.removeEventListener('pointerenter', this.onPanelPointerEnter);
        panel.removeEventListener('pointerleave', this.onPanelPointerLeave);
        this.bindViewport(false);
        this.clearHoverTimer();
        untracked(() => menu.setTrigger(null));
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.clearHoverTimer();
      this.bindViewport(false);
    });
  }

  /**
   * Clique alterna. Se o ponteiro já tinha fechado o menu (clique fora do popover, que é o
   * gatilho do light dismiss), o clique não reabre.
   */
  protected onClick(): void {
    const wasOpen = this.wasOpenOnPress;
    this.wasOpenOnPress = false;
    this.clearHoverTimer();

    // Com hover, o menu já pode estar aberto pelo ponteiro: o clique leva o foco aos itens.
    if (this.kwMenuOpenOnHover() && this.isOpen()) {
      this.focusItem(0);
      return;
    }

    if (wasOpen) {
      this.close();
      return;
    }

    if (this.isOpen()) this.close();
    else this.open(0);
  }

  protected onPointerDown(): void {
    this.wasOpenOnPress = this.isOpen();
  }

  /** Seta para baixo abre no primeiro item; para cima, no último (APG menu button). */
  protected onKeydown(event: KeyboardEvent): void {
    this.wasOpenOnPress = false;

    let index: number;
    if (event.key === 'ArrowDown' || (event.key === 'ArrowRight' && this.isSide())) index = 0;
    else if (event.key === 'ArrowUp') index = -1;
    else return;

    event.preventDefault();
    this.open(index);
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (!this.kwMenuOpenOnHover() || !this.isHoverPointer(event)) return;

    this.clearHoverTimer();
    if (this.isOpen()) return;

    this.hoverTimer = setTimeout(() => this.open(null), KwMenuTrigger.HOVER_OPEN_DELAY);
  }

  protected onPointerLeave(event: PointerEvent): void {
    if (!this.kwMenuOpenOnHover() || !this.isHoverPointer(event)) return;

    this.scheduleHoverClose();
  }

  /** Abre e, se `focusIndex` não for `null`, foca o item (índice negativo conta do fim). */
  private open(focusIndex: number | null): void {
    if (!this.isOpen()) {
      this.panel.showPopover();
      this.position();
    }

    if (focusIndex !== null) this.focusItem(focusIndex);
  }

  private close(): void {
    if (this.isOpen()) this.panel.hidePopover();
  }

  private isOpen(): boolean {
    return this.panel.matches(':popover-open');
  }

  /** Liga os listeners de rolagem e redimensionamento ao abrir e os solta ao fechar. */
  private bindViewport(bind: boolean): void {
    const view = this.document.defaultView;
    if (!view || bind === this.viewportBound) return;

    this.viewportBound = bind;
    if (bind) {
      view.addEventListener('scroll', this.reposition, { capture: true, passive: true });
      view.addEventListener('resize', this.reposition, { passive: true });
    } else {
      view.removeEventListener('scroll', this.reposition, { capture: true });
      view.removeEventListener('resize', this.reposition);
    }
  }

  /** Foco volta ao gatilho quando estava no painel ou se perdeu (clique em área neutra). */
  private restoreFocus(): void {
    const active = this.document.activeElement;
    if (!active || active === this.document.body || this.panel.contains(active)) {
      this.host.focus();
    }
  }

  /** Fecha depois de um intervalo, a menos que o ponteiro volte ao gatilho ou entre no painel. */
  private scheduleHoverClose(): void {
    if (!this.kwMenuOpenOnHover()) return;

    this.clearHoverTimer();
    this.hoverTimer = setTimeout(() => {
      // Com o foco dentro do painel (teclado), o menu fica aberto.
      if (this.panel.contains(this.document.activeElement) || !this.isOpen()) return;

      this.closingByHover = true;
      this.close();
    }, KwMenuTrigger.HOVER_CLOSE_DELAY);
  }

  private clearHoverTimer(): void {
    if (this.hoverTimer !== undefined) clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
  }

  /** Só o mouse abre pelo hover: no toque, o `pointerenter` vem junto do toque e viraria clique. */
  private isHoverPointer(event: PointerEvent): boolean {
    return event.pointerType === 'mouse';
  }

  private isSide(): boolean {
    return this.kwMenuPosition().startsWith('right');
  }

  /** Posiciona conforme `kwMenuPosition`: abaixo do gatilho ou ao lado dele. */
  private position(): void {
    if (this.isSide()) {
      this.positionSide();
      return;
    }

    const gap = KwMenuTrigger.GAP;
    const anchor = this.host.getBoundingClientRect();
    const panel = this.panel;
    const { width, height } = panel.getBoundingClientRect();
    const viewportWidth = this.document.documentElement.clientWidth;
    const viewportHeight = this.document.documentElement.clientHeight;

    const below = anchor.bottom + gap;
    const above = anchor.top - gap - height;
    const top = below + height > viewportHeight && above >= 0 ? above : below;

    const aligned = this.kwMenuPosition() === 'bottom-start' ? anchor.left : anchor.right - width;
    const left = Math.max(gap, Math.min(aligned, viewportWidth - width - gap));

    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  /**
   * Posiciona à direita do gatilho, alinhado ao topo (`right-start`) ou à base (`right-end`). Se não
   * couber à direita, abre à esquerda; na vertical, fica sempre dentro da janela.
   */
  private positionSide(): void {
    const gap = KwMenuTrigger.GAP;
    const anchor = this.host.getBoundingClientRect();
    const panel = this.panel;
    const { width, height } = panel.getBoundingClientRect();
    const viewportWidth = this.document.documentElement.clientWidth;
    const viewportHeight = this.document.documentElement.clientHeight;

    const right = anchor.right + gap;
    const leftSide = anchor.left - gap - width;
    const left = right + width > viewportWidth && leftSide >= 0 ? leftSide : right;

    const aligned = this.kwMenuPosition() === 'right-end' ? anchor.bottom - height : anchor.top;
    const top = Math.max(gap, Math.min(aligned, viewportHeight - height - gap));

    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  private moveFocus(step: 1 | -1): void {
    const items = this.items();
    if (!items.length) return;

    const current = items.indexOf(this.document.activeElement as HTMLElement);
    const next =
      current === -1
        ? step > 0
          ? 0
          : items.length - 1
        : (current + step + items.length) % items.length;
    items[next].focus();
  }

  /** Foca o item pelo índice; índice negativo conta a partir do fim. */
  private focusItem(index: number): void {
    const items = this.items();
    const target = index < 0 ? items.at(index) : items[index];
    target?.focus();
  }

  /**
   * Uma letra (sem Ctrl, Alt ou Meta) leva ao próximo item, em ciclo a partir do atual, cujo texto
   * começa com ela. Devolve `true` quando a tecla foi tratada como typeahead.
   */
  private typeahead(event: KeyboardEvent): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey) return false;
    if (!event.key.trim()) return false;

    const char = event.key.toLocaleLowerCase();
    const items = this.items();
    const current = items.indexOf(this.document.activeElement as HTMLElement);

    for (let offset = 1; offset <= items.length; offset++) {
      const item = items[(current + offset + items.length) % items.length];
      if (this.itemText(item).startsWith(char)) {
        item.focus();
        return true;
      }
    }
    return true;
  }

  private itemText(item: HTMLElement): string {
    const label = item.querySelector('.kw-menu-item__label') ?? item;
    return (label.textContent ?? '').trim().toLocaleLowerCase();
  }

  private items(): HTMLElement[] {
    return Array.from(this.panel.querySelectorAll<HTMLElement>('[kw-menu-item]'));
  }
}
