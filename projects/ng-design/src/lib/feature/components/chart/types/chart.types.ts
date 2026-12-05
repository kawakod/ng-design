import { KwColor } from '../../../../core/theme/types/kw-color';

/** Direção das barras: `vertical` (colunas) ou `horizontal` (uma linha por grupo). */
export type KwChartOrientation = 'vertical' | 'horizontal';

/**
 * Série de um gráfico. Nas barras e nas linhas, a de índice N (a partir de 1) usa o token
 * `--kw-chart-N`, a menos que `color` seja informado. Na pizza, uma única série é desenhada e a cor
 * vem de cada grupo.
 */
export interface KwChartSeries {
  /** Chave da série, usada em `KwChartGroup.values`. */
  key: string;
  /** Nome da série, exibido na legenda, no tooltip e no texto acessível. */
  label: string;
  /**
   * Cor da série, para quando ela tem significado (ex.: `danger` para prejuízo). Um nome de `KwColor`
   * vira `var(--kw-color-<nome>)`; qualquer outro valor é usado como cor CSS. Tem precedência sobre
   * `--kw-chart-N`. Sem ela, vale `--kw-chart-N` e, se o tema não o definir, a cor de intenção.
   */
  color?: KwColor | (string & {});
}

/**
 * Valor de uma série em um grupo. `solid` é a parte confirmada e `soft` a parte prevista. O total
 * desenhado é `solid + soft`. Valores negativos não são suportados: viram zero (com aviso no console
 * em modo de desenvolvimento).
 *
 * A parte suave é desenhada em versão clara (preenchimento de 35%) e com tracejado na cor da série.
 * O preenchimento sozinho não chega a 3:1 contra o fundo: quem separa a parte suave é o tracejado
 * (`stroke-width` 1,5), que mantém o contraste da cor da série. Só há parte suave quando `soft` é
 * maior que zero.
 */
export interface KwChartValue {
  /** Parte sólida (ex.: realizado). */
  solid: number;
  /** Parte suave, somada à sólida (ex.: previsto). */
  soft?: number;
}

/**
 * Cor do `caption` de um grupo: texto suave, sucesso ou perigo. A cor é só reforço: o texto do
 * `caption` precisa carregar o sentido sozinho (ex.: o sinal `+` ou `−`).
 */
export type KwChartCaptionTone = 'default' | 'positive' | 'negative';

/** Grupo de um gráfico: um mês nas barras e nas linhas, uma fatia na pizza. */
export interface KwChartGroup {
  /** Chave do grupo, emitida por `groupSelect` e comparada com `selected`. */
  key: string;
  /** Rótulo curto (ex.: `jun/26`). */
  label: string;
  /**
   * Texto opcional abaixo do rótulo (ex.: o resultado do grupo). Entra no texto acessível como está,
   * então precisa carregar o sinal (`+1.200`, `−300`) em vez de depender de `captionTone`.
   */
  caption?: string;
  /** Cor do `caption`. Padrão `default`. Não é anunciada: o sentido precisa estar no texto. */
  captionTone?: KwChartCaptionTone;
  /**
   * Cor da fatia na pizza (`kw-pie-chart`), para quando ela tem significado. Mesma regra de
   * `KwChartSeries.color`. Barras e linhas ignoram: nelas a cor é da série.
   */
  color?: KwColor | (string & {});
  /** Valores por chave de série. Série ausente conta como zero. */
  values: Readonly<Record<string, KwChartValue>>;
}

/** Uso interno: item de legenda de uma série. */
export interface KwChartLegendItem {
  key: string;
  label: string;
  color: string;
}

/** Uso interno: linha de dado de uma série no tooltip. */
export interface KwChartTooltipRow {
  key: string;
  label: string;
  color: string;
  solid: string;
  soft: string | null;
}

/** Uso interno: dados de um grupo para o tooltip e o nome acessível. */
export interface KwChartGroupInfo {
  key: string;
  label: string;
  caption: string | null;
  captionTone: KwChartCaptionTone;
  ariaLabel: string;
  rows: KwChartTooltipRow[];
}

/** Uso interno: topo e passo do eixo de valores. */
export interface KwChartScale {
  top: number;
  step: number;
}

/** Uso interno: linha de grade do eixo de valores. `position` é a distância do zero, em %. */
export interface KwChartTick {
  value: number;
  text: string;
  position: number;
}

/** Uso interno: posição do tooltip em relação ao host. Lados nulos ficam em `auto`. */
export interface KwChartTooltipPlacement {
  key: string;
  top: number | null;
  bottom: number | null;
  left: number | null;
  right: number | null;
  maxWidth: number;
}
