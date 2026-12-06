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
| `--kw-color-border-overlay`                                                     | Não         | `--kw-color-border`                                               | Borda de dialog e drawer sobre o véu                                |
| `--kw-color-backdrop`                                                           | Não         | `rgb(0 0 0 / 0.55)`                                               | Véu de dialog e drawer                                              |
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

## KwDialog

Diálogo modal centralizado, sobre o `<dialog>` nativo com `showModal()`. Standalone, com `ViewEncapsulation.None`. O painel tem respiro interno e empilha os filhos diretos com espaçamento; o título (`[kw-dialog-title]`) e o rodapé de ações (`[kw-dialog-actions]`) são opcionais.

```ts
import { KwDialog, KwDialogActions, KwDialogTitle } from '@kawakod/ng-design';
```

```html
<button kw-button (click)="open.set(true)">Excluir conta</button>

<kw-dialog [(open)]="open" closeButton (closed)="onClosed()">
  <h2 kw-dialog-title>Excluir conta?</h2>
  <p>Essa ação não pode ser desfeita.</p>
  <div kw-dialog-actions>
    <button kw-button variant="outline" (click)="open.set(false)">Cancelar</button>
    <button kw-button color="danger" (click)="remove()">Excluir</button>
  </div>
</kw-dialog>
```

Seletores: `kw-dialog`, `[kw-dialog-title]` e `[kw-dialog-actions]`.

### Estrutura

- O painel tem padding (`--kw-dialog-padding`) e é uma coluna flex com `gap` (`--kw-dialog-gap`) entre os filhos diretos. Um `<form>` filho que queira o mesmo ritmo usa `display: flex; flex-direction: column` e o próprio `gap`.
- `[kw-dialog-title]` zera a margem e usa 1.125rem, peso 600. Com `closeButton`, ganha recuo à direita para o X.
- `[kw-dialog-actions]` alinha os botões à direita, vai até as bordas do painel com uma divisória em cima e fica preso à base quando o conteúdo rola, para que as ações continuem à vista. Pode ficar dentro de um `<form>` (o botão `submit` continua no formulário).
- Sem ponto de quebra fixo: o padding (de 4 a 6 × `--kw-spacing`) e a distância do topo (de 4 a 12 × `--kw-spacing`) são fluidos e encolhem com a janela.
- Quando a área de conteúdo do painel fica abaixo de 360px (medida no painel, por container query; na prática, só em celular), os botões de `[kw-dialog-actions]` empilham em largura total, com o último (a ação principal) no topo.

### Largura

`size` escolhe um de três modelos, cada um com um token que o tema pode sobrescrever:

| `size` | Token                  | Padrão  |
| ------ | ---------------------- | ------- |
| `sm`   | `--kw-dialog-width-sm` | `440px` |
| `md`   | `--kw-dialog-width-md` | `560px` |
| `lg`   | `--kw-dialog-width-lg` | `800px` |

Para um diálogo de largura muito específica, defina `--kw-dialog-width` numa classe do próprio `kw-dialog`: ela vence o modelo. O host é `display: contents`, então a classe não muda a caixa, mas a variável é herdada pelo painel.

```css
.paste-dialog {
  --kw-dialog-width: 760px;
}
```

Em qualquer caso, o painel não passa da largura da janela menos 8px de cada lado.

### Inputs e outputs

| Membro            | Tipo                          | Padrão     | Descrição                                                                                               |
| ----------------- | ----------------------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| `open`            | `boolean` (`model`)           | `false`    | Estado aberto. Use `[(open)]`.                                                                          |
| `size`            | `KwDialogSize`                | `'md'`     | Modelo de largura: `'sm'`, `'md'` ou `'lg'`. Veja "Largura".                                            |
| `label`           | `string`                      | —          | Nome acessível (`aria-label`), usado só quando não há `[kw-dialog-title]`.                              |
| `closeOnBackdrop` | `boolean`                     | `true`     | O clique no véu fecha. Desligado, emite `closeBlocked('backdrop')`.                                     |
| `closeOnEscape`   | `boolean`                     | `true`     | O Esc fecha. Desligado, emite `closeBlocked('escape')`.                                                 |
| `closeButton`     | `boolean`                     | `false`    | Desenha o botão de fechar (X) no canto. Ele sempre fecha, mesmo com as opções acima desligadas.         |
| `closeLabel`      | `string`                      | `'Fechar'` | Nome acessível do botão de fechar.                                                                      |
| `closed`          | `output<void>`                | —          | Emitido ao fechar, por qualquer motivo (Esc, véu, botão, `open` falso).                                 |
| `closeBlocked`    | `output<KwModalCloseAttempt>` | —          | Emitido quando o Esc ou o clique no véu são barrados. `KwModalCloseAttempt` é `'backdrop' \| 'escape'`. |

### Nome acessível

O título visível (`[kw-dialog-title]`, qualquer nível de heading) vence `label`: o diálogo usa `aria-labelledby`. Sem título, use `label`. Em desenvolvimento, um diálogo sem nenhum dos dois gera um aviso no console.

### Foco, Esc e véu

- Ao abrir, o foco vai para o primeiro `[autofocus]`, senão para o primeiro elemento focável, senão para o próprio painel.
- O foco fica preso no painel (Tab e Shift+Tab dão a volta) e volta ao gatilho ao fechar.
- Esc e clique no véu fecham. Para barrar (por exemplo, um formulário com alterações não salvas), desligue `closeOnEscape` ou `closeOnBackdrop` e trate `closeBlocked` (pergunte ao usuário e feche com `open.set(false)`).
- O botão de fechar (`closeButton`) sempre funciona.

### Rolagem e movimento

A rolagem da página fica travada enquanto o diálogo está aberto. A animação de entrada só roda com `prefers-reduced-motion: no-preference`.

### Tokens

Próprios (opcionais):

- `--kw-dialog-width-sm`, `--kw-dialog-width-md`, `--kw-dialog-width-lg` (padrões `440px`, `560px`, `800px`)
- `--kw-dialog-width` (sem padrão; quando definido, vence o modelo de `size`)
- `--kw-dialog-padding` (padrão fluido, `clamp(4 × --kw-spacing, 4vw, 6 × --kw-spacing)`)
- `--kw-dialog-gap` (padrão `4 × --kw-spacing`)
- `--kw-dialog-background` (padrão `--kw-color-surface`)
- `--kw-dialog-border` (padrão `--kw-color-border-overlay`)
- `--kw-dialog-radius` (padrão `--kw-radius-md`)
- `--kw-dialog-shadow` (padrão `none`)
- `--kw-dialog-backdrop` (padrão `--kw-color-backdrop`)

## KwDrawer

Gaveta lateral modal, sobre o `<dialog>` nativo com `showModal()`. Foco, Esc, véu, trava de rolagem, `closeBlocked` e movimento são como no `KwDialog`.

```ts
import { KwDrawer, KwDrawerTitle } from '@kawakod/ng-design';
```

```html
<kw-drawer [(open)]="menuOpen" position="start" closeButton>
  <h2 kw-drawer-title>Menu</h2>
  <nav aria-label="Principal">…</nav>
</kw-drawer>
```

Seletores: `kw-drawer` e `[kw-drawer-title]`.

### Inputs e outputs

Os mesmos do `KwDialog` (`open`, `label`, `closeOnBackdrop`, `closeOnEscape`, `closeButton`, `closeLabel`, `closed`, `closeBlocked`), mais:

| Input      | Tipo               | Padrão    | Descrição                                                                      |
| ---------- | ------------------ | --------- | ------------------------------------------------------------------------------ |
| `position` | `KwDrawerPosition` | `'start'` | `start` ou `end`. É lógico: `start` abre à esquerda em LTR e à direita em RTL. |

`KwDrawerCloseAttempt` é o tipo do `closeBlocked` (`'backdrop' | 'escape'`).

### Tokens

Próprios (opcionais):

- `--kw-drawer-width` (padrão `280px`, no máximo 85vw)
- `--kw-drawer-background` (padrão `--kw-color-surface`)
- `--kw-drawer-border` (padrão `--kw-color-border-overlay`)
- `--kw-drawer-backdrop` (padrão `--kw-color-backdrop`)

## KwTabs

Abas em dois modos, definidos pela tag do contêiner: navegação por links ou tablist ARIA.

