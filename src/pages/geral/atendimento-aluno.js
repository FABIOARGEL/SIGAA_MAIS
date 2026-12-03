/* SIGAA MAIS — Geral · Atendimento ao Aluno
   Enriquece cabeçalho, painel de usuário, instruções, destinatário da pergunta,
   formulário, estado vazio/listagem de perguntas e retorno ao portal,
   preservando JSF, Prototype e habilitarDetalhes(). */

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
    'form#novaPergunta, form[action*="/geral/atendimento_aluno/form.jsf"]'
  );
  const isAtendimentoAluno =
    (window.location.pathname.includes("/geral/atendimento_aluno/form.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isAtendimentoAluno) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-atendimento-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-atendimento-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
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

  // ── 4. Instruções (#ajuda.descricaoOperacao) ───────────────────────────────
  const notice = safeQuery("#ajuda.descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Formulário de nova pergunta ─────────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-atendimento-form");

    const recipient = form.querySelector(".infoAltRem");
    if (recipient) {
      recipient.classList.add("sigaa-ux-recipient-banner");
      if (!recipient.querySelector(".sigaa-ux-recipient-icon")) {
        recipient.prepend(makeIcon("mail", "sigaa-ux-recipient-icon"));
      }
    }

    form.querySelectorAll("p.descricao span.required").forEach((reqSpan) => {
      reqSpan.classList.add("sigaa-ux-required-mark");
      reqSpan.setAttribute("aria-hidden", "true");
      reqSpan.textContent = "*";
    });

    const titleInput = form.querySelector('input[id*="titulo"]');
    if (titleInput) {
      titleInput.setAttribute("aria-label", "Informe um título");
      titleInput.setAttribute("aria-required", "true");
    }

    const questionArea = form.querySelector('textarea[id*="pergunta"]');
    if (questionArea) {
      questionArea.setAttribute("aria-label", "Elabore sua pergunta");
      questionArea.setAttribute("aria-required", "true");
    }

    const submitBtn = form.querySelector('tfoot input[id*="gravar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

    const cancelBtn = form.querySelector('tfoot input[value="Cancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
  }

  // Legenda de campos obrigatórios
  document.querySelectorAll('#conteudo center img[src*="required.gif"]').forEach((reqImg) => {
    const center = reqImg.closest("center");
    if (center) center.classList.add("sigaa-ux-required-legend");
    const mark = document.createElement("span");
    mark.className = "sigaa-ux-required-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "*";
    reqImg.replaceWith(mark);
  });

  // Estado vazio ("Não possui perguntas.")
  document.querySelectorAll("#conteudo > i").forEach((emEl) => {
    const text = (emEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!/não possui perguntas/i.test(text)) return;
    const card = document.createElement("div");
    card.className = "sigaa-ux-empty-card";
    card.setAttribute("role", "status");
    card.append(makeIcon("mail", "sigaa-ux-empty-icon"), document.createTextNode(text));
    emEl.replaceWith(card);
  });

  // Listagem de perguntas (quando existir)
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody > tr").forEach((row) => {
      if (row.closest("table") !== table) return;
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length <= 1) return;
      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });
    });
  });

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-geral-footer");
})();
