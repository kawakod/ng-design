import { Directive } from '@angular/core';

/**
 * Rodapé de ações do `kw-dialog`: alinha os botões à direita e fica preso à base do painel quando
 * o conteúdo rola, para que as ações continuem à vista. Em telas estreitas, os botões empilham com
 * a ação principal (a última) no topo.
 */
@Directive({
  selector: '[kw-dialog-actions]',
  host: { class: 'kw-dialog__actions' },
})
export class KwDialogActions {}
