# @kawakod/ng-design

Componentes de UI para Angular 22, configurados só por variáveis CSS, sem exigir Tailwind no app.

## Instalação

```bash
npm i @kawakod/ng-design
```

## Tema

Inclua os temas em `styles` (no `angular.json`) ou importe no `styles.css` do app:

```css
@import '@kawakod/ng-design/themes/default.css';
@import '@kawakod/ng-design/themes/dark.css';
```

O dark é ativado com `data-theme="dark"` no `<html>`:

```html
<html data-theme="dark"></html>
```

O seletor do `dark.css` é `:root[data-theme="dark"]`. Se o app preferir outro mecanismo (classe, `prefers-color-scheme`), não importe o `dark.css` e defina os tokens dark no próprio seletor.

Para um tema próprio, defina os tokens obrigatórios da tabela abaixo em `:root`.

### Acessibilidade (contraste)

Os pares `X`/`on-X` dos temas padrão atendem a WCAG AA. Temas próprios devem manter contraste de 4.5:1 para texto e de 3:1 para anel de foco e bordas.

### Tokens globais

| Token                                                                           | Obrigatório | Padrão / derivado de                                              | Uso                                                                 |
| ------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| `--kw-color-background`                                                         | Sim         | —                                                                 | Fundo da página                                                     |
| `--kw-color-surface`                                                            | Sim         | —                                                                 | Fundo de superfícies (cards, campos)                                |
| `--kw-color-text`                                                               | Sim         | —                                                                 | Texto principal                                                     |
| `--kw-color-text-muted`                                                         | Sim         | —                                                                 | Texto secundário                                                    |
| `--kw-color-border`                                                             | Sim         | —                                                                 | Bordas neutras                                                      |
| `--kw-color-border-strong`                                                      | Não         | `--kw-color-border`                                               | Borda dos controles de formulário (3:1 contra surface e background) |
| `--kw-color-X` (`primary`, `secondary`, `success`, `warning`, `danger`, `info`) | Sim         | —                                                                 | Cor de intenção                                                     |
| `--kw-color-on-X`                                                               | Sim         | —                                                                 | Texto sobre a cor de intenção                                       |
| `--kw-color-X-hover`                                                            | Não         | `color-mix(in oklab, X, black 12%)` (no dark padrão: `white 15%`) | Hover das variantes sólidas                                         |
| `--kw-color-X-soft`                                                             | Não         | `color-mix(in oklab, X 15%, surface)`                             | Fundos suaves                                                       |
| `--kw-spacing`                                                                  | Sim         | —                                                                 | Unidade base de espaçamento                                         |
| `--kw-radius-md`                                                                | Sim         | —                                                                 | Raio padrão                                                         |
| `--kw-radius-sm`                                                                | Não         | `md × 0.5`                                                        | Raio menor                                                          |
| `--kw-radius-lg`                                                                | Não         | `md × 1.5`                                                        | Raio maior                                                          |
| `--kw-font-sans`                                                                | Sim         | —                                                                 | Fonte dos componentes                                               |
| `--kw-font-mono`                                                                | Não         | `ui-monospace, monospace`                                         | Fonte monoespaçada                                                  |

Todos os estilos da lib ficam dentro de `:where()`, com especificidade 0: qualquer classe do app vence sem `!important`.

Os tokens de cada componente são documentados junto com o componente.

## KwButton

Botão de atributo, standalone, com `ViewEncapsulation.None`.

```ts
import { KwButton } from '@kawakod/ng-design';
```

```html
<button kw-button color="primary" variant="solid">Salvar</button>
<a kw-button href="/ajuda" variant="outline">Ajuda</a>
```

Seletores: `button[kw-button]` e `a[kw-button]`.

### Inputs

| Input                 | Tipo              | Padrão      | Descrição                                                        |
| --------------------- | ----------------- | ----------- | ---------------------------------------------------------------- |
| `color`               | `KwColor`         | `'primary'` | `primary`, `secondary`, `success`, `warning`, `danger` ou `info` |
| `variant`             | `KwButtonVariant` | `'solid'`   | `solid`, `outline` ou `ghost`                                    |
| `size`                | `KwButtonSize`    | `'md'`      | `sm`, `md` ou `lg` (veja "Tamanhos")                             |
| `custom`              | `boolean`         | `false`     | Remove o padding, para conteúdo próprio                          |
| `iconOnly`            | `boolean`         | `false`     | Botão quadrado só com ícone (exige nome acessível)               |
| `rounded`             | `boolean`         | `false`     | Bordas totalmente arredondadas                                   |
| `loading`             | `boolean`         | `false`     | Estado de carregamento (veja abaixo)                             |
| `loadingText`         | `string`          | —           | Texto do carregamento (só leitores de tela no `iconOnly`)        |
| `disabled`            | `boolean`         | `false`     | Desabilita o botão ou o link                                     |
| `disabledInteractive` | `boolean`         | `false`     | Mantém o botão focável ao desabilitar                            |

### Desabilitar

Use `[disabled]` (e `disabledInteractive`) em `<button>` e em `<a>`.

| Caso                                                   | Resultado                                                                                                 |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `<button disabled>` ou `[disabled]="true"`             | `disabled` nativo, fora da ordem de tabulação, sem clique                                                 |
| `<button disabled disabledInteractive>`                | Sem `disabled` nativo, `aria-disabled="true"`, focável, clique bloqueado                                  |
| `<a href disabled>` (com ou sem `disabledInteractive`) | `aria-disabled="true"`, sem atributo `disabled`, focável, clique e navegação bloqueados (Enter inclusive) |
| `aria-disabled="true"` estático                        | Aceito; o clique é bloqueado                                                                              |
| `loading`                                              | Clique bloqueado, `aria-busy="true"` e `aria-disabled="true"`                                             |

`[attr.aria-disabled]` dinâmico não é suportado: o host controla esse atributo e o valor do consumidor é ignorado. Use `[disabled]`.

### Slots

- `[kw-icon-start]` e `[kw-icon-end]`: ícones antes e depois do texto. Aceitam `<kw-icon>` ou um `<svg>` próprio.
- `[kw-loading]`: conteúdo do indicador de carregamento, no lugar do spinner padrão.

```html
<button kw-button>
  <kw-icon kw-icon-start name="plus" />
  Adicionar
</button>
<button kw-button variant="outline">
  Próximo
  <kw-icon kw-icon-end name="arrow-right" />
</button>
```

O `<kw-icon>` sem `size` herda `--kw-button-icon-size` (padrão `1.25em`, 17,5px num botão de 14px). Sem `label`, ele sai com `aria-hidden="true"`, o certo para um ícone decorativo ao lado de texto. Registre os desenhos com `provideKwIcons` (veja KwIcon).

### Tamanhos

| `size` | Botão com texto           | `iconOnly`                |
| ------ | ------------------------- | ------------------------- |
| `sm`   | Fonte 13px, padding menor | Quadrado 32px, ícone 16px |
| `md`   | Fonte 14px (padrão)       | Quadrado 40px, ícone 20px |
| `lg`   | Fonte 16px, padding maior | Quadrado 48px, ícone 24px |

