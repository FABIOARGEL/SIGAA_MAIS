/* SIGAA MAIS — SAE · Declaração de Não Acúmulo de Bolsas
   Enriquece cabeçalho, painel de usuário, card da declaração, formulário de
   confirmação (CPF/Senha) e retorno ao portal, preservando JSF/MyFaces. */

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
    'form#formConfirmacaoMatricula[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"], form[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"]'
  );
  const isDeclaracao =
    (window.location.pathname.includes("/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isDeclaracao) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-declaracao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-declaracao-active");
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

  // ── 4. Formulário da Declaração de Não Acúmulo de Bolsas ───────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-declaracao-form");

    const mainTable = form.querySelector("table.listagem");
    if (mainTable) {
      mainTable.classList.add("sigaa-ux-declaracao-table");

      const titleCell = mainTable.querySelector("th.tituloDecl");
      if (titleCell) {
        addClass(titleCell.closest("tr"), "sigaa-ux-declaracao-title-row");
        if (!titleCell.querySelector(".sigaa-ux-doc-badge")) {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-doc-badge";
          badge.setAttribute("aria-hidden", "true");
          badge.appendChild(makeIcon("fileCheck"));
          titleCell.prepend(badge);
        }
      }

      const bodyCell = mainTable.querySelector("td.corpoDecl");
      if (bodyCell) {
        addClass(bodyCell.closest("tr"), "sigaa-ux-declaracao-body-row");
        const innerDiv = bodyCell.querySelector("div");
        if (innerDiv) innerDiv.classList.add("sigaa-ux-declaracao-text");
      }

      const confirmBox = mainTable.querySelector(".confirmaSenha");
      if (confirmBox) {
        addClass(confirmBox.closest("tr"), "sigaa-ux-declaracao-confirm-row");
      }

      const confirmTable = mainTable.querySelector("table.confirmacao");
      if (confirmTable) {
        confirmTable.querySelectorAll("tr").forEach((row) => {
          const th = row.querySelector("th");
          if (th) th.setAttribute("scope", "row");
        });
      }

      const cpfInput = document.getElementById("formConfirmacaoMatricula:cpf");
      if (cpfInput) {
        cpfInput.classList.add("sigaa-ux-input");
        cpfInput.setAttribute("inputmode", "numeric");
        cpfInput.setAttribute("autocomplete", "off");
        cpfInput.setAttribute("aria-required", "true");
        if (!cpfInput.getAttribute("placeholder")) {
          cpfInput.setAttribute("placeholder", "000.000.000-00");
        }
        if (!cpfInput.getAttribute("aria-label")) {
          cpfInput.setAttribute("aria-label", "CPF");
        }
      }

      const senhaInput = document.getElementById("formConfirmacaoMatricula:senha");
      if (senhaInput) {
        senhaInput.classList.add("sigaa-ux-input");
        senhaInput.setAttribute("autocomplete", "current-password");
        senhaInput.setAttribute("aria-required", "true");
        if (!senhaInput.getAttribute("aria-label")) {
          senhaInput.setAttribute("aria-label", "Senha");
        }
      }

      const tfootCell = mainTable.querySelector("tfoot td");
      if (tfootCell) {
        tfootCell.classList.add("sigaa-ux-declaracao-actions");
      }

      const btnConfirmar = document.getElementById("formConfirmacaoMatricula:btnConfirmar");
      if (btnConfirmar) {
        btnConfirmar.classList.add("sigaa-ux-btn-primary");
      }

      const btnCancelar = document.getElementById("formConfirmacaoMatricula:btnCancelar");
      if (btnCancelar) {
        btnCancelar.classList.add("sigaa-ux-btn-secondary");
      }
    }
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
