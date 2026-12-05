import { InjectionToken, Signal } from '@angular/core';

/** O que o `fieldset[kw-choice-group]` oferece ao `legend[kw-legend]` projetado nele. */
export interface KwChoiceGroupContext {
  /** Algum radio do grupo é obrigatório. */
  readonly required: Signal<boolean>;
  /** Inválido e já tocado, alterado ou submetido (ou `valid` forçado a `false`). */
  readonly invalid: Signal<boolean>;
  /** Id gerado para o legend quando o consumidor não passa `id`. */
  readonly legendId: string;
}

export const KW_CHOICE_GROUP = new InjectionToken<KwChoiceGroupContext>('KW_CHOICE_GROUP');
