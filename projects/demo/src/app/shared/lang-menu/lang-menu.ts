import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KwMenu, KwMenuItem, KwMenuTrigger } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { Flag } from '../flag/flag';
import { LANG_MENU_I18N } from './lang-menu.i18n';

/**
 * Seletor de idioma: botão com a bandeira do idioma atual e um menu com as opções.
 * As cores do botão vêm de --lang-menu-border, --lang-menu-hover e --lang-menu-focus, para servir
 * tanto no cabeçalho escuro da apresentação quanto no menu lateral, que segue o tema.
 */
@Component({
  selector: 'app-lang-menu',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger, Flag],
  templateUrl: './lang-menu.html',
  styleUrl: './lang-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LangMenu {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.pick(LANG_MENU_I18N);
}
