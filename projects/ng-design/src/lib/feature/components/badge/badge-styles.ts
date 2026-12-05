import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Portador do CSS do `KwBadge`: diretivas não carregam estilos, então este componente sem template
 * é criado uma vez por aplicação só para registrar o `badge.css`. Interno, fora do `public-api.ts`.
 */
@Component({
  selector: 'kw-badge-styles',
  template: '',
  styleUrl: './badge.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KwBadgeStyles {}
