import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwTabs } from './tabs';

/**
 * Aba de `kw-tabs`: `a[kw-tab]` ou `button[kw-tab]`.
 *
 * - Em `<nav kw-tabs>`, o `<a kw-tab>` é um link; `active` expõe `aria-current="page"`.
 * - Em `<kw-tabs>` ou `<div kw-tabs>`, o `<button kw-tab value>` vira `role="tab"`, com
 *   `aria-selected`, roving tabindex e `aria-controls` quando há painel com o mesmo `value`.
 *   `disabled` usa `aria-disabled="true"` sem `disabled` nativo e bloqueia o clique.
 * - Fora de um `kw-tabs`, o `<button kw-tab>` é um botão comum.
 *
 * Em `<button>`, assume `type="button"` se o consumidor não informar outro.
 */
@Component({
  selector: 'a[kw-tab], button[kw-tab]',
  template: '<ng-content />',
  styleUrl: './tab.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-tab',
    '[class.kw-tab--active]': 'isActive()',
    '[attr.type]': 'type',
    '[attr.role]': 'isTab ? "tab" : null',
    '[attr.id]': 'isTab ? id : initialId',
    '[attr.aria-selected]': 'isTab ? (selected() ? "true" : "false") : null',
    '[attr.tabindex]': 'isTab ? (selected() ? 0 : -1) : initialTabindex',
    '[attr.aria-controls]': 'isTab ? tabs?.panelId(value()) : null',
    '[attr.aria-current]': 'ariaCurrent()',
    // O `disabled` nativo tiraria a aba do foco: o host sempre o remove e usa `aria-disabled`.
    '[attr.disabled]': 'null',
    '[attr.aria-disabled]': 'disabled() ? "true" : initialAriaDisabled',
    '(click)': 'onClick()',
  },
})
export class KwTab {
  /** Indica o link ativo (modo navegação). No modo tablist, a seleção vem do `value`. */
  readonly active = input(false, { transform: booleanAttribute });

  /** Valor da aba no modo tablist, comparado ao `[(value)]` do `kw-tabs` e ao do painel. */
  readonly value = input<string>();

  /** Desabilita a aba, que continua anunciada como indisponível e é pulada pelas setas. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly tabs = inject(KwTabs, { optional: true });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isLink = this.host.tagName === 'A';
  private readonly hostType = inject(new HostAttributeToken('type'), { optional: true });

  protected readonly initialId = inject(new HostAttributeToken('id'), { optional: true });
  protected readonly initialTabindex = inject(new HostAttributeToken('tabindex'), {
    optional: true,
  });
  protected readonly initialAriaDisabled = inject(new HostAttributeToken('aria-disabled'), {
    optional: true,
  });

  protected readonly type = this.isLink ? null : (this.hostType ?? 'button');

  /**
   * Tem papel de `tab`: `<button kw-tab>` dentro de um `kw-tabs` fora de `<nav>`.
   *
   * @internal Lido pelo `KwTabs`.
   */
  readonly isTab = !this.isLink && !!this.tabs && !this.tabs.isNav;

  /**
   * Id do host no modo tablist: o do consumidor ou um gerado, estável na hidratação.
   *
   * @internal Lido pelo `KwTabs` para o `aria-labelledby` do painel.
   */
  readonly id = this.initialId ?? inject(KwIdGenerator).getId('kw-tab');

  /** @internal Elemento do host, usado pelo `KwTabs` no teclado. */
  readonly element = this.host;

  /**
   * Bloqueada por `disabled` ou por `aria-disabled="true"` estático.
   *
   * @internal Lido pelo `KwTabs`.
   */
  readonly blocked = computed(() => this.disabled() || this.initialAriaDisabled === 'true');

  protected readonly selected = computed(
    () => this.isTab && this.tabs!.selectedValue() === this.value(),
  );

  protected readonly isActive = computed(() => (this.isTab ? this.selected() : this.active()));

  protected readonly ariaCurrent = computed(() => (this.isLink && this.active() ? 'page' : null));

  constructor() {
    // Listener manual: precisa da fase de captura para agir antes dos handlers do consumidor (e do
    // `(click)` do host, que selecionaria a aba), o que o `(click)` do `host` não faz.
    const blockClick = (event: Event) => {
      if (!this.blocked()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    this.host.addEventListener('click', blockClick, { capture: true });

    inject(DestroyRef).onDestroy(() =>
      this.host.removeEventListener('click', blockClick, { capture: true }),
    );

    if (isDevMode()) this.warnMisuse();
  }

  /** @internal Foca a aba (teclado do `KwTabs`). */
  focus(): void {
    this.host.focus();
  }

  protected onClick(): void {
    if (this.isTab) this.tabs!.select(this.value());
  }

  /** Avisos em dev: botão no modo navegação e aba sem `value` no modo tablist. */
  private warnMisuse(): void {
    if (!this.isLink && this.tabs?.isNav) {
      console.warn(
        '[KwTab] `<button kw-tab>` dentro de `<nav kw-tabs>`: o modo navegação usa `<a kw-tab>`. ' +
          'Para alternar conteúdo, use `<div kw-tabs>` com `value` e `[kw-tab-panel]`.',
        this.host,
      );
    }

    if (!this.isTab) return;

    let warned = false;
    effect(() => {
      if (warned || this.value() !== undefined) return;
      warned = true;
      console.warn(
        '[KwTab] Aba sem `value` no modo tablist. Informe `value` em cada aba.',
        this.host,
      );
    });
  }
}