### `iconOnly` e nome acessível

Em `iconOnly` o botão não tem texto, então o nome acessível é obrigatório: use `aria-label` no botão ou `label` no `<kw-icon>`. Em modo de desenvolvimento, o console avisa quando um botão `iconOnly` fica sem nome acessível (sem `aria-label`, `aria-labelledby`, texto ou `<kw-icon label>`).

```html
<button kw-button iconOnly variant="ghost" color="secondary" aria-label="Fechar">
  <kw-icon name="close" />
</button>
<button kw-button iconOnly size="sm">
  <kw-icon name="trash" label="Excluir" />
</button>
```

O conteúdo pode ser um `<kw-icon>` ou um `<svg>` próprio, que é dimensionado pelo `size` (não informe `width`/`height`).

### Loading e acessibilidade

Com `loading`, o botão bloqueia o clique antes dos handlers do consumidor, marca `aria-busy="true"` e `aria-disabled="true"`, esconde o conteúdo mantendo a largura e mostra o spinner. Anunciar o resultado da ação é responsabilidade do app. O foco usa um anel de 2px e o `:active` reduz levemente o botão (sem escala com `prefers-reduced-motion: reduce`).

### Tokens lidos

- `--kw-color-X`, `--kw-color-on-X`, `--kw-color-X-soft`
- `--kw-color-X-fill` e `--kw-color-X-fill-hover` (sólido)
- `--kw-color-X-hover` (hover do sólido e texto no hover de `outline` e `ghost`)
- `--kw-color-focus` (anel de foco)
- `--kw-button-icon-size` (tamanho dos ícones e do spinner do botão; padrão `1.25em` com texto e 16, 20 ou 24px no `iconOnly`, conforme o `size`). Pode ser definido no botão ou em qualquer ancestral, como `:root` ou um contêiner, e vale para todos os tamanhos. O botão declara `--kw-icon-size` a partir dele, e é isso que o `<kw-icon>` e o spinner leem.

## KwIcon

Ícone de traço 24×24 (`<kw-icon name="…">`). A lib não traz ícones próprios: só desenha o que o app registrar com `provideKwIcons`.

```ts
import { KwIcon, provideKwIcons } from '@kawakod/ng-design';

// app.config.ts
providers: [
  provideKwIcons({ search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' }),
];
```

```html
<kw-icon name="search" /> <kw-icon name="search" size="sm" label="Buscar" />
```

Informe só o conteúdo interno do SVG; o `KwIcon` monta o `<svg viewBox="0 0 24 24">` com traço `currentColor`.

### Registro e injetores

Os registros se somam entre injetores. Um `provideKwIcons` numa rota lazy (`providers` da rota) ou num componente (`providers`) mantém os ícones registrados no `app.config`. Em nome repetido vale o do injetor mais próximo e, no mesmo injetor, o último registrado.

```ts
{ path: 'reports', providers: [provideKwIcons({ chart: '<path d="M3 3v18h18"/>' })], loadComponent: … }
```

### Inputs

| Input   | Tipo                   | Padrão | Descrição                                                                   |
| ------- | ---------------------- | ------ | --------------------------------------------------------------------------- |
| `name`  | `string` (obrigatório) | -      | Nome registrado. Nome ausente não renderiza nada e avisa no console em dev. |
| `size`  | `'sm' \| 'md' \| 'lg'` | -      | 1rem, 1.25rem ou 1.5rem. Sem `size`, segue o `--kw-icon-size` do contexto.  |
| `label` | `string`               | -      | Texto alternativo. Sem ele, o ícone é decorativo.                           |

### Acessibilidade

- Sem `label`: o host recebe `aria-hidden="true"`. Use ao lado de texto visível.
- Com `label`: o host recebe `role="img"` e `aria-label`. Use quando o ícone é o único conteúdo.
- O `<svg>` interno sempre tem `aria-hidden`.
- `aria-label` e `aria-hidden` estáticos no `<kw-icon>` são ignorados, porque o binding dinâmico do host vence. Use `label`.

### Segurança

O conteúdo registrado entra no DOM como HTML confiável (`bypassSecurityTrustHtml`). O registro deve vir do código do app, nunca de dado do usuário.

### Tokens

| Token                    | Padrão   | Descrição                                                                                                                                        |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--kw-icon-size`         | `1.5rem` | Largura e altura. Herda do contexto (button, menu ou qualquer ancestral). `size` define a variável no próprio ícone e vale em qualquer contexto. |
| `--kw-icon-stroke-width` | `2`      | Espessura do traço.                                                                                                                              |

## KwSpinner

Indicador de carregamento, standalone, com `ViewEncapsulation.None`. Também é usado pelo `KwButton` no estado `loading`.

```ts
import { KwSpinner } from '@kawakod/ng-design';
```

```html
<kw-spinner color="primary" />
<kw-spinner color="danger" label="Enviando arquivo" />
<kw-spinner decorative />
```

Seletor: `kw-spinner`.

### Inputs

| Input        | Tipo      | Padrão          | Descrição                                                                                       |
| ------------ | --------- | --------------- | ----------------------------------------------------------------------------------------------- |
| `color`      | `KwColor` | —               | `primary`, `secondary`, `success`, `warning`, `danger` ou `info`. Sem ele, herda `currentColor` |
| `label`      | `string`  | `'Carregando…'` | Texto anunciado para leitores de tela (sem `decorative`)                                        |
| `decorative` | `boolean` | `false`         | Esconde o spinner de leitores de tela e remove o texto                                          |

### Quando usar `decorative`

Use `decorative` quando o spinner fica dentro de um controle que já anuncia o estado, como o `KwButton` com `aria-busy`. Nesse caso, anunciar de novo seria ruído.

Não use `decorative` quando o spinner é o único indicador de uma região que carrega. Nesse caso, ele precisa de `role="status"` e de um `label` que descreva o que está carregando.

### Acessibilidade

| Caso             | Resultado                                                |
| ---------------- | -------------------------------------------------------- |
| Sem `decorative` | Host com `role="status"` e texto `sr-only` com o `label` |
| Com `decorative` | Host com `aria-hidden="true"`, sem `role` e sem texto    |

`role` e `aria-hidden` são controlados pelo próprio componente. Um `aria-hidden` dinâmico vindo do consumidor é ignorado, pela mesma regra de colisão de host binding do `KwButton`.

### Movimento

Com `prefers-reduced-motion: reduce`, a rotação fica 3× mais lenta (de 0,8 s para 2,4 s por volta) em vez de parar. O indicador de carregamento é essencial, então não fica parado como se nada estivesse acontecendo.

### Tokens lidos

- `--kw-spinner-size`: tamanho do spinner (padrão `1.25em`)
- Cores de intenção do tema, aplicadas como `color` do texto por `.kw-spinner--<cor>` (o SVG usa `currentColor`)

## KwMenu

Menu suspenso sobre a Popover API (`popover="auto"`): abre na camada superior, e Esc ou o clique fora fecham. Tem três partes, todas standalone e com `ViewEncapsulation.None`.

```ts
import { KwMenu, KwMenuItem, KwMenuTrigger } from '@kawakod/ng-design';
```

```html
<button kw-button variant="outline" [kwMenuTriggerFor]="actions">Ações</button>

