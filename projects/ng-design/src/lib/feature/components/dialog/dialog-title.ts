import { Directive, HostAttributeToken, inject } from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';

/**
 * Título visível do `kw-dialog`. Dá nome ao diálogo (`aria-labelledby`) e vence `label`.
 * Mantém o `id` estático do consumidor; sem ele, recebe um id gerado.
 */
@Directive({
  selector: '[kw-dialog-title]',
  host: {
    class: 'kw-dialog__title',
    '[id]': 'id',
  },
})
export class KwDialogTitle {
  readonly id: string =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    inject(KwIdGenerator).getId('kw-dialog-title');
}
