import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  linkedSignal,
} from '@angular/core';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwFieldControl } from '../form-field/directives/field-control';

/**
 * Checkbox nativo estilizado. O elemento continua sendo `input[type=checkbox]`: `checked`,
 * `disabled` e os forms do Angular funcionam sem adaptador. O rótulo fica por conta do app.
 *
 * O estado (inválido, obrigatório, ids e ARIA) vem do `KwFieldControl`, aplicado por
 * `hostDirectives`, como no `KwInput`.
 */
@Component({
  selector: 'input[type="checkbox"][kw-checkbox]',
  template: '',
  styleUrl: './checkbox.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: KwFieldControl, inputs: ['valid', 'id'] }],
  host: {
    class: 'kw-checkbox',
    '[class]': '`kw-checkbox--${color()}`',
    '[class.kw-checkbox--invalid]': 'control.invalid()',
    '[indeterminate]': 'mixed()',
    '(change)': 'clearMixed()',
  },
})
export class KwCheckbox {
  /** Cor de intenção usada quando marcado. */
  readonly color = input<KwColor>('primary');

  /**
   * Mostra o traço de estado misto. O clique limpa o traço (como no navegador); a próxima mudança
   * deste input volta a valer.
   */
  readonly indeterminate = input(false, { transform: booleanAttribute });

  protected readonly control = inject(KwFieldControl);

  /** Estado misto efetivo: segue o input e é zerado pelo clique do usuário. */
  protected readonly mixed = linkedSignal(() => this.indeterminate());

  protected clearMixed(): void {
    this.mixed.set(false);
  }
}
