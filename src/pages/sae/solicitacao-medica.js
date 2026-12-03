/* SIGAA MAIS — SAE · Cadastrar Solicitação Médica
   Enriquece cabeçalho, painel de usuário, aviso da operação, seções do formulário,
   ícone de ajuda SVG, campos de contato, contador de caracteres e retorno ao portal,
   preservando JSF/RichFaces/A4J. */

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
    'form#form[action*="/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf"], form[action*="/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf"]'
  );
  const isSaeMedica =
    (window.location.pathname.includes("/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isSaeMedica) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-medica-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-medica-active");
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

  // ── 4. Formulário, aviso, ajuda SVG e campos ───────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-medica-form");

    const notice = form.querySelector(".descricaoOperacao");
    if (notice && !notice.querySelector(".sigaa-ux-notice-icon")) {
      notice.classList.add("sigaa-ux-operation-notice");
      notice.setAttribute("role", "note");
      const body = document.createElement("div");
      body.className = "sigaa-ux-notice-body";
      while (notice.firstChild) {
        body.appendChild(notice.firstChild);
      }
      notice.append(makeIcon("info", "sigaa-ux-notice-icon"), body);
    }

    // Associa aria-label aos selects principais
    const tipoSelect = form.querySelector('select[name*="j_id_jsp_"]');
    if (tipoSelect && !tipoSelect.getAttribute("aria-label")) {
      tipoSelect.setAttribute("aria-label", "Tipo de Atendimento");
    }

    const localSelect = form.querySelector('select[id="form:locais"]');
    if (localSelect && !localSelect.getAttribute("aria-label")) {
      localSelect.setAttribute("aria-label", "Local de Encaminhamento");
    }

    // Substitui ajuda.gif por botão SVG acessível mantendo popup legado
    const helpImg = form.querySelector('img[src*="ajuda.gif"]');
    if (helpImg && localSelect) {
      const cell = helpImg.closest("td");
      const popupSpan = cell?.querySelector("span:has(.popUp)");
      const popupDiv = popupSpan?.querySelector(".popUp");
      if (cell && !cell.querySelector(".sigaa-ux-select-help-row")) {
        const rowWrap = document.createElement("div");
        rowWrap.className = "sigaa-ux-select-help-row";

        const helpWrap = document.createElement("span");
        helpWrap.className = "sigaa-ux-help-wrap";

        const helpBtn = document.createElement("button");
        helpBtn.type = "button";
        helpBtn.className = "sigaa-ux-help-btn";
        const helpText = (popupDiv?.textContent || "Ajuda").replace(/\s+/g, " ").trim();
        helpBtn.setAttribute("aria-label", helpText);
        helpBtn.setAttribute("title", helpText);
        helpBtn.appendChild(makeIcon("info", "sigaa-ux-help-icon"));

        helpImg.remove();
        helpWrap.appendChild(helpBtn);
        if (popupSpan) helpWrap.appendChild(popupSpan);

        if (popupDiv) {
          const showPopup = () => { popupDiv.style.visibility = "visible"; };
          const hidePopup = () => { popupDiv.style.visibility = "hidden"; };
          helpBtn.addEventListener("mouseenter", showPopup);
          helpBtn.addEventListener("mouseleave", hidePopup);
          helpBtn.addEventListener("focus", showPopup);
          helpBtn.addEventListener("blur", hidePopup);
          helpBtn.addEventListener("click", () => {
            const visible = popupDiv.style.visibility === "visible";
            popupDiv.style.visibility = visible ? "hidden" : "visible";
          });
        }

        rowWrap.append(localSelect, helpWrap);
        cell.prepend(rowWrap);
      }
    }

    // Telefone (DDD + Número) e E-mail
    const dddInput = form.querySelector('input[id="form:codigoCelularDDD"]');
    const phoneInput = form.querySelector('input[id="form:numeroCelularNumero"]');
    if (dddInput) dddInput.setAttribute("aria-label", "DDD do telefone");
    if (phoneInput) phoneInput.setAttribute("aria-label", "Número do telefone");

    if (dddInput && phoneInput && !dddInput.closest(".sigaa-ux-phone-group")) {
      const phoneCell = dddInput.closest("td");
      if (phoneCell) {
        const group = document.createElement("div");
        group.className = "sigaa-ux-phone-group";
        group.append(document.createTextNode("("), dddInput, document.createTextNode(")"), phoneInput);
        phoneCell.textContent = "";
        phoneCell.appendChild(group);
      }
    }

    const emailInput = form.querySelector('input[id="form:email"]');
    if (emailInput && !emailInput.getAttribute("aria-label")) {
      emailInput.setAttribute("aria-label", "E-mail para contato");
    }

    const justTextarea = form.querySelector('textarea[id="form:justificativa"]');
    if (justTextarea) {
      justTextarea.setAttribute("aria-label", "Justificativa");
      const counterInput = form.querySelector("input#countResumo");
      if (counterInput && counterInput.parentElement) {
        counterInput.parentElement.classList.add("sigaa-ux-char-counter");
        counterInput.setAttribute("aria-label", "Caracteres restantes");
      }
    }

    // Botões do rodapé do formulário
    const tfoot = form.querySelector("table.formulario > tfoot");
    if (tfoot) {
      tfoot.querySelectorAll('input[type="submit"]').forEach((btn, idx) => {
        if (idx === 0 || /cadastrar/i.test(btn.value)) {
          btn.classList.add("sigaa-ux-btn-primary");
        } else {
          btn.classList.add("sigaa-ux-btn-secondary");
        }
      });
    }
  }

  // Nota de campos obrigatórios
  const requiredNote = safeQuery("#conteudo > div.obrigatorio");
  if (requiredNote && !requiredNote.querySelector(".sigaa-ux-required-icon")) {
    const text = (requiredNote.textContent || "").replace(/\s+/g, " ").trim();
    requiredNote.classList.add("sigaa-ux-required-note");
    requiredNote.textContent = "";
    requiredNote.append(makeIcon("info", "sigaa-ux-required-icon"), document.createTextNode(text));
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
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
