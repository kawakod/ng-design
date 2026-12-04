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

import { KwButtonVariant } from './types/button.types';
import { KwColor } from '../../../core/theme/types/kw-color';
import { KwSpinner } from '../spinner/spinner';

@Component({
  selector: 'button[kw-button], a[kw-button]',
  templateUrl: './button.html',
  styleUrl: './button.css',
  imports: [KwSpinner],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-button',
    '[class]': '`kw-button--${color()} kw-button--${variant()}`',
    '[class.kw-button--custom]': 'custom()',
    '[class.kw-button--icon-only]': 'iconOnly()',
    '[class.kw-button--rounded]': 'rounded()',
    '[class.kw-button--loading]': 'loading()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
    '[attr.disabled]': 'nativeDisabled() ? "" : null',
    '[attr.aria-disabled]': 'blocked() && !nativeDisabled() ? "true" : initialAriaDisabled',
  },
})
export class KwButton {
  readonly color = input<KwColor>('primary');
  readonly variant = input<KwButtonVariant>('solid');
  readonly custom = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly rounded = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingText = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly disabledInteractive = input(false, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly isAnchor = this.host.tagName === 'A';

  protected readonly initialAriaDisabled = inject(new HostAttributeToken('aria-disabled'), {
    optional: true,
  });

  protected readonly hasLoadingText = computed(() => !!this.loadingText()?.trim());
  protected readonly nativeDisabled = computed(
    () => !this.isAnchor && this.disabled() && !this.disabledInteractive(),
  );
  protected readonly blocked = computed(
    () => this.loading() || this.disabled() || this.initialAriaDisabled === 'true',
  );

  constructor() {
    // Listener manual: precisa da fase de captura para agir antes dos handlers do consumidor,
    // o que o `(click)` do `host` não faz.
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
}
