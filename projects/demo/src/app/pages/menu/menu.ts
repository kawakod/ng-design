import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  KwButton,
  KwColor,
  KwIcon,
  KwMenu,
  KwMenuItem,
  KwMenuPosition,
  KwMenuTrigger,
  provideKwIcons,
} from '@kawakod/ng-design';

@Component({
  selector: 'app-menu-page',
  imports: [KwButton, KwIcon, KwMenu, KwMenuItem, KwMenuTrigger],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      share:
        '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
      download:
        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
      trash:
        '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      settings:
        '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    }),
  ],
})
export class MenuPage {
  protected readonly positions: KwMenuPosition[] = [
    'bottom-start',
    'bottom-end',
    'right-start',
    'right-end',
  ];

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  protected readonly sections = ['Overview', 'Activity', 'Settings'];
  protected readonly sortOptions = ['Newest', 'Oldest', 'Name'];
  protected readonly countries = [
    'Argentina',
    'Brazil',
    'Canada',
    'Chile',
    'Colombia',
    'Denmark',
    'Egypt',
    'Finland',
    'France',
    'Germany',
    'Greece',
    'Hungary',
    'India',
    'Italy',
    'Japan',
    'Kenya',
    'Mexico',
    'Netherlands',
    'Norway',
    'Peru',
    'Portugal',
    'Spain',
    'Sweden',
    'Uruguay',
  ];

  protected readonly currentSection = signal('Overview');
  protected readonly sort = signal('Newest');
  protected readonly lastAction = signal('None yet');
  protected readonly disabledDemo = signal(true);

  protected run(action: string): void {
    this.lastAction.set(action);
  }

  /** A demo não navega: o link só marca a seção atual. */
  protected selectSection(section: string, event: Event): void {
    event.preventDefault();
    this.currentSection.set(section);
  }

  protected toggleDisabled(): void {
    this.disabledDemo.update((value) => !value);
  }
}
