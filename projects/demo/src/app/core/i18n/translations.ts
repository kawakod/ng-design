/** Idiomas da demo. O inglês é o principal. */
export type Lang = 'en' | 'pt-BR';

/**
 * Textos de uma página ou componente em todos os idiomas. O formato vem do inglês e o
 * pt-BR precisa ter as mesmas chaves, então uma tradução faltando quebra o build.
 */
export type Translations<T> = Readonly<Record<Lang, T>>;
