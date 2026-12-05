import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';

import { KwFieldControl } from '../form-field/directives/field-control';

/**
 * Campo de texto nativo com o visual da lib. O estado (inválido, obrigatório, ids e ARIA) vem do
 * `KwFieldControl`, aplicado por `hostDirectives`.
 */
@Component({
  selector: 'input[kw-input]',
  template: '',
  styleUrl: './input.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: KwFieldControl, inputs: ['valid', 'id'] }],
  host: {
    class: 'kw-input',
    '[class.kw-input--invalid]': 'control.invalid()',
  },
})
export class KwInput {
  protected readonly control = inject(KwFieldControl);
}
