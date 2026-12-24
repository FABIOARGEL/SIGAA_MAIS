---
name: sigaa-visual-refactor
description: >-
  Padroniza a refatoração visual de páginas do SIGAA (UFOPA) no projeto SIGAA MAIS.
  Use esta skill quando o usuário pedir para refatorar, estilizar, modernizar ou
  criar suporte visual, responsivo (mobile) e acessível para uma página ou módulo
  do SIGAA em src/pages/ e manifest.json.
---

# Refatoração Visual Padrão — Legra UFOPA (SIGAA MAIS)

Guia operacional para refatorar páginas legadas do SIGAA (Struts, JSF/RichFaces,
Prototype) mantendo compatibilidade funcional, identidade visual UFOPA,
responsividade mobile e acessibilidade.

Para templates prontos de JS/CSS e checklist detalhado, consulte
[patterns.md](./references/patterns.md).

## 1. Diagnóstico antes de editar

1. **Identifique a rota e o contexto**: verifique a URL (`.do` ou `.jsf`), se a
   página roda em frame principal ou `iframe`, e se pode ser acessada a partir do
   Portal do Discente.
2. **Preserve o comportamento legado**: nunca remova nem altere `id`, `name`,
   `onclick`, `onsubmit` ou campos ocultos usados por Struts/JSF/Prototype.
   Enriqueça o DOM adicionando classes `sigaa-ux-*`, atributos ARIA e wrappers
   não destrutivos.
3. **Respeite o escopo**: o projeto atende o SIGAA da UFOPA (discente/público);
   mantenha a guarda `if (document.querySelector("#portal-docente")) return;` quando
   a página puder coexistir com o portal docente.

## 2. Registro no `manifest.json` e modularização de arquivos

1. Crie os arquivos da página em `src/pages/<modulo>/<pagina>.css` e, se houver
   enriquecimento de DOM/eventos, `src/pages/<modulo>/<pagina>.js`.
2. **Modularize sem acumular muitas linhas em um único arquivo**: se a página
   tiver muitas seções, formulários complexos, abas ou regras extensas, divida
   em módulos menores por responsabilidade (ex.: `<pagina>-base.css`,
   `<pagina>-forms.css`, `<pagina>-mobile.css` ou `<pagina>-core.js`,
   `<pagina>-widgets.js`), mantendo funções curtas e coesas.
3. Atualize [manifest.json](../../../manifest.json):
   - Inclua a URL na lista `matches` do bloco `document_start` que injeta
     `src/shared/viewport.js`.
   - Adicione (ou reutilize) um bloco `document_idle` carregando na ordem:
     1. CSS compartilhado: `src/styles/tokens.css`, `src/styles/base.css`,
        `src/styles/accessibility.css` (e `page-shell.css`,
        `page-shell-mobile.css`, `page-components.css` em páginas com cabeçalho
        e painel do usuário padrão)
     2. CSS da página (ou seus submódulos)
     3. JS compartilhado: `src/shared/dom.js`, `src/shared/icons.js`,
        `src/shared/preferences.js` (e `src/shared/page-shell.js` quando usar
        `PageShell`)
     4. JS da página (ou seus submódulos) e `src/shared/skip-links.js` ao final
   - Se a página puder ser aberta via forward no Portal do Discente
     (`/portais/discente/discente.jsf`), inclua os arquivos também no bloco do
     Portal do Discente em `manifest.json` e adicione a detecção em
     `isInternalSubpage` de `src/pages/sigaa/discente/discente.js`.
   - Lembre-se de que páginas não mapeadas já recebem o Fallback Universal
     (`src/shared/fallback.js`); ao criar um módulo dedicado, ative as classes
     `sigaa-ux-active` e `sigaa-ux-<pagina>-active` para assumir o controle da
     tela.

## 3. Guardas, escopo e utilitários compartilhados

