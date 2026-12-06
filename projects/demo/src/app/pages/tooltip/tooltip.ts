import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwButton, KwIcon, KwTooltip, KwTooltipPosition, provideKwIcons } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { TOOLTIP_I18N } from './tooltip.i18n';

@Component({
  selector: 'app-tooltip-page',
  imports: [KwButton, KwIcon, KwTooltip],
  templateUrl: './tooltip.html',
  styleUrl: './tooltip.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      trash:
        '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    }),
  ],
})
export class TooltipPage {
  protected readonly t = inject(I18n).pick(TOOLTIP_I18N);

  protected readonly positions: KwTooltipPosition[] = ['top', 'right', 'bottom', 'left'];
}
