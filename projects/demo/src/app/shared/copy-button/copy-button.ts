import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { I18n } from '../../core/i18n/i18n';
import { COPY_BUTTON_I18N } from './copy-button.i18n';

/** Botão que copia `appCopyButton` para a área de transferência e mostra "Copied" por 1,5 s. */
@Component({
  selector: 'button[appCopyButton]',
  templateUrl: './copy-button.html',
  styleUrl: './copy-button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[attr.aria-label]': 'copied() ? t().copied : accessibleLabel()',
    '(click)': 'copy()',
  },
})
export class CopyButton {
  private static readonly RESET_MS = 1500;

  /** Texto copiado. */
  readonly appCopyButton = input.required<string>();
  /** Nome acessível do botão. Deve começar com o texto visível ("Copy" ou "Copiar"). */
  readonly label = input<string>();

  protected readonly t = inject(I18n).pick(COPY_BUTTON_I18N);
  protected readonly accessibleLabel = computed(() => this.label() ?? this.t().copy);
  protected readonly copied = signal(false);

  private resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.appCopyButton());
    } catch {
      return;
    }

    this.copied.set(true);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copied.set(false), CopyButton.RESET_MS);
  }
}
