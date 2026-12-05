import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

import { KwStatusColor } from './types/status.types';

/**
 * Indicador de status: um ponto seguido do rótulo projetado, na mesma cor. O ponto é decorativo
 * (`aria-hidden`), então o leitor de tela anuncia só o rótulo.
 *
 * Não é live region (sem `role`): é um indicador estático, muitas vezes repetido em linhas de
 * tabela. Evite o status colorido sobre fundos `soft`, onde o contraste cai abaixo de 4,5:1.
 * Tokens opcionais: `--kw-status-dot-size` e `--kw-status-gap`.
 */
@Component({
  selector: 'kw-status',
  template: '<span class="kw-status__dot" aria-hidden="true"></span><ng-content />',
  styleUrl: './status.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-status',
    '[class]': 'colorClass()',
  },
})
export class KwStatus {
  /** Cor do ponto e do rótulo. `neutral` usa o texto do tema; `muted`, o texto secundário. */
  readonly color = input<KwStatusColor>('neutral');

  protected readonly colorClass = computed(() => `kw-status--${this.color()}`);
}
