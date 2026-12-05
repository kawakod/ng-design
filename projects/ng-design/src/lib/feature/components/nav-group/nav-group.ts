import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';

/**
 * Grupo recolhível de navegação. Com `label`, o cabeçalho é um botão com `aria-expanded` que abre
 * e fecha a lista (`aria-controls`). Sem `label`, ou com `collapsible` falso, o rótulo é só texto
 * e a lista fica sempre aberta. Em `compact` (sidenav reduzida) o cabeçalho some e os itens
 * ficam visíveis só com ícone. `expanded` é um model: `[(expanded)]` deixa o app guardar o estado.
 * Os itens ficam em `role="group"` nomeado pelo rótulo. O `<nav>` é do consumidor.
 */
@Component({
  selector: 'kw-nav-group',
  exportAs: 'kwNavGroup',
  templateUrl: './nav-group.html',
  styleUrl: './nav-group.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-nav-group',
    '[class.kw-nav-group--compact]': 'compact()',
    '[class.kw-nav-group--closed]': '!open()',
  },
})
export class KwNavGroup {
  /** Rótulo do grupo, em caixa alta. Sem ele não há cabeçalho. */
  readonly label = input<string>();

  /** Estado aberto do grupo; `[(expanded)]` sincroniza nos dois sentidos. */
  readonly expanded = model(true);

  /** Permite recolher pelo cabeçalho. Falso mantém o rótulo como texto e a lista sempre aberta. */
  readonly collapsible = input(true, { transform: booleanAttribute });

  /** Sidenav reduzida: sem cabeçalho e com os itens sempre visíveis. */
  readonly compact = input(false, { transform: booleanAttribute });

  private readonly uid = inject(KwIdGenerator).getId('kw-nav-group');

  /** Id da lista, referenciado pelo `aria-controls` do cabeçalho. */
  protected readonly listId = `${this.uid}-items`;

  /** Id do rótulo, referenciado pelo `aria-labelledby` da lista. */
  protected readonly labelId = `${this.uid}-label`;

  /** Há cabeçalho e ele é um botão: com rótulo, fora da sidenav reduzida e recolhível. */
  protected readonly canToggle = computed(
    () => !!this.label() && this.collapsible() && !this.compact(),
  );

  /** Há cabeçalho, mesmo que não recolha (rótulo como texto). */
  protected readonly showHeader = computed(() => !!this.label() && !this.compact());

  protected readonly open = computed(() => !this.canToggle() || this.expanded());

  protected toggle(): void {
    this.expanded.update((value) => !value);
  }
}
