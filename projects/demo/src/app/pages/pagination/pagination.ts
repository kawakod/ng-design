import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { KwPagination, kwPaginationRange } from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { PAGINATION_I18N } from './pagination.i18n';

@Component({
  selector: 'app-pagination-page',
  imports: [KwPagination],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationPage {
  protected readonly t = inject(I18n).pick(PAGINATION_I18N);

  protected readonly fewPage = signal(2);
  protected readonly startPage = signal(1);
  protected readonly manyPage = signal(50);

  /** Casos de `kwPaginationRange`: início, meio, fim e `pageCount` pequeno. */
  protected readonly rangeCases = computed<{ label: string; page: number; pageCount: number }[]>(
    () => {
      const t = this.t();
      return [
        { label: t.rangeStart, page: 1, pageCount: 100 },
        { label: t.rangeMiddle, page: 50, pageCount: 100 },
        { label: t.rangeEnd, page: 100, pageCount: 100 },
        { label: t.rangeSmall, page: 2, pageCount: 3 },
      ];
    },
  );

  protected readonly rangeResults = computed(() =>
    this.rangeCases().map((item) => ({
      ...item,
      items: kwPaginationRange(item.page, item.pageCount, 1).join(' '),
    })),
  );
}
