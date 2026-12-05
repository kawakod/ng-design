/** Uso interno: forma do marcador de uma série (repete a cada 6 séries, como a paleta). */
export type KwLineChartMarker =
  'circle' | 'square' | 'diamond' | 'triangle' | 'triangle-down' | 'hexagon';

/** Uso interno: ponto de uma série, em porcentagem da área de desenho. */
export interface KwLineChartPoint {
  key: string;
  x: string;
  y: string;
  /** O valor do grupo tem parte prevista: ponto vazado. */
  soft: boolean;
}

/** Uso interno: trecho entre dois pontos consecutivos. */
export interface KwLineChartSegment {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  /** Algum dos dois pontos tem parte prevista: trecho tracejado. */
  soft: boolean;
}

/** Uso interno: série já calculada. */
export interface KwLineChartSeriesView {
  key: string;
  color: string;
  marker: KwLineChartMarker;
  /** Caminho do marcador no tamanho padrão, centrado em (0, 0). */
  markerPath: string;
  /** Caminho do marcador no tamanho do grupo selecionado, centrado em (0, 0). */
  markerPathSelected: string;
  points: KwLineChartPoint[];
  segments: KwLineChartSegment[];
}
