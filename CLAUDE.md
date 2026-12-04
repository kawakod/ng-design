# ng-design

Biblioteca de componentes Angular publicada como `@kawakod/ng-design`, com uma demo. É a migração gradual do `angular-kawa-ui` (`/Users/thiagokawski/Projetos/@Kawski/Angular/angular-kawa-ui`, lib em `projects/ui`).

## REGRA DO PROJETO: usar as skills instaladas

Este repo tem duas skills em `.claude/skills/`. Usá-las é obrigatório, não opcional.

### `angular-developer`: todo código Angular

- **Quando:** antes de criar ou alterar qualquer código Angular, como componentes, diretivas, serviços, signals, inputs e outputs, host bindings, DI, rotas, SSR e prerender, estilos de componente, Tailwind, testes, `angular.json` ou CLI.
- **Como:** carregue a skill (`Skill` → `angular-developer`) e leia em `references/` o arquivo do assunto da tarefa, por exemplo `inputs.md`, `host-elements.md`, `component-styling.md`, `rendering-strategies.md` ou `tailwind-css.md`. Não leia todos.
- Ao terminar, rode o build do projeto afetado (`npm run build:lib` e/ou `npm run build:demo`) e corrija os erros antes de entregar, como a skill exige.

### `ui-ux-pro-max`: toda decisão visual ou de UX

- **Quando:** antes de definir ou revisar tokens de tema, cor, contraste, tipografia, espaçamento, estados (hover, focus, disabled, loading), acessibilidade (ARIA, teclado, foco), animação ou leiaute de páginas da demo.
- **Como:** carregue a skill (`Skill` → `ui-ux-pro-max`) e siga o "Query Contract" dela. O script de busca é chamado **a partir da raiz do repo** com o caminho abaixo. O `${CLAUDE_PLUGIN_ROOT}` que aparece na skill não existe para skills de projeto.
  ```bash
  python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<consulta>" --domain <domínio>
  ```
- Não rode com `python3 -I`, porque o script importa `core.py` da própria pasta.

### Precedência e limites

1. Regras de usuário (`~/.claude/CLAUDE.md`) e decisões do usuário valem mais que este arquivo, e este arquivo vale mais que as skills.
2. A migração parte do `angular-kawa-ui` e segue as skills. Quando uma skill apontar um problema num componente migrado (contraste, foco, ARIA, binding etc.), a correção entra **na spec** do componente, com o "antes/depois" e a justificativa, e o usuário aprova a spec. Não mude comportamento ou visual fora de uma spec aprovada.
3. Subagentes que forem escrever código Angular ou mexer em UI recebem no prompt a instrução de carregar a skill correspondente, junto com as regras de usuário aplicáveis.

## Convenções

- **Lib:** `projects/ng-design/`, com `src/lib/core/` (tema, tipos e utilitários) e `src/lib/feature/components/<componente>/`. A estrutura é idêntica à da lib de origem, para que os `@reference` de CSS continuem válidos.
- **Prefixo `kw`** em seletores, classes CSS (`.kw-button--solid`), tokens (`--kw-*`) e tipos (`KwButton`, `KwColor`). CSS de componente com `:where(...)` e `ViewEncapsulation.None`.
- **Tema:** os tokens ficam em `core/theme/default.css` e `dark.css` e são publicados em `dist/ng-design/themes/`. A ponte com o Tailwind fica em `core/theme/tailwind.css` e não é publicada.
- **Demo:** `projects/demo/`, com prerender estático. Ela consome a lib por `dist/ng-design`, então rode `npm run build:lib` (ou `npm run watch`) antes do `npm start`.
- **Specs:** cada feature tem uma pasta `.specs/features/<feature>/` em kebab-case, com specs numeradas a partir de `001` (`NNN-slug.md`, a numeração reinicia em cada feature) e um `overview.md` com índice, matriz de arquivo × spec e dependências. Uma spec é identificada por `<feature>/<NNN>`: título `# SPEC <feature>/001: ...`, links `[<feature>/001](../<feature>/001-slug.md)`. Quando a feature for implementada, apague as specs dela. Se não sobrar nenhuma, apague também a pasta `.specs/`.

## Roteiro de migração de componente

A estrutura de pastas da lib de origem (`projects/ui`) é mantida e o prefixo `kw` não muda, então migrar um componente segue sempre o mesmo roteiro:

1. Copiar `projects/ui/src/lib/feature/components/<componente>/` para `projects/ng-design/src/lib/feature/components/<componente>/`, junto com as dependências internas que ainda não existirem.
2. Revisar com as skills `angular-developer` e `ui-ux-pro-max`: contraste nos dois temas, foco, estados, ARIA, bindings de `host` que possam colidir com os do consumidor. Divergências da lib de origem entram na spec com a justificativa.
3. Exportar no `projects/ng-design/src/public-api.ts`.
4. Documentar no `projects/ng-design/README.md` (inputs, slots e tokens próprios do componente).
5. Escrever o `.spec.ts` (Vitest, zoneless, "Act, Wait, Assert"; modelo: `projects/ng-design/src/lib/feature/components/button/button.spec.ts`).
6. Mostrar na demo.

Código TypeScript novo ou adaptado segue a regra de usuário: nada de constante, função ou objeto solto acima da classe.

**Pendente conhecido:** o `KwIconButton` tem o mesmo problema de desabilitar que o `KwButton` tinha. Ao migrá-lo, aplique a mesma correção: inputs `disabled` e `disabledInteractive`, com `<a>` e `aria-disabled` bloqueando clique e navegação. Lembre que `[attr.aria-disabled]` dinâmico não tem efeito por colisão de host binding, então o caminho é `[disabled]`.

## Adiado

- Workflows do GitHub Actions (deploy da demo no Pages e publicação no npm), por decisão do usuário. Precedente: `angular-kawa-ui/.github/workflows/`.
- Demais componentes da lib, um por spec, seguindo o roteiro acima.
- Site de documentação da demo: layout, catálogo, i18n, tema próprio, toggle claro/escuro.
- `README.pt-BR.md` da lib e README da raiz.
