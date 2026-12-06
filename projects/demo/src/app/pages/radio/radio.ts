import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { KwButton, KwColor, KwRadio } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { RADIO_I18N } from './radio.i18n';

@Component({
  selector: 'app-radio-page',
  imports: [FormField, KwButton, KwRadio, ReactiveFormsModule, RouterLink],
  templateUrl: './radio.html',
  styleUrl: './radio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioPage {
  protected readonly t = inject(I18n).pick(RADIO_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  protected readonly colors: readonly KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  protected readonly sizes = ['sm', 'md', 'lg'] as const;

  // Reactive forms: os três radios compartilham o mesmo controle.
  protected readonly shipping = new FormControl('standard', { nonNullable: true });

  // Signal Forms: `[formField]` nos três radios, com `value` estático em cada um.
  protected readonly planModel = signal({ plan: 'free' });
  protected readonly planForm = form(this.planModel);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dark()) delete this.document.documentElement.dataset['theme'];
    });
  }

  protected toggleTheme(): void {
    this.dark.update((value) => !value);
    if (this.dark()) {
      this.document.documentElement.dataset['theme'] = 'dark';
    } else {
      delete this.document.documentElement.dataset['theme'];
    }
  }
}
