import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';

import { KwFieldControl } from '../form-field/directives/field-control';

/**
 * Área de texto nativa com o visual do `KwInput`. O estado (inválido, obrigatório, ids e ARIA)
 * vem do `KwFieldControl`, aplicado por `hostDirectives`. O `<ng-content />` mantém o texto
 * interno como valor inicial nativo.
 */
@Component({
  selector: 'textarea[kw-textarea]',
  template: '<ng-content />',
  styleUrl: './textarea.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: KwFieldControl, inputs: ['valid', 'id'] }],
  host: {
    class: 'kw-textarea',
    '[class.kw-textarea--invalid]': 'control.invalid()',
  },
})
export class KwTextarea {
  protected readonly control = inject(KwFieldControl);
}
