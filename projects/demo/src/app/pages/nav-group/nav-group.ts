import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KwIcon, KwNavGroup, KwNavItem, KwTooltip, provideKwIcons } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { NAV_GROUP_I18N } from './nav-group.i18n';

@Component({
  selector: 'app-nav-group-page',
  imports: [KwNavGroup, KwNavItem, KwIcon, KwTooltip, RouterLink, RouterLinkActive],
  templateUrl: './nav-group.html',
  styleUrl: './nav-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
      folder:
        '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
      bell: '<path d="M18 16V11a6 6 0 0 0-12 0v5l-2 2h16z"/><path d="M10 21h4"/>',
    }),
  ],
})
export class NavGroupPage {
  protected readonly t = inject(I18n).pick(NAV_GROUP_I18N);

  protected readonly personalOpen = signal(true);
  protected readonly workOpen = signal(true);
  /** Ids dos itens; o rótulo sai do idioma atual. */
  protected readonly selected = signal<keyof (typeof NAV_GROUP_I18N)['en']['items']>('myTasks');
  protected readonly railSelected = signal<keyof (typeof NAV_GROUP_I18N)['en']['items']>('home');

  protected select(id: keyof (typeof NAV_GROUP_I18N)['en']['items']): void {
    this.selected.set(id);
  }
}