```ts
import { KwTab, KwTabPanel, KwTabs } from '@kawakod/ng-design';
```

Modo `nav`, para abas que mudam de rota:

```html
<nav kw-tabs label="Seções da conta">
  <a kw-tab routerLink="/conta/perfil" [active]="section() === 'perfil'">Perfil</a>
  <a kw-tab routerLink="/conta/seguranca" [active]="section() === 'seguranca'">Segurança</a>
</nav>
```

Modo tablist, para painéis na mesma página:

```html
<kw-tabs #tabs="kwTabs" label="Detalhes" [(value)]="tab">
  <button kw-tab value="resumo">Resumo</button>
  <button kw-tab value="historico">Histórico</button>
  <button kw-tab value="extra" disabled>Extra</button>
</kw-tabs>

<div kw-tab-panel [for]="tabs" value="resumo">…</div>
<div kw-tab-panel [for]="tabs" value="historico">…</div>
```

Seletores: `kw-tabs`, `nav[kw-tabs]`, `div[kw-tabs]`, `a[kw-tab]`, `button[kw-tab]` e `[kw-tab-panel]`.

### Inputs

| Membro                 | Tipo                       | Descrição                                                                                                  |
| ---------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `kw-tabs` `label`      | `string`                   | Nome acessível: `aria-label` da `<nav>` ou do `role="tablist"`.                                            |
| `kw-tabs` `value`      | `string \| null` (`model`) | Valor da aba selecionada no modo tablist. Use `[(value)]`.                                                 |
| `kw-tab` `active`      | `boolean`                  | Marca o link atual no modo `nav` (`aria-current="page"`).                                                  |
| `kw-tab` `value`       | `string`                   | Valor da aba no modo tablist; liga a aba ao painel.                                                        |
| `kw-tab` `disabled`    | `boolean`                  | Desabilita a aba: `aria-disabled="true"`, sem `disabled` nativo; bloqueia o clique e é pulada pelas setas. |
| `kw-tab-panel` `for`   | `KwTabs`                   | Contêiner dono das abas (referência de template com `#tabs="kwTabs"`).                                     |
| `kw-tab-panel` `value` | `string`                   | Valor da aba que mostra este painel.                                                                       |

### Teclado (tablist)

| Tecla          | Ação                                                                                    |
| -------------- | --------------------------------------------------------------------------------------- |
| Setas          | Movem o foco e a seleção (ativação automática), em ciclo. Em RTL, as setas se invertem. |
| `Home` / `End` | Primeira e última aba.                                                                  |
| `Tab`          | Entra na aba selecionada e depois vai ao painel.                                        |

Abas desabilitadas são puladas. No modo `nav`, não há roving: o Tab passa por cada link.

### Acessibilidade

- No tablist, as abas têm `role="tab"`, `aria-selected`, `aria-controls` e roving tabindex. O painel é `hidden` quando não selecionado, é nomeado pela aba (`aria-labelledby`) e recebe foco pelo Tab.
- Em desenvolvimento, o console avisa de botão no modo `nav` e de aba sem `value` no modo tablist.

### Tokens

Próprios (opcionais):

- `--kw-tabs-border` (padrão `--kw-color-border`)
- `--kw-tabs-indicator` (padrão `--kw-color-primary`)
- `--kw-tabs-font` (padrão `--kw-font-sans`)

## KwBreadcrumb

Caminho de navegação (`nav` com `ol`). Os segmentos vêm do app.

```ts
import { KwBreadcrumb, KwBreadcrumbSegment } from '@kawakod/ng-design';
```

```ts
segments: KwBreadcrumbSegment[] = [
  { label: 'Início', route: '/' },
  { label: 'Projetos', route: ['/projetos'], queryParams: { aba: 'ativos' } },
  { label: 'App 42' },
];
```

```html
<kw-breadcrumb [segments]="segments" />
```

Seletor: `kw-breadcrumb`.

Os links são `RouterLink`: o `href` real sai no HTML (inclusive no prerender) e a navegação é SPA. O app precisa de `provideRouter`, e a lib exige `@angular/router` como peer dependency. Não há output `(navigate)`.

### Inputs

| Input            | Tipo                             | Padrão                        | Descrição                                          |
| ---------------- | -------------------------------- | ----------------------------- | -------------------------------------------------- |
| `segments`       | `readonly KwBreadcrumbSegment[]` | `[]`                          | Segmentos do caminho.                              |
| `label`          | `string`                         | `'Caminho'`                   | Nome acessível da navegação (`aria-label`).        |
| `collapsedLabel` | `string`                         | `'Mostrar segmentos ocultos'` | Nome do botão "…" e do menu dos segmentos ocultos. |

### Tipos

- `KwBreadcrumbRoute`: `string | readonly unknown[]`, no formato do `routerLink`.
- `KwBreadcrumbSegment`: `label`, `route?`, `queryParams?` e `menu?`.
- `KwBreadcrumbMenuItem`: `label`, `route`, `queryParams?` e `current?`.

### Comportamento

- O último segmento é a página atual: `aria-current="page"`, sem link.
- Um segmento com `menu` vira um botão que abre um `kw-menu` com os irmãos; `current` marca o item em que o usuário está.
- Abaixo de 30rem de largura do contêiner, com três ou mais segmentos, os do meio saem da linha e aparecem num botão "…" que abre um menu com todos eles.

### Tokens

Próprios (opcionais): `--kw-breadcrumb-font`, `--kw-breadcrumb-color`, `--kw-breadcrumb-separator`, `--kw-breadcrumb-current-color` e `--kw-breadcrumb-current-font`.

## KwPagination

Paginação controlada. Sem dados para mais de uma página, não renderiza nada.

```ts
import { KwPagination } from '@kawakod/ng-design';
```

```html
<kw-pagination [(page)]="page" [total]="248" [pageSize]="20" />
```

Seletor: `kw-pagination`.

### Inputs

| Input           | Tipo               | Padrão              | Descrição                                                      |
| --------------- | ------------------ | ------------------- | -------------------------------------------------------------- |
| `page`          | `number` (`model`) | `1`                 | Página atual, a partir de 1. Use `[(page)]` ou `(pageChange)`. |
| `total`         | `number`           | —                   | Obrigatório. Total de itens.                                   |
| `pageSize`      | `number`           | `10`                | Itens por página.                                              |
| `siblings`      | `number`           | `1`                 | Páginas de cada lado da atual.                                 |
| `label`         | `string`           | `'Paginação'`       | Nome acessível da navegação.                                   |
| `previousLabel` | `string`           | `'Página anterior'` | Nome do botão anterior.                                        |
| `nextLabel`     | `string`           | `'Próxima página'`  | Nome do botão próximo.                                         |
| `pageLabel`     | `string`           | `'Página'`          | Prefixo do nome de cada número, lido como "Página 3".          |

### `kwPaginationRange`

Função pura que calcula as páginas a mostrar: `kwPaginationRange(page, pageCount, siblings): KwPaginationItem[]`. Sempre inclui a primeira e a última página e uma janela de `2 × siblings + 1` em torno da atual, e usa `'…'` (tipo `KwPaginationItem = number | '…'`) nos vãos de duas ou mais páginas. Use-a para montar uma paginação própria.

### Acessibilidade

Anterior e Próxima nas bordas ficam focáveis com `aria-disabled`, para o foco não cair no `<body>`.

### Tokens

Próprios (opcionais): `--kw-pagination-active-background` (padrão `--kw-color-primary-soft`) e `--kw-pagination-active-border` (padrão `--kw-color-primary`).

## KwNavGroup e KwNavItem

Grupo recolhível de navegação e itens de navegação. O `<nav aria-label>` é do app.

```ts
import { KwNavGroup, KwNavItem } from '@kawakod/ng-design';
```

```html
<nav aria-label="Principal">
  <kw-nav-group label="Projetos" [(expanded)]="open">
    <a
      kw-nav-item
      routerLink="/projetos"
      routerLinkActive
      #rla="routerLinkActive"
      [active]="rla.isActive"
    >
      <kw-icon name="folder" />
      Projetos
      <span kw-nav-item-end>12</span>
    </a>
    <button kw-nav-item type="button" (click)="create()">Novo projeto</button>
  </kw-nav-group>
</nav>
```

Seletores: `kw-nav-group` e `a[kw-nav-item], button[kw-nav-item]`.

### Inputs

