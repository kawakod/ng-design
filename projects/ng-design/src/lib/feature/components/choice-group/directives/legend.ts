import { Directive, HostAttributeToken, inject } from '@angular/core';

import { KW_CHOICE_GROUP } from '../types/choice-group.token';

/**
 * Pergunta do grupo de opções. Dentro do `fieldset[kw-choice-group]`, nomeia o grupo
 * (`aria-labelledby`) e mostra o asterisco quando algum radio é obrigatório.
 */
@Directive({
  selector: 'legend[kw-legend]',
  host: {
    class: 'kw-legend',
    '[attr.id]': 'id',
    '[class.kw-legend--required]': 'group?.required() ?? false',
  },
})
export class KwLegend {
  protected readonly group = inject(KW_CHOICE_GROUP, { optional: true });

  /** Id estático do consumidor ou, dentro do grupo, o gerado por ele. */
  readonly id =
    inject(new HostAttributeToken('id'), { optional: true }) ?? this.group?.legendId ?? null;
}
