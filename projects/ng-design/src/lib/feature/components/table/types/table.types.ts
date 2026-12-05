/** Sentido da ordenação de uma coluna. */
export type KwTableSortDirection = 'asc' | 'desc';

/** Ordenação ativa da tabela: a chave da coluna (`kwSortHeader`) e o sentido. */
export interface KwTableSort {
  readonly active: string;
  readonly direction: KwTableSortDirection;
}
