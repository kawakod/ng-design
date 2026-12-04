import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { KwButton, KwButtonVariant, KwColor } from '@kawakod/ng-design';

@Component({
  selector: 'app-button-page',
  imports: [KwButton],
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
