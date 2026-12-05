import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Contêiner que une um `kw-input` a um prefixo e a um sufixo. Slots: `[kw-prefix]`, o conteúdo
 * (o `kw-input`) e `[kw-suffix]`. O contorno, o foco e os estados ficam no grupo.
 */
@Component({
  selector: 'kw-input-group',
  template: '<ng-content select="[kw-prefix]" /><ng-content /><ng-content select="[kw-suffix]" />',
  styleUrl: './input-group.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'kw-input-group' },
})
export class KwInputGroup {}
