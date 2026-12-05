import { Directive, HostAttributeToken, inject } from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';

/**
 * Título visível do `kw-drawer`. Dá nome à gaveta (`aria-labelledby`) e vence `label`.
 * Mantém o `id` estático do consumidor; sem ele, recebe um id gerado.
 */
@Directive({
  selector: '[kw-drawer-title]',
  host: {
    class: 'kw-drawer__title',
    '[id]': 'id',
  },
})
export class KwDrawerTitle {
  readonly id: string =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    inject(KwIdGenerator).getId('kw-drawer-title');
}
