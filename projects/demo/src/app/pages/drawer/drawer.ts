import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  KwButton,
  KwDrawer,
  KwDrawerCloseAttempt,
  KwDrawerTitle,
  KwFormField,
  KwInput,
  KwLabel,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { DRAWER_I18N } from './drawer.i18n';

@Component({
  selector: 'app-drawer-page',
  imports: [KwButton, KwDrawer, KwDrawerTitle, KwFormField, KwInput, KwLabel],
  templateUrl: './drawer.html',
  styleUrl: './drawer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerPage {
  protected readonly t = inject(I18n).pick(DRAWER_I18N);

  /** Ids das seções; o rótulo sai do idioma atual. */
  protected readonly sections = ['home', 'companies', 'reports'] as const;

  protected readonly startOpen = signal(false);
  protected readonly currentSection = signal<keyof (typeof DRAWER_I18N)['en']['sections']>('home');

  protected readonly endOpen = signal(false);
  /** Valores digitados nos filtros; a lista vazia vira "None" no idioma atual. */
  private readonly appliedFilters = signal<string[]>([]);
  protected readonly filters = computed(() => {
    const applied = this.appliedFilters();
    return applied.length ? applied.join(', ') : this.t().none;
  });
  private readonly company = viewChild.required('company', { read: ElementRef<HTMLInputElement> });
  private readonly city = viewChild.required('city', { read: ElementRef<HTMLInputElement> });

  protected readonly unsavedOpen = signal(false);
  /** Última tentativa de fechar barrada; a mensagem sai do idioma atual. */
  private readonly blockedAttempt = signal<KwDrawerCloseAttempt | null>(null);
  protected readonly blockedMessage = computed(() => {
    const attempt = this.blockedAttempt();
    return attempt ? this.t().blocked(attempt === 'escape' ? 'escape' : 'other') : '';
  });

  /** A demo não navega: o link só marca a seção atual e fecha a gaveta. */
  protected selectSection(
    section: keyof (typeof DRAWER_I18N)['en']['sections'],
    event: Event,
  ): void {
    event.preventDefault();
    this.currentSection.set(section);
    this.startOpen.set(false);
  }

  /** `#company` e `#city` resolvem para o `KwInput`; o valor vem do `<input>` nativo. */
  protected applyFilters(): void {
    const fields = [this.company(), this.city()];
    const applied = fields.map((field) => field.nativeElement.value.trim()).filter(Boolean);
    this.appliedFilters.set(applied);
    this.endOpen.set(false);
  }

  protected openUnsaved(): void {
    this.blockedAttempt.set(null);
    this.unsavedOpen.set(true);
  }

  protected onCloseBlocked(attempt: KwDrawerCloseAttempt): void {
    this.blockedAttempt.set(attempt);
  }

  protected finish(): void {
    this.blockedAttempt.set(null);
    this.unsavedOpen.set(false);
  }
}
