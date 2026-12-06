import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../core/catalog/catalog';
import { I18n } from '../../core/i18n/i18n';
import { SITE } from '../../core/site/site';
import { HeroCircuit } from './components/hero-circuit/hero-circuit';
import { HeroDeco } from './components/hero-deco/hero-deco';
import { SiteHeader } from './components/site-header/site-header';
import { StartSection } from './components/start-section/start-section';
import { TerminalCard } from './components/terminal-card/terminal-card';
import { HOME_I18N } from './home.i18n';

/** Apresentação da biblioteca: hero com o terminal de instalação, o que é e por onde começar. */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SiteHeader, HeroCircuit, HeroDeco, StartSection, TerminalCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly t = inject(I18n).pick(HOME_I18N);
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
