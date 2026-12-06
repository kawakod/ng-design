import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import {
  KwButton,
  KwFormField,
  KwHint,
  KwIcon,
  KwInput,
  KwInputGroup,
  KwLabel,
  provideKwErrorMessages,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { INPUT_GROUP_I18N } from './input-group.i18n';

@Component({
  selector: 'app-input-group-page',
  imports: [
    FormField,
    KwButton,
    KwFormField,
    KwHint,
    KwIcon,
    KwInput,
    KwInputGroup,
    KwLabel,
    ReactiveFormsModule,
  ],
  templateUrl: './input-group.html',
  styleUrl: './input-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      'eye-off':
        '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M2 2l20 20"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    }),
    provideKwErrorMessages({
      required: 'This field is required.',
      default: 'Invalid value.',
    }),
  ],
})
export class InputGroupPage {
  protected readonly t = inject(I18n).pick(INPUT_GROUP_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  protected readonly showPassword = signal(false);
  protected readonly search = signal('');

  protected readonly amountControl = new FormControl('', [Validators.required]);

  protected readonly signalModel = signal({ amount: '' });
  protected readonly signalForm = form(this.signalModel, (p) => {
    required(p.amount);
  });

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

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
