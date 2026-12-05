import { KwChartCaptionTone } from '../../chart/types/chart.types';

/** Uso interno: retângulo SVG; cada medida em porcentagem ou em pixels, conforme a direção. */
export interface KwBarChartRect {
  x: string;
  y: string;
  width: string;
  height: string;
}

/** Uso interno: barra já calculada de uma série. */
export interface KwBarChartBarView {
  key: string;
  color: string;
  solid: KwBarChartRect;
  soft: KwBarChartRect;
  hasSoft: boolean;
}

/** Uso interno: grupo já calculado para o template. */
export interface KwBarChartGroupView {
  key: string;
  label: string;
  caption: string | null;
  captionTone: KwChartCaptionTone;
  ariaLabel: string;
  bars: KwBarChartBarView[];
}
