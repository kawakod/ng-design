import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
} from '@angular/core';

import { KwButtonSize, KwButtonVariant } from './types/button.types';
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
    '[class]': '`kw-button--${color()} kw-button--${variant()} kw-button--${size()}`',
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
  /** `sm`, `md` ou `lg`. Com `iconOnly`, define o quadrado (32, 40 ou 48px) e o ícone (16, 20 ou 24px). */
  readonly size = input<KwButtonSize>('md');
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

  private warnedMissingName = false;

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

    // Botão só com ícone precisa de nome acessível. Em dev, avisa uma vez por botão quando não há
    // `aria-label`, `aria-labelledby`, texto visível nem `<kw-icon label>` dentro dele.
    afterRenderEffect(() => {
      if (!isDevMode() || !this.iconOnly() || this.warnedMissingName) return;
      if (this.hasAccessibleName()) return;

      this.warnedMissingName = true;
      console.warn(
        '[KwButton] `iconOnly` sem nome acessível. Informe `aria-label` no botão ou `label` no `<kw-icon>`.',
        this.host,
      );
    });

    inject(DestroyRef).onDestroy(() =>
      this.host.removeEventListener('click', blockClick, { capture: true }),
    );
  }

  private hasAccessibleName(): boolean {
    if (this.host.getAttribute('aria-label')?.trim()) return true;
    if (this.host.getAttribute('aria-labelledby')?.trim()) return true;

    const content = this.host.querySelector('.kw-button__content');
    if (content?.textContent?.trim()) return true;
    return !!content?.querySelector('[role="img"][aria-label]');
  }
}
