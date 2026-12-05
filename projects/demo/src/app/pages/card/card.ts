import { ChangeDetectionStrategy, Component } from '@angular/core';
import { KwCard } from '@kawakod/ng-design';

@Component({
  selector: 'app-card-page',
  imports: [KwCard],
  templateUrl: './card.html',
  styleUrl: './card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardPage {}
