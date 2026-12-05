/**
 * Destino de um segmento ou item de `kw-breadcrumb`, no formato do `routerLink`: uma string
 * (`'/projetos'`) ou uma lista de comandos (`['/projetos', id]`).
 */
export type KwBreadcrumbRoute = string | readonly unknown[];

/**
 * Item do menu de um segmento de `kw-breadcrumb`. Vira um link do roteador (`routerLink`);
 * `current` marca o item em que o usuário está (`aria-current="page"`).
 */
export interface KwBreadcrumbMenuItem {
  label: string;
  route: KwBreadcrumbRoute;
  queryParams?: Record<string, unknown>;
  current?: boolean;
}

/**
 * Segmento de `kw-breadcrumb`. Com `route`, vira link do roteador (exceto o último). Com `menu`,
 * vira um botão que abre a lista de irmãos. O último segmento é sempre o atual.
 */
export interface KwBreadcrumbSegment {
  label: string;
  route?: KwBreadcrumbRoute;
  queryParams?: Record<string, unknown>;
  menu?: readonly KwBreadcrumbMenuItem[];
}
