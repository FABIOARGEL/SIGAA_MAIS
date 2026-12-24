# Diretrizes Obrigatórias — Legra UFOPA (SIGAA MAIS)

Estas regras valem para **qualquer** tarefa ou mensagem neste repositório.
Para templates completos de código e passo a passo detalhado, consulte a skill
[sigaa-visual-refactor](./.agents/skills/sigaa-visual-refactor/SKILL.md).

## 1. Design System: Cores, Fontes e Tokens
- Consulte a especificação canônica em [.stitch/DESIGN.md](./.stitch/DESIGN.md) e use **sempre** as variáveis de [src/styles/tokens.css](./src/styles/tokens.css) — não invente cores, fontes, raios ou espaçamentos hardcoded quando houver token equivalente:
  - **Marca UFOPA**: `--sigaa-ux-brand-950` (`#0f6460`), `--sigaa-ux-brand-900` (`#0b4c49`), `--sigaa-ux-brand-200`, `--sigaa-ux-brand-100`, `--sigaa-ux-brand-50`.
  - **Superfícies e texto**: `--sigaa-ux-canvas` (`#f4f5f5`), `--sigaa-ux-surface` (`#ffffff`), `--sigaa-ux-surface-soft` (`#f7f8f8`), `--sigaa-ux-ink` (`#1c1c1c`), `--sigaa-ux-muted` (`#5f6368`), `--sigaa-ux-line` (`#e2e4e4`).
  - **Estados**: `--sigaa-ux-success`, `--sigaa-ux-warning-text` / `--sigaa-ux-warning-bg` / `--sigaa-ux-warning-line`, `--sigaa-ux-error`.
  - **Tipografia estrita**: `--sigaa-ux-font` (`system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`) em 100% dos elementos. Use **apenas** os tokens `--sigaa-ux-size-xs` (`10px`), `--sigaa-ux-size-sm` (`12px`), `--sigaa-ux-size-base` (`13px`), `--sigaa-ux-size-md` (`14px`) e `--sigaa-ux-size-lg` (`17px`) — **proibido** usar `rem`, `em`/`%` legado ou `px` soltos (`11px`, `11.5px`, `13.5px`). Pesos permitidos: apenas `400` (texto comum), `600` (botões/links/rótulos) e `700` (títulos/`th`) — proibido `500`, `650`, `750`, `800`. `letter-spacing: normal` por padrão (`0.03em` apenas em títulos `uppercase`).
  - **Espaçamento, raios e sombras**: `--sigaa-ux-space-1..6`, `--sigaa-ux-radius-sm..xl`, `--sigaa-ux-shadow-sm..lg`.

