import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwColor, KwSpinner } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { SPINNER_I18N } from './spinner.i18n';

@Component({
  selector: 'app-spinner-page',
  imports: [KwSpinner],
  templateUrl: './spinner.html',
  styleUrl: './spinner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerPage {
  protected readonly t = inject(I18n).pick(SPINNER_I18N);

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];
}
