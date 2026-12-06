import { computed, DOCUMENT, effect, inject, Injectable, Signal, signal } from '@angular/core';
import { Lang, Translations } from './translations';

/**
 * Idioma da demo. Abre em inglês, a não ser que o usuário já tenha trocado de idioma antes:
 * a troca fica salva no localStorage. Mantém `<html lang>` em dia.
 */
@Injectable({ providedIn: 'root' })
export class I18n {
  private static readonly STORAGE_KEY = 'ng-design-demo-lang';

  /** Idiomas oferecidos, cada um com o nome no próprio idioma. */
  readonly options: readonly { lang: Lang; label: string }[] = [
    { lang: 'en', label: 'English' },
    { lang: 'pt-BR', label: 'Português (Brasil)' },
  ];

  readonly lang = signal<Lang>(I18n.savedLang() ?? 'en');

  /** Nome do idioma atual, no próprio idioma. */
  readonly label = computed(
    () => this.options.find((option) => option.lang === this.lang())?.label ?? '',
  );

  constructor() {
    // DOCUMENT em vez do `document` global: no prerender não existe `document`.
    const root = inject(DOCUMENT).documentElement;
    effect(() => {
      root.lang = this.lang();
    });
  }

  use(lang: Lang): void {
    if (lang === this.lang()) {
      return;
    }
    this.lang.set(lang);
    try {
      localStorage.setItem(I18n.STORAGE_KEY, lang);
    } catch {
      // Sem storage (aba privada, bloqueio): a escolha vale só nesta visita.
    }
  }

  /** Textos do idioma atual. Uso: `protected readonly t = inject(I18n).pick(PAGE_I18N);` */
  pick<T>(translations: Translations<T>): Signal<T> {
    return computed(() => translations[this.lang()]);
  }

  private static savedLang(): Lang | null {
    try {
      const saved = localStorage.getItem(I18n.STORAGE_KEY);
      return saved === 'en' || saved === 'pt-BR' ? saved : null;
    } catch {
      return null;
    }
  }
}
