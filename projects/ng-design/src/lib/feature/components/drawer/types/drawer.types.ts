import { KwModalCloseAttempt } from '../../../../core/overlay/types/modal.types';

/** Lado de onde a gaveta sai, conforme a direção do texto: `start` (início) ou `end` (fim). */
export type KwDrawerPosition = 'start' | 'end';

/** Tentativa de fechamento barrada. Alias de `KwModalCloseAttempt`, com o nome público da origem. */
export type KwDrawerCloseAttempt = KwModalCloseAttempt;
