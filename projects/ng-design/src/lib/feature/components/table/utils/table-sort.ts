import { KwTableSort } from '../types/table.types';

/** Regras de comparação do `kwSortRows`. Uso interno do arquivo. */
class KwTableSortComparer {
  /**
   * Strings: locale padrão do ambiente (o do navegador no cliente), números dentro do texto pelo
   * valor ("item 2" antes de "item 10") e sem diferenciar acento nem caixa na comparação base.
   */
  private static collator: Intl.Collator | null = null;

  /** Compara dois valores no sentido crescente. Vazios (`null`, `undefined`, `NaN`) não chegam aqui. */
  static compare(a: unknown, b: unknown): number {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'bigint' && typeof b === 'bigint') return a < b ? -1 : a > b ? 1 : 0;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
    if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);

    return KwTableSortComparer.getCollator().compare(String(a), String(b));
  }

  /** `null`, `undefined`, `NaN` e datas inválidas: vão sempre para o fim. */
  static isEmpty(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === 'number') return Number.isNaN(value);
    if (value instanceof Date) return Number.isNaN(value.getTime());
    return false;
  }

  static defaultAccessor(row: unknown, key: string): unknown {
    return (row as Record<string, unknown>)?.[key];
  }

  private static getCollator(): Intl.Collator {
    KwTableSortComparer.collator ??= new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: 'base',
    });
    return KwTableSortComparer.collator;
  }
}

/**
 * Devolve uma cópia das linhas ordenada por `sort`. Sem `sort`, a cópia mantém a ordem original.
 *
 * Compara números, `Date`, booleanos e strings (com `Intl.Collator`, `numeric: true` e
 * `sensitivity: 'base'`). Valores vazios (`null`, `undefined`, `NaN`, data inválida) ficam sempre no
 * fim, nos dois sentidos. A ordenação é estável e o array original não muda.
 *
 * @param rows linhas na ordem original
 * @param sort ordenação ativa (o `sort` do `KwTable`), ou `null`
 * @param accessor lê o valor da coluna `key` na linha; o padrão é `row[key]`
 */
export function kwSortRows<T>(
  rows: readonly T[],
  sort: KwTableSort | null,
  accessor: (row: T, key: string) => unknown = KwTableSortComparer.defaultAccessor,
): T[] {
  if (!sort) return [...rows];

  const sign = sort.direction === 'desc' ? -1 : 1;
  const entries = rows.map((row, index) => ({ row, index, value: accessor(row, sort.active) }));

  entries.sort((a, b) => {
    const aEmpty = KwTableSortComparer.isEmpty(a.value);
    const bEmpty = KwTableSortComparer.isEmpty(b.value);

    if (aEmpty || bEmpty) {
      if (aEmpty && bEmpty) return a.index - b.index;
      return aEmpty ? 1 : -1;
    }

    return sign * KwTableSortComparer.compare(a.value, b.value) || a.index - b.index;
  });

  return entries.map((entry) => entry.row);
}
