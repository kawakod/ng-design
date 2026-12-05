import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KwTab, KwTabPanel, KwTabs } from '@kawakod/ng-design';

@Component({
  selector: 'app-tabs-page',
  imports: [KwTabs, KwTab, KwTabPanel, RouterLink, RouterLinkActive],
  templateUrl: './tabs.html',
  styleUrl: './tabs.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPage {
  protected readonly view = signal<string | null>('overview');
  protected readonly plan = signal<string | null>('monthly');
}
