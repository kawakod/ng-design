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
import { KwModalCloseAttempt } from '../../../core/overlay/types/modal.types';
import { KwButton } from '../button/button';
import { KwDialogTitle } from './dialog-title';
import { KwDialogSize } from './types/dialog.types';

/**
 * Diálogo modal centralizado sobre `<dialog>` com `showModal()`, pela base interna `KwModal`:
 * foco preso no painel, rolagem da página travada e foco devolvido ao fechar. Esc e clique no
 * véu fecham, a menos que `closeOnEscape` ou `closeOnBackdrop` estejam desligados (aí sai
 * `closeBlocked`). O painel tem respiro interno; título (`[kw-dialog-title]`) e rodapé de ações
 * (`[kw-dialog-actions]`) são opcionais.
 *
 * O nome acessível vem do título visível (`[kw-dialog-title]`) ou, sem ele, de `label`.
 */
@Component({
  selector: 'kw-dialog',
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  exportAs: 'kwDialog',
  imports: [KwModal, KwButton],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-dialog',
    '[class]': '`kw-dialog--${size()}`',
    '[class.kw-dialog--closable]': 'closeButton()',
  },
})
export class KwDialog {
  /** Estado aberto do diálogo; `[(open)]` sincroniza nos dois sentidos. */
  readonly open = model(false);

  /**
   * Modelo de largura: `sm`, `md` ou `lg` (tokens `--kw-dialog-width-*`). Para uma largura
   * pontual, defina `--kw-dialog-width` numa classe do `kw-dialog`; ela vence o modelo.
   */
  readonly size = input<KwDialogSize>('md');

  /** Nome acessível (`aria-label`), usado só quando não há `[kw-dialog-title]`. */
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
  readonly closeBlocked = output<KwModalCloseAttempt>();

  private readonly title = contentChild(KwDialogTitle, { descendants: true });
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private warnedMissingName = false;

  /** O título visível vence `label`. */
  protected readonly labelledBy = computed(() => this.title()?.id ?? null);
  protected readonly ariaLabel = computed(() => (this.labelledBy() ? null : this.label() || null));

  constructor() {
    // Em dev, avisa uma vez quando o diálogo abre sem nome acessível.
    afterRenderEffect(() => {
      if (!isDevMode() || this.warnedMissingName || !this.open()) return;
      if (this.labelledBy() || this.ariaLabel()) return;

      this.warnedMissingName = true;
      console.warn(
        '[KwDialog] sem nome acessível. Use [kw-dialog-title] num título visível ou informe label.',
        this.host,
      );
    });
  }
}
