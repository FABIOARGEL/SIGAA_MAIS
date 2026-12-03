# Padrões e Templates — SIGAA MAIS

Referência complementar para a skill `sigaa-visual-refactor`.

## Template JS (`src/pages/<modulo>/<pagina>.js`)

```javascript
/* SIGAA MAIS — <Módulo> · <Nome da Página>
   Escopo e comportamento compatíveis com desktop, mobile e scripts legados. */

(() => {
  "use strict";

  const isTargetPage =
    window.location.pathname.includes("/sigaa/<rota>") ||
    Boolean(document.querySelector("<seletor-unico-da-pagina>"));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-<pagina>-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-<pagina>-active");

  const { safeQuery, safeQueryAll, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Fallback de viewport caso a página carregue fora do document_start esperado
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // Enriquecimento não destrutivo do DOM (preservar ids, names e handlers legados)
  const header = safeQuery("#info-sistema");
  if (header) {
    addClass(header, "sigaa-ux-system-header");
    header.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );
  }
})();
```

## Template CSS (`src/pages/<modulo>/<pagina>.css`)

```css
/* SIGAA MAIS — <Módulo> · <Nome da Página>
   Escopo: body.sigaa-ux-<pagina>-active */

html.sigaa-ux-document,
body.sigaa-ux-<pagina>-active {
  min-height: 100vh !important;
  background: var(--sigaa-ux-canvas) !important;
  background-image: none !important;
  color: var(--sigaa-ux-ink) !important;
  font-family: var(--sigaa-ux-font) !important;
}

body.sigaa-ux-<pagina>-active #conteudo,
body.sigaa-ux-<pagina>-active #conteudo * {
  font-family: var(--sigaa-ux-font) !important;
  font-variant: normal !important;
}

body.sigaa-ux-<pagina>-active #container,
body.sigaa-ux-<pagina>-active #cabecalho,
body.sigaa-ux-<pagina>-active #conteudo,
body.sigaa-ux-<pagina>-active #rodape {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin: 0 !important;
  box-sizing: border-box !important;
}

body.sigaa-ux-<pagina>-active #container {
  display: flex !important;
  flex-direction: column !important;
  min-height: 100vh !important;
  overflow-x: clip !important;
}

/* Cards e formulários */
body.sigaa-ux-<pagina>-active #conteudo table.formulario,
body.sigaa-ux-<pagina>-active #conteudo table.listagem,
body.sigaa-ux-<pagina>-active #conteudo table.visualizacao {
  width: 100% !important;
  max-width: 100% !important;
  border-collapse: collapse !important;
  background: var(--sigaa-ux-surface) !important;
  border: 1px solid var(--sigaa-ux-line) !important;
  border-radius: var(--sigaa-ux-radius-lg) !important;
  box-shadow: var(--sigaa-ux-shadow-sm) !important;
}

/* Breakpoint Mobile */
@media (max-width: 768px) {
  body.sigaa-ux-<pagina>-active #conteudo {
    padding: var(--sigaa-ux-space-3) !important;
  }

  body.sigaa-ux-<pagina>-active #conteudo table.formulario tbody,
  body.sigaa-ux-<pagina>-active #conteudo table.formulario tr,
  body.sigaa-ux-<pagina>-active #conteudo table.formulario th,
  body.sigaa-ux-<pagina>-active #conteudo table.formulario td {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    text-align: left !important;
    box-sizing: border-box !important;
  }

  body.sigaa-ux-<pagina>-active #conteudo input:not([type="checkbox"]):not([type="radio"]),
  body.sigaa-ux-<pagina>-active #conteudo select,
  body.sigaa-ux-<pagina>-active #conteudo textarea {
    width: 100% !important;
    max-width: 100% !important;
    min-height: 40px !important;
  }

  body.sigaa-ux-<pagina>-active #conteudo button,
  body.sigaa-ux-<pagina>-active #conteudo input[type="submit"],
  body.sigaa-ux-<pagina>-active #conteudo input[type="button"] {
    min-height: 42px !important;
  }
}
```

## Listagem com link no título (`.sigaa-ux-title-link`)

Quando `table.listagem` tiver ação principal de visualização (`viewLink`), torne o título clicável delegando para o link legado (sem quebrar `jsfcljs` / `onclick`):

```javascript
if (titleCell && viewLink && !titleCell.querySelector("a")) {
  const titleText = (titleCell.textContent || "").replace(/\s+/g, " ").trim();
  if (titleText) {
    const titleLink = document.createElement("a");
    titleLink.href = "#";
    titleLink.className = "sigaa-ux-title-link";
    titleLink.textContent = titleText;
    titleLink.setAttribute("title", viewLink.getAttribute("title") || "Visualizar");
    titleLink.addEventListener("click", (event) => {
      event.preventDefault();
      viewLink.click();
    });
    titleCell.textContent = "";
    titleCell.appendChild(titleLink);
  }
}
```

## Checklist rápido de revisão

- [ ] `manifest.json` inclui a rota em `viewport.js` (`document_start`) e no bloco `document_idle` (inclusive no bloco de `discente.jsf` quando houver forward JSF) com `tokens.css`, `base.css`, `accessibility.css`, `dom.js` e `icons.js`.
- [ ] Arquivos divididos por responsabilidade quando a página/módulo for extenso (evitar arquivos monolíticos).
- [ ] Todos os seletores CSS estão escopados sob `body.sigaa-ux-<pagina>-active`.
- [ ] Tokens de `src/styles/tokens.css` usados para cores, tipografia (`--sigaa-ux-font` em 100% dos elementos, apenas `--sigaa-ux-size-xs/sm/base/md/lg`, pesos `400`/`600`/`700` e `letter-spacing: normal` exceto `0.03em` em `uppercase`), raios, espaçamentos e sombras.
- [ ] Ícones GIF/PNG legados (`.infoAltRem`, ações de tabela e estado vazio) substituídos por SVGs de `SigaaUX.Icons.makeIcon(...)`.
- [ ] Nenhum `id`, `name` ou handler (`onclick`/`onsubmit`) legado do SIGAA foi quebrado.
- [ ] Em listagens com ação de visualização, o título também é clicável (`.sigaa-ux-title-link`).
- [ ] Sem overflow horizontal em `360px` / `390px` (mobile) e `1280px+` (desktop); cabeçalho e faixa do usuário empilham limpos e alvos de toque têm `min-height: 38px`–`44px` (`44px × 44px` em botões de ícone).
- [ ] Foco visível (`:focus-visible`), `aria-label` nos controles principais e contraste AA preservados.
- [ ] `node scripts/validate-project.mjs` executado sem erros.
