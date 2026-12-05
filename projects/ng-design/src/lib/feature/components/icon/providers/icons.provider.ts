import { InjectionToken, Provider, inject } from '@angular/core';

import { KwIconRegistry } from '../types/icon.types';

/**
 * Token interno `multi` com os conjuntos de ícones registrados no próprio injetor. Cada chamada de
 * `provideKwIcons` adiciona um item. Ele só enxerga o injetor onde foi provido.
 */
const KW_ICON_SETS = new InjectionToken<KwIconRegistry[]>('KW_ICON_SETS');

/**
 * Registro de ícones efetivo para o injetor: o registro do injetor pai unido aos conjuntos locais.
 * Em nome repetido, o último conjunto local vence e o injetor mais próximo vence o pai.
 */
export const KW_ICONS = new InjectionToken<KwIconRegistry>('KW_ICONS');

/**
 * Registra os desenhos dos ícones usados pelo app, por nome.
 *
 * Informe só o conteúdo interno do SVG (`'<path d="…"/>'`). O `KwIcon` monta o `<svg>` de 24×24.
 * Os registros se somam entre injetores: um `provideKwIcons` numa rota lazy ou num componente
 * mantém os ícones do `app.config`. Em nome repetido, vale o do injetor mais próximo e, no mesmo
 * injetor, o último registrado.
 *
 * @example
 * providers: [provideKwIcons({ search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' })]
 */
export function provideKwIcons(icons: KwIconRegistry): Provider[] {
  return [
    { provide: KW_ICON_SETS, useValue: icons, multi: true },
    {
      provide: KW_ICONS,
      useFactory: (): KwIconRegistry => {
        const parent = inject(KW_ICONS, { skipSelf: true, optional: true });
        const local = inject(KW_ICON_SETS);
        return Object.assign({}, parent, ...local);
      },
    },
  ];
}
