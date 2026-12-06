import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOG_ITEMS } from '../../core/catalog/catalog';
import { SITE } from '../../core/site/site';
import { HeroDeco } from './components/hero-deco/hero-deco';
import { SiteHeader } from './components/site-header/site-header';
import { StartSection } from './components/start-section/start-section';
import { TerminalCard } from './components/terminal-card/terminal-card';

/** Apresentação da biblioteca: hero com o terminal de instalação, o que é e por onde começar. */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SiteHeader, HeroDeco, StartSection, TerminalCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly site = SITE;
  protected readonly firstComponent = CATALOG_ITEMS[0].slug;
}