## 2. UX/UI, Ícones SVG e Modularização
- Mantenha a identidade visual das páginas já refatoradas (ex.: `src/pages/sigaa/pesquisa/buscar-projetos.css` e `src/pages/sigaa/extensao/consultar-acoes.css`): cabeçalho `#info-sistema`, faixa `#painel-usuario`, cards limpos com borda `--sigaa-ux-line` apenas no contorno externo e hierarquia clara.
- **Limpeza visual (sem excesso de bordas, linhas ou cinza legado)**: não empilhe bordas (card + tabela + fieldset), remova divisórias horizontais desnecessárias entre campos simples e neutralize fundos cinzas herdados do SIGAA (`#eee`, `#eff3fa`, `#f1f1f1`, `linhaPar`/`linhaImpar`) usando `--sigaa-ux-surface`.
- **Substitua ícones legados (`.gif`/`.png`) por SVGs de `SigaaUX.Icons`**: em legendas (`.infoAltRem`), botões de ação em tabelas (`view.gif`, `delete_old.gif`, `report`, `businessman_view`, etc.) e estados vazios, use `SigaaUX.Icons.makeIcon(...)` com `aria-label`/`title`, `gap: 8px` entre SVG e texto, e preserve o link/handler legado. Não adicione ícones SVG extras nos títulos de página / breadcrumbs (`#conteudo > h2`, `#corpo > h2`). Em campos de busca/filtro com ícone à esquerda, use especificidade CSS suficiente (`#corpo input.<classe>[type="text"]`) ou layout flexível para o `padding-left` não ser sobrescrito e a lupa não sobrepor o texto.
- **Arquitetura compartilhada (`PageShell` e `page-components`)**: não duplique estilos ou JS de cabeçalho (`#info-sistema`), painel do usuário (`#painel-usuario`, `#info-usuario`, `#menu-usuario`), viewport ou componentes comuns (`.descricaoOperacao`, botões, barra de retorno). Ative `sigaa-ux-page-shell` no `<body>`, reutilize [src/shared/page-shell.js](./src/shared/page-shell.js) (`SigaaUX.PageShell.init(...)`) e os estilos compartilhados (`src/styles/page-shell.css`, `src/styles/page-shell-mobile.css`, `src/styles/page-components.css`).
- **Padrão de Navegação `@discente` (obrigatório em portais e módulos internos)**:
  - **Pesquisa rápida no cabeçalho desktop** (`#info-sistema` com `.sigaa-ux-desktop-search` e dropdown de resultados navegável via `ArrowDown`/`ArrowUp`/`Enter`/`Escape`) e campo de filtro no drawer mobile (`#sigaa-ux-drawer-search`).
  - **Barra horizontal fixa (`#menu-dropdown.sigaa-ux-global-menu.sigaa-ux-academic-nav`)**: persistente entre subpáginas e forwards JSF (via cache em `sessionStorage` + replay de ação pendente), reutilizando `src/pages/sigaa/discente/menu/global-menu.css`, **sem ícone `"v"` (caret)** nos botões de topo, com ícones semânticos nos submenus, abertura por hover e clique, e **navegação completa por teclado (`Tab`/`Shift+Tab`, setas, `Enter`/`Space`, `Escape`)**.
  - **Navegação mobile unificada**: reutilize `src/pages/sigaa/discente/mobile-nav.css` e `src/pages/sigaa/discente/mobile-tabbar.css` (`.sigaa-ux-mobile-header`, drawer `.sigaa-ux-nav-drawer` com `A+`/`A-`, Tema, categorias expansíveis e `.sigaa-ux-drawer-account-item--exit`, e tabbar inferior `.sigaa-ux-tabbar` de 5 botões com botão central de busca).
- **Fallback Universal**: páginas do SIGAA sem módulo dedicado já recebem padronização segura via [src/shared/fallback.js](./src/shared/fallback.js). Crie módulos dedicados quando a página exigir layout ou interações específicas.
- **Modularização (sem arquivos gigantes)**: não acumule muitas linhas ou responsabilidades em um único arquivo. Se uma página ou módulo for extenso, divida em arquivos menores por responsabilidade (como `discente-base.css`/`discente-menu.css` ou `ava-core.js`/`ava-forms.js`/`ava-mobile.css`) e registre todos em `manifest.json`.
- **Nunca quebre scripts legados** (Struts, JSF/RichFaces, Prototype): preserve `id`, `name`, `onclick`, `onsubmit` e inputs ocultos. Enriqueça o DOM de forma não destrutiva com classes `sigaa-ux-*`.
- **Escopo estrito e forwards JSF**:
  - Todo CSS deve ser prefixado por `body.sigaa-ux-<pagina>-active ...` para não vazar para outras telas.
  - Todo JS deve rodar em IIFE (`"use strict"`), checar rota **e** seletor de formulário/DOM (para suportar forwards em `/portais/discente/discente.jsf`), ignorar `#portal-docente` (e relatórios/AVA quando aplicável), evitar dupla inicialização e ativar `sigaa-ux-document` no `<html>` + `sigaa-ux-active`, `sigaa-ux-page-shell` e `sigaa-ux-<pagina>-active` no `<body>`.
  - Em subpáginas internas do Portal do Discente, atualize `isInternalSubpage` em [src/pages/sigaa/discente/discente.js](./src/pages/sigaa/discente/discente.js).
- Reutilize `SigaaUX.DOM` ([src/shared/dom.js](./src/shared/dom.js)), `SigaaUX.Icons` ([src/shared/icons.js](./src/shared/icons.js)), `SigaaUX.PageShell` ([src/shared/page-shell.js](./src/shared/page-shell.js)) e `SigaaUX.Preferences` ([src/shared/preferences.js](./src/shared/preferences.js)).