| Membro                       | Tipo                | Padrão  | Descrição                                                                                  |
| ---------------------------- | ------------------- | ------- | ------------------------------------------------------------------------------------------ |
| `kw-nav-group` `label`       | `string`            | —       | Rótulo do grupo, em caixa alta. Sem ele, não há cabeçalho.                                 |
| `kw-nav-group` `expanded`    | `boolean` (`model`) | `true`  | Estado aberto. Use `[(expanded)]` para guardar o estado no app.                            |
| `kw-nav-group` `collapsible` | `boolean`           | `true`  | Permite recolher pelo cabeçalho. Falso mantém o rótulo como texto e a lista sempre aberta. |
| `kw-nav-group` `compact`     | `boolean`           | `false` | Sidenav reduzida: sem cabeçalho e com os itens visíveis só com ícone.                      |
| `kw-nav-item` `active`       | `boolean`           | `false` | Marca o item atual: `aria-current="page"` em `<a>` e `aria-current="true"` em `<button>`.  |
| `kw-nav-item` `compact`      | `boolean`           | `false` | Só ícone, mesmo fora de um grupo compacto. O rótulo continua no nome acessível.            |

### Slots do `kw-nav-item`

- `kw-icon`: ícone à esquerda.
- `[kw-nav-item-end]`: contagem ou ação à direita.

### Acessibilidade

Com `label` e `collapsible`, o cabeçalho é um botão com `aria-expanded` e `aria-controls`. Os itens ficam num `role="group"` nomeado pelo rótulo. Use o `routerLinkActive` do app para calcular `active`.

### Tokens

Próprios (opcionais):

- `--kw-nav-group-label-color` (padrão `--kw-color-text-muted`) e `--kw-nav-group-label-font`
- `--kw-nav-item-color`, `--kw-nav-item-font`, `--kw-nav-item-hover-background`
- `--kw-nav-item-active-color`, `--kw-nav-item-active-background`
- `--kw-nav-item-indicator` (barra do item ativo; padrão `--kw-color-primary`)

## KwCommandList

Campo de busca com lista agrupada navegável pelo teclado, no padrão combobox + listbox. O foco fica sempre no campo, e o item ativo é indicado por `aria-activedescendant`. O app filtra os grupos.

```ts
import { KwCommandGroup, KwCommandItem, KwCommandList } from '@kawakod/ng-design';
```

```html
<kw-command-list
  label="Buscar tarefas"
  placeholder="Digite para buscar"
  [(query)]="query"
  [groups]="filtered()"
  (execute)="open($event)"
  (keydownTab)="widen($event)"
>
  <div kw-command-footer>Enter abre, Tab amplia a busca</div>
</kw-command-list>
```

Seletor: `kw-command-list`.

### Inputs e outputs

| Membro         | Tipo                           | Padrão               | Descrição                                                                                                          |
| -------------- | ------------------------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `groups`       | `readonly KwCommandGroup<T>[]` | `[]`                 | Grupos já filtrados pelo app. Ao mudar, o item ativo volta ao primeiro.                                            |
| `query`        | `string` (`model`)             | `''`                 | Texto do campo. Use `[(query)]`.                                                                                   |
| `placeholder`  | `string`                       | `''`                 | Placeholder do campo.                                                                                              |
| `label`        | `string`                       | —                    | Nome acessível do campo e da lista. Na prática é obrigatório: o placeholder não é nome (aviso em desenvolvimento). |
| `loading`      | `boolean`                      | `false`              | Mostra um indicador no campo enquanto a busca roda.                                                                |
| `loadingLabel` | `string`                       | `'Carregando…'`      | Texto do indicador, lido por leitor de tela.                                                                       |
| `emptyText`    | `string`                       | `'Nada encontrado.'` | Texto da lista vazia, só quando há `query`.                                                                        |
| `execute`      | `output<KwCommandItem<T>>`     | —                    | Item acionado (Enter ou clique).                                                                                   |
| `keydownTab`   | `output<KeyboardEvent>`        | —                    | Tab repassado sem tratamento, para o app decidir (por exemplo, ampliar o escopo).                                  |

### Tipos

- `KwCommandGroup<T>`: `label` e `items`.
- `KwCommandItem<T>`: `id`, `label`, `data`, e opcionais `key` (código curto), `description`, `badge`, `icon` (nome registrado com `provideKwIcons`) e `highlight` (trecho do `label` destacado com `<mark>`).

### Teclado

Setas, `Home` e `End` movem o item ativo (sem dar a volta). `Enter` aciona o ativo. `Tab` é repassado por `keydownTab`.

### Slots

`[kw-command-footer]`: rodapé opcional.

### Tokens

Próprios (opcionais):

- `--kw-command-list-active` (item ativo; padrão: texto a 10% sobre transparente)
- `--kw-command-list-highlight` (trecho do `<mark>`; padrão: primária a 20%)
- `--kw-command-list-group-font` (padrão `--kw-font-sans`)

## KwCard

Superfície para agrupar conteúdo. Standalone, com `ViewEncapsulation.None`, sem inputs.

```ts
import { KwCard } from '@kawakod/ng-design';
```

```html
<kw-card>
  <h3>Entrar</h3>
  <p>Use seu e-mail e senha para continuar.</p>
</kw-card>

<section kw-card aria-labelledby="reset-title">
  <h3 id="reset-title">Redefinir senha</h3>
</section>
```

Seletor: `kw-card`, `[kw-card]`.

### Acessibilidade

- O card não renderiza título, e o nível (`h2`, `h3`…) é do app, seguindo a hierarquia da página.
- `section[kw-card]` só vira região (landmark) com nome, então use `aria-labelledby` apontando para o título.
- O card não é interativo (sem hover nem foco). Para um card que leva a outra página, coloque um link no título em vez de transformar o card inteiro em link.

### Tokens lidos

- `--kw-card-radius` (padrão `--kw-radius-lg`)
- `--kw-card-padding` (padrão `--kw-spacing × 6`)
- `--kw-card-shadow` (padrão `none`)
- `--kw-color-surface`, `--kw-color-text`, `--kw-color-border`

A borda é decorativa: o contraste de 3:1 não se aplica a ela.

## KwTable e KwTableContainer

Estilo sobre o `<table>` nativo e uma moldura com rolagem horizontal, barra superior e rodapé opcionais. Sem lógica de dados: o app escreve `caption`, `thead`, `tbody`, `tr`, `th` e `td`. Busca e ordenação são opcionais e só emitem eventos; quem filtra e ordena as linhas é o app (array local ou API).

```ts
import { KwTable, KwTableContainer } from '@kawakod/ng-design';
```

```html
<kw-table-container>
  <table kw-table>
    <caption>
      Empresas
    </caption>
    <thead>
      <tr>
        <th scope="col">Nome</th>
        <th scope="col">Cidade</th>
        <th scope="col" kw-cell-align="end">Funcionários</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Alpha Trading</th>
        <td kw-cell-muted>São Paulo</td>
        <td kw-cell-align="end">120</td>
      </tr>
    </tbody>
  </table>
  <div kw-table-footer>3 empresas</div>
</kw-table-container>
```

Seletores: `table[kw-table]`; `kw-table-container`, `[kw-table-container]`; `th[kwSortHeader]`.

### Inputs e outputs

`KwTable`:

| Input / output | Tipo                            | Padrão  | Descrição                                                        |
| -------------- | ------------------------------- | ------- | ---------------------------------------------------------------- |
| `dense`        | `boolean`                       | `false` | Reduz o padding das células.                                     |
| `sort`         | `KwTableSort \| null` (`model`) | `null`  | Ordenação ativa. Use `[(sort)]` ou `(sortChange)`.               |
| `(sortChange)` | `KwTableSort \| null`           | —       | Emite a cada clique num `th[kwSortHeader]` (`null` = sem ordem). |

`KwTableContainer`:

| Input / output      | Tipo      | Padrão     | Descrição                                                            |
| ------------------- | --------- | ---------- | -------------------------------------------------------------------- |
| `searchable`        | `boolean` | `false`    | Mostra o campo de busca geral na barra superior.                     |
| `searchLabel`       | `string`  | `'Search'` | Nome acessível do campo (rótulo visualmente oculto).                 |
| `searchPlaceholder` | `string`  | —          | Texto de exemplo do campo. Sem ele, usa o `searchLabel`.             |
| `searchDebounce`    | `number`  | `300`      | Espera, em ms, entre a última tecla e a emissão.                     |
| `(search)`          | `string`  | —          | Termo digitado, sem espaços nas pontas. `''` quando o campo é limpo. |

