import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  isDevMode,
  model,
  output,
} from '@angular/core';

import { KwModal } from '../../../core/overlay/modal';
import { KwButton } from '../button/button';
import { KwDrawerTitle } from './drawer-title';
import { KwDrawerCloseAttempt, KwDrawerPosition } from './types/drawer.types';

/**
 * Gaveta lateral modal sobre `<dialog>` com `showModal()`, pela base interna `KwModal`: foco preso
 * no painel, rolagem da página travada e foco devolvido ao fechar. Esc e clique no véu fecham, a
 * menos que `closeOnEscape` ou `closeOnBackdrop` estejam desligados (aí sai `closeBlocked`).
 *
 * `position` segue a direção do texto: `start` abre à esquerda em LTR e à direita em RTL.
 * O nome acessível vem do título visível (`[kw-drawer-title]`) ou, sem ele, de `label`.
 */
@Component({
  selector: 'kw-drawer',
  templateUrl: './drawer.html',
  styleUrl: './drawer.css',
  exportAs: 'kwDrawer',
  imports: [KwModal, KwButton],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-drawer',
    '[class]': '`kw-drawer--${position()}`',
    '[class.kw-drawer--closable]': 'closeButton()',
  },
})
export class KwDrawer {
  /** Estado aberto da gaveta; `[(open)]` sincroniza nos dois sentidos. */
  readonly open = model(false);

  /** Lado de onde a gaveta sai: `start` (padrão) ou `end`, conforme a direção do texto. */
  readonly position = input<KwDrawerPosition>('start');

  /** Nome acessível (`aria-label`), usado só quando não há `[kw-drawer-title]`. */
  readonly label = input<string>();

  /** Clique no véu fecha. Desligado, emite `closeBlocked('backdrop')`. */
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });

  /** Esc fecha. Desligado, emite `closeBlocked('escape')`. */
  readonly closeOnEscape = input(true, { transform: booleanAttribute });

  /** Desenha o botão de fechar (X) no canto. Ele sempre fecha, ignorando as opções acima. */
  readonly closeButton = input(false, { transform: booleanAttribute });

  /** Nome acessível do botão de fechar. */
  readonly closeLabel = input('Fechar');

  /** Emitido ao fechar, por qualquer motivo (Esc, véu, botão, `open` falso). */
  readonly closed = output<void>();

  /** Emitido quando Esc ou o clique no véu são barrados. */
  readonly closeBlocked = output<KwDrawerCloseAttempt>();

  private readonly title = contentChild(KwDrawerTitle, { descendants: true });
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private warnedMissingName = false;

  /** O título visível vence `label`. */
  protected readonly labelledBy = computed(() => this.title()?.id ?? null);
  protected readonly ariaLabel = computed(() => (this.labelledBy() ? null : this.label() || null));

  constructor() {
    // Em dev, avisa uma vez quando a gaveta abre sem nome acessível.
    afterRenderEffect(() => {
      if (!isDevMode() || this.warnedMissingName || !this.open()) return;
      if (this.labelledBy() || this.ariaLabel()) return;

      this.warnedMissingName = true;
      console.warn(
        '[KwDrawer] sem nome acessível. Use [kw-drawer-title] num título visível ou informe label.',
        this.host,
      );
    });
  }
}
