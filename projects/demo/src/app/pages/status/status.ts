import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwStatus, KwStatusColor } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { STATUS_I18N } from './status.i18n';

@Component({
  selector: 'app-status-page',
  imports: [KwStatus],
  templateUrl: './status.html',
  styleUrl: './status.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPage {
  protected readonly t = inject(I18n).pick(STATUS_I18N);

  protected readonly colors: KwStatusColor[] = [
    'neutral',
    'muted',
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];
}