## 3. Responsividade Mobile (Obrigatório)
- **Zero overflow horizontal**: use `min-width: 0`, `max-width: 100%`, `box-sizing: border-box` e `overflow-x: clip` nos contêineres principais; garanta a meta `viewport` via [src/shared/viewport.js](./src/shared/viewport.js) e fallback no JS.
- **Cabeçalho e faixa do usuário no mobile**: em `@media (max-width: 768px)`, ajuste `#info-sistema`, `#painel-usuario` e `#info-usuario` para empilhar sem cortes ou sobreposição (ou use o drawer de `mobile-nav` quando houver `#menu-dropdown`).
- **Tabelas, listas e formulários**: em telas estreitas (`@media (max-width: 768px)` / `640px`), converta `table.formulario`, `table.listagem` e `table.visualizacao` para layout empilhado/cards com `data-label`, removendo larguras fixas legadas; ao converter tabelas em cards no mobile, **sempre** deixe o espaço entre os cards invisível zerando `background`, `background-color`, `border` e `box-shadow` (`transparent` / `0` / `none`) em `.sigaa-ux-table-scroll`, `table.listagem`, `tbody` e `tr.linhaPar td`/`tr.linhaImpar td` (incluindo seletores com `html[data-sigaa-ux-theme]` para vencer `themes.css` e não vazar fundo atrás ou entre os cards); em listas estilizadas como cards (`.descricaoOperacao li`), remova marcadores com `display: block` e `list-style: none`.
- **Toque confortável e seletores de data**: botões, links de ação, botões só de ícone (`.sigaa-ux-view-action`) e campos de formulário no mobile devem ter no mínimo `38px`–`44px` (`44px × 44px` em ações de ícone) e largura fluida (`100%` quando empilhados). Em campos de data com `calendar.gif`/`_popUpCalendar`, use `SigaaUX.DOM.attachNativeDatePicker(...)` sobre o botão SVG para abrir o calendário nativo (`<input type="date">`) em vez do popup legado.

## 4. Acessibilidade (Obrigatório)
- **Teclado, foco e Skip Links**: preserve `:focus-visible` com `--sigaa-ux-focus-color` e `--sigaa-ux-focus-ring` (conforme [src/styles/accessibility.css](./src/styles/accessibility.css)) e mantenha compatibilidade com a barra de atalhos [src/shared/skip-links.js](./src/shared/skip-links.js) (`Alt + 1` a `Alt + 4`); novos controles devem ser totalmente operáveis via teclado.
- **Semântica e ARIA**: use `aria-label` em regiões e botões só de ícone, `aria-hidden="true"` em ícones decorativos, `<label for>` ou `aria-label` em campos, e `aria-expanded` / `aria-controls` sincronizados em elementos expansíveis.
- **Contraste, temas (`dark` / `high-contrast`) e preferências**:
  - Respeite contraste WCAG AA e não anule `prefers-reduced-motion: reduce` nem `forced-colors: active`.
  - **Modo Escuro (`dark`)**: textos (inclusive hover/selecionado em menus e botão `SAIR`) sempre em branco (`#f2f3f5`/`#ffffff`, nunca texto verde); SVGs verdes (`--sigaa-ux-brand-500`) **apenas nos menus**, e brancos no restante da página.
  - **Alto Contraste (`high-contrast`)**: cabeçalho (desktop e mobile), superfícies e menus em `#000000` com bordas `#ffffff`; textos em `#ffffff`; links/destaques em `#ffd60a`; SVGs **amarelos (`#ffd60a`) apenas nos menus** e **brancos (`#ffffff`)** no restante da página.

## 5. Manifesto e Validação
- Ao adicionar ou alterar páginas/rotas, atualize [manifest.json](./manifest.json) (`document_start` para `viewport.js` e `document_idle` com `tokens.css`, `base.css`, `accessibility.css`, `page-shell.css`, `page-shell-mobile.css`, `page-components.css`, `dom.js`, `icons.js`, `preferences.js`, `page-shell.js` e `skip-links.js` conforme aplicável).
- Sempre valide ao final das edições com (valida manifesto, sintaxe JS, tipografia CSS, chaves SVG e links Markdown):
  ```bash
  node scripts/validate-project.mjs
  ```
