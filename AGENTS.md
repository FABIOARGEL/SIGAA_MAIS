# Diretrizes Obrigatórias — SIGAA MAIS (UFOPA)

Estas regras valem para **qualquer** tarefa ou mensagem neste repositório.
Para templates completos de código e passo a passo detalhado, consulte a skill
[sigaa-visual-refactor](./.agents/skills/sigaa-visual-refactor/SKILL.md).

## 1. Design System: Cores, Fontes e Tokens
- Use **sempre** as variáveis de [src/styles/tokens.css](./src/styles/tokens.css) — não invente cores, fontes, raios ou espaçamentos hardcoded quando houver token equivalente:
  - **Marca UFOPA**: `--sigaa-ux-brand-950` (`#0f6460`), `--sigaa-ux-brand-900` (`#0b4c49`), `--sigaa-ux-brand-200`, `--sigaa-ux-brand-100`, `--sigaa-ux-brand-50`.
  - **Superfícies e texto**: `--sigaa-ux-canvas` (`#f4f5f5`), `--sigaa-ux-surface` (`#ffffff`), `--sigaa-ux-surface-soft` (`#f7f8f8`), `--sigaa-ux-ink` (`#1c1c1c`), `--sigaa-ux-muted` (`#5f6368`), `--sigaa-ux-line` (`#e2e4e4`).
  - **Estados**: `--sigaa-ux-success`, `--sigaa-ux-warning-text` / `--sigaa-ux-warning-bg` / `--sigaa-ux-warning-line`, `--sigaa-ux-error`.
  - **Tipografia**: `--sigaa-ux-font` (`"Rawline", "Open Sans", "Segoe UI", Roboto, ...`) e escalas `--sigaa-ux-size-xs` (10px) a `--sigaa-ux-size-lg` (17px).
  - **Espaçamento, raios e sombras**: `--sigaa-ux-space-1..6`, `--sigaa-ux-radius-sm..xl`, `--sigaa-ux-shadow-sm..lg`.

## 2. UX/UI e Preservação do SIGAA Legado
- Mantenha a identidade visual das páginas já refatoradas (ex.: `src/pages/pesquisa/buscar-projetos.css` e `src/pages/extensao/consultar-acoes.css`): cabeçalho `#info-sistema`, faixa `#painel-usuario`, cards limpos com borda `--sigaa-ux-line` e hierarquia clara.
- **Nunca quebre scripts legados** (Struts, JSF/RichFaces, Prototype): preserve `id`, `name`, `onclick`, `onsubmit` e inputs ocultos. Enriqueça o DOM de forma não destrutiva com classes `sigaa-ux-*`.
- **Escopo estrito**:
  - Todo CSS deve ser prefixado por `body.sigaa-ux-<pagina>-active ...` para não vazar para outras telas.
  - Todo JS deve rodar em IIFE (`"use strict"`), checar a rota/DOM alvo, ignorar `#portal-docente` quando aplicável, evitar dupla inicialização e ativar `sigaa-ux-document` no `<html>` + `sigaa-ux-active` e `sigaa-ux-<pagina>-active` no `<body>`.
- Reutilize `SigaaUX.DOM` ([src/shared/dom.js](./src/shared/dom.js)) e `SigaaUX.Icons` ([src/shared/icons.js](./src/shared/icons.js)).

## 3. Responsividade Mobile (Obrigatório)
- **Zero overflow horizontal**: use `min-width: 0`, `max-width: 100%`, `box-sizing: border-box` e `overflow-x: clip` nos contêineres principais; garanta a meta `viewport` via [src/shared/viewport.js](./src/shared/viewport.js) e fallback no JS.
- **Tabelas e formulários**: em telas estreitas (`@media (max-width: 768px)` / `640px`), converta `table.formulario`, `table.listagem` e `table.visualizacao` para layout empilhado/cards ou rolagem horizontal contida, removendo larguras fixas legadas.
- **Toque confortável**: botões, links de ação e campos de formulário no mobile devem ter `min-height: 38px`–`44px` e largura fluida (`100%` quando empilhados).

## 4. Acessibilidade (Obrigatório)
- **Teclado e foco**: preserve `:focus-visible` com `--sigaa-ux-focus-color` e `--sigaa-ux-focus-ring` (conforme [src/styles/accessibility.css](./src/styles/accessibility.css)); novos controles devem ser totalmente operáveis via teclado.
- **Semântica e ARIA**: use `aria-label` em regiões e botões só de ícone, `aria-hidden="true"` em ícones decorativos, `<label for>` ou `aria-label` em campos, e `aria-expanded` / `aria-controls` sincronizados em elementos expansíveis.
- **Contraste e preferências**: respeite contraste WCAG AA e não anule `prefers-reduced-motion: reduce` nem `forced-colors: active`.

## 5. Manifesto e Validação
- Ao adicionar ou alterar páginas/rotas, atualize [manifest.json](./manifest.json) (`document_start` para `viewport.js` e `document_idle` com `tokens.css`, `base.css`, `accessibility.css`, `dom.js`, `icons.js`).
- Sempre valide ao final das edições com:
  ```bash
  node scripts/validate-project.mjs
  ```
