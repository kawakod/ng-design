import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { KwButton, KwDialog, KwDialogActions, KwDialogTitle, KwInput } from '@kawakod/ng-design';

@Component({
  selector: 'app-dialog-page',
  imports: [KwButton, KwDialog, KwDialogActions, KwDialogTitle, KwInput],
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogPage {
  protected readonly basicOpen = signal(false);
  protected readonly closes = signal(0);

  protected readonly closeButtonOpen = signal(false);

  protected readonly confirmOpen = signal(false);
  protected readonly lastChoice = signal('None yet');

  protected readonly unsavedOpen = signal(false);
  protected readonly dirty = signal(false);
  protected readonly blockedMessage = signal('');

  protected choose(choice: string): void {
    this.lastChoice.set(choice);
    this.confirmOpen.set(false);
  }

  protected openUnsaved(): void {
    this.dirty.set(false);
    this.blockedMessage.set('');
    this.unsavedOpen.set(true);
  }

  protected edit(): void {
    this.dirty.set(true);
  }

  protected onCloseBlocked(): void {
    this.blockedMessage.set('Save or discard your changes first.');
  }

  /** Salvar ou descartar libera o fechamento. */
  protected finish(): void {
    this.dirty.set(false);
    this.blockedMessage.set('');
    this.unsavedOpen.set(false);
  }
}
