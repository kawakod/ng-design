import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
  model,
  numberAttribute,
} from '@angular/core';

import { KwButton } from '../button/button';
import { kwPaginationRange } from './utils/pagination-range';

/**
 * Paginação controlada. `page` é `model`, então `[(page)]` ou `(pageChange)` sincronizam o estado.
 * Sem dados para mais de uma página, não renderiza nada. Anterior e Próxima nas bordas ficam
 * focáveis com `aria-disabled`, para o foco não cair no `<body>`.
 */
@Component({
  selector: 'kw-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
  imports: [KwButton],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-pagination',
  },
})
export class KwPagination {
  /** Página atual, a partir de 1. */
  readonly page = model<number>(1);
  readonly total = input.required({ transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly siblings = input(1, { transform: numberAttribute });
  readonly label = input('Paginação');
  readonly previousLabel = input('Página anterior');
  readonly nextLabel = input('Próxima página');
  /** Prefixo do nome de cada número, lido como "Página 3". */
  readonly pageLabel = input('Página');

  protected readonly pageCount = computed(() => {
    const size = this.pageSize();
    if (size <= 0) return 0;
    return Math.max(0, Math.ceil(this.total() / size));
  });

  protected readonly currentPage = computed(() =>
    Math.min(Math.max(this.page(), 1), Math.max(this.pageCount(), 1)),
  );

  /** Itens com chave estável: o número da página, ou `gap-start`/`gap-end` para o vão. */
  protected readonly entries = computed<
    { key: number | 'gap-start' | 'gap-end'; page: number | null }[]
  >(() =>
    kwPaginationRange(this.currentPage(), this.pageCount(), this.siblings()).map((item, index) =>
      item === '…'
        ? { key: index === 1 ? 'gap-start' : 'gap-end', page: null }
        : { key: item, page: item },
    ),
  );

  protected goTo(target: number): void {
    const next = Math.min(Math.max(target, 1), this.pageCount());
    if (next === this.currentPage()) return;
    this.page.set(next);
  }
}