1. **JS em IIFE estrita** (`(() => { "use strict"; ... })();`):
   - Valide a rota/seletores da página antes de agir.
   - Evite dupla execução checando uma classe específica no `body` (ex.:
     `sigaa-ux-<pagina>-active`).
   - Aplique `sigaa-ux-document` no `<html>` e `sigaa-ux-active`,
     `sigaa-ux-page-shell` (quando usar o shell compartilhado) e
     `sigaa-ux-<pagina>-active` no `<body>` (necessário para ativar os tokens de
     [tokens.css](../../../src/styles/tokens.css) e o shell de
     [page-shell.css](../../../src/styles/page-shell.css)).
   - Reutilize `SigaaUX.PageShell.init(...)` de
     [page-shell.js](../../../src/shared/page-shell.js) em vez de duplicar
     cabeçalho `#info-sistema`, faixa `#painel-usuario` e fallback de viewport.
   - Reutilize `SigaaUX.DOM` (`safeQuery`, `safeQueryAll`, `isVisible`, `addClass`,
     `debounce`) de [dom.js](../../../src/shared/dom.js) e `SigaaUX.Icons.makeIcon`
     de [icons.js](../../../src/shared/icons.js).
2. **CSS estritamente escopado**:
   - Prefixar **todos** os seletores com `body.sigaa-ux-<pagina>-active ...` para
     não vazar estilos para outras páginas.
   - Use `!important` apenas onde necessário para sobrescrever estilos inline ou
     folhas legadas do SIGAA com alta especificidade.

## 4. Padrão visual e Design Tokens

Use as variáveis de [tokens.css](../../../src/styles/tokens.css) em vez de cores,
raios ou espaçamentos soltos:

- **Superfícies e texto**: `--sigaa-ux-canvas`, `--sigaa-ux-surface`,
  `--sigaa-ux-surface-soft`, `--sigaa-ux-ink`, `--sigaa-ux-muted`, `--sigaa-ux-line`.
- **Marca institucional (UFOPA)**: `--sigaa-ux-brand-950` (`#0f6460`),
  `--sigaa-ux-brand-900` (`#0b4c49`), `--sigaa-ux-brand-200`, `--sigaa-ux-brand-100`,
  `--sigaa-ux-brand-50`.
- **Estados semânticos**: `--sigaa-ux-success`, `--sigaa-ux-warning-text`,
  `--sigaa-ux-warning-bg`, `--sigaa-ux-warning-line`, `--sigaa-ux-error`.
- **Tipografia estrita (`tokens.css`)**: use `var(--sigaa-ux-font)` (`system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`) em 100% dos elementos e **exclusivamente** `--sigaa-ux-size-xs` (`10px`), `--sigaa-ux-size-sm` (`12px`), `--sigaa-ux-size-base` (`13px`), `--sigaa-ux-size-md` (`14px`) e `--sigaa-ux-size-lg` (`17px`) — **proibido** `rem`, `em`/`%` legado ou `px` soltos. Pesos permitidos: `400` (texto comum), `600` (botões/links/rótulos) e `700` (títulos/`th`); `letter-spacing: normal` (`0.03em` só em títulos `uppercase`).
- **Raios e sombras**: `--sigaa-ux-space-*`, `--sigaa-ux-radius-*`, `--sigaa-ux-shadow-*`.

Siga o padrão visual das páginas já refatoradas (ex.: `src/pages/sigaa/pesquisa/buscar-projetos.css`,
`src/pages/sigaa/extensao/consultar-acoes.css` e `src/pages/sigaa/projetos/planos-discente.js`):
cabeçalho institucional `#info-sistema`, faixa de usuário `#painel-usuario`, cards
limpos com borda `--sigaa-ux-line` apenas no contorno externo, espaçamento
consistente com `--sigaa-ux-space-*` e botões com contraste claro.

- **Limpeza visual (sem excesso de bordas/linhas/cinza)**: remova bordas
  duplicadas internas, divisórias horizontais desnecessárias entre campos simples
  e fundos cinzas herdados do SIGAA dentro de painéis e tabelas, mantendo
  `background: var(--sigaa-ux-surface)`.