<kw-menu #actions="kwMenu" label="Ações do arquivo">
  <button kw-menu-item (click)="edit()">
    <kw-icon name="edit" />
    Editar
  </button>
  <button kw-menu-item [disabled]="!canShare()">Compartilhar</button>
  <button kw-menu-item color="danger" (click)="remove()">Excluir</button>
</kw-menu>
```

O `kw-menu` pode vir antes ou depois do gatilho no template.

### `kw-menu` (painel)

Seletor: `kw-menu`. `exportAs: 'kwMenu'`.

| Input   | Tipo     | Padrão | Descrição                                                            |
| ------- | -------- | ------ | -------------------------------------------------------------------- |
| `label` | `string` | —      | Nome acessível do menu (`aria-label`), usado quando não há cabeçalho |

### `[kw-menu-item]` (item)

Seletores: `button[kw-menu-item]` e `a[kw-menu-item]`. Acionar o item fecha o menu e devolve o foco ao gatilho.

| Input      | Tipo              | Padrão  | Descrição                                                                  |
| ---------- | ----------------- | ------- | -------------------------------------------------------------------------- |
| `color`    | `KwColor \| null` | `null`  | Cor de intenção do texto (ex.: `danger` para uma ação destrutiva)          |
| `active`   | `boolean`         | `false` | Marca o item atual: `aria-current="page"` em `<a>`, `"true"` em `<button>` |
| `disabled` | `boolean`         | `false` | Desabilita o item, que continua focável (veja Acessibilidade)              |

### `[kwMenuTriggerFor]` (gatilho)

Seletor: `button[kwMenuTriggerFor]`. Recebe `aria-haspopup="menu"`, `aria-expanded` e `aria-controls`.

| Input               | Tipo             | Padrão         | Descrição                                                                                                                                       |
| ------------------- | ---------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `kwMenuTriggerFor`  | `KwMenu`         | obrigatório    | Menu controlado pelo gatilho                                                                                                                    |
| `kwMenuPosition`    | `KwMenuPosition` | `'bottom-end'` | `bottom-start`, `bottom-end`, `right-start` ou `right-end`                                                                                      |
| `kwMenuOpenOnHover` | `boolean`        | `false`        | Abre com o mouse sobre o gatilho (80 ms) e fecha 200 ms depois de o ponteiro sair do gatilho e do painel; toque e caneta seguem só com o clique |

Abaixo do gatilho, o menu sobe quando não cabe embaixo; ao lado, abre à esquerda quando não cabe à direita. O painel fica sempre dentro da janela, com altura máxima de `100dvh - 8px`, e rola quando é longo.

### Slots

- `[kw-menu-header]` (no `kw-menu`): cabeçalho não interativo, acima dos itens.
- `kw-icon` (no item): ícone à esquerda do texto, dimensionado por `--kw-icon-size`.

### Teclado

| Tecla                 | Onde    | Ação                                                           |
| --------------------- | ------- | -------------------------------------------------------------- |
| Enter, Espaço, Seta ↓ | gatilho | Abre e foca o primeiro item                                    |
| Seta ↑                | gatilho | Abre e foca o último item                                      |
| Seta →                | gatilho | Abre e foca o primeiro item (só em `right-*`)                  |
| Seta ↓ / Seta ↑       | painel  | Próximo / anterior item, em ciclo                              |
| Home / End            | painel  | Primeiro / último item                                         |
| Letra                 | painel  | Próximo item cujo texto começa com a letra (typeahead)         |
| Enter, Espaço         | item    | Aciona o item (Espaço também aciona `<a>`, sem rolar a página) |
| Esc                   | painel  | Fecha e devolve o foco ao gatilho                              |
| Tab                   | painel  | Fecha e segue a tabulação a partir do gatilho                  |
| Seta ←                | painel  | Fecha e volta ao gatilho (só em `right-*`)                     |

### Acessibilidade

- **Estrutura:** o elemento com `popover` é só o invólucro. Os itens ficam num `role="menu"` interno, para onde aponta o `aria-controls` do gatilho; o cabeçalho fica fora dele.
- **Nome do menu:** vem do cabeçalho (`aria-labelledby`), senão de `label` (`aria-label`), senão do próprio gatilho (`aria-labelledby` com o id do gatilho; a lib gera um id quando o botão não tem).
- **Item atual:** `active` expõe `aria-current="page"` em `<a>` e `aria-current="true"` em `<button>`. O host controla `aria-current`: um `[attr.aria-current]` dinâmico do consumidor é ignorado. Use `active`.
- **Desabilitado:** `disabled` usa `aria-disabled="true"` sem o `disabled` nativo (que é removido mesmo quando escrito no HTML), então o item continua alcançável pelas setas e é anunciado como indisponível. O clique é bloqueado antes dos handlers do consumidor, e o menu continua aberto. `aria-disabled="true"` estático também é aceito.
- **Foco e hover:** anel de 2px em `:focus-visible`. Os estilos de `:hover` só valem em dispositivos com ponteiro que paira (`@media (hover: hover)`). Itens coloridos usam `--kw-color-X-hover` no hover e no foco, para manter 4,5:1 sobre o fundo de hover.
- **SSR:** os listeners são ligados só no cliente, depois da renderização. Os de rolagem e redimensionamento da janela só existem com o menu aberto.

### Tokens

Próprios do menu (todos opcionais):

- `--kw-menu-background`: fundo do painel (padrão `--kw-color-surface`).
- `--kw-menu-shadow`: sombra do painel (padrão: uma sombra discreta; use `none` para remover).
- `--kw-menu-item-hover`: fundo do item no hover e no foco (padrão: `--kw-color-surface` com 10% de `--kw-color-text`).
- `--kw-menu-item-active-background`: fundo do item `active` (padrão: 12% de `--kw-color-primary`).
- `--kw-menu-item-active-color`: texto do item `active` (padrão `--kw-color-primary`; no hover e no foco, `--kw-color-primary-hover`).

Lidos de fora:

- `--kw-color-focus` (anel de foco, padrão `--kw-color-primary`)
- `--kw-icon-size` (ícone do item, padrão `1.25em`)
- `--kw-radius-sm` (cantos do item, padrão metade de `--kw-radius-md`)
- `--kw-color-X` e `--kw-color-X-hover` (cor do item e sua variante no hover e no foco)

## KwFormField

Campo de formulário: agrupa label, controle, dicas e erros, liga `for`/`id` e `aria-describedby` e marca o obrigatório. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwError, KwFormField, KwHint, KwInput, KwLabel } from '@kawakod/ng-design';
```

### Signal Forms

```ts
readonly model = signal({ email: '' });
readonly userForm = form(this.model, (p) => {
  required(p.email, { message: 'Informe o e-mail' });
  email(p.email, { message: 'E-mail inválido' });
});
```

