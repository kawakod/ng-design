import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  KwButton,
  KwColor,
  KwIcon,
  KwMenu,
  KwMenuItem,
  KwMenuPosition,
  KwMenuTrigger,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { MENU_I18N, MenuTexts } from './menu.i18n';

/** Última ação escolhida: ids, traduzidos na exibição. */
interface LastAction {
  /** Id do item (`items` ou `countries`) ou valor de API, como uma cor. */
  readonly item: string;
  /** Id do prefixo (`scopes`) ou valor de API, como uma posição. */
  readonly scope?: string;
}

@Component({
  selector: 'app-menu-page',
  imports: [KwButton, KwIcon, KwMenu, KwMenuItem, KwMenuTrigger],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      share:
        '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
      download:
        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
      trash:
        '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      settings:
        '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    }),
  ],
})
export class MenuPage {
  protected readonly t = inject(I18n).pick(MENU_I18N);

  private readonly lang = inject(I18n).lang;

  protected readonly positions: KwMenuPosition[] = [
    'bottom-start',
    'bottom-end',
    'right-start',
    'right-end',
  ];

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  protected readonly sections: (keyof MenuTexts['sections'])[] = [
    'overview',
    'activity',
    'settings',
  ];
  protected readonly sortOptions: (keyof MenuTexts['sortOptions'])[] = ['newest', 'oldest', 'name'];

  /** Países em ordem alfabética no idioma atual, para a busca por letra seguir a lista. */
  protected readonly countries = computed(() => {
    const names = this.t().countries;
    const lang = this.lang();
    return (Object.keys(names) as (keyof MenuTexts['countries'])[])
      .map((id) => ({ id, name: names[id] }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  });

  protected readonly currentSection = signal<keyof MenuTexts['sections']>('overview');
  protected readonly sort = signal<keyof MenuTexts['sortOptions']>('newest');
  protected readonly lastAction = signal<LastAction | null>(null);
  protected readonly disabledDemo = signal(true);

  protected readonly lastActionText = computed(() => {
    const t = this.t();
    const action = this.lastAction();
    if (!action) {
      return t.lastAction(t.noneYet);
    }
    const item =
      MenuPage.lookup(t.items, action.item) ??
      MenuPage.lookup(t.countries, action.item) ??
      action.item;
    const scope = action.scope && (MenuPage.lookup(t.scopes, action.scope) ?? action.scope);
    return t.lastAction(scope ? `${scope}: ${item}` : item);
  });

  protected run(item: string, scope?: string): void {
    this.lastAction.set({ item, scope });
  }

  /** A demo não navega: o link só marca a seção atual. */
  protected selectSection(section: keyof MenuTexts['sections'], event: Event): void {
    event.preventDefault();
    this.currentSection.set(section);
  }

  protected toggleDisabled(): void {
    this.disabledDemo.update((value) => !value);
  }

  private static lookup(texts: Readonly<Record<string, string>>, key: string): string | undefined {
    return Object.hasOwn(texts, key) ? texts[key] : undefined;
  }
}
