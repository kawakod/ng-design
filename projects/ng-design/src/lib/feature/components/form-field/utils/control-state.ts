import {
  DestroyRef,
  HostAttributeToken,
  Signal,
  booleanAttribute,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  CheckboxRequiredValidator,
  FormGroupDirective,
  NgControl,
  NgForm,
  RequiredValidator,
  Validators,
} from '@angular/forms';
import { FormField } from '@angular/forms/signals';

import { KwNormalizedError } from '../types/error-messages.types';
import { KwErrorMessagesUtils } from './error-messages.utils';

/**
 * Estado de validação de um controle nativo: lê o `[formField]` (Signal Forms) ou o `NgControl`
 * (reactive e template-driven) do próprio elemento e expõe `invalid`, `required` e `errors`.
 * Usado pelo `KwFieldControl` e pelo `KwRadio`.
 *
 * Contrato:
 * - construir em contexto de injeção do host (inicializador de campo da diretiva ou do componente),
 *   com `new KwControlState(valid)`, em que `valid` é o input `valid` do host;
 * - chamar `connect()` no `ngAfterContentInit` do host, quando o `NgControl` já tem o controle.
 */
export class KwControlState {
  private readonly valid: Signal<boolean | undefined>;

  private readonly formField = inject(FormField, { self: true, optional: true });

  private readonly ngControl = this.formField
    ? null
    : inject(NgControl, { self: true, optional: true });

  private readonly parentForm =
    inject(FormGroupDirective, { optional: true }) ?? inject(NgForm, { optional: true });

  private readonly requiredValidator = inject(RequiredValidator, { self: true, optional: true });
  /** O `[required]` de um `input[type=checkbox]` cria este validador, e não o `RequiredValidator`. */
  private readonly checkboxRequiredValidator = inject(CheckboxRequiredValidator, {
    self: true,
    optional: true,
  });
  private readonly requiredAttribute = inject(new HostAttributeToken('required'), {
    optional: true,
  });

  /** Os getters do `AbstractControl` não são signals; cada evento do controle incrementa isto. */
  private readonly controlVersion = signal(0);
  private readonly destroyRef = inject(DestroyRef);

  /** Inválido e já tocado, alterado ou submetido (ou `valid` forçado a `false`). */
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

    const control = this.ngControl?.control;
    if (control?.hasValidator(Validators.required)) return true;
    // `requiredTrue` é o validador usual de um checkbox obrigatório.
    if (control?.hasValidator(Validators.requiredTrue)) return true;

    const validator = this.requiredValidator ?? this.checkboxRequiredValidator;
    if (validator) return booleanAttribute(validator.required);

    return this.requiredAttribute !== null;
  });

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

  constructor(valid: Signal<boolean | undefined>) {
    this.valid = valid;
  }

  /** Assina os eventos do controle e o submit do form pai, até o host ser destruído. */
  connect(): void {
    if (!this.ngControl) return;

    // No `ngAfterContentInit` do host, e não no construtor: o `[formControl]`/`formControlName`
    // só define o controle ao receber os inputs.
    this.ngControl.control?.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.bumpControlVersion());

    // O `submitted` do form pai também não é signal; o submit precisa reavaliar o erro.
    this.parentForm?.ngSubmit
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.bumpControlVersion());
  }

  /** `transform` do input `valid` dos hosts: `undefined` segue o form; o resto vira booleano. */
  static optionalBoolean(value: unknown): boolean | undefined {
    return value === undefined ? undefined : booleanAttribute(value);
  }

  private bumpControlVersion(): void {
    this.controlVersion.update((version) => version + 1);
  }
}
