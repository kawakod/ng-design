import { ChangeDetectionStrategy, Component } from '@angular/core';
import { KwColor, KwSpinner } from '@kawakod/ng-design';

@Component({
  selector: 'app-spinner-page',
  imports: [KwSpinner],
  templateUrl: './spinner.html',
  styleUrl: './spinner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerPage {
  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];
}
