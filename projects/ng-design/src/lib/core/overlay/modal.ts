import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';

import { KwScrollLock } from './scroll-lock';
import { KwModalCloseAttempt } from './types/modal.types';

/**
 * Base interna de `kw-dialog` e `kw-drawer`: dirige um `<dialog>` nativo aberto por `showModal()`.
 *
 * - Abre e fecha só no cliente, depois da renderização (no SSR o `<dialog>` sai fechado).
 * - Ao abrir, foca o primeiro `[autofocus]`, o primeiro focável visível ou o próprio `<dialog>`.
 * - Prende o foco (Tab e Shift+Tab dão a volta) e trava a rolagem da página pelo `KwScrollLock`.
 * - Esc e clique no véu fecham, ou emitem `closeBlocked` quando a opção correspondente está
 *   desligada. O Esc é barrado já no `keydown`, para o Close Watcher do navegador não fechar no
 *   segundo toque seguido.
 * - O evento nativo `close` é o ponto único de saída: libera a trava, devolve o foco, mantém
 *   `open` em `false` e emite `closed`.
 *
 * O host é sempre o `<dialog>` interno das cascas, nunca um elemento do consumidor.
 */
@Directive({
  selector: 'dialog[kwModal]',
  host: {
    '(cancel)': 'onCancel($event)',
    '(close)': 'onClose()',
    '(keydown)': 'onKeydown($event)',
    '(pointerdown)': 'onPointerDown($event)',
    '(click)': 'onClick($event)',
  },
})
export class KwModal {
  /** Elementos que recebem foco pelo teclado. O filtro de visibilidade e `[inert]` vem depois. */
  private static readonly FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'summary',
    '[contenteditable=""]',
    '[contenteditable="true"]',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  /** Estado aberto; `[(open)]` sincroniza nos dois sentidos. */
  readonly open = model(false);

