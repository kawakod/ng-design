import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwInput } from '../input/input';
import { KwInputGroup } from '../input-group/input-group';

/**
 * Moldura de tabela com rolagem horizontal. O conteúdo vai no corpo, o rodapé no slot
 * `[kw-table-footer]` e ações extras da barra superior no slot `[kw-table-toolbar]`.
 *
 * Com `searchable`, a barra superior ganha um campo de busca geral. A moldura só emite o termo
 * (`search`, sem espaços nas pontas) após `searchDebounce` ms, na hora com Enter, e `''` com Esc;
 * quem filtra as linhas é o app (array local ou API).
 *
 * Quando a tabela é mais larga que a área, ela vira focável (`tabindex="0"`, as setas rolam) e,
 * havendo nome, uma região (`role="region"`). O nome vem da própria tabela: `aria-labelledby`,
 * `aria-label` ou `<caption>`, nessa ordem.
 */
@Component({
  selector: 'kw-table-container, [kw-table-container]',
  templateUrl: './table-container.html',
  styleUrl: './table-container.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'kw-table-container' },
  imports: [KwInput, KwInputGroup],
})
export class KwTableContainer {
  private static readonly CAPTION_ID_PREFIX = 'kw-table-caption';
  private static readonly SEARCH_ID_PREFIX = 'kw-table-search';
  private static readonly UNNAMED_WARNING =
    '[KwTableContainer] A tabela rola na horizontal e não tem nome. Use <caption> ou aria-label na <table>.';

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly idGenerator = inject(KwIdGenerator);
  private readonly scrollArea = viewChild.required<ElementRef<HTMLElement>>('scroll');

  private warnedUnnamed = false;
  private searchTimer: ReturnType<typeof setTimeout> | null = null;
  /** Último termo emitido: a busca não emite de novo o mesmo valor. */
  private lastSearch = '';

  /** Mostra o campo de busca geral na barra superior. */
  readonly searchable = input(false, { transform: booleanAttribute });

  /** Nome acessível do campo de busca (rótulo visualmente oculto). */
  readonly searchLabel = input('Search');

  /** Texto de exemplo do campo. Sem ele, usa o `searchLabel`. */
  readonly searchPlaceholder = input<string>();

  /** Espera, em ms, entre a última tecla e a emissão do `search`. */
  readonly searchDebounce = input(300, { transform: numberAttribute });

  /** Termo de busca, sem espaços nas pontas. `''` quando o campo é limpo. */
  readonly search = output<string>();

  protected readonly searchId = this.idGenerator.getId(KwTableContainer.SEARCH_ID_PREFIX);

  /** A tabela é mais larga que a área de rolagem (lido do DOM, só no navegador). */
  protected readonly scrollable = signal(false);
  protected readonly labelledBy = signal<string | null>(null);
  protected readonly label = signal<string | null>(null);
  protected readonly hasName = computed(() => !!this.labelledBy() || !!this.label());

  constructor() {
    afterNextRender(() => this.observeResize());
    this.destroyRef.onDestroy(() => this.cancelSearch());

    afterEveryRender({
      write: () => this.ensureCaptionId(),
      read: () => {
        this.measure();
        this.resolveName();
        this.warnIfUnnamed();
      },
    });
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.cancelSearch();

    // Campo esvaziado (Backspace ou o "x" nativo do type="search"): volta à lista inteira na hora.
    if (!value.trim()) {
      this.emitSearch('');
      return;
    }

    this.searchTimer = setTimeout(() => this.emitSearch(value), this.searchDebounce());
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    const field = event.target as HTMLInputElement;

    if (event.key === 'Enter') {
      // Sem submit implícito de um <form> em volta: Enter só confirma a busca.
      event.preventDefault();
      this.emitSearch(field.value);
    } else if (event.key === 'Escape' && field.value) {
      // Só consome o Esc quando há o que limpar; vazio, ele segue (por exemplo, fecha um diálogo).
      event.preventDefault();
      event.stopPropagation();
      field.value = '';
      this.emitSearch('');
    }
  }

  private emitSearch(value: string): void {
    this.cancelSearch();
    const term = value.trim();
    if (term === this.lastSearch) return;

    this.lastSearch = term;
    this.search.emit(term);
  }

  private cancelSearch(): void {
    if (this.searchTimer === null) return;
    clearTimeout(this.searchTimer);
    this.searchTimer = null;
  }

  private table(): HTMLTableElement | null {
    return this.scrollArea().nativeElement.querySelector('table');
  }

  private measure(): void {
    const area = this.scrollArea().nativeElement;
    this.scrollable.set(area.scrollWidth > area.clientWidth);
  }

  /** Com `<caption>` como fonte do nome e sem `id`, gera um para o `aria-labelledby`. */
  private ensureCaptionId(): void {
    const table = this.table();
    if (
      !table ||
      this.attributeName(table, 'aria-labelledby') ||
      this.attributeName(table, 'aria-label')
    ) {
      return;
    }

    const caption = table.querySelector(':scope > caption');
    if (caption && !caption.id) {
      caption.id = this.idGenerator.getId(KwTableContainer.CAPTION_ID_PREFIX);
    }
  }

  /** Ordem do accname da tabela: `aria-labelledby`, `aria-label` e `<caption>`. */
  private resolveName(): void {
    const table = this.table();
    let labelledBy: string | null = null;
    let label: string | null = null;

    if (table) {
      labelledBy = this.attributeName(table, 'aria-labelledby');
      if (!labelledBy) {
        label = this.attributeName(table, 'aria-label');
        if (!label) labelledBy = table.querySelector(':scope > caption')?.id || null;
      }
    }

    this.labelledBy.set(labelledBy);
    this.label.set(label);
  }

  private attributeName(table: HTMLTableElement, name: string): string | null {
    return table.getAttribute(name)?.trim() || null;
  }

  private warnIfUnnamed(): void {
    if (!isDevMode() || this.warnedUnnamed || !this.scrollable() || this.hasName()) return;

    this.warnedUnnamed = true;
    console.warn(KwTableContainer.UNNAMED_WARNING, this.host);
  }

  /** Observa a área e a tabela: linhas novas e o viewport mudam a largura. Só no navegador. */
  private observeResize(): void {
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => this.measure());
    const table = this.table();

    observer.observe(this.scrollArea().nativeElement);
    if (table) observer.observe(table);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
