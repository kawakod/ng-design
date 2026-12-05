/**
 * Valor do `KwBadge`: `true` mostra um ponto; número ou texto mostra um contador;
 * `false`, `null`, `0` e texto vazio ocultam o badge.
 */
export type KwBadgeValue = number | string | boolean | null;

/** Interno: o que o badge está mostrando. */
export type KwBadgeKind = 'hidden' | 'dot' | 'count';

/** Interno: resultado de `resolveView`. */
export interface KwBadgeView {
  readonly kind: KwBadgeKind;
  readonly text: string;
}
