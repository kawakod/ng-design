import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../../../core/catalog/catalog';
import { SITE } from '../../../../core/site/site';

/** Segunda tela da apresentação: o que é a ng-design e os dois caminhos para começar. */
@Component({
  selector: 'app-start-section',
  imports: [RouterLink],
  templateUrl: './start-section.html',
  styleUrl: './start-section.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StartSection {
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
