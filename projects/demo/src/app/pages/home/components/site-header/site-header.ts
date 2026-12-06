import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../../../core/catalog/catalog';
import { SITE } from '../../../../core/site/site';

/** Cabeçalho transparente sobre o hero: logo, links principais e versão publicada. */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'banner',
  },
})
export class SiteHeader {
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
