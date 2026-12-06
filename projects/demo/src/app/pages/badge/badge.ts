import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { KwAvatar, KwBadge, KwButton, KwColor, KwIcon, provideKwIcons } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { BADGE_I18N } from './badge.i18n';

@Component({
  selector: 'app-badge-page',
  imports: [KwBadge, KwAvatar, KwButton, KwIcon],
  providers: [
    provideKwIcons({
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />',
    }),
  ],
  templateUrl: './badge.html',
  styleUrl: './badge.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgePage {
  protected readonly t = inject(I18n).pick(BADGE_I18N);

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  protected readonly count = signal(3);

  protected add(): void {
    this.count.update((value) => value + 1);
  }

  protected clear(): void {
    this.count.set(0);
  }
}
