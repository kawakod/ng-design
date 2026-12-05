import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';

import { KwTable } from './table';
import { KwTableSortDirection } from './types/table.types';

/**
 * Cabeçalho ordenável: `<th scope="col" kwSortHeader="nome">Nome</th>` dentro de um
 * `<table kw-table>`. O conteúdo vira um botão; o clique cicla a ordem da coluna (crescente,
 * decrescente e sem ordem) no `sort` da tabela. O `th` da coluna ativa recebe `aria-sort`.
 */
@Component({
  selector: 'th[kwSortHeader]',
  templateUrl: './sort-header.html',
  styleUrl: './sort-header.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-sort-header',
    '[class.kw-sort-header--asc]': 'direction() === "asc"',
    '[class.kw-sort-header--desc]': 'direction() === "desc"',
    '[attr.aria-sort]': 'ariaSort()',
  },
})
export class KwSortHeader {
  private static readonly MISSING_TABLE_ERROR =
    '[KwSortHeader] th[kwSortHeader] precisa estar dentro de um <table kw-table>.';

  /** Chave da coluna, emitida em `KwTableSort.active`. */
  readonly kwSortHeader = input.required<string>();

  private readonly table = KwSortHeader.injectTable();

  /** Sentido desta coluna, ou `null` quando ela não é a ativa. */
  protected readonly direction = computed<KwTableSortDirection | null>(() => {
    const sort = this.table.sort();
    return sort?.active === this.kwSortHeader() ? sort.direction : null;
  });

  /** Só a coluna ativa recebe `aria-sort`; nas outras o atributo não existe. */
  protected readonly ariaSort = computed(() => {
    const direction = this.direction();
    if (!direction) return null;
    return direction === 'asc' ? 'ascending' : 'descending';
  });

  protected toggle(): void {
    this.table.cycleSort(this.kwSortHeader());
  }

  private static injectTable(): KwTable {
    const table = inject(KwTable, { optional: true });
    if (!table) throw new Error(KwSortHeader.MISSING_TABLE_ERROR);
    return table;
  }
}
