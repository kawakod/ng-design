import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwCard } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CARD_I18N } from './card.i18n';

@Component({
  selector: 'app-card-page',
  imports: [KwCard],
  templateUrl: './card.html',
  styleUrl: './card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardPage {
  protected readonly t = inject(I18n).pick(CARD_I18N);
}
