/**
 * Item de `kw-command-list`. `data` carrega o valor de negócio devolvido em `execute`.
 * `highlight` é o trecho de `label` a destacar; é exibido com `<mark>`, sem HTML.
 */
export interface KwCommandItem<T> {
  id: string;
  label: string;
  /** Código curto exibido antes do rótulo, ex.: `APP-42`. */
  key?: string;
  /** Texto secundário alinhado à direita. */
  description?: string;
  /** Sigla curta, ex.: a empresa do item. */
  badge?: string;
  /** Nome de um ícone registrado com `provideKwIcons`. */
  icon?: string;
  /** Trecho de `label` a destacar com `<mark>`. */
  highlight?: string;
  data: T;
}

/** Grupo de itens de `kw-command-list`, com rótulo próprio. */
export interface KwCommandGroup<T> {
  label: string;
  items: readonly KwCommandItem<T>[];
}
