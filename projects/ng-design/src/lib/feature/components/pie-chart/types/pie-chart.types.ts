import { KwChartCaptionTone } from '../../chart/types/chart.types';

/** Uso interno: fatia já calculada para o template. */
export interface KwPieChartSliceView {
  key: string;
  label: string;
  color: string;
  caption: string | null;
  captionTone: KwChartCaptionTone;
  valueText: string;
  percentText: string;
  ariaLabel: string;
  /** Caminho SVG da parte sólida; vazio quando a parte é zero. */
  solidPath: string;
  /** Caminho SVG da parte suave; `null` quando não há parte suave. */
  softPath: string | null;
}
