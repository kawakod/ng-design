import { InjectionToken, Signal } from '@angular/core';

import { KwNormalizedError } from './error-messages.types';

/** Estado de um controle integrado ao `<kw-form-field>` (o `KwFieldControl` o implementa). */
export interface KwFieldControlContext {
  /** Inválido e já tocado, alterado ou submetido (ou `valid` forçado a `false`). */
  readonly invalid: Signal<boolean>;
  readonly required: Signal<boolean>;
  /** Id efetivo do controle: o do consumidor ou o gerado pelo form-field. */
  readonly resolvedId: Signal<string | null>;
  readonly errors: Signal<readonly KwNormalizedError[]>;
}

export const KW_FIELD_CONTROL = new InjectionToken<KwFieldControlContext>('KW_FIELD_CONTROL');
