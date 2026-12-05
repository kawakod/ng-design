import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';

import { KwColor } from '../../../core/theme/types/kw-color';

/**
 * Item de `kw-menu`: `button[kw-menu-item]` ou `a[kw-menu-item]`. Ao ser acionado, fecha o menu
 * que o contém. `color` aplica a cor de intenção (ex.: `danger` para uma ação destrutiva); o ícone
 * vai no slot `kw-icon`, à esquerda. `active` marca o item atual: `aria-current="page"` em `<a>` e
 * `aria-current="true"` em `<button>`. `disabled` usa `aria-disabled="true"` sem `disabled`
 * nativo, para o item continuar alcançável pelas setas (APG), e bloqueia o clique.
 */
@Component({
  selector: 'button[kw-menu-item], a[kw-menu-item]',
  template: `
    <span class="kw-menu-item__icon"><ng-content select="kw-icon" /></span>
    <span class="kw-menu-item__label"><ng-content /></span>
  `,
  styleUrl: './menu-item.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-menu-item',
    role: 'menuitem',
    tabindex: '-1',
    '[class]': 'colorClass()',
    '[class.kw-menu-item--active]': 'active()',
    '[attr.aria-current]': 'ariaCurrent()',
    // O `disabled` nativo tiraria o item do foco e travaria as setas: o host sempre o remove.
    '[attr.disabled]': 'null',
    '[attr.aria-disabled]': 'disabled() ? "true" : initialAriaDisabled',
    '(click)': 'onClick()',
  },
})
export class KwMenuItem {
  readonly color = input<KwColor | null>(null);

  /** Indica o item atual. */
  readonly active = input(false, { transform: booleanAttribute });

  /** Desabilita o item, que continua focável e anunciado como indisponível. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isAnchor = this.host.tagName === 'A';

  protected readonly initialAriaDisabled = inject(new HostAttributeToken('aria-disabled'), {
    optional: true,
  });

  protected readonly colorClass = computed(() => {
    const color = this.color();
    return color ? `kw-menu-item--${color}` : '';
  });

  protected readonly ariaCurrent = computed(() => {
    if (!this.active()) return null;
    return this.isAnchor ? 'page' : 'true';
  });

  private readonly blocked = computed(() => this.disabled() || this.initialAriaDisabled === 'true');

  constructor() {
    // Listener manual: precisa da fase de captura para agir antes dos handlers do consumidor (e do
    // `(click)` do host, que fecharia o menu), o que o `(click)` do `host` não faz.
    const blockClick = (event: Event) => {
      if (!this.blocked()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    this.host.addEventListener('click', blockClick, { capture: true });

    inject(DestroyRef).onDestroy(() =>
      this.host.removeEventListener('click', blockClick, { capture: true }),
    );
  }

  protected onClick(): void {
    this.host.closest<HTMLElement>('[popover]')?.hidePopover();
  }
}
