import { InjectionToken } from '@angular/core';

/**
 * Contêiner que, como o `<kw-form-field>`, gera ids para os `[kw-hint]` e `[kw-error]` projetados,
 * sem ser campo de um controle só.
 */
export const KW_FIELD_GROUP = new InjectionToken<object>('KW_FIELD_GROUP');
