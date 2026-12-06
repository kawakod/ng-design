import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import {
  KwButton,
  KwCheckbox,
  KwChoice,
  KwChoiceGroup,
  KwError,
  KwHint,
  KwIcon,
  KwLegend,
  KwRadio,
  provideKwErrorMessages,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CHOICE_GROUP_I18N } from './choice-group.i18n';

@Component({
  selector: 'app-choice-group-page',
  imports: [
    FormField,
    FormRoot,
    KwButton,
    KwCheckbox,
    KwChoice,
    KwChoiceGroup,
    KwError,
    KwHint,
    KwIcon,
    KwLegend,
    KwRadio,
    ReactiveFormsModule,
  ],
  templateUrl: './choice-group.html',
  styleUrl: './choice-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwErrorMessages({
      required: 'Choose an option.',
      default: 'Invalid value.',
    }),
    provideKwIcons({
      grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
      list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
      columns: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M12 4v16"/>',
    }),
  ],
})
export class ChoiceGroupPage {
  protected readonly t = inject(I18n).pick(CHOICE_GROUP_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  // Reactive forms: `Validators.required` no controle dos radios; mensagem do provider.
  protected readonly access = new FormGroup({
    role: new FormControl('', [Validators.required]),
  });
  protected readonly accessSent = signal(false);

  // Signal Forms: a mensagem do schema tem prioridade sobre o provider.
  protected readonly planModel = signal({ plan: '' });
  protected readonly planSent = signal(false);
  protected readonly planForm = form(
    this.planModel,
    (p) => {
      required(p.plan, { message: () => this.t().planRequired });
    },
    {
      submission: {
        action: async () => {
          this.planSent.set(true);
        },
      },
    },
  );

  // Cartões com o controle oculto, dentro do grupo.
  protected readonly layouts = computed(() => {
    const t = this.t();
    return [
      { value: 'grid', icon: 'grid', label: t.grid },
      { value: 'list', icon: 'list', label: t.list },
      { value: 'columns', icon: 'columns', label: t.columns },
    ] as const;
  });
  protected readonly layout = new FormControl('', [Validators.required]);

  // Checkboxes: a regra "ao menos um" é do app, no FormGroup; o grupo recebe o estado por `valid`.
  protected readonly modules = new FormGroup(
    {
      reports: new FormControl(false, { nonNullable: true }),
      billing: new FormControl(false, { nonNullable: true }),
      inventory: new FormControl(false, { nonNullable: true }),
    },
    { validators: [ChoiceGroupPage.atLeastOne] },
  );
  protected readonly modulesSubmitted = signal(false);
  protected readonly modulesSent = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dark()) delete this.document.documentElement.dataset['theme'];
    });
  }

  /** Estado para o `valid` do grupo: segue o form até haver interação ou submit. */
  protected modulesValid(): boolean | undefined {
    if (!this.modules.touched && !this.modules.dirty && !this.modulesSubmitted()) return undefined;
    return this.modules.valid;
  }

  protected saveAccess(): void {
    this.accessSent.set(this.access.valid);
  }

  protected saveModules(): void {
    this.modulesSubmitted.set(true);
    this.modulesSent.set(this.modules.valid);
  }

  protected toggleTheme(): void {
    this.dark.update((value) => !value);
    if (this.dark()) {
      this.document.documentElement.dataset['theme'] = 'dark';
    } else {
      delete this.document.documentElement.dataset['theme'];
    }
  }

  private static atLeastOne(group: AbstractControl): ValidationErrors | null {
    const values = Object.values((group as FormGroup).getRawValue() as Record<string, boolean>);
    return values.some(Boolean) ? null : { atLeastOne: true };
  }
}