`KwSortHeader` (`th[kwSortHeader]`):

| Input          | Tipo     | Padrão | Descrição                                                      |
| -------------- | -------- | ------ | -------------------------------------------------------------- |
| `kwSortHeader` | `string` | —      | Obrigatório. Chave da coluna, emitida em `KwTableSort.active`. |

Tipos: `KwTableSort { active: string; direction: KwTableSortDirection }` e `KwTableSortDirection = 'asc' | 'desc'`.

### Slots

`KwTableContainer`:

| Slot                 | Descrição                                                                               |
| -------------------- | --------------------------------------------------------------------------------------- |
| conteúdo             | A tabela, dentro da área de rolagem.                                                    |
| `[kw-table-toolbar]` | Ações extras na barra superior, à direita da busca. Sem busca e sem slot, a barra some. |
| `[kw-table-footer]`  | Rodapé. Sem conteúdo, ele some.                                                         |

### Busca

Um campo geral na barra superior, ligado com `searchable`. A moldura só emite o termo:

- digitando, emite depois de `searchDebounce` ms sem teclas;
- Enter emite na hora (e não envia um `<form>` em volta);
- Esc com texto limpa o campo e emite `''` na hora; com o campo vazio, o Esc segue adiante (fecha um diálogo, por exemplo);
- apagar todo o texto emite `''` na hora;
- o mesmo termo não é emitido duas vezes seguidas.

```html
<kw-table-container searchable searchLabel="Buscar empresas" (search)="termo.set($event)">
  <table kw-table>
    …
  </table>
  <div kw-table-toolbar><button kw-button variant="outline" type="button">Exportar</button></div>
  <div kw-table-footer role="status">{{ linhas().length }} empresas</div>
</kw-table-container>
```

O campo é um `input[kw-input]` `type="search"` dentro de um `kw-input-group`, com lupa decorativa.

### Ordenação

Ponha `kwSortHeader="<chave>"` nos `th` ordenáveis. O conteúdo do `th` vira um botão; cada clique cicla a coluna em crescente, decrescente e sem ordem, e outra coluna recomeça em crescente. A tabela guarda a ordem em `sort` e emite `sortChange`.

```html
<table kw-table [(sort)]="ordem">
  <thead>
    <tr>
      <th scope="col" kwSortHeader="nome">Nome</th>
      <th scope="col" kwSortHeader="cidade">Cidade</th>
      <th scope="col" kwSortHeader="funcionarios" kw-cell-align="end">Funcionários</th>
    </tr>
  </thead>
  <tbody>
    @for (e of linhas(); track e.id) { … }
  </tbody>
</table>
```

### `kwSortRows`

Função pura para ordenar um array local: `kwSortRows(rows, sort, accessor?): T[]`.

- Sem `sort` (`null`), devolve uma cópia na ordem original. Nunca muta o array recebido.
- Compara números, `Date`, booleanos e strings. Strings usam `Intl.Collator` com o locale padrão do ambiente, `numeric: true` ("item 2" antes de "item 10") e `sensitivity: 'base'` (sem diferenciar acento nem caixa).
- `null`, `undefined`, `NaN` e datas inválidas ficam sempre no fim, nos dois sentidos.
- A ordenação é estável: empates mantêm a ordem original.
- O `accessor` padrão lê `row[key]`. Passe um para valores aninhados ou calculados: `(row, key) => key === 'cidade' ? row.endereco.cidade : row[key]`.

Exemplo com dados locais (filtro do app e ordenação com `kwSortRows`):

```ts
import {
  KwSortHeader,
  KwTable,
  KwTableContainer,
  KwTableSort,
  kwSortRows,
} from '@kawakod/ng-design';

export class EmpresasPage {
  readonly empresas = signal<Empresa[]>([]);
  readonly termo = signal('');
  readonly ordem = signal<KwTableSort | null>(null);

  readonly linhas = computed(() => {
    const termo = this.termo().toLocaleLowerCase();
    const filtradas = this.empresas().filter((e) => e.nome.toLocaleLowerCase().includes(termo));
    return kwSortRows(filtradas, this.ordem());
  });
}
```

Exemplo com API (a busca e a ordem vão como parâmetros; a lib não filtra nem ordena nada):

```html
<kw-table-container searchable searchLabel="Buscar empresas" (search)="termo.set($event)">
  <table kw-table [(sort)]="ordem">
    …
  </table>
</kw-table-container>
```

```ts
readonly termo = signal('');
readonly ordem = signal<KwTableSort | null>(null);

readonly empresas = httpResource<Empresa[]>(() => ({
  url: '/api/empresas',
  params: {
    q: this.termo(),
    sort: this.ordem()?.active ?? '',
    dir: this.ordem()?.direction ?? '',
  },
}));
```

### Atributos de célula

- `kw-cell-align="end"`: alinha ao fim e não quebra linha.
- `kw-cell-align="center"`: centraliza.
- `kw-cell-muted`: texto secundário.

São atributos simples, sem diretiva.

### Acessibilidade

- Dê nome à tabela com `<caption>` (visível ou escondido com uma classe _visually hidden_ do app) ou com `aria-label`/`aria-labelledby` na `<table>`, e use `scope="col"` e `scope="row"` nos `th`.
- Quando a tabela é mais larga que a moldura, a área de rolagem recebe `tabindex="0"` (Tab chega nela e as setas rolam) e `role="region"` com o nome da tabela, na ordem `aria-labelledby`, `aria-label` e `<caption>` (sem `id`, o caption recebe um gerado). Sem overflow, nenhum desses atributos entra.
- Sem nome e com overflow, a área fica focável sem `role`, e um aviso aparece no console em desenvolvimento.
- O foco usa um anel interno de 2px com `--kw-color-focus`.
- O hover de linha só vale em dispositivos com ponteiro (`hover: hover`), e a transição desliga com `prefers-reduced-motion: reduce`.
- Botões repetidos por linha precisam de nomes distintos, por exemplo `aria-label="Editar Alpha Trading"` com o texto visível "Editar".
- Ordenação: o `th` da coluna ativa recebe `aria-sort="ascending"` ou `"descending"`; nas outras o atributo não existe. O botão tem o nome do conteúdo do `th`, e a seta é decorativa (`aria-hidden`). Sem ordem, a seta neutra fica sempre visível (a ordenação não depende de hover). A área de clique cobre a célula inteira, e o foco usa `:focus-visible` com `--kw-color-focus`. Em `kw-cell-align="end"`, o rótulo fica na borda e a seta à esquerda dele.
- Busca: o campo tem um `<label>` visualmente oculto com o `searchLabel`, ligado pelo `id` (gerado). Use um `searchLabel` específico ("Buscar empresas", não só "Buscar").
- A lib não anuncia o número de resultados (quem sabe é o app). Recomendado: mostrar a contagem no rodapé com `role="status"`, por exemplo `<div kw-table-footer role="status">3 de 12 empresas</div>`, e uma mensagem com sugestão quando nada for encontrado.

### Contraste

O cabeçalho usa `--kw-color-text` sobre o fundo de 4% (16,3:1 no claro). O hover padrão é de 2% no claro e de 4% no `dark.css`, para o texto `--kw-color-text-muted` ficar acima de 4,5:1 com a linha destacada. Em tema próprio, confira esse contraste se mudar `--kw-table-row-hover` ou `--kw-color-text-muted`.

### Tokens lidos

- `--kw-table-header-background` (padrão: texto a 4% sobre `surface`)
- `--kw-table-row-hover` (padrão: texto a 2%; 4% no `dark.css`)
- `--kw-table-min-width` (padrão `36rem`; use `0` para a tabela caber na largura disponível sem rolar)
- `--kw-color-focus`, `--kw-color-surface`, `--kw-color-text`, `--kw-color-text-muted`, `--kw-color-border`, `--kw-radius-lg`, `--kw-radius-sm`, `--kw-spacing`
- O campo de busca usa os tokens do `KwInput` e do `KwInputGroup`.

## KwFileUpload

