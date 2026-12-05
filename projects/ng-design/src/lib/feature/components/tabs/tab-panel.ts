import { Directive, HostAttributeToken, computed, effect, inject, input } from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwTabs } from './tabs';

/**
 * Painel de um `kw-tabs` no modo tablist: `[kw-tab-panel]`, ligado ao contêiner por referência
 * (`[for]="tabs"`, com `#tabs="kwTabs"`) e à aba pelo mesmo `value`. Fica `hidden` quando a aba não
 * está selecionada, é nomeado pela aba (`aria-labelledby`) e recebe foco pelo Tab (`tabindex="0"`),
 * como pede a APG quando o painel não começa com um elemento focável.
 */
@Directive({
  selector: '[kw-tab-panel]',
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'id',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[hidden]': '!selected()',
  },
})
export class KwTabPanel {
  /** Contêiner `kw-tabs` dono das abas. */
  readonly for = input.required<KwTabs>();

  /** Valor da aba que mostra este painel. */
  readonly value = input.required<string>();

  /** Id do painel: o do consumidor ou um gerado, estável na hidratação. */
  readonly id =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    inject(KwIdGenerator).getId('kw-tab-panel');

  protected readonly labelledBy = computed(() => this.for().tabId(this.value()));

  protected readonly selected = computed(() => this.for().selectedValue() === this.value());

  constructor() {
    // Roda também no servidor: o HTML pré-renderizado já sai com o `aria-controls` das abas.
    effect((onCleanup) => {
      const unregister = this.for().registerPanel(this.value(), this.id);
      onCleanup(unregister);
    });
  }
}
