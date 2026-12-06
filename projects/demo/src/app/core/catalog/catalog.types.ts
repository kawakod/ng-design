import { Type } from '@angular/core';

export type CatalogCategoryId = 'actions' | 'forms' | 'data' | 'feedback' | 'navigation' | 'layout';

export interface CatalogCategory {
  readonly id: CatalogCategoryId;
  readonly label: string;
}

export interface CatalogItem {
  readonly slug: string;
  readonly name: string;
  readonly category: CatalogCategoryId;
  /** Seletor principal do componente; a busca do menu também procura por ele. */
  readonly selector: string;
  readonly load: () => Promise<Type<unknown>>;
}

export interface CatalogGroup extends CatalogCategory {
  readonly items: readonly CatalogItem[];
}
