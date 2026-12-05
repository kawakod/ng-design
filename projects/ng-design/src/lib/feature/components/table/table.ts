import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
} from '@angular/core';

import { KwTableSort } from './types/table.types';

/**
 * Estilo de tabela nativa: `<table kw-table>`. O app escreve `thead`, `tbody`, `tr`, `th` e `td`.
 * Dentro de um `kw-table-container`, a moldura e a rolagem horizontal ficam por conta dele.
 * Use `<caption>` (ou `aria-label`/`aria-labelledby` na tabela) e `th` com `scope`.
 *
 * Ordenação opcional: `th[kwSortHeader]` deixa o cabeçalho clicável e muda `sort`. A tabela só
 * guarda e emite a ordem (`[(sort)]` ou `(sortChange)`); quem ordena as linhas é o app, com
 * `kwSortRows` ou pela API.
 */
@Component({
  selector: 'table[kw-table]',
  template: '<ng-content />',
  styleUrl: './table.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-table',
    '[class.kw-table--dense]': 'dense()',
  },
})
export class KwTable {
  /** Padding menor nas células. */
  readonly dense = input(false, { transform: booleanAttribute });

  /** Ordenação ativa, ou `null` sem ordem. Use `[(sort)]` ou `(sortChange)`. */
  readonly sort = model<KwTableSort | null>(null);

  /**
   * Avança a ordem da coluna `active` no ciclo crescente, decrescente e sem ordem. Outra coluna
   * começa em crescente. Chamado pelo `KwSortHeader`.
   */
  cycleSort(active: string): void {
    const current = this.sort();

    if (current?.active !== active) {
      this.sort.set({ active, direction: 'asc' });
    } else if (current.direction === 'asc') {
      this.sort.set({ active, direction: 'desc' });
    } else {
      this.sort.set(null);
    }
  }
}
