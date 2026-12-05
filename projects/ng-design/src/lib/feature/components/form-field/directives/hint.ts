import { Directive, HostAttributeToken, inject, input } from '@angular/core';

import { KwIdGenerator } from '../../../../core/utils/id-generator';
import { KW_FIELD_GROUP } from '../types/field-group.token';
import { KW_FORM_FIELD } from '../types/form-field.token';

/** Dica do campo. Fica visível também quando há erro e entra no `aria-describedby` do controle. */
@Directive({
  selector: '[kw-hint]',
  host: {
    class: 'kw-hint',
    '[class.kw-hint--end]': 'align() === "end"',
    '[attr.id]': 'id',
  },
})
export class KwHint {
  /**
   * Lado da linha de dicas. Dois hints no mesmo campo ficam na mesma linha: `start` à esquerda
   * e `end` à direita.
   */
  readonly align = input<'start' | 'end'>('start');

  private readonly field = inject(KW_FORM_FIELD, { optional: true });
  private readonly group = inject(KW_FIELD_GROUP, { optional: true });

  /**
   * Id estático do consumidor ou, dentro de `<kw-form-field>` ou de um grupo (`KW_FIELD_GROUP`), um
   * gerado.
   */
  readonly id =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    (this.field || this.group ? inject(KwIdGenerator).getId('kw-hint') : null);
}
