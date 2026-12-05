import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { KwPagination, kwPaginationRange } from '@kawakod/ng-design';

@Component({
  selector: 'app-pagination-page',
  imports: [KwPagination],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationPage {
  protected readonly fewPage = signal(2);
  protected readonly startPage = signal(1);
  protected readonly manyPage = signal(50);

  /** Casos de `kwPaginationRange`: início, meio, fim e `pageCount` pequeno. */
  protected readonly rangeCases: { label: string; page: number; pageCount: number }[] = [
    { label: 'Start (1 of 100)', page: 1, pageCount: 100 },
    { label: 'Middle (50 of 100)', page: 50, pageCount: 100 },
    { label: 'End (100 of 100)', page: 100, pageCount: 100 },
    { label: 'Small pageCount (2 of 3)', page: 2, pageCount: 3 },
  ];

  protected readonly rangeResults = computed(() =>
    this.rangeCases.map((item) => ({
      ...item,
      items: kwPaginationRange(item.page, item.pageCount, 1).join(' '),
    })),
  );
}
