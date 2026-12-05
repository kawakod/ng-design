import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwControlState } from '../form-field/utils/control-state';

/**
 * Radio nativo estilizado. O elemento continua sendo `input[type=radio]`: `checked`, `disabled` e
 * os forms do Angular funcionam sem adaptador. O grupo é o `name` (ou o controle) em comum, e as
 * setas do teclado vêm do navegador. O rótulo fica por conta do app.
 *
 * Não usa o `KwFieldControl`: o papel `radio` não aceita `aria-required` (ele vai no
 * `radiogroup`), e o form-field pegaria só o primeiro radio. Para legenda, dica e erro do grupo,
 * use o `fieldset[kw-choice-group]`, que lê `invalid`, `required` e `errors` daqui.
 */
@Component({
  selector: 'input[type="radio"][kw-radio]',
  template: '',
  styleUrl: './radio.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-radio',
    '[class]': '`kw-radio--${color()}`',
    '[class.kw-radio--invalid]': 'invalid()',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
  },
})
export class KwRadio implements AfterContentInit {
  /** Cor de intenção usada quando marcado. */
  readonly color = input<KwColor>('primary');

  /** Força o estado de validação. `false` mostra o erro, `true` força o estado válido. */
  readonly valid = input<boolean | undefined, unknown>(undefined, {
    transform: KwControlState.optionalBoolean,
  });

  private readonly state = new KwControlState(this.valid);

  /** Inválido e já tocado, alterado ou submetido (ou `valid` forçado a `false`). */
  readonly invalid = this.state.invalid;

  /** `Validators.required`, atributo `required` ou `required()` do Signal Forms. */
  readonly required = this.state.required;

  readonly errors = this.state.errors;

  ngAfterContentInit(): void {
    this.state.connect();
  }
}
