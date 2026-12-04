import { EnvironmentInjector, Injectable, Type, createComponent, inject } from '@angular/core';

/**
 * Registra, uma vez por aplicação, cada componente "portador de estilos".
 *
 * O injector raiz é único por aplicação, então o `Set` privado já escopa o controle por app.
 */
@Injectable({ providedIn: 'root' })
export class KwStyleLoader {
  private readonly loaded = new Set<Type<unknown>>();
  private readonly environmentInjector = inject(EnvironmentInjector);

  load(styleHost: Type<unknown>): void {
    if (this.loaded.has(styleHost)) {
      return;
    }

    this.loaded.add(styleHost);
    createComponent(styleHost, { environmentInjector: this.environmentInjector });
  }
}

/**
 * Garante que os estilos de um componente "portador de estilos" estejam no documento.
 *
 * Diretivas não têm `styleUrl`. Para elas, a lib declara um componente sem template, com
 * `ViewEncapsulation.None`, só para carregar o CSS. Criar esse componente uma vez por aplicação
 * registra os estilos no `<head>`; a instância nunca é anexada à tela nem destruída.
 *
 * Precisa rodar em contexto de injeção (construtor ou inicializador de campo).
 */
export function injectKwStyles(styleHost: Type<unknown>): void {
  inject(KwStyleLoader).load(styleHost);
}
