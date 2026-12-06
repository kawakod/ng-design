import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KwTab, KwTabPanel, KwTabs } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { TABS_I18N } from './tabs.i18n';

@Component({
  selector: 'app-tabs-page',
  imports: [KwTabs, KwTab, KwTabPanel, RouterLink, RouterLinkActive],
  templateUrl: './tabs.html',
  styleUrl: './tabs.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPage {
  protected readonly t = inject(I18n).pick(TABS_I18N);

  protected readonly view = signal<string | null>('overview');
  protected readonly plan = signal<string | null>('monthly');
}
