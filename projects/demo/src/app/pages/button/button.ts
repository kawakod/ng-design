import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  KwButton,
  KwButtonSize,
  KwButtonVariant,
  KwColor,
  KwIcon,
  provideKwIcons,
} from '@kawakod/ng-design';

@Component({
  selector: 'app-button-page',
  imports: [KwButton, KwIcon],
  providers: [
    provideKwIcons({
      plus: '<path d="M12 5v14M5 12h14" />',
      'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6" />',
      search: '<circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />',
      trash: '<path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />',
    }),
  ],
  templateUrl: './button.html',
  styleUrl: './button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonPage {
  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];
  protected readonly variants: KwButtonVariant[] = ['solid', 'outline', 'ghost'];
  protected readonly sizes: KwButtonSize[] = ['sm', 'md', 'lg'];

  protected readonly loadingDemo = signal(false);
  protected readonly disabledDemo = signal(true);

  protected toggleLoading(): void {
    this.loadingDemo.set(true);
    setTimeout(() => this.loadingDemo.set(false), 1500);
  }

  protected toggleDisabled(): void {
    this.disabledDemo.update((value) => !value);
  }
}