  /** Clique no véu fecha. Desligado, emite `closeBlocked('backdrop')`. */
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });

  /** Esc fecha. Desligado, emite `closeBlocked('escape')`. */
  readonly closeOnEscape = input(true, { transform: booleanAttribute });

  /** Emitido uma vez por fechamento efetivo, qualquer que seja o motivo. */
  readonly closed = output<void>();

  /** Emitido quando Esc ou o clique no véu são barrados pelas opções acima. */
  readonly closeBlocked = output<KwModalCloseAttempt>();

  private readonly dialog: HTMLDialogElement =
    inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly scrollLock = inject(KwScrollLock);

  /** Elemento com o foco antes de abrir, para onde o foco volta ao fechar. */
  private previousFocus: HTMLElement | null = null;

  /** Esta instância segura uma trava de rolagem (evita adquirir ou liberar duas vezes). */
  private locked = false;

  /** O gesto atual começou com `pointerdown` no véu. */
  private pointerDownOnBackdrop = false;

  private destroyed = false;

  constructor() {
    // Só no cliente e depois da renderização: no prerender o `<dialog>` sai fechado e, com
    // `open=true`, abre depois da hidratação.
    afterRenderEffect(() => {
      const open = this.open();
      untracked(() => (open ? this.show() : this.hide()));
    });

    // Destruído aberto: libera a trava e devolve o foco, sem `closed` (o componente deixou de existir).
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.releaseLock();
      this.restoreFocus();
    });
  }

  /** Esc (ou outro pedido de fechamento do navegador). O fechamento sai sempre por `open`. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    if (this.closeOnEscape()) this.open.set(false);
  }

  /** Ponto único de saída: roda em qualquer fechamento nativo do `<dialog>`. */
  protected onClose(): void {
    if (this.destroyed) return;

    this.releaseLock();
    this.restoreFocus();
    if (this.open()) this.open.set(false);
    this.closed.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || !this.isOwnEvent(event)) return;

    if (event.key === 'Tab') this.trapFocus(event);
    else if (event.key === 'Escape') this.blockEscape(event);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerDownOnBackdrop = this.isBackdropEvent(event);
  }

  /**
   * Clique no véu: o gesto começa e termina fora do painel. Cliques gerados pelo teclado
   * (`detail === 0`) não contam.
   */
  protected onClick(event: MouseEvent): void {
    const startedOnBackdrop = this.pointerDownOnBackdrop;
    this.pointerDownOnBackdrop = false;

    if (event.detail === 0 || !startedOnBackdrop || !this.isBackdropEvent(event)) return;

    if (this.closeOnBackdrop()) this.open.set(false);
    else this.closeBlocked.emit('backdrop');
  }

  private show(): void {
    if (this.dialog.open) return;

    const active = this.document.activeElement;
    this.previousFocus = active instanceof HTMLElement ? active : null;

    this.acquireLock();
    this.dialog.showModal();
    this.initialFocusTarget().focus();
  }

  private hide(): void {
    if (this.dialog.open) this.dialog.close();
  }

  /** `[autofocus]` primeiro (o consumidor escolhe o alvo), depois o primeiro focável, depois o painel. */
  private initialFocusTarget(): HTMLElement {
    const autofocus = Array.from(this.dialog.querySelectorAll<HTMLElement>('[autofocus]')).find(
      (element) => this.isAvailable(element),
    );

    return autofocus ?? this.focusables()[0] ?? this.dialog;
  }

  /** Tab e Shift+Tab dão a volta entre os focáveis; foco fora deles volta para dentro. */
  private trapFocus(event: KeyboardEvent): void {
    const focusables = this.focusables();
    if (focusables.length === 0) {
      event.preventDefault();
      this.dialog.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement;
    const inside = active !== this.dialog && !!active && this.dialog.contains(active);

    if (!inside || (event.shiftKey && active === first) || (!event.shiftKey && active === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  /**
   * Com `closeOnEscape` desligado, barra o Esc no `keydown`: assim o pedido de fechamento nem
   * nasce. O Esc dentro de um popover aberto (ex.: `kw-menu`) é dele e passa direto.
   */
  private blockEscape(event: KeyboardEvent): void {
    if (this.closeOnEscape() || this.isInsideOpenPopover(event.target)) return;

    event.preventDefault();
    this.closeBlocked.emit('escape');
  }

  private isInsideOpenPopover(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    try {
      return !!target.closest(':popover-open');
    } catch {
      // Navegador sem Popover API: o seletor é inválido e não há popover aberto.
      return false;
    }
  }

  /** Ignora eventos que vêm de um `<dialog>` aninhado: cada modal cuida dos seus. */
  private isOwnEvent(event: Event): boolean {
    const target = event.target;
    return target instanceof Element && target.closest('dialog') === this.dialog;
  }

  /**
   * O véu (`::backdrop`) pertence ao `<dialog>`: o alvo é o próprio `<dialog>` e as coordenadas
   * caem fora do retângulo do painel. Um clique no padding do painel tem o mesmo alvo, mas cai dentro.
   */
  private isBackdropEvent(event: MouseEvent): boolean {
    if (event.target !== this.dialog) return false;

    const rect = this.dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  private focusables(): HTMLElement[] {
    return Array.from(this.dialog.querySelectorAll<HTMLElement>(KwModal.FOCUSABLE)).filter(
      (element) => this.isAvailable(element),
    );
  }

  /** Tem caixa (está visível) e não está dentro de `[inert]`. */
  private isAvailable(element: HTMLElement): boolean {
    return element.getClientRects().length > 0 && !element.closest('[inert]');
  }

  /** O foco volta à origem só se ela existe e o foco está no painel ou se perdeu no `body`. */
  private restoreFocus(): void {
    const target = this.previousFocus;
    this.previousFocus = null;
    if (!target?.isConnected) return;

    const active = this.document.activeElement;
    if (!active || active === this.document.body || this.dialog.contains(active)) target.focus();
  }

  private acquireLock(): void {
    if (this.locked) return;
    this.locked = true;
    this.scrollLock.acquire();
  }

  private releaseLock(): void {
    if (!this.locked) return;
    this.locked = false;
    this.scrollLock.release();
  }
}