Área de soltar arquivos (drag & drop) com botão "Escolher arquivo(s)" que aciona um `<input type="file">` escondido. Standalone, com `ViewEncapsulation.None`. Os tipos aceitos vêm de uma lista fechada (`KwFileType`) e cada arquivo é validado no navegador (vazio, tamanho, extensão, MIME e assinatura) antes de entrar em `files`.

```ts
import { KwFileUpload, KwFileValidator, provideKwIcons } from '@kawakod/ng-design';
import type { KwFileRejection, KwFileType } from '@kawakod/ng-design';

// app.config.ts (ou providers do componente): ícones usados pelo KwFileUpload
providers: [
  provideKwIcons({
    upload: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
  }),
];
```

```html
<kw-file-upload
  label="Solte a foto do perfil aqui"
  [accept]="['png', 'jpeg', 'webp']"
  [maxSize]="5 * 1024 * 1024"
  [(files)]="photo"
  (rejected)="onRejected($event)"
/>

<kw-file-upload
  label="Solte os documentos aqui"
  [accept]="['pdf', 'docx', 'xlsx', 'csv']"
  [maxFiles]="5"
  [messages]="{ 'too-many': 'Limite de {maxFiles}: {name} ficou de fora.' }"
  [(files)]="documents"
/>
```

Seletor: `kw-file-upload`.

### Inputs

| Input      | Tipo                                    | Padrão                    | Descrição                                                                                                                     |
| ---------- | --------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `accept`   | `readonly KwFileType[]` (obrigatório)   | -                         | Tipos permitidos, em lista fechada. Valores fora do registro são ignorados (com aviso em dev). Lista vazia não aceita nada.     |
| `maxSize`  | `number`                                | `10485760` (10 MB)        | Tamanho máximo por arquivo, em bytes (base 1024). Zero, negativo, `NaN` ou `Infinity` recusam tudo como `too-large`.            |
| `maxFiles` | `number`                                | `1`                       | Quantidade máxima. Com 1, o novo arquivo substitui o atual; com mais, o excedente é recusado (`too-many`). Inválido vira 1.     |
| `disabled` | `boolean`                               | `false`                   | Desliga botão, input e botões de remover. Arquivo solto na área é ignorado (sem o navegador abri-lo).                          |
| `label`    | `string`                                | "Arraste o(s) arquivo(s) para cá" | Texto visível da área e nome acessível do grupo.                                                                       |
| `hint`     | `string`                                | tipos e tamanho           | Dica abaixo do texto. Padrão: "PNG, JPEG ou WebP, até 10 MB" (com `maxFiles` > 1: "…, até 10 MB cada, no máximo 5 arquivos"). |
| `messages` | `Partial<Record<KwFileRejectReason, string>>` | `{}`                | Mensagens próprias por motivo. Marcadores: `{name}`, `{maxSize}` ("10 MB"), `{maxFiles}` ("3 arquivos") e `{types}` ("PNG, JPEG ou WebP"). |

### Models e outputs

| Nome       | Tipo                                | Descrição                                                                                   |
| ---------- | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `files`    | `model<readonly File[]>` (`[]`)     | Arquivos aceitos. `[(files)]` sincroniza nos dois sentidos; zerar por fora limpa a lista.   |
| `rejected` | `output<readonly KwFileRejection[]>` | Recusados da última escolha: `{ file: File; reason: KwFileRejectReason; message: string }`. |

### Tipos aceitos (`KwFileType`)

