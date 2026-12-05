import {
  AfterContentInit,
  Directive,
  HostAttributeToken,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';

import { KW_FIELD_CONTROL, KwFieldControlContext } from '../types/field-control.token';
import { KW_FORM_FIELD } from '../types/form-field.token';
import { KwControlState } from '../utils/control-state';

/**
 * Integra um controle ao `<kw-form-field>`: lê o estado do `[formField]` (Signal Forms) ou do
 * `NgControl` (reactive e template-driven) e liga `id`, `aria-invalid`, `aria-describedby` e
 * `aria-required` no host.
 *
 * O `KwInput` a aplica por `hostDirectives`. Um controle do próprio app pode aplicá-la direto
 * (`<meu-controle kwFieldControl [formControl]="ctrl">`).
 *
 * A regra de estado (`invalid`, `required`, `errors`) mora no `KwControlState`, compartilhada com o
 * `KwRadio`.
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
    transform: KwControlState.optionalBoolean,
  });

  /** Id do controle. Sem ele, o `<kw-form-field>` gera um. */
  readonly id = input<string>();

  private readonly state = new KwControlState(this.valid);

  private readonly fieldContext = inject(KW_FORM_FIELD, { optional: true });
  private readonly initialDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });

  readonly invalid = this.state.invalid;

  readonly required = this.state.required;

  readonly resolvedId = computed(() => this.id() ?? this.fieldContext?.generatedInputId ?? null);

  readonly errors = this.state.errors;

  /** Só o `aria-describedby` estático do consumidor é mesclado (o dinâmico perde para o host). */
  protected readonly describedBy = computed(
    () =>
      [this.initialDescribedBy, this.fieldContext?.describedBy()].filter(Boolean).join(' ') || null,
  );

  ngAfterContentInit(): void {
    this.state.connect();
  }
}
