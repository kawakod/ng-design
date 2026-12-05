import { Directive, HostAttributeToken, inject } from '@angular/core';

import { KwIdGenerator } from '../../../../core/utils/id-generator';
import { KW_FORM_FIELD } from '../types/form-field.token';

/**
 * Mensagem de erro projetada. Aparece só com o campo inválido e, presente, suprime a mensagem
 * automática do `<kw-form-field>`.
 */
@Directive({
  selector: '[kw-error]',
  host: {
    class: 'kw-error',
    '[attr.id]': 'id',
  },
})
export class KwError {
  private readonly field = inject(KW_FORM_FIELD, { optional: true });

  /** Id estático do consumidor ou, dentro de `<kw-form-field>`, um gerado. */
  readonly id =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    (this.field ? inject(KwIdGenerator).getId('kw-error') : null);
}
