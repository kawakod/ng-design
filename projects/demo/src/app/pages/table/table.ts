import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  KwButton,
  KwSortHeader,
  KwTable,
  KwTableContainer,
  KwTableSort,
  kwSortRows,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { TABLE_I18N } from './table.i18n';

interface Company {
  readonly name: string;
  readonly city: string;
  readonly users: number;
  readonly document: string;
}

@Component({
  selector: 'app-table-page',
  imports: [KwButton, KwSortHeader, KwTable, KwTableContainer],
  templateUrl: './table.html',
  styleUrl: './table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablePage {
  protected readonly t = inject(I18n).pick(TABLE_I18N);

  private static readonly DIRECTORY: readonly Company[] = [
    { name: 'Alpha Trading', city: 'Chicago', users: 12, document: '12-3456789' },
    { name: 'Beta Services', city: 'Denver', users: 4, document: '23-4567890' },
    { name: 'Gamma Industries', city: 'New York', users: 37, document: '34-5678901' },
    { name: 'Delta Logistics', city: 'Chicago', users: 120, document: '45-6789012' },
    { name: 'Epsilon Labs', city: 'Austin', users: 9, document: '56-7890123' },
    { name: 'Zeta Foods', city: 'Denver', users: 58, document: '67-8901234' },
    { name: 'Eta Energy', city: 'Houston', users: 210, document: '78-9012345' },
    { name: 'Theta Health', city: 'Boston', users: 31, document: '89-0123456' },
  ];

  protected readonly companies: readonly Company[] = [
    { name: 'Alpha Trading', city: 'Chicago', users: 12, document: '12-3456789' },
    { name: 'Beta Services', city: 'Denver', users: 4, document: '23-4567890' },
    { name: 'Gamma Industries', city: 'New York', users: 37, document: '34-5678901' },
  ];

  protected readonly total = TablePage.DIRECTORY.length;
  protected readonly term = signal('');
  protected readonly sort = signal<KwTableSort | null>(null);

  /** Filtro do app (nome ou cidade) e ordenação local com `kwSortRows`. */
  protected readonly rows = computed(() => {
    const term = this.term().toLocaleLowerCase();
    const filtered = term
      ? TablePage.DIRECTORY.filter((company) =>
          [company.name, company.city].some((value) => value.toLocaleLowerCase().includes(term)),
        )
      : TablePage.DIRECTORY;

    return kwSortRows(filtered, this.sort());
  });
}
