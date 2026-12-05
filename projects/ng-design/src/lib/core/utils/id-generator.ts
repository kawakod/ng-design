import { Injectable } from '@angular/core';

/**
 * Gera ids de elemento únicos dentro de uma aplicação.
 *
 * O contador mora no injector raiz, não no módulo: cada aplicação (o render do servidor, cada rota
 * do prerender e o cliente) começa do zero e conta na ordem de render. Assim os ids do servidor e os
 * do cliente coincidem na hidratação.
 */
@Injectable({ providedIn: 'root' })
export class KwIdGenerator {
  private readonly counters = new Map<string, number>();

  /** Próximo id do prefixo, no formato `<prefix>-<n>`, com `n` a partir de 0. */
  getId(prefix: string): string {
    const next = this.counters.get(prefix) ?? 0;
    this.counters.set(prefix, next + 1);
    return `${prefix}-${next}`;
  }
}
