import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { I18n } from '../../../../core/i18n/i18n';
import { SITE } from '../../../../core/site/site';
import { CopyButton } from '../../../../shared/copy-button/copy-button';
import { TERMINAL_CARD_I18N } from './terminal-card.i18n';

/** Janela de terminal do hero: xícara em ASCII, dados do pacote e comando de instalação. */
@Component({
  selector: 'app-terminal-card',
  imports: [CopyButton],
  templateUrl: './terminal-card.html',
  styleUrl: './terminal-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminalCard {
  /**
   * Quadros do vapor. As ondas alternam de lado a cada quadro (parecem subir) e a linha de cima se
   * desfaz em pontos. Todas as linhas mantêm as colunas, para a xícara não se mexer.
   */
  private static readonly STEAM_FRAMES = [
    ['         )   (   )', '        (   )   (', '         )   (   )'],
    ['        (   .   (', '         )   (   )', '        (   )   ('],
    ["         '   (   '", '        (   )   (', '         )   (   )'],
    ['        .   )   (', '         )   (   )', '        (   )   ('],
  ].map((lines) => lines.join('\n'));

  private static readonly STEAM_INTERVAL_MS = 420;

  protected readonly t = inject(I18n).pick(TERMINAL_CARD_I18N);
  protected readonly site = SITE;
  protected readonly installCommand = `npm install ${SITE.packageName}`;
  protected readonly steam = signal(TerminalCard.STEAM_FRAMES[0]);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      const frames = TerminalCard.STEAM_FRAMES;
      let index = 0;
      const timer = setInterval(() => {
        index = (index + 1) % frames.length;
        this.steam.set(frames[index]);
      }, TerminalCard.STEAM_INTERVAL_MS);

      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }
}
