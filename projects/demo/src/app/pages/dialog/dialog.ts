import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { KwButton, KwDialog, KwDialogActions, KwDialogTitle, KwInput } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { DIALOG_I18N } from './dialog.i18n';

@Component({
  selector: 'app-dialog-page',
  imports: [KwButton, KwDialog, KwDialogActions, KwDialogTitle, KwInput],
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogPage {
  protected readonly t = inject(I18n).pick(DIALOG_I18N);

  protected readonly basicOpen = signal(false);
  protected readonly closes = signal(0);

  protected readonly closeButtonOpen = signal(false);

  protected readonly confirmOpen = signal(false);
  /** Última escolha guardada como chave; o rótulo sai do idioma atual. */
  private readonly lastChoiceKey = signal<'cancel' | 'delete' | null>(null);
  protected readonly lastChoice = computed(() => {
    const choice = this.lastChoiceKey();
    return choice ? this.t()[choice] : this.t().noneYet;
  });

  protected readonly unsavedOpen = signal(false);
  protected readonly dirty = signal(false);
  /** Se o último fechamento foi barrado; a mensagem sai do idioma atual. */
  private readonly blocked = signal(false);
  protected readonly blockedMessage = computed(() => (this.blocked() ? this.t().blocked : ''));

  protected choose(choice: 'cancel' | 'delete'): void {
    this.lastChoiceKey.set(choice);
    this.confirmOpen.set(false);
  }

  protected openUnsaved(): void {
    this.dirty.set(false);
    this.blocked.set(false);
    this.unsavedOpen.set(true);
  }

  protected edit(): void {
    this.dirty.set(true);
  }

  protected onCloseBlocked(): void {
    this.blocked.set(true);
  }

  /** Salvar ou descartar libera o fechamento. */
  protected finish(): void {
    this.dirty.set(false);
    this.blocked.set(false);
    this.unsavedOpen.set(false);
  }
}