```html
<kw-form-field>
  <label kw-label>E-mail</label>
  <input kw-input type="email" [formField]="userForm.email" />
  <span kw-hint>Usado só para contato.</span>
</kw-form-field>
```

O erro aparece depois de `touched` ou `dirty`. O `submit()` do Signal Forms marca todos os campos como tocados.

### Reactive forms

```html
<form [formGroup]="profile" (ngSubmit)="save()">
  <kw-form-field>
    <label kw-label>E-mail</label>
    <input kw-input formControlName="email" />
  </kw-form-field>
</form>
```

O erro aparece depois de `touched`, `dirty` ou do submit do `FormGroupDirective` pai, e some no `resetForm()`.

### Template-driven

```html
<form>
  <kw-form-field>
    <label kw-label>Nome</label>
    <input kw-input name="nome" ngModel required />
  </kw-form-field>
</form>
```

Como no reactive, o erro também aparece depois do submit do `NgForm` pai.

### Slots

| Slot              | Descrição                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label[kw-label]` | Rótulo. O `for` aponta para o id do controle.                                                                                                                    |
| controle          | `input[kw-input]`, `textarea[kw-textarea]`, `select[kw-select]`, `input[kw-checkbox]` (dentro do label) ou um controle próprio (veja abaixo).                    |
| `[kw-hint]`       | Dica, sempre visível, também com erro. `align="end"` põe a dica à direita na mesma linha (ex.: contador). Também funciona dentro do `fieldset[kw-choice-group]`. |
| `[kw-error]`      | Erro projetado. Aparece só com o campo inválido e suprime a mensagem automática. Também funciona dentro do `fieldset[kw-choice-group]`.                          |

O `KwHint` tem um input, `align: 'start' | 'end'` (padrão `'start'`).

### Mensagens automáticas

Sem `[kw-error]` projetado, o campo inválido mostra uma mensagem automática. A ordem é:

1. `error.message`: a mensagem do próprio erro do Signal Forms (`required(p.email, { message })`). Não precisa de provider.
2. `provideKwErrorMessages`, pela chave do erro em minúsculas (`required`, `email`, `minlength`, `maxlength`, `pattern`...).
3. A chave `default` do provider.

Vale o primeiro erro que tiver mensagem pelos passos 1 e 2; o `default` só entra quando nenhum tem.

```ts
import { provideKwErrorMessages } from '@kawakod/ng-design';

providers: [
  provideKwErrorMessages({
    required: 'Campo obrigatório.',
    email: 'E-mail inválido.',
    minlength: ({ requiredLength }) => `Use ao menos ${requiredLength} caracteres.`,
    default: 'Valor inválido.',
  }),
];
```

O provider vale para a árvore de injeção onde é declarado (app, rota ou componente). Tipos: `KwErrorMessages` (`Record<string, KwErrorMessage>`), `KwErrorMessage` (`string | ((params: KwErrorParams) => string)`) e `KwErrorParams` (os dados do erro; `minlength` e `maxlength` trazem `requiredLength` nos dois tipos de formulário).

Em modo de desenvolvimento, um campo inválido sem nenhuma mensagem (sem `[kw-error]`, sem `message` e sem provider) gera um aviso no console, porque o erro ficaria indicado só pela cor.

### Acessibilidade

- **Obrigatório:** o controle recebe `aria-required="true"` sempre que é obrigatório (`Validators.required`, `Validators.requiredTrue`, atributo `required`, inclusive o do checkbox, ou `required()` do Signal Forms). O `required` nativo não é adicionado, para não disparar a validação do navegador.
- **Asterisco:** o `*` do label é só visual (`content: ' *' / ''`) e não entra no nome acessível.
- **Erros anunciados:** os erros, projetados e automáticos, ficam num contêiner `aria-live="polite"` sempre presente no DOM, então o erro que surge é anunciado. `polite`, não `alert`, para vários campos falhando juntos não ficarem ruidosos.
- **`aria-describedby`:** aponta para os hints e, com o campo inválido, também para os erros.
- **`aria-invalid="true"`:** só depois de `touched`, `dirty` ou submit (ou com `valid` forçado a `false`).

### Controle próprio com `kwFieldControl`

Qualquer controle do app se integra ao `<kw-form-field>` aplicando a diretiva `KwFieldControl` (seletor `[kwFieldControl]`). Ela lê o estado do `[formField]` (Signal Forms) ou do `NgControl` (reactive e template-driven) do mesmo elemento e liga `id`, `aria-invalid`, `aria-describedby` e `aria-required`.

```ts
import { KwFieldControl } from '@kawakod/ng-design';
```

```html
<kw-form-field>
  <label kw-label>País</label>
  <select kwFieldControl [formControl]="country">
    <option value="br">Brasil</option>
  </select>
</kw-form-field>
```

Para o visual da lib, use `select[kw-select]`; o exemplo vale para um controle sem o estilo dela.

Inputs da diretiva: `valid` e `id` (os mesmos do `KwInput`, abaixo). O estado fica nos signals públicos `invalid`, `required`, `resolvedId` e `errors`. A diretiva não aplica estilo; o visual é do controle.

### Atributos controlados pelo host

O controle (`KwFieldControl`) controla `id`, `aria-invalid`, `aria-describedby` e `aria-required`; o `KwHint` e o `KwError` controlam `id`.

- `id` estático ou `[id]` no controle: use o input `id` (abaixo). Em hint e erro, só o `id` estático é lido.
- `aria-describedby` estático no controle é mesclado com os ids do campo. O `[attr.aria-describedby]` dinâmico não é suportado: o host vence a colisão e o valor do consumidor é ignorado.
- `[attr.id]`, `[attr.aria-invalid]` e `[attr.aria-required]` dinâmicos também são ignorados. Para forçar o estado de erro, use `valid`.

### Tokens lidos

- `--kw-color-text`, `--kw-color-text-muted` (label e hint)
- `--kw-color-danger` (asterisco, label e mensagem de erro)

## KwInput

Campo de texto nativo com o visual da lib. Standalone, com `ViewEncapsulation.None`. O estado (inválido, obrigatório, ids e ARIA) vem do `KwFieldControl`, aplicado por `hostDirectives`, então funciona com Signal Forms, reactive e template-driven, dentro ou fora do `<kw-form-field>`.

```html
<input kw-input [formField]="userForm.name" />
<input kw-input formControlName="email" />
<input kw-input name="nome" ngModel required />
```

Seletor: `input[kw-input]`.

### Inputs

| Input   | Tipo                   | Padrão      | Descrição                                                                                            |
| ------- | ---------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `valid` | `boolean \| undefined` | `undefined` | Força o estado de validação: `false` mostra o erro, `true` força o válido. Sem ele, vale o controle. |
| `id`    | `string`               | —           | Id do elemento. Sem ele, dentro de `<kw-form-field>`, um id é gerado.                                |

O nome `id` coincide com a propriedade do DOM, o que as boas práticas do Angular desaconselham. É um desvio consciente: o `id` (estático ou `[id]`) do consumidor é exatamente o id do elemento, e o label do `<kw-form-field>` passa a apontar para ele.

### Estados

- **Inválido:** borda `--kw-color-danger` e classe `kw-input--invalid`.
- **Desabilitado:** opacidade reduzida e cursor `not-allowed`; dentro de `<kw-form-field>`, o label também fica esmaecido (vale para qualquer controle com `kwFieldControl`).
- **Somente leitura (`readonly`):** fundo `--kw-color-background`, para não se confundir com o campo editável.
- **Foco:** anel de 2px com `--kw-color-focus` (vermelho quando inválido).

### Tokens lidos

- `--kw-color-border-strong` (borda; opcional, com fallback para `--kw-color-border`)
- `--kw-color-focus` (anel de foco, com fallback para `--kw-color-primary`)
- `--kw-color-danger` (borda e foco no estado inválido)
- `--kw-color-surface`, `--kw-color-background` (fundo editável e somente leitura), `--kw-color-text`, `--kw-color-text-muted` (placeholder)
- `--kw-radius-md`, `--kw-spacing`, `--kw-font-sans`

A borda padrão (`#64748b` nos dois temas) mede 3:1 ou mais contra `surface` e `background` (WCAG 1.4.11). Em tema próprio, mantenha esse contraste em `--kw-color-border-strong`.

