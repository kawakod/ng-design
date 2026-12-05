export type KwErrorParams = Record<string, unknown>;
export type KwErrorMessage = string | ((params: KwErrorParams) => string);
export type KwErrorMessages = Record<string, KwErrorMessage>;

/** Erro de validação no formato comum aos reactive forms e ao Signal Forms. */
export interface KwNormalizedError {
  /** Chave do erro em minúsculas (`required`, `minlength`...). */
  readonly key: string;
  readonly params: KwErrorParams;
  /** Mensagem do próprio erro (`required(p, { message })` no Signal Forms). */
  readonly message?: string;
}