- **Ícones SVG no lugar de GIFs legados**: substitua ícones `.gif`/`.png` em
  `.infoAltRem`, ações de tabela (`view.gif`, `delete_old.gif`, `report`,
  `businessman_view`, etc.) e estados vazios por SVGs de `SigaaUX.Icons.makeIcon(...)`,
  com `gap: 8px` entre ícone e texto, preservando o clique e a semântica
  (`aria-label`/`title`) dos links originais. Não adicione ícones SVG extras em
  títulos de página / breadcrumbs (`#conteudo > h2`, `#corpo > h2`). Em campos
  de busca/filtro com ícone à esquerda, use especificidade CSS suficiente
  (`#corpo input.<classe>[type="text"]`) ou layout flexível para evitar que o
  `padding-left` seja sobrescrito e a lupa sobreponha o placeholder.
- **Listas em cards (`.descricaoOperacao`)**: ao estilizar `<li>` como cards,
  defina `display: block !important; list-style: none !important;` para evitar
  marcadores (`•`) fora das caixas.

## 5. Responsividade Mobile (Obrigatório em toda refatoração)

1. **Zero overflow horizontal**: aplique `min-width: 0`, `max-width: 100%`,
   `box-sizing: border-box` e `overflow-x: clip` nos contêineres principais
   (`#container`, `#conteudo`, wrappers de formulário/tabela) e garanta a meta
   `viewport` via `viewport.js` + fallback no JS.
2. **Tabelas legadas (`table.formulario`, `table.listagem`, `table.visualizacao`)**:
   - Em viewports estreitas (`@media (max-width: 768px)` ou `640px`), transforme
     linhas de formulário em pilha vertical (rótulo acima do campo) e listagens
     em cards legíveis com `data-label` (ou contêineres com rolagem horizontal
     contida quando houver muitas colunas).
   - Nunca deixe larguras fixas em `px` ou atributos `width="..."` (`width="600"`,
     `width="10%"`, `style="width: 800px"`) estourarem a tela ou comprimirem cards.
   - Ao transformar `table.listagem` (ou subtabelas) em cards no mobile, **sempre**
     deixe o espaço entre os cards invisível forçando
     `background: transparent !important; background-color: transparent !important; border: 0 !important; box-shadow: none !important;`
     em `.sigaa-ux-table-scroll`, `table.listagem`, `tbody` e em
     `tr.linhaPar td` / `tr.linhaImpar td` internos (incluindo seletores com
     `html[data-sigaa-ux-theme]` para vencer `themes.css`), evitando caixas ou
     fundos vazando atrás ou entre os cards (especialmente no Modo Escuro).
3. **Link no título e alvos de toque**:
   - Em tabelas de listagem que possuam ação principal de visualização (`view.gif`
     ou similar), transforme também o texto da coluna de **Título** em link
     acessível (`.sigaa-ux-title-link`) delegando o clique ao botão/link legado
     original (`viewLink.click()`), preservando o JSF/Struts e facilitando o
     toque no mobile.
   - Garanta `min-height: 38px`–`44px` para botões, links de título/ação e
     controles no mobile.
   - Campos `input`, `select` e `textarea` devem ocupar até `100%` da largura
     disponível no mobile, com espaçamento confortável entre ações.
   - Em campos de data legados (`calendar.gif` / `_popUpCalendar`), substitua o
     disparador por um botão SVG com `SigaaUX.DOM.attachNativeDatePicker(...)`
     para abrir o seletor nativo (`<input type="date">`) no mobile em vez do
     popup legado.
