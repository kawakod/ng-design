import { InjectionToken, Signal } from '@angular/core';

/** O que o `<kw-form-field>` oferece ao label e ao controle projetados nele. */
export interface KwFormFieldContext {
  /** Id gerado para o controle quando o consumidor não passa `id`. */
  readonly generatedInputId: string;
  /** Id efetivo do controle, para o `for` do label. */
  readonly inputId: Signal<string | null>;
  readonly required: Signal<boolean>;
  /** Ids dos hints e dos erros visíveis, para o `aria-describedby` do controle. */
  readonly describedBy: Signal<string | null>;
}

export const KW_FORM_FIELD = new InjectionToken<KwFormFieldContext>('KW_FORM_FIELD');
