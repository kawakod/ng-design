import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import {
  KwButton,
  KwFormField,
  KwIcon,
  KwInput,
  KwInputGroup,
  KwLabel,
  KwNavGroup,
  KwNavItem,
  provideKwIcons,
} from '@kawakod/ng-design';
import { filter, map, skip } from 'rxjs';
import { LangMenu } from '../../../shared/lang-menu/lang-menu';
import { CATALOG_CATEGORIES, CATALOG_ITEMS } from '../../catalog/catalog';
import { CatalogCategoryId, CatalogGroup, CatalogItem } from '../../catalog/catalog.types';
import { I18n } from '../../i18n/i18n';
import { DOCS_LAYOUT_I18N } from './docs-layout.i18n';

/** Leiaute das páginas de componentes: menu lateral do catálogo, conteúdo e anterior/próximo. */
@Component({
  selector: 'app-docs-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    KwButton,
    KwFormField,
    KwIcon,
    KwInput,
    KwInputGroup,
    KwLabel,
    KwNavGroup,
    KwNavItem,
    LangMenu,
  ],
  templateUrl: './docs-layout.html',
  styleUrl: './docs-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    }),
  ],
})
export class DocsLayout {
  private readonly router = inject(Router);

  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.pick(DOCS_LAYOUT_I18N);

  /** Lista de navegação aberta em telas estreitas. Em telas largas ela fica sempre visível. */
  protected readonly navOpen = signal(false);

  protected readonly query = signal('');

  protected readonly searching = computed(() => this.query().trim().length > 0);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Componente da rota atual. */
  protected readonly current = computed<CatalogItem | null>(() => {
    const slug = this.url().split(/[?#]/)[0].split('/')[1];
    return CATALOG_ITEMS.find((item) => item.slug === slug) ?? null;
  });

  /**
   * Categorias abertas no menu. Começa tudo fechado, e a categoria da página atual abre sozinha a
   * cada navegação, para o item ativo não ficar escondido.
   */
  private readonly expanded = linkedSignal<CatalogItem | null, ReadonlySet<CatalogCategoryId>>({
    source: this.current,
    computation: (item, previous) => {
      const open = new Set(previous?.value);
      if (item) {
        open.add(item.category);
      }
      return open;
    },
  });

  /** Categorias abertas antes da busca, restauradas quando o campo é limpo. */
  private expandedBeforeSearch: ReadonlySet<CatalogCategoryId> = new Set();

  protected readonly allExpanded = computed(
    () => this.expanded().size === CATALOG_CATEGORIES.length,
  );

  /** Categorias com os componentes que batem com a busca (nome ou seletor); some quem fica vazia. */
  protected readonly groups = computed<CatalogGroup[]>(() => {
    const query = this.query().trim().toLowerCase();
    return CATALOG_CATEGORIES.map((category) => ({
      ...category,
      items: CATALOG_ITEMS.filter(
        (item) =>
          item.category === category.id &&
          (!query ||
            item.name.toLowerCase().includes(query) ||
            item.selector.toLowerCase().includes(query)),
      ),
    })).filter((group) => group.items.length > 0);
  });

  protected readonly resultCount = computed(() =>
    this.groups().reduce((total, group) => total + group.items.length, 0),
  );

  protected readonly prev = computed(() => this.neighbor(-1));
  protected readonly next = computed(() => this.neighbor(1));

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly search = viewChild.required('search', { read: ElementRef<HTMLInputElement> });

  constructor() {
    // A cada troca de página (menos a primeira), fecha a lista no mobile e leva o foco ao
    // conteúdo, para o leitor de tela começar pela página nova e não pelo link clicado.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.navOpen.set(false);
        this.main().nativeElement.focus({ preventScroll: true });
      });
  }

  protected toggleNav(): void {
    this.navOpen.update((open) => !open);
  }

  protected isOpen(id: CatalogCategoryId): boolean {
    return this.expanded().has(id);
  }

  protected setOpen(id: CatalogCategoryId, open: boolean): void {
    this.expanded.update((current) => {
      if (current.has(id) === open) {
        return current;
      }
      const updated = new Set(current);
      if (open) {
        updated.add(id);
      } else {
        updated.delete(id);
      }
      return updated;
    });
  }

  protected toggleAll(): void {
    this.expanded.set(this.allExpanded() ? new Set() : this.allCategories());
  }

  protected onSearchInput(event: Event): void {
    this.onSearch((event.target as HTMLInputElement).value);
  }

  /** Ao começar a buscar, abre todas as categorias; ao limpar, volta ao que estava aberto. */
  private onSearch(value: string): void {
    const wasSearching = this.searching();
    this.query.set(value);

    if (!wasSearching && this.searching()) {
      this.expandedBeforeSearch = this.expanded();
      this.expanded.set(this.allCategories());
    } else if (wasSearching && !this.searching()) {
      const restored = new Set(this.expandedBeforeSearch);
      const item = this.current();
      if (item) {
        restored.add(item.category);
      }
      this.expanded.set(restored);
    }
  }

  /** Limpa a busca e devolve o foco ao campo, já que o botão de limpar some. */
  protected clearSearch(): void {
    this.onSearch('');
    this.search().nativeElement.focus();
  }

  private allCategories(): ReadonlySet<CatalogCategoryId> {
    return new Set(CATALOG_CATEGORIES.map((category) => category.id));
  }

  private neighbor(offset: number): CatalogItem | null {
    const item = this.current();
    return item ? (CATALOG_ITEMS[CATALOG_ITEMS.indexOf(item) + offset] ?? null) : null;
  }
}
