import { ChangeDetectionStrategy, Component } from '@angular/core';
import { KwStatus, KwStatusColor } from '@kawakod/ng-design';

@Component({
  selector: 'app-status-page',
  imports: [KwStatus],
  templateUrl: './status.html',
  styleUrl: './status.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPage {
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
