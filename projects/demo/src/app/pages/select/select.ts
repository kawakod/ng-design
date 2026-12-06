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
  KwInput,
  KwLabel,
  KwSelect,
  provideKwErrorMessages,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { SELECT_I18N } from './select.i18n';

@Component({
  selector: 'app-select-page',
  imports: [
    FormField,
    KwButton,
    KwFormField,
    KwHint,
    KwInput,
    KwLabel,
    KwSelect,
    ReactiveFormsModule,
  ],
  templateUrl: './select.html',
  styleUrl: './select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwErrorMessages({
      required: 'Select a role.',
      default: 'Invalid value.',
    }),
  ],
})
export class SelectPage {
  protected readonly t = inject(I18n).pick(SELECT_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  /** Valores das opções; o rótulo exibido vem de `t().profiles`. */
  protected readonly profiles = ['admin', 'editor', 'viewer'] as const;

  protected readonly roleControl = new FormControl('', [Validators.required]);

  protected readonly signalModel = signal({ profile: '' });
  protected readonly signalForm = form(this.signalModel, (p) => {
    required(p.profile);
  });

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
