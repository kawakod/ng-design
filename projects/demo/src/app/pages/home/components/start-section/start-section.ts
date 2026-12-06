import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../../../core/catalog/catalog';
import { I18n } from '../../../../core/i18n/i18n';
import { SITE } from '../../../../core/site/site';
import { START_SECTION_I18N } from './start-section.i18n';

/** Segunda tela da apresentação: o que é a ng-design e os dois caminhos para começar. */
@Component({
  selector: 'app-start-section',
  imports: [RouterLink],
  templateUrl: './start-section.html',
  styleUrl: './start-section.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StartSection {
  protected readonly t = inject(I18n).pick(START_SECTION_I18N);
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
