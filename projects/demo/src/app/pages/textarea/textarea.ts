import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, maxLength } from '@angular/forms/signals';
import {
  KwButton,
  KwError,
  KwFormField,
  KwHint,
  KwLabel,
  KwTextarea,
  provideKwErrorMessages,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { TEXTAREA_I18N } from './textarea.i18n';

@Component({
  selector: 'app-textarea-page',
  imports: [
    FormField,
    KwButton,
    KwError,
    KwFormField,
    KwHint,
    KwLabel,
    KwTextarea,
    ReactiveFormsModule,
  ],
  templateUrl: './textarea.html',
  styleUrl: './textarea.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwErrorMessages({
      required: 'This field is required.',
      minlength: ({ requiredLength }) => `Use at least ${requiredLength} characters.`,
      default: 'Invalid value.',
    }),
  ],
})
export class TextareaPage {
  protected readonly t = inject(I18n).pick(TEXTAREA_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  // Signal Forms: contador de caracteres com maxLength.
  protected readonly profileModel = signal({ bio: '' });
  protected readonly profileForm = form(this.profileModel, (p) => {
    maxLength(p.bio, 200);
  });

  // Reactive forms: mensagens automáticas pelo provider.
  protected readonly message = new FormControl('', [Validators.required, Validators.minLength(10)]);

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
