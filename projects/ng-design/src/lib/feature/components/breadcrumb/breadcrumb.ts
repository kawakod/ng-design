import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { KwMenu } from '../menu/menu';
import { KwMenuItem } from '../menu/menu-item';
import { KwMenuTrigger } from '../menu/menu-trigger';
import { KwBreadcrumbRoute, KwBreadcrumbSegment } from './types/breadcrumb-segment';

/**
 * Caminho de navegação (`nav` com `ol`). Os segmentos vêm do app; o último é o atual
 * (`aria-current="page"`, sem link). Segmentos com `menu` abrem um `kw-menu` com os irmãos.
 * Quando o contêiner fica estreito (`container` de até 30rem), os segmentos do meio saem da linha e
 * aparecem num "…" que abre um menu com todos eles.
 *
 * Os links usam o `RouterLink`: o `href` real sai no HTML (inclusive no prerender) e a navegação é
 * SPA, sem código no app. Requer o roteador (`provideRouter`) na aplicação.
 */
@Component({
  selector: 'kw-breadcrumb',
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.css',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger, RouterLink],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-breadcrumb',
  },
})
export class KwBreadcrumb {
  /** Segmentos do caminho, do mais geral ao mais específico. */
  readonly segments = input<readonly KwBreadcrumbSegment[]>([]);

  /** Nome acessível da navegação (`aria-label`). */
  readonly label = input('Caminho');

  /** Nome acessível do botão "…", que também nomeia o menu dos segmentos ocultos. */
  readonly collapsedLabel = input('Mostrar segmentos ocultos');

  /** O colapso só existe com três ou mais segmentos: primeiro, meio e último. */
  protected readonly collapsible = computed(() => this.segments().length > 2);

  /** Segmentos do meio, os que somem em telas estreitas. */
  protected readonly middle = computed(() => this.segments().slice(1, -1));

  /**
   * Itens do "…": todos os segmentos do meio, com link quando têm rota e desabilitados quando não
   * têm. O menu de irmãos de um segmento não é acessível por aqui (só o próprio segmento).
   */
  protected readonly hiddenItems = computed(() =>
    this.middle().map(({ label, route, queryParams }) => ({ label, route, queryParams })),
  );

  /** Comandos para o `routerLink`, que não aceita array `readonly`: a string ou uma cópia. */
  protected commands(route: KwBreadcrumbRoute): string | unknown[] {
    return typeof route === 'string' ? route : [...route];
  }
}