| Tipo   | Extensões       | MIME aceitos                                                                                   | Conteúdo conferido                                         | Miniatura |
| ------ | --------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------- |
| `png`  | `png`           | `image/png`                                                                                    | `89 50 4E 47 0D 0A 1A 0A`                                  | sim       |
| `jpeg` | `jpg`, `jpeg`   | `image/jpeg`                                                                                   | `FF D8 FF`                                                 | sim       |
| `webp` | `webp`          | `image/webp`                                                                                   | `RIFF` + `WEBP` no byte 8                                  | sim       |
| `gif`  | `gif`           | `image/gif`                                                                                    | `GIF87a` ou `GIF89a`                                       | sim       |
| `avif` | `avif`          | `image/avif`                                                                                   | caixa `ftyp` com marca `avif` ou `avis`                    | sim       |
| `heic` | `heic`, `heif`  | `image/heic`, `image/heif`                                                                     | caixa `ftyp` com marca HEVC (`heic`, `heix`, `hevc`, …)    | não       |
| `pdf`  | `pdf`           | `application/pdf`                                                                              | `%PDF-` no byte 0                                          | não       |
| `docx` | `docx`          | `application/vnd.openxmlformats-officedocument.wordprocessingml.document`                     | ZIP (`PK 03 04`)                                           | não       |
| `xlsx` | `xlsx`          | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`                           | ZIP (`PK 03 04`)                                           | não       |
| `pptx` | `pptx`          | `application/vnd.openxmlformats-officedocument.presentationml.presentation`                   | ZIP (`PK 03 04`)                                           | não       |
| `csv`  | `csv`           | `text/csv`, `text/plain`, `text/x-csv`, `application/csv`, `application/vnd.ms-excel`          | texto (veja "Segurança")                                   | não       |
| `txt`  | `txt`           | `text/plain`                                                                                   | texto (veja "Segurança")                                   | não       |
| `zip`  | `zip`           | `application/zip`, `application/x-zip-compressed`, `application/x-zip`                         | ZIP (`PK 03 04`)                                           | não       |

O registro fica em `KwFileTypes.registry` (congelado). `KwFileTypes.acceptAttribute(types)` monta o atributo `accept` e `KwFileTypes.extensionOf(name)` devolve a última extensão.

### Validação e ordem

Para cada arquivo, nesta ordem: vazio (`empty`), tamanho (`too-large`), extensão (`extension`), MIME informado pelo navegador (`mime`), repetido (`duplicate`: mesmo nome, tamanho e `lastModified`, contra a lista e contra o próprio lote), quantidade (`too-many`) e assinatura (`signature`, lendo só os primeiros 512 bytes). Falha de leitura vira `read-error`. Quando não há mais vaga, o arquivo é recusado como `too-many` sem ler o conteúdo, para um lote enorme não disparar milhares de leituras. Escolhas seguidas entram em fila.

Para revalidar antes de enviar, use a mesma regra:

```ts
const reason = await KwFileValidator.validate(file, ['pdf', 'docx'], 10 * 1024 * 1024);
if (reason) { /* 'empty' | 'too-large' | 'extension' | 'mime' | 'signature' | 'read-error' */ }
```

`KwFileValidator.validateMetadata(file, accept, maxSize)` faz só as verificações que não leem o conteúdo (vazio, tamanho, extensão e MIME).

### Slots

Nenhum. Textos vêm de `label`, `hint` e `messages`.

### Ícones

A lib não traz ícones. Registre com `provideKwIcons`: `upload` (área e botão), `file` (item sem miniatura) e `close` (remover). Nome ausente não desenha nada e avisa no console em dev.

### Acessibilidade

- A área é um `role="group"` com `aria-labelledby` no texto de `label` e `aria-describedby` na dica.
- Operável só por teclado: o botão "Escolher arquivo(s)" (`type="button"`, foco visível do `KwButton`) abre o seletor do sistema. Arrastar nunca é o único caminho (WCAG 2.5.7).
- Erros aparecem numa região `role="alert"` que fica sempre no DOM; o botão aponta para ela em `aria-describedby`.
- Adição e remoção são anunciadas numa região `role="status"` com `aria-live="polite"` ("Arquivo adicionado: foto.png.", "3 arquivos adicionados.", "Arquivo removido: foto.png.").
- Cada item tem botão de remover com `aria-label` "Remover <nome>". Ao remover, o foco vai para o próximo item, o anterior ou, com a lista vazia, para o botão de escolher.
- Nome longo é cortado com reticências e tem `title` com o nome inteiro; nas mensagens de erro ele quebra em vez de cortar.
- Miniaturas têm `alt=""`, porque o nome está escrito ao lado.
- Estados: hover e foco dentro da área trocam a borda para a primária; arrastando, a borda fica sólida com realce; com erro, borda `--kw-color-danger`; desabilitado, conteúdo esmaecido e `cursor: not-allowed`. Texto secundário passa de 4,5:1 nos dois temas, inclusive no fundo de hover.

### Segurança

- **A validação no cliente não substitui a do servidor.** Tudo o que roda no navegador pode ser contornado. O servidor precisa repetir as checagens, inspecionar o conteúdo completo, gerar o próprio nome de armazenamento e servir os arquivos com `Content-Type` correto, `X-Content-Type-Options: nosniff` e, quando couber, `Content-Disposition: attachment`.
- **Lista fechada de tipos.** `accept` só aceita chaves do registro; string livre (`image/*`, `.exe`) não existe na API, e valores forçados com `as` (inclusive `__proto__`) são ignorados. O atributo `accept` do input é só dica para o seletor do sistema.
- **SVG fica de fora de propósito**: é XML que pode carregar `<script>` e handlers de evento, e vira XSS quando servido do mesmo domínio ou aberto direto no navegador.
- **Extensão:** vale a última (`foto.png.exe` → `exe`), em minúsculas; nome sem extensão, com ponto só no começo (`.png`) ou no fim (`foto.`) é recusado.
- **MIME:** se o navegador informar, precisa estar entre os do tipo da extensão. MIME vazio é aceito e a assinatura decide. `application/octet-stream` é recusado.
- **Assinatura:** confere os primeiros bytes contra o formato da extensão. CSV/TXT precisam começar como texto: sem NUL nem outros bytes de controle (além de tab, LF, CR e FF), sem a assinatura de um formato binário do registro e sem marcação HTML/XML/SVG no começo (`<html`, `<script`, `<!DOCTYPE html`, `<?xml`, `<svg`…), que o navegador poderia tratar como página ao adivinhar o tipo.
- **Nome do arquivo** só entra como texto (interpolação do Angular), nunca como HTML. Caracteres de controle e de direção (bidi, como `U+202E`) são tirados do nome mostrado, para `foto‮gnp.exe` não aparecer como `fotoexe.png`.
- **Miniaturas** usam object URL (`blob:`), só para arquivos aceitos pelo componente e em formatos que o `<img>` desenha; são revogadas ao remover, trocar, quando `files` muda por fora e no destroy. Sem `[innerHTML]` nem `bypassSecurityTrust*`.
- **Mensagens próprias** recebem os marcadores numa passada só: um nome com `{maxSize}` ou `$&` não é expandido.
- **SSR:** nada de `window`, `document` ou `URL.createObjectURL` fora de evento do usuário no navegador.

Fora de escopo (servidor): conteúdo interno de ZIP/Office (zip bomb, arquivos internos, macros), PDF com JavaScript, malware, metadados EXIF, fórmulas em CSV (CSV injection) e o arquivo além dos 512 bytes lidos.

### Limitações conhecidas

- HEIC não tem miniatura: o Chrome e o Firefox não desenham HEIC num `<img>`.
- DOCX, XLSX e PPTX são conferidos só como ZIP; um `.zip` renomeado para `.docx` passa no cliente.
- ZIP vazio (`PK 05 06`) é recusado. PDF com lixo antes de `%PDF-` é recusado.
- Texto em UTF-16 é recusado (tem bytes NUL). Texto com sequências ANSI (`ESC`) também.
- `files` definido por fora não é validado nem ganha miniatura; revalide com `KwFileValidator.validate`.
- O componente não envia nada nem participa de formulários (o input não tem `name`); o app envia `files`.

### Tokens

| Token                                | Padrão                         | Descrição                                       |
| ------------------------------------ | ------------------------------ | ----------------------------------------------- |
| `--kw-file-upload-background`        | `--kw-color-surface`           | Fundo da área.                                  |
| `--kw-file-upload-background-active` | `--kw-color-background`        | Fundo em hover, foco dentro e arrastando.       |
| `--kw-file-upload-border`            | `--kw-color-border-strong`     | Borda tracejada (3:1).                          |
| `--kw-file-upload-border-active`     | `--kw-color-primary`           | Borda em hover, foco dentro e arrastando.       |
| `--kw-file-upload-thumb-size`        | `2.5rem`                       | Lado da miniatura e do ícone de arquivo.        |

Também lê `--kw-color-text`, `--kw-color-text-muted`, `--kw-color-danger`, `--kw-color-border` e `--kw-font-sans`.

## KwImageCropper

Editor de recorte de imagem raster. O usuário move e redimensiona o recorte sobre a imagem; o componente informa a área em pixels da imagem original e exporta o resultado como `Blob` ou `File`. Standalone, com `ViewEncapsulation.None`. Não precisa de ícones.

```ts
import { KwImageCropper } from '@kawakod/ng-design';
```

```html
<kw-image-cropper
  #cropper
  mode="aspect"
  [src]="file()"
  [aspectRatios]="['1:1', '4:3', '16:9']"
  [(aspectRatio)]="ratio"
  [(crop)]="area"
  (loadError)="error.set($event.message)"
/>
<button kw-button (click)="save(cropper)">Salvar</button>
```

```ts
async save(cropper: KwImageCropper) {
  const blob = await cropper.toBlob({ type: 'image/webp', quality: 0.9, maxSize: 1600 });
  // envie o blob; ou: await cropper.toFile('foto.webp', { type: 'image/webp' })
}
```

Seletor: `kw-image-cropper`.

### Modos

| `mode`    | Comportamento                                                                                                                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `free`    | Retângulo livre, com 8 alças. O recorte inicial é a imagem inteira.                                                                                                                                        |
| `aspect`  | Proporção fixa, a de `aspectRatios`. Com mais de uma, aparece um grupo de botões (`aria-pressed`) para trocar. Recorte inicial: o maior centralizado na proporção.                                         |
| `profile` | Sempre 1:1, com máscara redonda (fora do círculo fica escurecido), para mostrar como a foto fica num avatar. A imagem exportada continua **quadrada**: quem exibe aplica o círculo. Ignora `aspectRatios`. |

Trocar de imagem, de modo ou de proporção volta ao recorte inicial.

### Inputs, models e outputs

| Membro         | Tipo                                 | Padrão                     | Descrição                                                                                                       |
| -------------- | ------------------------------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src`          | `File \| Blob \| string \| null`     | —                          | Obrigatório. Veja "Fontes aceitas". `null` limpa o editor.                                                      |
| `mode`         | `KwCropMode`                         | `'aspect'`                 | `'free'`, `'aspect'` ou `'profile'`.                                                                            |
| `aspectRatios` | `readonly KwCropRatio[]`             | `['1:1']`                  | Proporções do modo `aspect`: `'1:1'`, `'4:3'`, `'3:4'`, `'3:2'`, `'2:3'`, `'16:9'`, `'9:16'`, `'4:5'`, `'5:4'`. |
| `aspectRatio`  | `KwCropRatio \| undefined` (`model`) | `undefined`                | Proporção escolhida. Fora da lista (ou sem valor), vale a primeira de `aspectRatios`. Use `[(aspectRatio)]`.    |
| `crop`         | `KwCropArea \| null` (`model`)       | `null`                     | Área em pixels inteiros da imagem original. Veja "Área do recorte".                                             |
| `minSize`      | `number`                             | `32`                       | Lado menor mínimo do recorte, em pixels da imagem original. Encolhe se a imagem for menor.                      |
| `maxPixels`    | `number`                             | `50000000`                 | Largura × altura máxima aceita (50 MP). Acima disso, emite `loadError` com `too-large`.                         |
| `guides`       | `boolean`                            | `true`                     | Grade de terços sobre o recorte durante o arraste.                                                              |
| `sizeControl`  | `boolean`                            | `true`                     | Controle deslizante de tamanho abaixo da imagem.                                                                |
| `label`        | `string`                             | `'Área de recorte'`        | Nome acessível do recorte (seguido do tamanho atual).                                                           |
| `imageAlt`     | `string`                             | `'Imagem a ser recortada'` | `alt` da imagem.                                                                                                |
| `ratioLabel`   | `string`                             | `'Proporção'`              | Nome do grupo de botões de proporção.                                                                           |
| `sizeLabel`    | `string`                             | `'Tamanho do recorte'`     | Rótulo visível do controle de tamanho.                                                                          |
| `instructions` | `string`                             | instruções de teclado      | Texto oculto ligado ao recorte por `aria-describedby`.                                                          |
| `imageLoaded`  | `output<KwCropSize>`                 | —                          | A imagem carregou. Traz `{ width, height }` originais (com a orientação EXIF aplicada).                         |
| `loadError`    | `output<KwImageCropperError>`        | —                          | `{ reason, message }`, com `reason` `'unsupported'`, `'decode'` ou `'too-large'` e `message` pronta em pt-BR.   |

### Métodos

| Método                   | Retorno         | Descrição                                                                                                                      |
| ------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `toBlob(options?)`       | `Promise<Blob>` | Desenha o recorte num canvas e devolve o Blob. Rejeita sem imagem carregada ou com o canvas "tainted" (veja "Fontes aceitas"). |
| `toFile(name, options?)` | `Promise<File>` | O mesmo, embrulhado num `File` com o nome dado. A extensão do nome é responsabilidade do app.                                  |

`KwCropExportOptions`:

| Opção        | Tipo                                          | Padrão                                 | Descrição                                                                                           |
| ------------ | --------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `type`       | `'image/jpeg' \| 'image/png' \| 'image/webp'` | `'image/jpeg'`                         | Formato. Navegador sem codificador WebP devolve PNG (confira `blob.type`).                          |
| `quality`    | `number`                                      | `0.92`                                 | Qualidade de 0 a 1 (JPEG e WebP).                                                                   |
| `maxSize`    | `number`                                      | `2048`                                 | Maior lado da saída, em px. Recortes maiores são reduzidos na proporção; menores não são ampliados. |
| `background` | `string`                                      | `'#ffffff'` em JPEG, nenhum nos outros | Cor pintada antes da imagem. JPEG não tem transparência; sem fundo, o transparente sairia preto.    |

### Área do recorte

- `crop` é `{ x, y, width, height }` em pixels inteiros da imagem **original**, já com a orientação EXIF aplicada (o que o usuário vê). Com proporção, a altura sai da largura arredondada, então `1:1` é sempre um quadrado exato.
- O valor muda ao carregar a imagem, ao fim de cada arraste (não a cada movimento), a cada tecla e ao soltar o controle de tamanho. Fica `null` sem imagem.
- Um valor escrito de fora (`[(crop)]`) é ajustado: segue a proporção pela largura, respeita `minSize` e é trazido para dentro da imagem.

### Fontes aceitas

- `File`/`Blob` de imagem: vira object URL, revogado na troca de `src` e no destroy. Tipo vazio passa e o navegador decide; `image/svg+xml` e tipos que não são imagem são recusados.
- `string`: só URL `blob:`, `data:image/...` raster ou http(s) (relativa também). `data:` de outro tipo, `data:image/svg+xml`, URL terminada em `.svg` e outros protocolos são recusados com `unsupported`.
- URL http(s) é carregada com `crossOrigin="anonymous"`. Se ela vier de outra origem **sem** `Access-Control-Allow-Origin`, a imagem não carrega (`decode`) ou, se carregar sem CORS por outro caminho, o canvas fica "tainted" e `toBlob` rejeita com um erro que explica o motivo. Prefira enviar o `File` escolhido pelo usuário.
- SVG fica de fora de propósito: o recorte é de imagem raster, e SVG pode trazer conteúdo ativo.
- Formatos que o navegador não decodifica (HEIC no Chrome, por exemplo) emitem `decode`. Converta no servidor ou peça JPEG/PNG.

### Interação

- **Mover:** arraste o recorte. Um toque fora dele o centraliza no ponto tocado (alternativa de um toque só ao arraste, WCAG 2.5.7).
- **Redimensionar:** 8 alças (cantos e lados). Em `aspect` e `profile` a proporção é mantida: nos cantos vale o eixo que o ponteiro mais deslocou; nas laterais o recorte cresce a partir do centro do outro eixo. Quando o recorte fica pequeno na tela (menos de 6rem), só os cantos aparecem, para não cobrir a área de mover.
- **Controle de tamanho:** `input type="range"` que escala o recorte a partir do centro, mantendo a proporção (no modo livre, a proporção atual). É a alternativa de um ponteiro só às alças.
- Pointer Events (mouse, toque e caneta), com `touch-action: none` e captura do ponteiro. O recorte nunca sai da imagem e nunca fica menor que `minSize`.

### Teclado

Com o foco no recorte (`tabindex="0"`):

| Tecla               | Ação                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------ |
| Setas               | Movem 1% do lado menor da imagem (mínimo 1 px).                                            |
| Alt + setas         | Movem 10%.                                                                                 |
| Page Up / Page Down | Movem 10% para cima ou para baixo.                                                         |
| Shift + → / ↓       | Aumentam. No modo livre, a largura (→) ou a altura (↓); com proporção, a partir do centro. |
| Shift + ← / ↑       | Diminuem, do mesmo jeito. Com Alt ou com Shift + Page Up/Page Down, o passo é de 10%.      |
| Home                | Centraliza o recorte.                                                                      |

### Acessibilidade

- O recorte tem `role="application"` (para que os leitores de tela entreguem as setas ao componente), `aria-roledescription="área de recorte"`, `aria-label` com `label` e o tamanho atual, e `aria-describedby` com as instruções.
- Ao soltar o ponteiro, a cada tecla e ao soltar o controle de tamanho, uma região `role="status"` / `aria-live="polite"` anuncia o tamanho e a posição.
- O seletor de proporção é um `role="group"` de botões com `aria-pressed`; o escolhido fica sólido e os outros com contorno (não depende só da cor).
- Alças com área de toque de 24px (WCAG 2.5.8) e de 44px com ponteiro grosso (`pointer: coarse`).
- A moldura e as alças usam duas linhas de tokens opostos (`--kw-color-surface` e `--kw-color-text`), então uma delas contrasta com qualquer foto, nos dois temas. Foco visível com `--kw-color-focus` (ou `--kw-color-primary`).
- A grade de terços aparece com transição só com `prefers-reduced-motion: no-preference`.

### Tamanho e leiaute

O componente ocupa a largura do contêiner. A imagem é exibida no tamanho renderizado (ampliada ou reduzida para caber), com altura máxima `--kw-image-cropper-max-height`, e centralizada. O recorte é posicionado em porcentagem, então acompanha redimensionamentos da janela sem recalcular. Há 0.75rem de respiro em volta da imagem para as alças das bordas.

### Orientação EXIF

A exibição usa `image-orientation: from-image` (padrão dos navegadores atuais), e as dimensões e a área são as da imagem orientada. Na exportação de `File`/`Blob`, o componente usa `createImageBitmap(blob, { imageOrientation: 'from-image' })` quando existe; se o bitmap não bater com as dimensões exibidas (navegador que ignora a opção), desenha o próprio `<img>`, que os navegadores atuais já desenham orientado.

### SSR

Nada roda no servidor: o carregamento, os object URLs, os eventos de ponteiro e o canvas só existem no navegador. No servidor (e no prerender), o componente renderiza vazio, e `toBlob` rejeita.

### Proteção contra imagem gigante

Imagens acima de `maxPixels` são recusadas logo que as dimensões chegam (no `load`, sem forçar a decodificação completa) e emitem `too-large`. A exportação é limitada por `maxSize`.

### Tokens

Próprios (opcionais):

- `--kw-image-cropper-max-height` (padrão `28rem`): altura máxima da imagem.
- `--kw-image-cropper-mask` (padrão `--kw-color-backdrop`): sobreposição fora do recorte. Use uma cor com transparência.
- `--kw-image-cropper-frame` (padrão `--kw-color-surface`): linha interna da moldura e preenchimento das alças.
- `--kw-image-cropper-frame-contrast` (padrão `--kw-color-text`): linha externa da moldura e borda das alças. Mantenha contraste alto com `frame`.
- `--kw-image-cropper-guide` (padrão `--kw-color-surface` a 70%): linhas da grade de terços.
- `--kw-image-cropper-gap` (padrão `3 × --kw-spacing`): espaço entre o seletor de proporção, a imagem e o controle de tamanho.

Globais lidos: `--kw-color-backdrop`, `--kw-color-surface`, `--kw-color-text`, `--kw-color-primary`, `--kw-color-focus`, `--kw-spacing` e `--kw-font-sans`. Os botões de proporção são `KwButton` (`size="sm"`, `solid`/`outline`) e seguem os tokens dele.

### Fora do escopo

- Zoom da imagem (roda do mouse e pinça) e rotação: o tamanho do recorte é controlado pelas alças, pelo teclado e pelo controle deslizante.
- Recorte de SVG.

## Gráficos

Três componentes que recebem os mesmos dados (`series` e `groups`): `KwBarChart` (barras), `KwLineChart` (linhas) e `KwPieChart` (pizza em rosca). São SVG próprio, sem dependência externa, e seguros no SSR. Standalone, com `ViewEncapsulation.None`.

```ts
import { KwBarChart, KwChartGroup, KwChartSeries } from '@kawakod/ng-design';

series: KwChartSeries[] = [
  { key: 'receita', label: 'Receita' },
  { key: 'despesa', label: 'Despesa' },
];

groups: KwChartGroup[] = [
  { key: 'jan', label: 'jan/26', values: { receita: { solid: 12000 }, despesa: { solid: 9000 } } },
  { key: 'fev', label: 'fev/26', values: { receita: { solid: 15000, soft: 2000 }, despesa: { solid: 9500 } } },
];
```

```html
<kw-bar-chart label="Receitas e despesas por mês" [series]="series" [groups]="groups" />
```

Seletores: `kw-bar-chart`, `kw-line-chart` e `kw-pie-chart`.

### Dados

- `KwChartSeries`: `key`, `label` e `color?` (veja "Cor por série").
- `KwChartGroup`: `key`, `label`, `caption?`, `captionTone?`, `values` e `color?` (cor da fatia, lida só pela pizza).
- `KwChartValue`: `solid` (parte confirmada) e `soft?` (parte prevista, somada à sólida).
- `KwChartCaptionTone`: `'default' | 'positive' | 'negative'`. A cor é só reforço: o `caption` precisa carregar o sinal no texto (`+R$ 3.200`, `−R$ 1.200`).

Valores negativos não são suportados: viram zero (com aviso no console em desenvolvimento).

### Inputs comuns

| Input         | Tipo                        | Padrão                             | Descrição                                                   |
| ------------- | --------------------------- | ---------------------------------- | ----------------------------------------------------------- |
| `label`       | `string`                    | —                                  | Obrigatório. Nome acessível do gráfico.                     |
| `series`      | `readonly KwChartSeries[]`  | `[]`                               | Séries.                                                     |
| `groups`      | `readonly KwChartGroup[]`   | `[]`                               | Grupos: um mês nas barras e nas linhas, uma fatia na pizza. |
| `formatValue` | `(value: number) => string` | `Intl.NumberFormat` no `LOCALE_ID` | Formata o eixo, o tooltip e o texto acessível.              |
| `selected`    | `string \| null`            | `null`                             | `key` do grupo destacado (`aria-pressed="true"`).           |
| `solidLabel`  | `string`                    | `'Realizado'`                      | Rótulo da parte sólida.                                     |
| `softLabel`   | `string`                    | `'Previsto'`                       | Rótulo da parte suave.                                      |
| `emptyText`   | `string`                    | `'Sem dados'`                      | Texto sem grupos ou séries.                                 |

Output `groupSelect` (`string`): a `key` do grupo ao clicar nele ou ao pressionar Enter ou Espaço. O app guarda o estado e o devolve em `selected`.

### KwBarChart

| Input         | Tipo                 | Padrão       | Descrição                             |
| ------------- | -------------------- | ------------ | ------------------------------------- |
| `orientation` | `KwChartOrientation` | `'vertical'` | `vertical` (colunas) ou `horizontal`. |

### KwLineChart

Sem inputs próprios. O previsto aparece em trecho tracejado e com ponto vazado. Cada série tem um marcador de forma própria (círculo, quadrado, losango, triângulo, triângulo invertido e hexágono, repetindo da 7ª em diante), para a série não depender só da cor.

### KwPieChart

| Input           | Tipo                                  | Padrão    | Descrição                                                              |
| --------------- | ------------------------------------- | --------- | ---------------------------------------------------------------------- |
| `seriesKey`     | `string \| null`                      | `null`    | Série desenhada. Sem ela, a primeira de `series`.                      |
| `totalLabel`    | `string`                              | `'Total'` | Rótulo do total, no centro da rosca.                                   |
| `formatPercent` | `((ratio: number) => string) \| null` | `null`    | Formata a fração (0 a 1) da fatia. Padrão: porcentagem no `LOCALE_ID`. |

- A lista ao lado da rosca (rótulo, valor e porcentagem) é o alvo de teclado: cada item é um botão, e clicar na fatia também seleciona.
- O centro mostra a fatia sob o ponteiro ou com foco, senão a selecionada, senão o total.
- Sem grupos, o gráfico mostra `emptyText`. Com grupos e todos os valores zero, mostra o anel cinza com o total zero.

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

### Cor por fatia

Na pizza, a cor da fatia vem de `color` no grupo, com a mesma regra e a mesma precedência da série (`color`, depois `--kw-chart-N`, depois a cor de intenção). Barras e linhas ignoram o campo.

```ts
groups = [
  { key: 'aluguel', label: 'Aluguel', values: { despesa: { solid: 3000 } } },
  { key: 'multas', label: 'Multas', color: 'danger', values: { despesa: { solid: 400 } } },
];
```

Verde e vermelho sozinhos não bastam para "bom" e "ruim" (daltonismo): ponha o sentido também no texto, no nome da série e no `caption` com sinal.

### Teclado

- `Tab` entra no grupo ativo (o selecionado ou, sem seleção, o primeiro).
- Setas, `Home` e `End` movem o foco entre os grupos.
- `Enter` e `Espaço` emitem `groupSelect`.
- `Escape` fecha o tooltip, inclusive o aberto pelo hover.

### Acessibilidade

- O host tem `role="toolbar"`, com `aria-label` (o `label`) e `aria-orientation`.
- Cada grupo é um `role="button"` com `aria-pressed` e um `aria-label` com todos os valores, que é a alternativa em texto ao desenho.
- O tooltip é `aria-hidden`.
- O grupo selecionado é indicado por uma marca de 2px, peso 600 e `aria-pressed`, com contorno em `forced-colors`.
- A parte suave (prevista) é separada por um tracejado de 1,5px, e não só pelo preenchimento.

### Movimento

As transições de barras, pontos e fatias ficam desligadas com `prefers-reduced-motion: reduce`.

### Tokens lidos

| Token                                                     | Padrão                     | Uso                            |
| --------------------------------------------------------- | -------------------------- | ------------------------------ |
| `--kw-chart-1` a `--kw-chart-6`                           | paleta do tema             | Cor das séries (e das fatias). |
| `--kw-chart-soft-opacity`                                 | `0.35`                     | Preenchimento da parte suave.  |
| `--kw-chart-height`                                       | `280px`                    | Altura de todos os gráficos.   |
| `--kw-chart-group-min-width`                              | `48px`                     | Largura mínima de cada grupo.  |
| `--kw-bar-chart-height`, `--kw-bar-chart-group-min-width` | `--kw-chart-*`             | Ajuste só das barras.          |
| `--kw-line-chart-height`, `--kw-line-chart-stroke-width`  | `--kw-chart-height`; `2px` | Ajuste só das linhas.          |
| `--kw-pie-chart-size`                                     | `200px`                    | Tamanho da rosca.              |

De tema: `--kw-color-text`, `--kw-color-text-muted`, `--kw-color-border`, `--kw-color-surface`, `--kw-color-focus`, `--kw-color-success`, `--kw-color-danger`, `--kw-spacing`, `--kw-radius-sm`, `--kw-radius-md` e `--kw-font-sans`.

### Vindo do angular-kawa-ui

- `KwBarChartSeries`, `KwBarChartValue`, `KwBarChartCaptionTone` e `KwBarChartGroup` viraram `KwChartSeries`, `KwChartValue`, `KwChartCaptionTone` e `KwChartGroup`.
- `--kw-chart-selected-background` e `--kw-bar-chart-selected-background` saíram: o selecionado agora é um indicador, não uma faixa de fundo.
- O `formatValue` padrão passou de `String` para `Intl.NumberFormat` no `LOCALE_ID`.
- `soft: 0` não conta mais como previsto.
- `role="group"` virou `role="toolbar"`.
- `<kw-chart type="…">` não existe mais, nem o tipo `KwChartType`: use o componente específico ou um `@switch`.

```html
@switch (tipo()) { @case ('line') {
<kw-line-chart label="Receita" [series]="series" [groups]="meses" /> } @case ('pie') {
<kw-pie-chart label="Receita" [series]="series" [groups]="meses" /> } @default {
<kw-bar-chart label="Receita" [series]="series" [groups]="meses" [orientation]="direcao()" /> } }
```
