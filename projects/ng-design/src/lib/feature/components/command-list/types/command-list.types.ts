import { KwCommandItem } from './command-item';

/** Trecho do rótulo de uma opção; `mark` indica o trecho destacado. Uso interno. */
export interface KwCommandPart {
  text: string;
  mark: boolean;
}

/** Opção renderizada, já numerada na lista achatada. Uso interno. */
export interface KwCommandOption<T> {
  item: KwCommandItem<T>;
  /** Posição do item na lista achatada de todos os grupos. */
  index: number;
  parts: KwCommandPart[];
}

/** Grupo renderizado, só com opções. Uso interno. */
export interface KwCommandSection<T> {
  label: string;
  options: KwCommandOption<T>[];
}
