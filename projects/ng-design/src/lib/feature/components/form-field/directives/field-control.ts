import {
  AfterContentInit,
  DestroyRef,
  Directive,
  HostAttributeToken,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormGroupDirective,
  NgControl,
  NgForm,
  RequiredValidator,
  Validators,
} from '@angular/forms';
import { FormField } from '@angular/forms/signals';

import { KwNormalizedError } from '../types/error-messages.types';
import { KW_FIELD_CONTROL, KwFieldControlContext } from '../types/field-control.token';
import { KW_FORM_FIELD } from '../types/form-field.token';
import { KwErrorMessagesUtils } from '../utils/error-messages.utils';

/**
 * Integra um controle ao `<kw-form-field>`: lê o estado do `[formField]` (Signal Forms) ou do
 * `NgControl` (reactive e template-driven) e liga `id`, `aria-invalid`, `aria-describedby` e
 * `aria-required` no host.
 *
 * O `KwInput` a aplica por `hostDirectives`. Um controle do próprio app pode aplicá-la direto
 * (`<meu-controle kwFieldControl [formControl]="ctrl">`).
 */
@Directive({
  selector: '[kwFieldControl]',
  providers: [{ provide: KW_FIELD_CONTROL, useExisting: forwardRef(() => KwFieldControl) }],
  host: {
    // Atributo estático: deixa o controle identificável no CSS também quando a diretiva vem por
    // `hostDirectives` (o form-field usa `:has([kwFieldControl]:disabled)`).
    kwFieldControl: '',
    '[attr.id]': 'resolvedId()',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-required]': 'required() ? "true" : null',
  },
})
export class KwFieldControl implements KwFieldControlContext, AfterContentInit {
  /** Força o estado de validação. `false` mostra o erro, `true` força o estado válido. */
  readonly valid = input<boolean | undefined, unknown>(undefined, {
    transform: KwFieldControl.optionalBoolean,
  });

  /** Id do controle. Sem ele, o `<kw-form-field>` gera um. */
  readonly id = input<string>();

  private readonly formField = inject(FormField, { self: true, optional: true });

  private readonly ngControl = this.formField
    ? null
    : inject(NgControl, { self: true, optional: true });

  private readonly parentForm =
    inject(FormGroupDirective, { optional: true }) ?? inject(NgForm, { optional: true });

  private readonly requiredValidator = inject(RequiredValidator, { self: true, optional: true });
  private readonly requiredAttribute = inject(new HostAttributeToken('required'), {
    optional: true,
  });

  private readonly fieldContext = inject(KW_FORM_FIELD, { optional: true });
  private readonly initialDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });

  /** Os getters do `AbstractControl` não são signals; cada evento do controle incrementa isto. */
  private readonly controlVersion = signal(0);
  private readonly destroyRef = inject(DestroyRef);

  readonly invalid = computed(() => {
    const valid = this.valid();
    if (valid !== undefined) return !valid;

    if (this.formField) {
      const state = this.formField.state();
      return state.invalid() && (state.touched() || state.dirty());
    }

    if (this.ngControl) {
      this.controlVersion();
      const interacted =
        this.ngControl.touched || this.ngControl.dirty || !!this.parentForm?.submitted;
      return !!this.ngControl.invalid && !!interacted;
    }

    return false;
  });

  readonly required = computed(() => {
    this.controlVersion();

    if (this.formField) return this.formField.state().required();

    if (this.ngControl?.control?.hasValidator(Validators.required)) return true;

    if (this.requiredValidator) return booleanAttribute(this.requiredValidator.required);

    return this.requiredAttribute !== null;
  });

  readonly resolvedId = computed(() => this.id() ?? this.fieldContext?.generatedInputId ?? null);

  readonly errors = computed<readonly KwNormalizedError[]>(() => {
    if (this.formField) {
      return KwErrorMessagesUtils.normalizeSignalErrors(this.formField.state().errors());
    }

    if (this.ngControl) {
      this.controlVersion();
      return KwErrorMessagesUtils.normalizeReactiveErrors(this.ngControl.errors);
    }

    return [];
  });

  /** Só o `aria-describedby` estático do consumidor é mesclado (o dinâmico perde para o host). */
  protected readonly describedBy = computed(
    () =>
      [this.initialDescribedBy, this.fieldContext?.describedBy()].filter(Boolean).join(' ') || null,
  );

  ngAfterContentInit(): void {
    if (!this.ngControl) return;

    // Aqui, e não no construtor: o `[formControl]`/`formControlName` só define o controle ao
    // receber os inputs.
    this.ngControl.control?.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.bumpControlVersion());

    // O `submitted` do form pai também não é signal; o submit precisa reavaliar o erro.
    this.parentForm?.ngSubmit
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.bumpControlVersion());
  }

  private bumpControlVersion(): void {
    this.controlVersion.update((version) => version + 1);
  }

  private static optionalBoolean(value: unknown): boolean | undefined {
    return value === undefined ? undefined : booleanAttribute(value);
  }
}
