import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { KwAlert, KwButton, KwColor, KwIcon, provideKwIcons } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { ALERT_I18N } from './alert.i18n';

@Component({
  selector: 'app-alert-page',
  imports: [KwAlert, KwButton, KwIcon],
  providers: [
    provideKwIcons({
      info: '<circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />',
      'alert-triangle':
        '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4M12 17h.01" />',
      'check-circle': '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
      'x-circle': '<circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" />',
      close: '<path d="M18 6 6 18M6 6l12 12" />',
    }),
  ],
  templateUrl: './alert.html',
  styleUrl: './alert.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertPage {
  protected readonly t = inject(I18n).pick(ALERT_I18N);

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  protected readonly showDynamic = signal(false);
  protected readonly showAction = signal(true);

  private readonly showActionButton = viewChild<ElementRef<HTMLButtonElement>>('showActionButton');

  protected dismissAction(): void {
    this.showAction.set(false);
    // O botão de fechar sai do DOM: devolve o foco ao botão que reabre o alert.
    queueMicrotask(() => this.showActionButton()?.nativeElement.focus());
  }
}
