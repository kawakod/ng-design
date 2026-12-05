import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Portador do CSS do `KwTooltip`: diretivas não carregam estilos, então este componente sem
 * template é criado uma vez por aplicação só para registrar o `tooltip.css`.
 */
@Component({
  selector: 'kw-tooltip-styles',
  template: '',
  styleUrl: './tooltip.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KwTooltipStyles {}
