/* SIGAA MAIS — Biblioteca · Solicitação de Normalização
   Enriquece cabeçalho, painel de usuário, instruções, formulário de solicitação,
   ajuda inline, lista de aspectos e retorno ao portal, preservando JSF/Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector(
    '#formSolicitaNormalizacao, #formSolicitaCatalogacao, #formSolicitaAgendamento, form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoNormalizacao.jsf"], form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoCatalogacao.jsf"], form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoOrientacao.jsf"]'
  );
  const isNovaNormalizacaoPage =
    window.location.pathname.includes(
      "/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoNormalizacao.jsf"
    ) ||
    window.location.pathname.includes(
      "/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoCatalogacao.jsf"
    ) ||
    window.location.pathname.includes(
      "/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoOrientacao.jsf"
    ) ||
    Boolean(form);

  if (!isNovaNormalizacaoPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-biblioteca-nova-normalizacao-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-biblioteca-nova-normalizacao-active"
  , "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Navegação acadêmica (se presente) ───────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Instruções (.descricaoOperacao) ─────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Formulário de Solicitação (Normalização / Ficha Catalográfica / Orientação)
  let isEnhancing = false;

  function enhanceForm(root) {
    if (!root || isEnhancing) return;
    isEnhancing = true;
    try {
      root.classList.add("sigaa-ux-nova-normalizacao-form");

    root.querySelectorAll("table.formulario > tbody > tr, table.subFormulario > tbody > tr").forEach((row) => {
      const parentTable = row.closest("table");
      if (!parentTable) return;
      if (
        !parentTable.classList.contains("formulario") &&
        !parentTable.classList.contains("subFormulario")
      ) {
        return;
      }

      const fullCell = row.querySelector(":scope > td[colspan]");
      if (fullCell && !row.querySelector(":scope > th")) {
        if (
          !(row.textContent || "").replace(/\s+/g, "").trim() &&
          !row.querySelector("input, select, textarea, a, button")
        ) {
          row.remove();
          return;
        }
        row.classList.add("sigaa-ux-full-row");
      }

      if (
        !row.querySelector("th, td") ||
        (!row.querySelector("th") &&
          !(row.textContent || "").replace(/\s+/g, "").trim() &&
          !row.querySelector("input, select, textarea, a, button"))
      ) {
        row.remove();
        return;
      }

      const th = row.querySelector(":scope > th");
      const td = row.querySelector(":scope > td");
      if (!th || !td) return;

      // Remove ícone legado txt.png no rótulo "Obra:" / "Arquivo do Trabalho:"
      th.querySelectorAll("img").forEach((img) => img.remove());

      const control = td.querySelector(
        "select, input[type='text'], input[type='file'], textarea"
      );
      if (control && !control.getAttribute("aria-label")) {
        const label = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
        if (label) control.setAttribute("aria-label", label);
      }

      // Substitui ajuda.gif por ícone SVG + dica acessível
      td.querySelectorAll('img[src*="ajuda.gif"]').forEach((helpImg) => {
        const helpWrap = helpImg.parentElement;
        const popupContainer = helpWrap?.querySelector(".popUp") ? helpWrap : td;
        const popup = popupContainer.querySelector(".popUp");
        const helpText = popup
          ? (popup.textContent || "").replace(/\s+/g, " ").trim()
          : "";
        if (helpWrap && helpWrap.tagName === "SPAN") {
          helpWrap.remove();
        } else {
          const nextSpan = helpImg.nextElementSibling;
          if (nextSpan && nextSpan.querySelector(".popUp")) nextSpan.remove();
          helpImg.remove();
        }
        if (helpText && !td.querySelector(".sigaa-ux-file-hint")) {
          const hint = document.createElement("div");
          hint.className = "sigaa-ux-file-hint";
          hint.appendChild(makeIcon("info", "sigaa-ux-file-hint-icon"));
          const span = document.createElement("span");
          span.textContent = helpText;
          hint.appendChild(span);
          td.appendChild(hint);
        }
      });

      // Listas dinâmicas de Orientadores e Palavras-chave (Ficha Catalográfica)
      td.querySelectorAll("table[id*='dtTbl']").forEach((innerTable) => {
        innerTable.classList.add("sigaa-ux-inline-list");
        innerTable.querySelectorAll('a:has(img[src*="delete"])').forEach((delLink) => {
          if (delLink.classList.contains("sigaa-ux-inline-action")) return;
          const tip =
            delLink.querySelector("img")?.getAttribute("title") || "Remover item";
          delLink.classList.add("sigaa-ux-inline-action", "sigaa-ux-inline-action-danger");
          delLink.setAttribute("title", tip);
          delLink.setAttribute("aria-label", tip);
          delLink.textContent = "";
          delLink.appendChild(makeIcon("close", "sigaa-ux-inline-action-icon"));
        });
      });

      td.querySelectorAll('a:has(img[src*="adicionar"])').forEach((addLink) => {
        if (addLink.classList.contains("sigaa-ux-inline-add")) return;
        const tip =
          addLink.querySelector("img")?.getAttribute("title") || "Adicionar";
        addLink.classList.add("sigaa-ux-inline-add");
        addLink.setAttribute("title", tip);
        addLink.setAttribute("aria-label", tip);
        addLink.textContent = "";
        addLink.appendChild(makeIcon("plus", "sigaa-ux-inline-add-icon"));
        const textSpan = document.createElement("span");
        textSpan.textContent = "Adicionar";
        addLink.appendChild(textSpan);
      });

      // Organiza lista de checkboxes ("Aspectos a serem Normalizados:" / "Disponibilidade:")
      const checkboxes = td.querySelectorAll('input[type="checkbox"]');
      if (checkboxes.length > 0 && !td.querySelector(".sigaa-ux-checklist")) {
        const checklist = document.createElement("div");
        checklist.className = "sigaa-ux-checklist";
        if (checkboxes.length <= 3 && !td.querySelector('input[type="text"]')) {
          checklist.classList.add("sigaa-ux-checklist-inline");
        }

        checkboxes.forEach((cb) => {
          const item = document.createElement("div");
          item.className = "sigaa-ux-check-item";

          const label = document.createElement("label");
          label.className = "sigaa-ux-check-label";
          if (cb.id) label.setAttribute("for", cb.id);

          const textParts = [];
          let extraInput = null;
          let sibling = cb.nextSibling;
          while (sibling) {
            const next = sibling.nextSibling;
            if (sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === "BR") {
              sibling.remove();
              break;
            }
            if (
              sibling.nodeType === Node.ELEMENT_NODE &&
              sibling.tagName === "INPUT" &&
              sibling.type === "checkbox"
            ) {
              break;
            }
            if (
              sibling.nodeType === Node.ELEMENT_NODE &&
              sibling.tagName === "INPUT" &&
              sibling.type === "text"
            ) {
              extraInput = sibling;
              break;
            }
            if (sibling.nodeType === Node.TEXT_NODE) {
              const t = sibling.textContent.replace(/\s+/g, " ").trim();
              if (t) textParts.push(t);
              sibling.remove();
            }
            sibling = next;
          }

          label.appendChild(cb);
          const textSpan = document.createElement("span");
          textSpan.textContent = textParts.join(" ").replace(/:\s*$/, "") || "Opção";
          label.appendChild(textSpan);
          item.appendChild(label);

          if (extraInput) {
            extraInput.classList.add("sigaa-ux-other-input");
            extraInput.setAttribute("placeholder", "Especifique outros aspectos");
            if (!extraInput.getAttribute("aria-label")) {
              extraInput.setAttribute("aria-label", "Outros aspectos a serem normalizados");
            }
            item.classList.add("sigaa-ux-check-item-other");
            item.appendChild(extraInput);
          }

          checklist.appendChild(item);
        });

        const existingHint = td.querySelector(".sigaa-ux-file-hint");
        td.textContent = "";
        td.appendChild(checklist);
        if (existingHint) td.appendChild(existingHint);
      }
    });

    const previa = root.querySelector('div[id$=":previaFicha"]');
    if (previa) {
      previa.classList.add("sigaa-ux-ficha-preview");
      const monoBox = previa.querySelector('div[style*="monospace"]');
      if (monoBox) monoBox.classList.add("sigaa-ux-ficha-box");
    }

    root.querySelectorAll('tfoot input[type="submit"], tfoot button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      const val = (btn.value || btn.textContent || "").toLowerCase();
      if (val.includes("cadastrar")) {
        btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
      } else {
        btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
      }
    });

    const reqNote = root.querySelector(":scope > .obrigatorio");
    if (reqNote) {
      reqNote.classList.add("sigaa-ux-required-note");
    }
    } finally {
      isEnhancing = false;
    }
  }

  const formSelector =
    '#formSolicitaNormalizacao, #formSolicitaCatalogacao, #formSolicitaAgendamento, form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoNormalizacao.jsf"], form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoCatalogacao.jsf"], form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoOrientacao.jsf"]';

  if (form) {
    enhanceForm(form);
  }

  const conteudo = safeQuery("#conteudo");
  if (conteudo && typeof MutationObserver === "function") {
    const observer = new MutationObserver(() => {
      if (isEnhancing) return;
      const activeForm = document.querySelector(formSelector);
      if (activeForm) enhanceForm(activeForm);
    });
    observer.observe(conteudo, { childList: true, subtree: true });
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-biblioteca-footer");
})();
