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

| Token                                                                           | Obrigatório | Padrão / derivado de                                              | Uso                                  |
| ------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------- | ------------------------------------ |
| `--kw-color-background`                                                         | Sim         | —                                                                 | Fundo da página                      |
| `--kw-color-surface`                                                            | Sim         | —                                                                 | Fundo de superfícies (cards, campos) |
| `--kw-color-text`                                                               | Sim         | —                                                                 | Texto principal                      |
| `--kw-color-text-muted`                                                         | Sim         | —                                                                 | Texto secundário                     |
| `--kw-color-border`                                                             | Sim         | —                                                                 | Bordas neutras                       |
| `--kw-color-X` (`primary`, `secondary`, `success`, `warning`, `danger`, `info`) | Sim         | —                                                                 | Cor de intenção                      |
| `--kw-color-on-X`                                                               | Sim         | —                                                                 | Texto sobre a cor de intenção        |
| `--kw-color-X-hover`                                                            | Não         | `color-mix(in oklab, X, black 12%)` (no dark padrão: `white 15%`) | Hover das variantes sólidas          |
| `--kw-color-X-soft`                                                             | Não         | `color-mix(in oklab, X 15%, surface)`                             | Fundos suaves                        |
| `--kw-spacing`                                                                  | Sim         | —                                                                 | Unidade base de espaçamento          |
| `--kw-radius-md`                                                                | Sim         | —                                                                 | Raio padrão                          |
| `--kw-radius-sm`                                                                | Não         | `md × 0.5`                                                        | Raio menor                           |
| `--kw-radius-lg`                                                                | Não         | `md × 1.5`                                                        | Raio maior                           |
| `--kw-font-sans`                                                                | Sim         | —                                                                 | Fonte dos componentes                |
| `--kw-font-mono`                                                                | Não         | `ui-monospace, monospace`                                         | Fonte monoespaçada                   |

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
| `custom`              | `boolean`         | `false`     | Remove o padding, para conteúdo próprio                          |
| `iconOnly`            | `boolean`         | `false`     | Botão quadrado só com ícone                                      |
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

- `[kw-icon-start]` e `[kw-icon-end]`: ícones antes e depois do texto.
- `[kw-loading]`: conteúdo do indicador de carregamento, no lugar do spinner padrão.

### Loading e acessibilidade

Com `loading`, o botão bloqueia o clique antes dos handlers do consumidor, marca `aria-busy="true"` e `aria-disabled="true"`, esconde o conteúdo mantendo a largura e mostra o spinner. Anunciar o resultado da ação é responsabilidade do app. O foco usa um anel de 2px e o `:active` reduz levemente o botão (sem escala com `prefers-reduced-motion: reduce`).

### Tokens lidos

- `--kw-color-X`, `--kw-color-on-X`, `--kw-color-X-soft`
- `--kw-color-X-fill` e `--kw-color-X-fill-hover` (sólido)
- `--kw-color-X-hover` (hover do sólido e texto no hover de `outline` e `ghost`)
- `--kw-color-focus` (anel de foco)
- `--kw-icon-size` (ícones e spinner, padrão `1.25em`)
