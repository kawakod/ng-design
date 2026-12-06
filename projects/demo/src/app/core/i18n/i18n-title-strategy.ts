import { effect, inject, Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { I18n } from './i18n';
import { Lang, Translations } from './translations';

/**
 * Título da aba a partir de `data.title` (um `Translations<string>`) da rota mais interna.
 * Troca o título também quando o idioma muda, sem nova navegação.
 */
@Injectable({ providedIn: 'root' })
export class I18nTitleStrategy extends TitleStrategy {
  private static readonly FALLBACK = 'ng-design';

  private readonly title = inject(Title);
  private readonly i18n = inject(I18n);
  private readonly snapshot = signal<RouterStateSnapshot | null>(null);

  constructor() {
    super();
    effect(() => {
      const snapshot = this.snapshot();
      if (snapshot) {
        this.title.setTitle(I18nTitleStrategy.resolve(snapshot.root, this.i18n.lang()));
      }
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.snapshot.set(snapshot);
  }

  private static resolve(root: ActivatedRouteSnapshot, lang: Lang): string {
    let title: Translations<string> | undefined;
    for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
      title = (route.data['title'] as Translations<string> | undefined) ?? title;
    }
    return title?.[lang] ?? I18nTitleStrategy.FALLBACK;
  }
}
