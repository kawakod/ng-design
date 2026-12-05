import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
  model,
  signal,
} from '@angular/core';

import { KwTab } from './tab';

/**
 * Contêiner de abas, com dois modos fixados pela tag do host:
 *
 * - `<nav kw-tabs>`: navegação por links (`<a kw-tab [active]>`). `label` nomeia o landmark e cada
 *   link ativo expõe `aria-current="page"`. Sem `role` e sem roving: o Tab passa por cada link.
 * - `<kw-tabs>` ou `<div kw-tabs>`: tablist ARIA (APG Tabs, ativação automática). As abas são
 *   `<button kw-tab value>`, a selecionada vem de `[(value)]` e os painéis são `[kw-tab-panel]`
 *   ligados por `[for]="tabs"` (`#tabs="kwTabs"`). Setas, Home e End movem o foco e a seleção.
 */
@Component({
  selector: 'kw-tabs, nav[kw-tabs], div[kw-tabs]',
  template: '<ng-content />',
  styleUrl: './tabs.css',
  exportAs: 'kwTabs',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-tabs',
    '[attr.role]': 'isNav ? null : "tablist"',
    '[attr.aria-label]': 'label()',
    '[attr.aria-orientation]': 'isNav ? null : "horizontal"',
    '(keydown)': 'onKeydown($event)',
  },
})
export class KwTabs {
  /** Teclas tratadas no tablist. */
  private static readonly KEYS: readonly string[] = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];

  /** Nome acessível: `aria-label` da `<nav>` ou do `role="tablist"`. */
  readonly label = input<string>();

  /**
   * Valor da aba selecionada (modo tablist). Quando não existe aba habilitada com esse valor, a
   * seleção efetiva é a primeira aba habilitada, sem reescrever o model.
   */
  readonly value = model<string | null>(null);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Modo navegação (`<nav kw-tabs>`). Fixo, lido da tag do host.
   *
   * @internal Lido pelo `KwTab`.
   */
  readonly isNav = this.host.tagName === 'NAV';

  private readonly tabs = contentChildren(KwTab, { descendants: true });

  /** Abas com papel de `tab` (só `button[kw-tab]` no modo tablist). */
  private readonly tabItems = computed(() => this.tabs().filter((tab) => tab.isTab));

  /** Painéis registrados, por `value`: id do painel. */
  private readonly panels = signal<ReadonlyMap<string, string>>(new Map());

  /**
   * Valor efetivamente selecionado: `value()` quando a aba existe e está habilitada; senão, o da
   * primeira aba habilitada.
   *
   * @internal Lido pelo `KwTab` e pelo `KwTabPanel`.
   */
  readonly selectedValue = computed<string | null>(() => {
    const enabled = this.tabItems().filter((tab) => !tab.blocked());
    const value = this.value();
    const match = enabled.find((tab) => tab.value() === value);
    return (match ?? enabled[0])?.value() ?? null;
  });

  /**
   * Id da aba com o `value` informado, para o `aria-labelledby` do painel.
   *
   * @internal Chamado pelo `KwTabPanel`.
   */
  tabId(value: string): string | null {
    return this.tabItems().find((tab) => tab.value() === value)?.id ?? null;
  }

  /**
   * Id do painel registrado para o `value`, para o `aria-controls` da aba.
   *
   * @internal Chamado pelo `KwTab`.
   */
  panelId(value: string | undefined): string | null {
    if (value === undefined) return null;
    return this.panels().get(value) ?? null;
  }

  /**
   * Registra o painel de um `value`. Devolve a função que desfaz o registro.
   *
   * @internal Chamado pelo `KwTabPanel`.
   */
  registerPanel(value: string, id: string): () => void {
    this.panels.update((panels) => new Map(panels).set(value, id));

    return () =>
      this.panels.update((panels) => {
        if (panels.get(value) !== id) return panels;
        const next = new Map(panels);
        next.delete(value);
        return next;
      });
  }

  /**
   * Seleciona a aba pelo valor.
   *
   * @internal Chamado pelo `KwTab` no clique.
   */
  select(value: string | undefined): void {
    if (value !== undefined) this.value.set(value);
  }

  /** Teclado do tablist (APG Tabs): setas em ciclo, Home e End, pulando abas desabilitadas. */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.isNav || !KwTabs.KEYS.includes(event.key)) return;

    const tabs = this.tabItems();
    const current = tabs.findIndex((tab) => tab.element === event.target);
    if (current === -1) return;

    let target: KwTab | undefined;
    switch (event.key) {
      case 'Home':
        target = tabs.find((tab) => !tab.blocked());
        break;
      case 'End':
        target = [...tabs].reverse().find((tab) => !tab.blocked());
        break;
      default: {
        const forward = event.key === 'ArrowRight';
        target = this.step(tabs, current, forward !== this.isRtl() ? 1 : -1);
      }
    }

    event.preventDefault();
    if (!target) return;

    target.focus();
    this.select(target.value());
  }

  /** Próxima aba habilitada a partir de `from`, em ciclo, no sentido de `direction`. */
  private step(tabs: readonly KwTab[], from: number, direction: 1 | -1): KwTab | undefined {
    const count = tabs.length;
    for (let offset = 1; offset <= count; offset++) {
      const tab = tabs[(((from + offset * direction) % count) + count) % count];
      if (!tab.blocked()) return tab;
    }
    return undefined;
  }

  /** Direção lida no momento da tecla: em RTL, as setas se invertem. */
  private isRtl(): boolean {
    const view = this.host.ownerDocument.defaultView;
    return view?.getComputedStyle(this.host).direction === 'rtl';
  }
}
