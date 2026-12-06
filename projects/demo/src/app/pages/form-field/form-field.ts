import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  FormField,
  FormRoot,
  email,
  form,
  maxLength,
  minLength,
  pattern,
  readonly,
  required,
} from '@angular/forms/signals';
import {
  KwButton,
  KwError,
  KwFormField,
  KwHint,
  KwInput,
  KwLabel,
  provideKwErrorMessages,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { FORM_FIELD_I18N } from './form-field.i18n';

@Component({
  selector: 'app-form-field-page',
  imports: [
    FormField,
    FormRoot,
    KwButton,
    KwError,
    KwFormField,
    KwHint,
    KwInput,
    KwLabel,
    ReactiveFormsModule,
  ],
  templateUrl: './form-field.html',
  styleUrl: './form-field.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwErrorMessages({
      required: 'This field is required.',
      email: 'Enter a valid email.',
      minlength: ({ requiredLength }) => `Use at least ${requiredLength} characters.`,
      maxlength: ({ requiredLength }) => `Use at most ${requiredLength} characters.`,
      default: 'Invalid value.',
    }),
  ],
})
export class FormFieldPage {
  protected readonly t = inject(I18n).pick(FORM_FIELD_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  // Signal Forms: mensagens vindas do próprio schema (`message`), sem passar pelo provider.
  protected readonly signupModel = signal({ name: '', email: '' });
  protected readonly signupSent = signal(false);
  protected readonly signupForm = form(
    this.signupModel,
    (p) => {
      // Mensagem como função: é lida na hora de exibir e acompanha o idioma.
      required(p.name, { message: () => this.t().enterName });
      maxLength(p.name, 40);
      required(p.email, { message: () => this.t().enterEmail });
      email(p.email, { message: () => this.t().invalidEmail });
    },
    {
      submission: {
        action: async () => {
          this.signupSent.set(true);
        },
      },
    },
  );

  // Reactive forms: o erro aparece também depois do submit, com mensagens do provider.
  protected readonly profile = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
  });
  protected readonly profileSent = signal(false);

  // Obrigatório nos três modos.
  protected readonly requiredControl = new FormControl('', [Validators.required]);
  protected readonly requiredModel = signal({ name: '' });
  protected readonly requiredForm = form(this.requiredModel, (p) => {
    required(p.name);
  });

  // Erro projetado com `kw-error`, que suprime o automático.
  protected readonly codeModel = signal({ code: '' });
  protected readonly codeForm = form(this.codeModel, (p) => {
    required(p.code);
    pattern(p.code, /^[A-Z]{3}$/);
  });

  // Erro automático pelo provider.
  protected readonly autoControl = new FormControl('', [
    Validators.required,
    Validators.minLength(3),
  ]);

  // Somente leitura pelo Signal Forms.
  protected readonly accountModel = signal({ id: 'ACC-2048' });
  protected readonly accountForm = form(this.accountModel, (p) => {
    readonly(p.id);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dark()) delete this.document.documentElement.dataset['theme'];
    });
  }

  protected hasKind(errors: readonly { kind: string }[], kind: string): boolean {
    return errors.some((error) => error.kind === kind);
  }

  protected saveProfile(): void {
    this.profileSent.set(this.profile.valid);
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
