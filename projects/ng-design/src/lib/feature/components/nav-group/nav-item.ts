import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';

import { KwNavGroup } from './nav-group';

/**
 * Item de navegação: `a[kw-nav-item]` (link, com o `routerLink` do app) ou `button[kw-nav-item]`.
 * `active` marca o item atual: `aria-current="page"` em `<a>` e `aria-current="true"` em
 * `<button>`; o visual soma fundo, peso e uma barra no início. O ícone (`kw-icon`) vai à esquerda
 * e `[kw-nav-item-end]` (contagem ou ação) à direita. Em `compact`, ou dentro de um `kw-nav-group`
 * compacto, só o ícone aparece; o rótulo segue no texto acessível.
 */
@Component({
  selector: 'a[kw-nav-item], button[kw-nav-item]',
  template: `
    <span class="kw-nav-item__icon"><ng-content select="kw-icon" /></span>
    <span class="kw-nav-item__label" [class.kw-nav-item__label--sr]="isCompact()"
      ><ng-content
    /></span>
    <span class="kw-nav-item__end"><ng-content select="[kw-nav-item-end]" /></span>
  `,
  styleUrl: './nav-item.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-nav-item',
    '[class.kw-nav-item--active]': 'active()',
    '[class.kw-nav-item--compact]': 'isCompact()',
    '[attr.aria-current]': 'ariaCurrent()',
    '[attr.type]': 'type',
  },
})
export class KwNavItem {
  /** Indica o item atual. */
  readonly active = input(false, { transform: booleanAttribute });

  /** Só ícone, mesmo fora de um `kw-nav-group` compacto. */
  readonly compact = input(false, { transform: booleanAttribute });

  private readonly group = inject(KwNavGroup, { optional: true });
  private readonly isLink =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A';
  private readonly hostType = inject(new HostAttributeToken('type'), { optional: true });

  protected readonly type = this.isLink ? null : (this.hostType ?? 'button');

  protected readonly isCompact = computed(() => this.compact() || this.group?.compact() === true);

  protected readonly ariaCurrent = computed(() => {
    if (!this.active()) return null;
    return this.isLink ? 'page' : 'true';
  });
}