## KwTextarea

Área de texto nativa com o visual do `KwInput`. Standalone, com `ViewEncapsulation.None`. O estado (inválido, obrigatório, ids e ARIA) vem do `KwFieldControl`, aplicado por `hostDirectives`, então funciona com Signal Forms, reactive e template-driven, dentro ou fora do `<kw-form-field>`.

```ts
import { KwTextarea } from '@kawakod/ng-design';
```

```html
<textarea kw-textarea [formField]="userForm.bio"></textarea>
<textarea kw-textarea formControlName="bio"></textarea>
```

Seletor: `textarea[kw-textarea]`.

### Inputs

| Input   | Tipo                   | Padrão      | Descrição                                                                                            |
| ------- | ---------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `valid` | `boolean \| undefined` | `undefined` | Força o estado de validação: `false` mostra o erro, `true` força o válido. Sem ele, vale o controle. |
| `id`    | `string`               | —           | Id do elemento. Sem ele, dentro de `<kw-form-field>`, um id é gerado.                                |

### Comportamento

- Altura mínima de três linhas, redimensionável só na vertical.
- O texto projetado entre as tags (`<textarea kw-textarea>Texto</textarea>`) vira o valor inicial nativo.

### Estados

- **Inválido:** borda `--kw-color-danger` e classe `kw-textarea--invalid`.
- **Desabilitado:** opacidade reduzida e cursor `not-allowed`.
- **Somente leitura (`readonly`):** fundo `--kw-color-background`.
- **Foco:** anel de 2px com `--kw-color-focus` (vermelho quando inválido).

### Atributos controlados pelo host

Os mesmos do `KwFieldControl`: veja "Atributos controlados pelo host" em `KwFormField`.

### Tokens lidos

Os mesmos do `KwInput`: `--kw-color-border-strong`, `--kw-color-focus`, `--kw-color-danger`, `--kw-color-surface`, `--kw-color-background`, `--kw-color-text`, `--kw-color-text-muted`, `--kw-radius-md`, `--kw-spacing` e `--kw-font-sans`.

## KwSelect

Select nativo com o visual do `KwInput`. Standalone, com `ViewEncapsulation.None`. Por ser o `<select>` do navegador, o teclado e a lista de opções são os do sistema. O estado vem do `KwFieldControl`, como no `KwInput`.

```ts
import { KwSelect } from '@kawakod/ng-design';
```

```html
<kw-form-field>
  <label kw-label>País</label>
  <select kw-select formControlName="country">
    <option value="" disabled selected>Escolha um país</option>
    <option value="br">Brasil</option>
    <option value="pt">Portugal</option>
  </select>
</kw-form-field>
```

Seletor: `select[kw-select]`.

### Inputs

| Input   | Tipo                   | Padrão      | Descrição                                                                                            |
| ------- | ---------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `valid` | `boolean \| undefined` | `undefined` | Força o estado de validação: `false` mostra o erro, `true` força o válido. Sem ele, vale o controle. |
| `id`    | `string`               | —           | Id do elemento. Sem ele, dentro de `<kw-form-field>`, um id é gerado.                                |

### Comportamento

- A seta é desenhada em CSS com `--kw-color-text-muted`. Com `multiple` ou `size` maior que 1, a seta não aparece.
- Placeholder: use `<option value="" disabled selected>`.
- Fora do `<kw-form-field>`, não há label: dê nome ao select com `aria-label`.

### Estados

Os mesmos do `KwInput`: inválido (`kw-select--invalid`), desabilitado, foco e `readonly` do formulário.

### Atributos controlados pelo host

Os mesmos do `KwFieldControl`: veja "Atributos controlados pelo host" em `KwFormField`.

### Tokens lidos

Os mesmos do `KwInput`, mais `--kw-color-text-muted` para a seta.

## KwInputGroup

Une um `input[kw-input]` a um prefixo e a um sufixo (ícone, texto ou botão), com um contorno só. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwInputGroup } from '@kawakod/ng-design';
```

```html
<kw-form-field>
  <label kw-label>Buscar</label>
  <kw-input-group>
    <kw-icon kw-prefix name="search" />
    <input kw-input type="search" />
    <button kw-button kw-suffix iconOnly size="sm" variant="ghost" aria-label="Limpar busca">
      <kw-icon name="close" />
    </button>
  </kw-input-group>
</kw-form-field>
```

Seletor: `kw-input-group`.

### Slots

| Slot          | Descrição                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| `[kw-prefix]` | Antes do campo: ícone ou texto.                                                                             |
| conteúdo      | O `input[kw-input]`.                                                                                        |
| `[kw-suffix]` | Depois do campo: ícone, texto ou botão (`<button kw-button kw-suffix iconOnly size="sm" variant="ghost">`). |

### Estados

O grupo reflete o foco, o inválido, o desabilitado e o `readonly` do input interno: o contorno e o anel de foco ficam no grupo, e o input interno perde a própria borda.

### Acessibilidade

- Prefixo e sufixo de texto não entram no nome do campo. Ponha a unidade (R$, kg) no label ou num hint.
- Botão `iconOnly` no sufixo precisa de `aria-label`.

A neutralização do input interno usa especificidade (0,1,0) de propósito: ela vence a regra do `kw-input` (que fica em `:where`, com especificidade 0), e uma classe do app ainda vence a neutralização.

### Tokens lidos

`--kw-color-border-strong`, `--kw-color-focus`, `--kw-color-danger`, `--kw-color-surface`, `--kw-color-background`, `--kw-color-text-muted`.

## KwCheckbox

Checkbox nativo estilizado. O elemento continua sendo o `<input type="checkbox">`: `checked`, `disabled` e os forms do Angular funcionam sem adaptador. O rótulo é um `<label>` do app. O estado (inválido, obrigatório, ids e ARIA) vem do `KwFieldControl`.

```ts
import { KwCheckbox } from '@kawakod/ng-design';
```

```html
<label><input kw-checkbox type="checkbox" formControlName="terms" /> Aceito os termos</label>
```

Seletor: `input[type="checkbox"][kw-checkbox]`.

### Inputs

| Input           | Tipo                   | Padrão      | Descrição                                        |
| --------------- | ---------------------- | ----------- | ------------------------------------------------ |
| `color`         | `KwColor`              | `'primary'` | Cor de intenção quando marcado.                  |
| `indeterminate` | `boolean`              | `false`     | Mostra o traço de estado misto.                  |
| `valid`         | `boolean \| undefined` | `undefined` | Força o estado de validação (como no `KwInput`). |
| `id`            | `string`               | —           | Id do elemento.                                  |

### Uso no `<kw-form-field>`

Um campo por checkbox, com o label envolvendo o controle. A obrigatoriedade vale com `Validators.requiredTrue`, com o atributo `[required]` ou com `required()` do Signal Forms.

```html
<kw-form-field>
  <label kw-label
    ><input kw-checkbox type="checkbox" formControlName="terms" /> Aceito os termos</label
  >
