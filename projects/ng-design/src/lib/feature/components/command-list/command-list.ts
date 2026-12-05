import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  linkedSignal,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwIcon } from '../icon/icon';
import { KwSpinner } from '../spinner/spinner';
import { KwCommandGroup, KwCommandItem } from './types/command-item';
import { KwCommandOption, KwCommandPart, KwCommandSection } from './types/command-list.types';

/**
 * Campo de busca com lista agrupada navegável pelo teclado (padrão combobox + listbox). O foco
 * fica sempre no campo: o item ativo é indicado por `aria-activedescendant`. Setas, Home e End
 * movem o ativo (sem dar a volta); Enter e clique emitem `execute`. Tab é repassado por
 * `keydownTab`, para o app decidir o que fazer. Rodapé opcional em `[kw-command-footer]`.
 * Informe `label`: o placeholder não é nome acessível.
 */
@Component({
  selector: 'kw-command-list',
  templateUrl: './command-list.html',
  styleUrl: './command-list.css',
  imports: [KwIcon, KwSpinner],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-command-list',
  },
})
export class KwCommandList<T> {
  /** Grupos já filtrados pelo app. Ao mudar, o item ativo volta ao primeiro. */
  readonly groups = input<readonly KwCommandGroup<T>[]>([]);

  /** Texto do campo; `[(query)]` ou `[query]` com `(queryChange)` sincronizam com o app. */
  readonly query = model('');

  /** Placeholder do campo. */
  readonly placeholder = input('');

  /** Nome acessível do campo e da lista (`aria-label`). */
  readonly label = input<string>();

  /** Mostra um indicador discreto no campo enquanto a busca roda. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Texto do indicador de carregamento, lido por leitor de tela. */
  readonly loadingLabel = input('Carregando…');

  /** Texto exibido com a lista vazia, somente quando há `query` digitada. */
  readonly emptyText = input('Nada encontrado.');

  /** Emitido ao acionar o item ativo (Enter) ou um item (clique). */
  readonly execute = output<KwCommandItem<T>>();

  /** Tab repassado sem ser tratado, para o app ampliar o escopo da busca. */
  readonly keydownTab = output<KeyboardEvent>();

  private readonly uid = inject(KwIdGenerator).getId('kw-command-list');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly listbox = viewChild<ElementRef<HTMLElement>>('listbox');
  private warnedMissingLabel = false;

  /** Id do campo. */
  protected readonly inputId = `${this.uid}-input`;
  /** Id da lista, referenciado pelo `aria-controls` do campo. */
  protected readonly listId = `${this.uid}-listbox`;

  /** Grupos com itens, com cada item já numerado na lista achatada. */
  protected readonly sections = computed<KwCommandSection<T>[]>(() => {
    let index = 0;

    return this.groups()
      .map((group) => ({
        label: group.label,
        options: group.items.map((item) => ({
          item,
          index: index++,
          parts: KwCommandList.splitHighlight(item.label, item.highlight),
        })),
      }))
      .filter((section) => section.options.length > 0);
  });

  private readonly options = computed(() => this.sections().flatMap((section) => section.options));

  protected readonly hasOptions = computed(() => this.options().length > 0);

  protected readonly showEmpty = computed(() => !this.hasOptions() && this.query() !== '');

  /** Índice do item ativo; volta a zero sempre que `groups` muda. */
  protected readonly activeIndex = linkedSignal({
    source: this.groups,
    computation: () => 0,
  });

  private readonly activeOption = computed(() => this.options()[this.activeIndex()] ?? null);

  protected readonly activeDescendant = computed(() => {
    const option = this.activeOption();
    return option ? this.optionId(option.index) : null;
  });

  constructor() {
    // Mexe no DOM, então roda só no cliente e depois da renderização.
    afterRenderEffect({
      write: () => {
        const index = this.activeIndex();
        this.groups();

        untracked(() => {
          const listbox = this.listbox()?.nativeElement;
          if (!listbox) return;

          if (index === 0) {
            listbox.scrollTop = 0;
            return;
          }
          listbox
            .querySelector<HTMLElement>(`[data-index="${index}"]`)
            ?.scrollIntoView({ block: 'nearest' });
        });
      },
    });

    // Em dev, avisa uma vez quando não há nome acessível além do placeholder.
    afterRenderEffect(() => {
      if (!isDevMode() || this.warnedMissingLabel) return;
      if (this.label() || this.host.getAttribute('aria-labelledby')?.trim()) return;

      this.warnedMissingLabel = true;
      console.warn('[KwCommandList] sem label: o placeholder não é nome acessível.', this.host);
    });
  }

  protected groupId(section: number): string {
    return `${this.uid}-group-${section}`;
  }

  protected optionId(index: number): string {
    return `${this.uid}-option-${index}`;
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onSelect(option: KwCommandOption<T>): void {
    this.activeIndex.set(option.index);
    this.execute.emit(option.item);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing) return;

    if (event.key === 'Tab') {
      this.keydownTab.emit(event);
      return;
    }

    const count = this.options().length;
    if (count === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.set(Math.min(this.activeIndex() + 1, count - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.set(Math.max(this.activeIndex() - 1, 0));
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.activeIndex.set(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.activeIndex.set(count - 1);
    } else if (event.key === 'Enter') {
      const option = this.activeOption();
      if (!option) return;

      event.preventDefault();
      this.execute.emit(option.item);
    }
  }

  /** Divide `label` em partes, marcando a primeira ocorrência de `term` (sem diferenciar maiúsculas). */
  private static splitHighlight(label: string, term: string | undefined): KwCommandPart[] {
    if (!term) return [{ text: label, mark: false }];

    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(escaped, 'i').exec(label);
    if (!match) return [{ text: label, mark: false }];

    const start = match.index;
    const end = start + match[0].length;
    return [
      { text: label.slice(0, start), mark: false },
      { text: label.slice(start, end), mark: true },
      { text: label.slice(end), mark: false },
    ].filter((part) => part.text !== '');
  }
}
