import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../../../core/catalog/catalog';
import { I18n } from '../../../../core/i18n/i18n';
import { SITE } from '../../../../core/site/site';
import { LangMenu } from '../../../../shared/lang-menu/lang-menu';
import { SITE_HEADER_I18N } from './site-header.i18n';

/** Cabeçalho transparente sobre o hero: logo, links principais, versão publicada e idioma. */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, LangMenu],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'banner',
  },
})
export class SiteHeader {
  protected readonly t = inject(I18n).pick(SITE_HEADER_I18N);
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
