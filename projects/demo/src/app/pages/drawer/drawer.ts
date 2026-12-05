import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import {
  KwButton,
  KwDrawer,
  KwDrawerCloseAttempt,
  KwDrawerTitle,
  KwFormField,
  KwInput,
  KwLabel,
} from '@kawakod/ng-design';

@Component({
  selector: 'app-drawer-page',
  imports: [KwButton, KwDrawer, KwDrawerTitle, KwFormField, KwInput, KwLabel],
  templateUrl: './drawer.html',
  styleUrl: './drawer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerPage {
  protected readonly sections = ['Home', 'Companies', 'Reports'];

  protected readonly startOpen = signal(false);
  protected readonly currentSection = signal('Home');

  protected readonly endOpen = signal(false);
  protected readonly filters = signal('None');
  private readonly company = viewChild.required('company', { read: ElementRef<HTMLInputElement> });
  private readonly city = viewChild.required('city', { read: ElementRef<HTMLInputElement> });

  protected readonly unsavedOpen = signal(false);
  protected readonly blockedMessage = signal('');

  /** A demo não navega: o link só marca a seção atual e fecha a gaveta. */
  protected selectSection(section: string, event: Event): void {
    event.preventDefault();
    this.currentSection.set(section);
    this.startOpen.set(false);
  }

  /** `#company` e `#city` resolvem para o `KwInput`; o valor vem do `<input>` nativo. */
  protected applyFilters(): void {
    const fields = [this.company(), this.city()];
    const applied = fields.map((field) => field.nativeElement.value.trim()).filter(Boolean);
    this.filters.set(applied.length ? applied.join(', ') : 'None');
    this.endOpen.set(false);
  }

  protected openUnsaved(): void {
    this.blockedMessage.set('');
    this.unsavedOpen.set(true);
  }

  protected onCloseBlocked(attempt: KwDrawerCloseAttempt): void {
    const how = attempt === 'escape' ? 'Esc' : 'A click outside';
    this.blockedMessage.set(`${how} did not close the panel. Save or discard your changes first.`);
  }

  protected finish(): void {
    this.blockedMessage.set('');
    this.unsavedOpen.set(false);
  }
}