</kw-form-field>
```

### `indeterminate`

O traço some no clique do usuário (como no navegador) e volta quando o app muda o valor do input `indeterminate`. O traço não aparece no HTML do SSR/prerender (só depois da hidratação), porque a propriedade `indeterminate` do DOM não tem atributo.

### Grupo de checkboxes

Use `fieldset[kw-choice-group]` (veja `KwChoiceGroup`) para dar legenda e hint ao grupo. Para o erro ("marque ao menos um"), force `valid` no grupo e projete um `[kw-error]`.

### Acessibilidade

- A área clicável tem no mínimo 24×24px.
- O foco usa o anel de 2px com `--kw-color-focus`.

### Atributos controlados pelo host

Os mesmos do `KwFieldControl`: veja "Atributos controlados pelo host" em `KwFormField`.

### Tokens

Próprios (opcionais):

- `--kw-checkbox-border` (padrão `--kw-color-border-strong`)
- `--kw-checkbox-radius` (padrão `--kw-radius-sm`)

Lidos: `--kw-color-X`, `--kw-color-on-X`, `--kw-color-focus`, `--kw-color-danger`, `--kw-color-surface`, `--kw-spacing`.

## KwRadio

Radio nativo estilizado. O elemento continua sendo o `<input type="radio">`. O grupo é o `name` (ou o `formControlName`) em comum, e as setas do teclado são as do navegador. O rótulo é um `<label>` do app.

```ts
import { KwRadio } from '@kawakod/ng-design';
```

```html
<label><input kw-radio type="radio" formControlName="plan" value="free" /> Grátis</label>
<label><input kw-radio type="radio" formControlName="plan" value="pro" /> Pro</label>
```

Seletor: `input[type="radio"][kw-radio]`.

### Inputs

| Input   | Tipo                   | Padrão      | Descrição                                            |
| ------- | ---------------------- | ----------- | ---------------------------------------------------- |
| `color` | `KwColor`              | `'primary'` | Cor de intenção quando marcado.                      |
| `valid` | `boolean \| undefined` | `undefined` | Força o estado de validação (`false` mostra o erro). |

Signals públicos (lidos pelo `KwChoiceGroup`): `invalid`, `required` e `errors`.

### Grupo, legenda e erro

O radio não usa o `KwFieldControl` e não entra no `<kw-form-field>`: o papel `radio` não aceita `aria-required` (ele vai no `radiogroup`), e o form-field enxergaria só o primeiro radio. Legenda, obrigatório, hint e erro do grupo vêm do `fieldset[kw-choice-group]` (veja `KwChoiceGroup`).

O `aria-describedby` do radio é livre para o consumidor: a lib não o altera.

### Acessibilidade

- A área clicável tem no mínimo 24×24px.
- O estado inválido aparece na borda e em `aria-invalid="true"`.

### Tokens

Próprio (opcional): `--kw-radio-border` (padrão `--kw-color-border-strong`).

Lidos: `--kw-color-X`, `--kw-color-on-X`, `--kw-color-focus`, `--kw-color-danger`, `--kw-color-surface`, `--kw-spacing`.

## KwChoice

Opção em cartão: um `<label>` que envolve um `kw-radio` (ou `kw-checkbox`) e o conteúdo. Marcado, o cartão ganha a cor de intenção e uma borda de 2px.

```ts
import { KwChoice } from '@kawakod/ng-design';
```

```html
<label kw-choice color="primary">
  <input kw-radio type="radio" name="plan" value="pro" />
  <strong>Pro</strong>
  <span>R$ 29 por mês</span>
</label>
```

Seletor: `label[kw-choice]`.

### Inputs

| Input         | Tipo      | Padrão      | Descrição                                                                                           |
| ------------- | --------- | ----------- | --------------------------------------------------------------------------------------------------- |
| `color`       | `KwColor` | `'primary'` | Cor de destaque quando o controle interno está marcado.                                             |
| `hideControl` | `boolean` | `false`     | Esconde o controle na tela; o cartão vira um bloco centralizado (grades de ícones, cores, modelos). |

### Comportamento e acessibilidade

- A seleção é indicada por cor e por borda de 2px, não só pela cor.
- Com `hideControl`, o controle continua focável e navegável por setas, e o nome acessível dele é o texto do cartão. Se faltar texto, `aria-label` ou `aria-labelledby` no input, um aviso aparece no console em desenvolvimento.
- Ícones marcados usam a cor de intenção, e o texto não (para manter o contraste, o texto fica em `--kw-color-text`).
- O estado inválido aparece na borda do cartão.
- Dentro do `kw-choice-group`, o grupo enxerga o radio do cartão.

### Tokens

Próprios (opcionais): `--kw-choice-border`, `--kw-choice-radius`, `--kw-choice-padding`.

Lidos: `--kw-color-X`, `--kw-color-X-soft`, `--kw-color-border`, `--kw-color-border-strong`, `--kw-color-focus`, `--kw-color-danger`.

## KwChoiceGroup

Faz para um grupo de opções o que o `<kw-form-field>` faz para um campo: liga legenda, dicas e erro ao `fieldset`. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwChoiceGroup, KwLegend } from '@kawakod/ng-design';
```

```html
<fieldset kw-choice-group>
  <legend kw-legend>Perfil</legend>
  <label><input kw-radio type="radio" formControlName="role" value="admin" /> Administrador</label>
  <label><input kw-radio type="radio" formControlName="role" value="editor" /> Editor</label>
  <span kw-hint>Define o que a pessoa pode fazer.</span>
</fieldset>
```

Com `provideKwErrorMessages({ required: 'Escolha uma opção.' })`, a mensagem aparece depois de `touched`, `dirty` ou do submit.

Seletores: `fieldset[kw-choice-group]` e `legend[kw-legend]`.

### Inputs

| Input   | Tipo                   | Padrão      | Descrição                                                                  |
| ------- | ---------------------- | ----------- | -------------------------------------------------------------------------- |
| `valid` | `boolean \| undefined` | `undefined` | Força o estado de validação: `false` mostra o erro, `true` força o válido. |

### Slots

