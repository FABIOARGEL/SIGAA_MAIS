/* SIGAA MAIS — SAE · Cadastro Único de Bolsistas (Apresentação)
   Enriquece cabeçalho, painel de usuário, aviso da operação, termo de compromisso,
   seletor de ano/período e retorno ao portal, preservando JSF/A4J. */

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
    'form#form[action*="/sae/cadastro_unico/adesao/aprensentacao_programa.jsf"], form[action*="/sae/cadastro_unico/adesao/aprensentacao_programa.jsf"]'
  );
  const isSaeApresentacao =
    (window.location.pathname.includes("/sae/cadastro_unico/adesao/aprensentacao_programa.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isSaeApresentacao) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-apresentacao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-apresentacao-active", "sigaa-ux-page-shell");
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

  // ── 4. Aviso da operação (.descricaoOperacao) ──────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice && !notice.querySelector(".sigaa-ux-notice-body")) {
    notice.classList.add("sigaa-ux-operation-notice");
    const body = document.createElement("div");
    body.className = "sigaa-ux-notice-body";
    while (notice.firstChild) {
      body.appendChild(notice.firstChild);
    }

    body.querySelectorAll("p").forEach((p) => {
      const strong = p.querySelector("strong");
      if (
        strong &&
        p.children.length === 1 &&
        (strong.textContent || "").toUpperCase().includes("TERMO DE COMPROMISSO")
      ) {
        p.classList.add("sigaa-ux-notice-heading");
      }
    });

    const iconWrap = document.createElement("div");
    iconWrap.className = "sigaa-ux-notice-icon";
    iconWrap.appendChild(makeIcon("info"));
    notice.append(iconWrap, body);
  }

  // ── 5. Formulário de adesão e termo de compromisso ─────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-apresentacao-form");
    const table = form.querySelector("table");
    if (table) {
      table.classList.add("sigaa-ux-terms-table");

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const checkbox = row.querySelector('input[type="checkbox"]');
        const select = row.querySelector("select");
        const submit = row.querySelector('input[type="submit"]');

        if (checkbox) {
          row.classList.add("sigaa-ux-terms-row");
          checkbox.classList.add("sigaa-ux-terms-checkbox");
          const syncCheckedState = () => {
            row.classList.toggle("is-checked", checkbox.checked);
          };
          syncCheckedState();
          checkbox.addEventListener("change", syncCheckedState);
        } else if (select) {
          row.classList.add("sigaa-ux-period-row");
          select.classList.add("sigaa-ux-period-select");
          if (!select.getAttribute("aria-label")) {
            select.setAttribute("aria-label", "Ano/Período da Solicitação");
          }
          const cell = select.closest("td");
          if (cell) {
            cell.classList.add("sigaa-ux-period-cell");
          }
        } else if (submit) {
          row.classList.add("sigaa-ux-submit-row");
          submit.classList.add("sigaa-ux-submit-btn");
        } else {
          const text = (row.textContent || "").replace(/\u00a0/g, "").trim();
          if (!text) {
            row.classList.add("sigaa-ux-spacer-row");
          }
        }
      });
    }
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ──────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sae-footer");
})();
