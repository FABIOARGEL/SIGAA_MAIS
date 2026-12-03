/* SIGAA MAIS — SAE · Solicitação de Bolsa Auxílio
   Enriquece cabeçalho, painel de usuário, instruções, tabela de períodos de
   inscrição, formulário de solicitação e retorno ao portal, preservando JSF/A4J. */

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
    'form#formAviso[action*="/sae/BolsaAuxilio/solicitacao.jsf"], form[action*="/sae/BolsaAuxilio/solicitacao.jsf"]'
  );
  const isBolsaSolicitacao =
    (window.location.pathname.includes("/sae/BolsaAuxilio/solicitacao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isBolsaSolicitacao) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-bolsa-solicitacao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-bolsa-solicitacao-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "cx. postal": "mail",
        "abrir chamado": "clipboard",
        "menu discente": "graduation",
        "alterar senha": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (!link) return;
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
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

  // ── 4. Enriquecimento idempotente do formulário #formAviso ─────────────────
  const cleanText = (el) =>
    (el?.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

  const enhanceForm = () => {
    const activeForm = document.querySelector(
      'form#formAviso[action*="/sae/BolsaAuxilio/solicitacao.jsf"], form[action*="/sae/BolsaAuxilio/solicitacao.jsf"]'
    );
    if (!activeForm) return;
    activeForm.classList.add("sigaa-ux-sae-solicitacao-form");

    // Aviso de instruções
    const notice = activeForm.querySelector(".descricaoOperacao");
    if (notice && !notice.querySelector(".sigaa-ux-notice-body")) {
      notice.classList.add("sigaa-ux-operation-notice");
      const body = document.createElement("div");
      body.className = "sigaa-ux-notice-body";
      while (notice.firstChild) {
        body.appendChild(notice.firstChild);
      }
      const iconWrap = document.createElement("div");
      iconWrap.className = "sigaa-ux-notice-icon";
      iconWrap.appendChild(makeIcon("info"));
      notice.append(iconWrap, body);
    }

    // Tabela de períodos de inscrição (table.listagem)
    activeForm.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(scrollWrap, table);
        scrollWrap.appendChild(table);
      }
      table.classList.add("sigaa-ux-periods-table");

      const headerCells = Array.from(table.querySelectorAll("thead tr:first-child > td, thead tr:first-child > th"));
      const headerLabels = headerCells.map((cell) => {
        const text = cleanText(cell);
        if (!text) cell.classList.add("sigaa-ux-spacer-col");
        return text;
      });

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
        cells.forEach((cell, idx) => {
          const text = cleanText(cell);
          if (!text && !cell.querySelector("a, button, input, select")) {
            cell.classList.add("sigaa-ux-spacer-col");
            return;
          }
          if (headerLabels[idx] && !cell.hasAttribute("data-label")) {
            cell.setAttribute("data-label", headerLabels[idx]);
          }
        });
      });
    });

    // Subformulário Dados da Solicitação (table.subFormulario)
    const subForm = activeForm.querySelector("table.subFormulario");
    if (subForm) {
      subForm.classList.add("sigaa-ux-solicitacao-subform");

      subForm.querySelectorAll("tbody > tr").forEach((row) => {
        const select = row.querySelector("select");
        const checkbox = row.querySelector('input[type="checkbox"]');
        const th = row.querySelector("th");

        if (checkbox) {
          row.classList.add("sigaa-ux-terms-row");
          checkbox.classList.add("sigaa-ux-terms-checkbox");
          if (!checkbox.dataset.sigaaUxBound) {
            checkbox.dataset.sigaaUxBound = "1";
            const syncChecked = () => row.classList.toggle("is-checked", checkbox.checked);
            syncChecked();
            checkbox.addEventListener("change", syncChecked);
          } else {
            row.classList.toggle("is-checked", checkbox.checked);
          }
        } else if (select) {
          row.classList.add("sigaa-ux-field-row");
          select.classList.add("sigaa-ux-select");
          const labelText = cleanText(th).replace(/:\s*$/, "");
          if (labelText && !select.getAttribute("aria-label")) {
            select.setAttribute("aria-label", labelText);
          }
          if (th?.classList.contains("obrigatorio")) {
            select.setAttribute("aria-required", "true");
          }
        } else if (!cleanText(row) && !row.querySelector("input, select, button, textarea")) {
          row.classList.add("sigaa-ux-spacer-row");
        }
      });

      const tfootCell = subForm.querySelector("tfoot td");
      if (tfootCell) {
        tfootCell.classList.add("sigaa-ux-solicitacao-actions");
      }

      const cancelBtn = activeForm.querySelector('input[id*="cancelarOperacao"], input[value="Cancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");

      const continueBtn = activeForm.querySelector('input[type="submit"][value*="Continuar"]');
      if (continueBtn) continueBtn.classList.add("sigaa-ux-btn-primary");
    }
  };

  enhanceForm();

  // Reaplica enriquecimento caso A4J/RichFaces atualize o formulário via AJAX
  if (form && window.MutationObserver) {
    const observer = new MutationObserver(
      debounce(() => {
        enhanceForm();
      }, 80)
    );
    observer.observe(form, { childList: true, subtree: true });
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ──────────────────────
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