| Slot                | Descrição                                                                        |
| ------------------- | -------------------------------------------------------------------------------- |
| `legend[kw-legend]` | Pergunta do grupo. Vira o nome do grupo e mostra `*` quando é obrigatório.       |
| conteúdo            | As opções (`kw-radio`, `kw-checkbox`, `kw-choice`).                              |
| `[kw-hint]`         | Dica, sempre visível.                                                            |
| `[kw-error]`        | Erro projetado; aparece só com o grupo inválido e suprime a mensagem automática. |

As mensagens automáticas usam o mesmo `provideKwErrorMessages` do `KwFormField`.

### Acessibilidade

- Com radios, o grupo ganha `role="radiogroup"`, `aria-required`, `aria-invalid`, `aria-labelledby` (a legenda) e `aria-describedby` (hints e erros).
- Com checkboxes, o grupo não tem papel de `radiogroup` e não detecta obrigatório nem erro: use `valid` e `[kw-error]`.
- Não aninhe `<kw-form-field>` com hints ou erros dentro do grupo.
- Em desenvolvimento, um grupo inválido sem mensagem gera um aviso no console.

### Atributos controlados pelo host

O grupo controla `role`, `aria-labelledby`, `aria-required`, `aria-invalid` e `aria-describedby`. Os valores estáticos de `aria-labelledby` e `aria-describedby` do consumidor são respeitados; os dinâmicos (`[attr.…]`) perdem.

### Tokens lidos

`--kw-color-text`, `--kw-color-text-muted`, `--kw-color-danger`.

## KwAlert

Mensagem de feedback por intenção, inline. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwAlert, KwIcon } from '@kawakod/ng-design';
```

```html
<kw-alert color="warning">
  <kw-icon kw-alert-icon name="alert" />
  <strong kw-alert-title>Atenção</strong>
  Sua assinatura vence em 3 dias.
</kw-alert>
```

Seletor: `kw-alert`.

### Inputs

| Input   | Tipo          | Padrão   | Descrição                                                                                                    |
| ------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `color` | `KwColor`     | `'info'` | Cor de intenção.                                                                                             |
| `live`  | `KwAlertLive` | —        | `assertive`, `polite` ou `off`. Sem valor, `assertive` em `danger` e `warning`, e `polite` nas demais cores. |

### Slots

| Slot                | Descrição                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `[kw-alert-icon]`   | Ícone (`<kw-icon>` ou `<svg>`).                                                                 |
| `[kw-alert-title]`  | Título: qualquer elemento, inclusive `h2` a `h6`, sem margem.                                   |
| conteúdo            | Texto da mensagem.                                                                              |
| `[kw-alert-action]` | Ação do consumidor à direita, alinhada ao topo, sem aumentar a altura de um alert de uma linha. |

Slot vazio não ocupa espaço. A lib não tem botão de fechar embutido: use o slot de ação.

```html
@if (saved()) {
<kw-alert color="success">
  Dados salvos.
  <button
    kw-alert-action
    kw-button
    iconOnly
    size="sm"
    variant="ghost"
    color="success"
    aria-label="Fechar aviso"
    (click)="saved.set(false)"
  >
    <kw-icon name="close" />
  </button>
</kw-alert>
}
```

Registre o ícone `close` com `provideKwIcons`. O `aria-label` é obrigatório no botão `iconOnly`.

### Acessibilidade

| `live`      | `role`   |
| ----------- | -------- |
| `assertive` | `alert`  |
| `polite`    | `status` |
| `off`       | nenhum   |

- Use `off` em alert estático (nota fixa, aviso prerenderizado).
- Um alert `polite` inserido por `@if` pode não ser anunciado. Para mensagem polite dinâmica, mantenha o alert no DOM e troque o texto, ou use `assertive`.
- A intenção precisa estar no texto: o ícone é decorativo e a cor não basta.
- O `role` é controlado pelo host: um `role` do consumidor é ignorado, use `live`.
- Ao fechar pelo slot de ação, o app leva o foco a um lugar útil: o alert some e o foco não pode ficar perdido no `body`.

### Tokens

Próprio (opcional): `--kw-alert-icon-size` (padrão `1.25em`).

Lidos: `--kw-color-X`, `--kw-color-X-soft`, `--kw-color-text`, `--kw-radius-md`.

## KwAvatar

Avatar circular com foto ou iniciais. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwAvatar } from '@kawakod/ng-design';
```

```html
<kw-avatar name="Maria da Silva" />
<kw-avatar name="Maria da Silva" initials="MS" size="lg" />
<kw-avatar name="Maria da Silva" src="/assets/maria.jpg" />
```

Seletor: `kw-avatar`.

### Inputs

| Input        | Tipo             | Padrão  | Descrição                                                     |
| ------------ | ---------------- | ------- | ------------------------------------------------------------- |
| `name`       | `string`         | —       | Obrigatório. Texto alternativo da foto e rótulo das iniciais. |
| `src`        | `string \| null` | —       | URL da foto.                                                  |
| `initials`   | `string`         | —       | Iniciais explícitas. Vencem as automáticas.                   |
| `size`       | `KwAvatarSize`   | `'md'`  | `sm` (32px), `md` (40px) ou `lg` (48px).                      |
| `decorative` | `boolean`        | `false` | Tira o avatar da árvore de acessibilidade.                    |

### Iniciais

Sem `initials`, vale a primeira letra da primeira e da última palavra de `name`, em maiúsculas: "Maria da Silva" vira MS, "John Michael Lee" vira JL e "Ana" vira A. Com `initials`, o valor é exibido como foi passado (depois de `trim`).

### Foto

Se a foto falhar (inclusive antes da hidratação, em SSR/prerender), o avatar mostra as iniciais. Trocar `src` tenta de novo.

### Acessibilidade

- A foto tem `alt` igual a `name`. As iniciais têm `role="img"` e `aria-label`.
- Com `decorative` (avatar ao lado do nome escrito), a foto fica com `alt=""` e as iniciais com `aria-hidden`.
- O avatar não é interativo: dentro de um botão, o foco é do botão.
- É compatível com `[kwBadge]`: o host não corta o badge.

### Tokens

Próprios (opcionais):

- `--kw-avatar-background` (padrão `--kw-color-secondary`)
- `--kw-avatar-color` (padrão `--kw-color-on-secondary`)
- `--kw-avatar-border` (padrão `none`)
- `--kw-avatar-font` (padrão `--kw-font-sans`)

Valores próprios precisam manter 4,5:1 entre o fundo e as iniciais.

## KwBadge

Ponto ou contador no canto superior direito de qualquer elemento. É uma diretiva, sem template próprio.

```ts
import { KwBadge } from '@kawakod/ng-design';
```

```html
<button kw-button iconOnly aria-label="Notificações" [kwBadge]="true">
  <kw-icon name="bell" />
</button>

<kw-avatar name="Maria da Silva" [kwBadge]="unread()" kwBadgeLabel="3 notificações não lidas" />
```

Seletor: `[kwBadge]`.

### Inputs

