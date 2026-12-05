import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';

import { KwFieldControl } from '../form-field/directives/field-control';

/**
 * Select nativo com o visual do `KwInput`. O estado (inválido, obrigatório, ids e ARIA) vem do
 * `KwFieldControl`, aplicado por `hostDirectives`. O `<ng-content />` projeta os `<option>`.
 */
@Component({
  selector: 'select[kw-select]',
  template: '<ng-content />',
  styleUrl: './select.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: KwFieldControl, inputs: ['valid', 'id'] }],
  host: {
    class: 'kw-select',
    '[class.kw-select--invalid]': 'control.invalid()',
  },
})
export class KwSelect {
  protected readonly control = inject(KwFieldControl);
}
