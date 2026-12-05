import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KwIcon, KwNavGroup, KwNavItem, KwTooltip, provideKwIcons } from '@kawakod/ng-design';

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
  protected readonly personalOpen = signal(true);
  protected readonly workOpen = signal(true);
  protected readonly selected = signal('My tasks');
  protected readonly railSelected = signal('Home');

  protected select(label: string): void {
    this.selected.set(label);
  }
}