4. **Navegação unificada padrão `@discente` (Desktop + Mobile) obrigatória em portais/módulos internos**:
   - **Pesquisa rápida no cabeçalho desktop**: inclua `.sigaa-ux-desktop-search` no `#info-sistema` com resultados filtráveis em tempo real e navegação por teclado (`ArrowDown`/`ArrowUp`/`Enter`/`Escape`).
   - **Barra horizontal fixa (`#menu-dropdown.sigaa-ux-global-menu.sigaa-ux-academic-nav`)**: reutilize `src/pages/sigaa/discente/menu/global-menu.css`, mantenha a barra fixa em todas as subpáginas e forwards JSF (via cache em `sessionStorage`), **sem ícone `"v"` (caret)** nos botões principais, com ícones semânticos nos submenus, abertura por hover/clique e **navegação por teclado com `Tab`/`Shift+Tab`, setas, `Enter`/`Space` e `Escape`**.
   - **Header mobile, Drawer e Tabbar inferior**: reutilize `src/pages/sigaa/discente/mobile-nav.css` e `src/pages/sigaa/discente/mobile-tabbar.css` com `data-sigaa-ux-mobile-nav-ready="1"` e `sigaa-ux-tabbar-active` no `<body>`, exibindo `.sigaa-ux-mobile-header` (botão `---`), drawer `.sigaa-ux-nav-drawer` (com busca `#sigaa-ux-drawer-search`, `Preferences.buildDrawerBar()`, categorias expansíveis e `.sigaa-ux-drawer-account-item--exit`) e tabbar inferior `.sigaa-ux-tabbar` de 5 botões com busca central. Não sobrescreva `#info-sistema` / `#painel-usuario` com `display: flex/grid` dentro de `@media (max-width: 768px)`.

## 6. Acessibilidade

1. **Foco visível, teclado e Skip Links**: não remova `:focus-visible`. Controles
   novos devem usar `--sigaa-ux-focus-color` / `--sigaa-ux-focus-ring` (em
   conjunto com [accessibility.css](../../../src/styles/accessibility.css)), ser
   operáveis por teclado (`Tab`, `Enter`, `Space`, `Escape` em drawers/modais) e
   preservar os alvos da barra [skip-links.js](../../../src/shared/skip-links.js)
   (`#conteudo`, menus e campos de busca).
2. **Semântica e ARIA**:
   - Adicione `aria-label` em regiões principais (`#info-sistema`, barras de
     ferramentas, botões apenas com ícone) e `aria-hidden="true"` em SVGs
     decorativos.
   - Garanta associação acessível de rótulos (`<label for>` ou `aria-label`) em
     campos criados ou reorganizados.
   - Em componentes expansíveis, mantenha `aria-expanded` e `aria-controls`
     sincronizados com o estado real.
3. **Contraste, temas (`dark` / `high-contrast`) e preferências do usuário**:
   - Mantenha contraste mínimo WCAG AA (4.5:1 para texto normal, 3:1 para texto
     grande/componentes UI).
   - **Modo Escuro (`dark`)**: textos (inclusive hover/selecionado em menus e botão
     `SAIR`) sempre brancos (`#f2f3f5`/`#ffffff`, nunca texto verde); SVGs verdes
     (`--sigaa-ux-brand-500`) apenas nos menus e brancos no restante da página.
   - **Alto Contraste (`high-contrast`)**: cabeçalho (desktop e mobile),
     superfícies e menus em `#000000` com bordas `#ffffff`; textos em `#ffffff`;
     links/destaques em `#ffd60a`; SVGs amarelos (`#ffd60a`) apenas nos menus e
     brancos (`#ffffff`) no restante da página.
   - Não anule as regras globais de `prefers-reduced-motion: reduce` e
     `forced-colors: active` definidas em [base.css](../../../src/styles/base.css)
     e [accessibility.css](../../../src/styles/accessibility.css).

## 7. Validação obrigatória

Ao finalizar as alterações:

1. Execute a validação estática do projeto:
   ```bash
   node scripts/validate-project.mjs
   ```
   Confirme 0 erros no `manifest.json`, sintaxe JS, tipografia CSS, chaves SVG e
   links Markdown.
2. Se houver testes de regressão aplicáveis em `tests/` (ou novos testes
   Playwright), execute-os e verifique tanto viewport desktop quanto mobile.
