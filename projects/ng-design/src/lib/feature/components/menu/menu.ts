import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';

/**
 * Menu suspenso sobre a Popover API (`popover="auto"`): camada superior, Esc e clique fora fecham.
 * O gatilho é um `button[kwMenuTriggerFor]`; os itens são `[kw-menu-item]`. O cabeçalho não
 * interativo vai no slot `[kw-menu-header]`.
 *
 * O elemento com `popover` é só o invólucro: o cabeçalho fica fora do `role="menu"` interno, que só
 * contém os itens. O nome acessível do menu vem do cabeçalho, de `label` ou, sem os dois, do gatilho.
 */
@Component({
  selector: 'kw-menu',
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  exportAs: 'kwMenu',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-menu',
  },
})
export class KwMenu {
  private static nextId = 0;

  /** Nome acessível do menu (`aria-label`), usado quando não há cabeçalho. */
  readonly label = input<string>();

  /** Elemento com `popover`, usado pelo `KwMenuTrigger` para abrir, fechar e posicionar. */
  readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');

  private readonly instanceId = ++KwMenu.nextId;

  /** Id do invólucro com `popover`. */
  readonly panelId = `kw-menu-${this.instanceId}`;

  /** Id do elemento `role="menu"`, referenciado pelo `aria-controls` do gatilho. */
  readonly menuId = `kw-menu-${this.instanceId}-list`;

  protected readonly headerId = `kw-menu-${this.instanceId}-header`;

  /** Há conteúdo no slot `[kw-menu-header]` (lido do DOM depois de cada renderização). */
  private readonly hasHeader = signal(false);

  /** Id do gatilho que controla o menu. Atualizado pelo `KwMenuTrigger`, não pelo consumidor. */
  private readonly triggerId = signal<string | null>(null);

  /** Cabeçalho vence `label`, que vence o gatilho (APG menu button). */
  protected readonly labelledBy = computed(() => {
    if (this.hasHeader()) return this.headerId;
    if (this.label()) return null;
    return this.triggerId();
  });

  protected readonly ariaLabel = computed(() => (this.hasHeader() ? null : this.label() || null));

  constructor() {
    afterEveryRender({
      read: () => {
        const header = this.header().nativeElement;
        this.hasHeader.set(header.childElementCount > 0 || !!header.textContent?.trim());
      },
    });
  }

  /**
   * Registra o gatilho que nomeia o menu quando não há cabeçalho nem `label`.
   *
   * @internal Chamado pelo `KwMenuTrigger`.
   */
  setTrigger(id: string | null): void {
    this.triggerId.set(id);
  }
}