| Input          | Tipo           | Padrão     | Descrição                                                                                                         |
| -------------- | -------------- | ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `kwBadge`      | `KwBadgeValue` | `null`     | `true` mostra um ponto. Número ou texto mostra um contador. `false`, `null`, `0`, negativo e texto vazio ocultam. |
| `kwBadgeColor` | `KwColor`      | `'danger'` | Cor de intenção.                                                                                                  |
| `kwBadgeMax`   | `number`       | `99`       | Maior valor exibido; acima dele aparece `99+`. Aceita atributo estático.                                          |
| `kwBadgeLabel` | `string`       | —          | Texto só para leitor de tela.                                                                                     |

### Comportamento

- A diretiva põe `position: relative` no host. `overflow: hidden` no host corta o badge.
- Não funciona em elementos sem filhos (`<img>`, `<input>`).
- O badge é criado no cliente depois da renderização: não vai no HTML prerenderizado e, por ser absoluto, não desloca o leiaute.

### Acessibilidade

- O visual é `aria-hidden`. `kwBadgeLabel` vira um texto só para leitor de tela dentro do host.
- Se o host tem `aria-label` ou `aria-labelledby`, esse texto não é lido: ponha a contagem no `aria-label` (em desenvolvimento, o console avisa).
- O badge não é live region. Para anunciar a mudança de uma contagem, use uma única região `role="status"` do app, com texto contextual ("3 notificações não lidas").

### Tokens

Próprio (opcional): `--kw-badge-ring` (padrão `--kw-color-background`).

Lidos: `--kw-color-X`, `--kw-color-on-X`, `--kw-font-sans`.

## KwStatus

Ponto colorido seguido de um rótulo, na mesma cor. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwStatus } from '@kawakod/ng-design';
```

```html
<kw-status color="success">Ativo</kw-status>
```

Seletor: `kw-status`.

### Inputs

| Input   | Tipo            | Padrão      | Descrição                                                              |
| ------- | --------------- | ----------- | ---------------------------------------------------------------------- |
| `color` | `KwStatusColor` | `'neutral'` | `neutral` (texto do tema), `muted` (texto secundário) ou um `KwColor`. |

### Acessibilidade

- O ponto é decorativo (`aria-hidden`) e o rótulo carrega o significado.
- Não é live region (sem `role="status"`).
- Evite o status colorido sobre fundos `soft`, onde o contraste pode ficar abaixo de 4,5:1.

### Tokens

Próprios (opcionais):

- `--kw-status-dot-size`
- `--kw-status-gap` (padrão `calc(--kw-spacing × 2)`)

## KwTooltip

Rótulo curto ao lado do elemento, no hover e no foco de teclado. É uma diretiva, sem template próprio.

```ts
import { KwTooltip } from '@kawakod/ng-design';
```

```html
<button kw-button iconOnly aria-label="Excluir" kwTooltip="Excluir" kwTooltipPosition="bottom">
  <kw-icon name="trash" />
</button>
```

Seletor: `[kwTooltip]`.

### Inputs

| Input               | Tipo                | Padrão  | Descrição                                                         |
| ------------------- | ------------------- | ------- | ----------------------------------------------------------------- |
| `kwTooltip`         | `string`            | `''`    | Texto. Vazio não mostra.                                          |
| `kwTooltipPosition` | `KwTooltipPosition` | `'top'` | `top`, `right`, `bottom` ou `left`.                               |
| `kwTooltipDelay`    | `number`            | `300`   | Atraso em ms antes de mostrar no hover. Aceita atributo estático. |
| `kwTooltipDisabled` | `boolean`           | `false` | Impede a exibição.                                                |

O atraso vale só para o hover: o foco de teclado mostra na hora.

### Comportamento

- Abre com o mouse (depois do atraso) e com o foco de teclado (`:focus-visible`). O toque não abre.
- O mouse pode ir até o balão sem ele fechar.
- Fecha quando saem o hover e o foco, ou com Esc (sem bloquear o Esc de diálogos e menus).
- Inverte de lado quando não cabe e fica dentro da janela. Reposiciona na rolagem e fecha se o elemento sai da tela.

### Acessibilidade

- Liga o host ao balão por `aria-describedby`, preservando os ids que já existem e recolocando o id se outro binding sobrescrever o atributo. Não liga quando o `aria-label` do host é igual ao texto.
- O tooltip é descrição, não nome: um botão só com ícone precisa de `aria-label` (de preferência igual ao texto do tooltip).
- Não ponha informação essencial só no tooltip.
- Um `<button disabled>` nativo não recebe hover nem foco: use `disabledInteractive` do `KwButton`.
- Com `prefers-reduced-motion: reduce`, não há fade.

### Tokens

Próprios (opcionais), que precisam manter 4,5:1 entre si:

- `--kw-tooltip-background` (padrão `--kw-color-text`)
- `--kw-tooltip-color` (padrão `--kw-color-background`)

Lidos: `--kw-radius-sm`, `--kw-font-sans`.

## Gráficos (base)

> **Interno.** A base dos gráficos (`KwChartBase`, tipos e cálculos) ainda não é exportada: ela fica pronta para `kw-bar-chart`, `kw-line-chart` e `kw-pie-chart`, que serão migrados depois. A documentação completa dos componentes entra com eles. O que já vale hoje são os tokens de tema abaixo.

### Paleta das séries

Os temas `default.css` e `dark.css` definem uma paleta categórica de 6 cores, escolhida para se distinguir também nos três tipos de daltonismo e com pelo menos 3:1 contra o fundo:

| Token          | Claro     | Escuro    |
| -------------- | --------- | --------- |
| `--kw-chart-1` | `#4f46e5` | `#60a5fa` |
| `--kw-chart-2` | `#a16207` | `#fde047` |
| `--kw-chart-3` | `#ec4899` | `#db2777` |
| `--kw-chart-4` | `#0f172a` | `#67e8f9` |
| `--kw-chart-5` | `#7c2d12` | `#fb923c` |
| `--kw-chart-6` | `#4c1d95` | `#6366f1` |

A série de índice N (a partir de 1) usa `--kw-chart-N`. Da 7ª em diante a paleta se repete (com aviso no console em desenvolvimento), a menos que você defina `--kw-chart-7` e seguintes. Num tema próprio sem esses tokens, as séries caem nas cores de intenção (`primary`, `secondary`, `success`, `warning`, `danger`, `info`).

### Trocar a paleta por tela

Os tokens são variáveis CSS comuns, então dá para trocar a paleta de uma tela ou de um gráfico sem mexer no tema geral. A troca vale só para os gráficos dentro da classe:

```css
.tela-vendas {
  --kw-chart-1: #0f766e;
  --kw-chart-2: #b45309;
}
```

### Cor por série

Quando a cor de uma série tem significado (bom ou ruim), informe `color` na série. Um nome de `KwColor` vira `var(--kw-color-<nome>)`, e qualquer outro valor é usado como cor CSS:

```ts
series = [
  { key: 'receita', label: 'Receita' },
  { key: 'prejuizo', label: 'Prejuízo', color: 'danger' },
];
```

A precedência é: `color` da série, depois `--kw-chart-N`, depois a cor de intenção.
