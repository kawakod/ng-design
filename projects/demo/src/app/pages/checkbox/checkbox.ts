import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import {
  KwButton,
  KwCheckbox,
  KwColor,
  KwFormField,
  KwHint,
  KwLabel,
  provideKwErrorMessages,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CHECKBOX_I18N } from './checkbox.i18n';

@Component({
  selector: 'app-checkbox-page',
  imports: [
    FormField,
    FormRoot,
    KwButton,
    KwCheckbox,
    KwFormField,
    KwHint,
    KwLabel,
    ReactiveFormsModule,
  ],
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwErrorMessages({
      required: 'Accept the terms to continue.',
      default: 'Invalid value.',
    }),
  ],
})
export class CheckboxPage {
  protected readonly t = inject(I18n).pick(CHECKBOX_I18N);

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

  // Select all: o traço aparece quando só parte da lista está marcada.
  protected readonly users = ['Ana Smith', 'Brian Lee', 'Carla Davis'] as const;
  protected readonly selection = signal<ReadonlySet<string>>(new Set());
  protected readonly allSelected = computed(() => this.selection().size === this.users.length);
  protected readonly someSelected = computed(
    () => this.selection().size > 0 && !this.allSelected(),
  );

  // Reactive forms: `requiredTrue` marca o obrigatório e a mensagem vem do provider.
  protected readonly signup = new FormGroup({
    terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });
  protected readonly signupSent = signal(false);

  // Signal Forms: `required` trata `false` como vazio.
  protected readonly consentModel = signal({ terms: false });
  protected readonly consentSent = signal(false);
  protected readonly consentForm = form(
    this.consentModel,
    (p) => {
      required(p.terms, { message: () => this.t().policyRequired });
    },
    {
      submission: {
        action: async () => {
          this.consentSent.set(true);
        },
      },
    },
  );

  protected readonly rows = ['Ana Smith', 'Brian Lee'] as const;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dark()) delete this.document.documentElement.dataset['theme'];
    });
  }

  protected toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selection.set(checked ? new Set(this.users) : new Set());
  }

  protected toggleUser(name: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const next = new Set(this.selection());
    if (checked) next.add(name);
    else next.delete(name);
    this.selection.set(next);
  }

  protected saveSignup(): void {
    this.signupSent.set(this.signup.valid);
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
