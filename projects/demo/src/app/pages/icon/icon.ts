import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwIcon, provideKwIcons } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { ICON_I18N } from './icon.i18n';

@Component({
  selector: 'app-icon-page',
  imports: [KwIcon],
  providers: [
    provideKwIcons({
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      check: '<path d="m5 12 5 5L20 7"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/>',
    }),
  ],
  templateUrl: './icon.html',
  styleUrl: './icon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconPage {
  protected readonly t = inject(I18n).pick(ICON_I18N);

  protected readonly names = ['plus', 'search', 'check', 'trash'];
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
