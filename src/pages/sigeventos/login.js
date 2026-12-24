/* SIGAA MAIS — SIGEventos · Tela de Login
   Enriquecimento não destrutivo da tela PrimeFaces / JSF do SIGEventos.
   Preserva forms, ViewState, PrimeFaces.ab e mojarra.jsfcljs originais. */

(() => {
  "use strict";

  const isSigeventosLogin =
    window.location.hostname.includes("sigeventos") ||
    Boolean(document.querySelector('form#formLogin[action*="/sigeventos/login.xhtml"]'));

  if (!isSigeventosLogin) return;
  if (!document.body || !document.body.classList.contains("sigaa-ux-active")) return;
  if (document.body.classList.contains("sigaa-ux-sigeventos-login-active")) return;

  const { safeQuery } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  const content = safeQuery("#conteudo");
  const formLogin = safeQuery("#formLogin", content);
  if (!content || !formLogin) return;

  document.body.classList.add("sigaa-ux-sigeventos-login-active");

  // ── 1. Seletor de idioma (#formLocale) no cabeçalho ────────────────────────
  const headerTools = safeQuery("#info-sistema .sigaa-ux-header-tools");
  const formLocale = safeQuery("#formLocale");
  if (headerTools && formLocale && !formLocale.classList.contains("sigaa-ux-locale-form")) {
    formLocale.classList.add("sigaa-ux-locale-form");
    formLocale.setAttribute("aria-label", "Idioma");

    const localeMap = [
      { id: "formLocale:linkChangeLocalePortugues", label: "Português (Brasil)", code: "PT" },
      { id: "formLocale:linkChangeLocaleEnglish", label: "English", code: "EN" },
      { id: "formLocale:linkChangeLocaleEspanol", label: "Español", code: "ES" }
    ];

    localeMap.forEach(({ id, label, code }) => {
      const link = document.getElementById(id);
      if (!link) return;
      link.classList.add("sigaa-ux-locale-btn");
      link.setAttribute("aria-label", label);
      link.setAttribute("title", label);
      const img = link.querySelector("img");
      if (img) img.remove();
      if (!link.querySelector(".sigaa-ux-locale-code")) {
        const span = document.createElement("span");
        span.className = "sigaa-ux-locale-code";
        span.textContent = code;
        link.appendChild(span);
      }
    });

    const a11yTools = headerTools.querySelector(".sigaa-ux-accessibility-tools");
    if (a11yTools) {
      headerTools.insertBefore(formLocale, a11yTools);
    } else {
      headerTools.prepend(formLocale);
    }
  }

  // ── 2. Mensagens PrimeFaces (#mensagem) ────────────────────────────────────
  const messageBox = safeQuery("#mensagem");
  if (messageBox) {
    messageBox.classList.add("sigaa-ux-sigeventos-messages");
    if (messageBox.parentElement !== content) {
      content.prepend(messageBox);
    }
  }

  // ── 3. Cartões de sistemas institucionais (.ui-g > .painel) ────────────────
  const systemIconByName = {
    sigaa: "sigaa",
    sipac: "sipac",
    sigrh: "sigrh",
    siged: "siged",
    "sigeleição": "sigeleicao",
    sigeleicao: "sigeleicao",
    sigeventos: "sigeventos",
    sigadmin: "sigadmin",
    saad: "saad"
  };

  const systemCards = Array.from(content.querySelectorAll(".painel"));
  if (systemCards.length) {
    const systemsGrid = systemCards[0].closest(".ui-g");
    if (systemsGrid) {
      systemsGrid.classList.add("sigaa-ux-systems-grid");
    }

    systemCards.forEach((card) => {
      const col = card.parentElement;
      if (col) col.classList.add("sigaa-ux-systems-grid-item");

      card.removeAttribute("style");
      card.classList.add("sigaa-ux-system-card");

      const link = card.querySelector("a");
      if (!link || card.querySelector(".sigaa-ux-system-copy")) return;

      const title = link.textContent.trim();
      const subtitle = card.textContent.replace(title, "").replace(/\s+/g, " ").trim();
      const name = title.split(/\s+/)[0].toLowerCase();

      const copy = document.createElement("span");
      copy.className = "sigaa-ux-system-copy";

      const description = document.createElement("small");
      description.textContent = subtitle;

      link.classList.add("sigaa-ux-system-link");
      copy.append(link, description);

      card.replaceChildren(
        makeIcon(systemIconByName[name] || "sigaa", "sigaa-ux-system-icon"),
        copy
      );

      if (name === "sigeventos" || (link.getAttribute("href") || "").includes("sigeventos")) {
        card.classList.add("sistemaAtual");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  // ── 4. Enriquecimento do formulário PrimeFaces (#formLogin) ────────────────
  let isEnhancingForm = false;

  function enhanceLoginForm() {
    if (isEnhancingForm) return;
    const currentForm = safeQuery("#formLogin", content);
    if (!currentForm) return;

    isEnhancingForm = true;
    try {
      currentForm.classList.add("sigaa-ux-sigeventos-login-form");
      currentForm.setAttribute("autocomplete", "on");

      const outerGrid = currentForm.querySelector(":scope > .ui-g");
      if (outerGrid) {
        outerGrid.classList.add("sigaa-ux-sigeventos-login-wrap");
        Array.from(outerGrid.children).forEach((col) => {
          if (!col.querySelector("#pnlLogin") && !col.textContent.trim()) {
            col.classList.add("sigaa-ux-sigeventos-spacer");
          } else if (col.querySelector("#pnlLogin")) {
            col.classList.add("sigaa-ux-sigeventos-login-col");
          }
        });
      }

      const panel = safeQuery("#pnlLogin", currentForm);
      if (panel) {
        panel.classList.add("sigaa-ux-login-panel");
        panel.style.removeProperty("min-width");
        panel.style.removeProperty("margin-bottom");
      }

      const panelHeader = safeQuery("#pnlLogin_header", currentForm);
      if (panelHeader) panelHeader.classList.add("sigaa-ux-sigeventos-panel-header");

      const panelContent = safeQuery("#pnlLogin_content", currentForm);
      if (panelContent) {
        panelContent.classList.add("sigaa-ux-sigeventos-panel-body");

        Array.from(panelContent.querySelectorAll(":scope > .ui-g")).forEach((row) => {
          const labelCol = row.querySelector(":scope > .ui-md-4");
          const controlCol = row.querySelector(":scope > .ui-md-8");

          if (labelCol && controlCol) {
            row.classList.add("sigaa-ux-sigeventos-field-row");
            labelCol.classList.add("sigaa-ux-sigeventos-field-label");
            controlCol.classList.add("sigaa-ux-sigeventos-field-control");

            const input = controlCol.querySelector(
              'input[type="text"], input[type="password"], input[type="checkbox"]'
            );
            if (input && input.id && !labelCol.querySelector("label")) {
              const rawLabel = labelCol.textContent.replace(/:\s*$/, "").trim();
              if (rawLabel) {
                const labelEl = document.createElement("label");
                labelEl.htmlFor = input.id;
                labelEl.textContent = rawLabel;
                labelCol.replaceChildren(labelEl);
              }
            }

            if (input && input.type === "checkbox") {
              row.classList.add("sigaa-ux-sigeventos-checkbox-row");
            }
          } else if (row.querySelector('button[type="submit"], #logar3')) {
            row.classList.add("sigaa-ux-sigeventos-submit-row");
            row.removeAttribute("style");
          }
        });
      }

      const userInput = currentForm.querySelector('#login, input[name="login"], input[type="text"]');
      if (userInput) {
        userInput.setAttribute("autocomplete", "username");
        userInput.setAttribute("aria-required", "true");
        userInput.setAttribute("aria-label", "Usuário");
        userInput.setAttribute("spellcheck", "false");
        userInput.removeAttribute("size");
      }

      const passInput = currentForm.querySelector(
        '#senhaParticipante, #campoSenha input[type="password"], input[type="password"]'
      );
      if (passInput) {
        passInput.setAttribute("autocomplete", "current-password");
        passInput.setAttribute("aria-required", "true");
        passInput.setAttribute("aria-label", "Senha");
        passInput.removeAttribute("size");
      }

      const radioTable = safeQuery("#selectTipoUsuario", currentForm);
      if (radioTable) {
        radioTable.classList.add("sigaa-ux-sigeventos-radio-table");
        radioTable.querySelectorAll("td").forEach((cell) => {
          cell.classList.add("sigaa-ux-sigeventos-radio-option");
        });
      }

      const submitBtn = currentForm.querySelector('#logar3, button[type="submit"]');
      if (submitBtn) {
        submitBtn.classList.add("sigaa-ux-submit", "sigaa-ux-sigeventos-submit");
        const btnText = submitBtn.querySelector(".ui-button-text");
        if (btnText && btnText.textContent.trim() === "Entrar") {
          btnText.textContent = "Entrar no SIGEventos";
        }
      }
    } finally {
      isEnhancingForm = false;
    }
  }

  enhanceLoginForm();

  // Reaplica após atualizações AJAX do PrimeFaces (troca de vínculo / mostrar senha)
  const observer = new MutationObserver(() => {
    if (isEnhancingForm) return;
    const currentForm = safeQuery("#formLogin", content);
    if (!currentForm) return;
    const needsEnhance =
      !currentForm.classList.contains("sigaa-ux-sigeventos-login-form") ||
      Boolean(currentForm.querySelector('#campoSenha input:not([aria-label="Senha"])'));
    if (needsEnhance) {
      enhanceLoginForm();
    }
  });
  observer.observe(content, { childList: true, subtree: true });

  // ── 5. Cartões de cadastro, recuperação e ajuda (#formIniciarCadastroRecuperarSenha)
  const actionsForm = safeQuery("#formIniciarCadastroRecuperarSenha", content);
  if (actionsForm) {
    actionsForm.classList.add("sigaa-ux-sigeventos-actions-form");

    const actionGrids = Array.from(actionsForm.querySelectorAll(":scope > .ui-g"));
    const cardsContainer = document.createElement("div");
    cardsContainer.className = "sigaa-ux-sigeventos-actions-grid";

    const iconBySrc = (src) => {
      if (src.includes("novo_usuario")) return "userPlus";
      if (src.includes("alterar_senha")) return "key";
      return "helpCircle";
    };

    actionGrids.forEach((grid) => {
      grid.classList.add("sigaa-ux-sigeventos-legacy-grid");
      Array.from(grid.children).forEach((col) => {
        const link = col.querySelector("a");
        if (!link) return;

        const img = link.querySelector("img");
        const iconKey = iconBySrc(img ? img.getAttribute("src") || "" : "");

        const rawText = link.textContent.replace(/\s+/g, " ").trim();
        const noteText = col.textContent
          .replace(link.textContent, "")
          .replace(/\s+/g, " ")
          .trim();

        link.classList.add("sigaa-ux-sigeventos-action-link");
        link.replaceChildren(
          makeIcon(iconKey, "sigaa-ux-sigeventos-action-icon"),
          document.createTextNode(rawText)
        );

        const card = document.createElement("div");
        card.className = "sigaa-ux-sigeventos-action-card";
        card.appendChild(link);

        if (noteText) {
          const note = document.createElement("small");
          note.className = "sigaa-ux-sigeventos-action-note";
          note.textContent = noteText;
          card.appendChild(note);
        }

        cardsContainer.appendChild(card);
      });
    });

    if (cardsContainer.children.length) {
      actionGrids.forEach((grid) => {
        grid.hidden = true;
      });
      actionsForm.prepend(cardsContainer);
    }
  }

  // ── 6. Reordenação: login e ações logo após o aviso de segurança ───────────
  const warning = safeQuery(".sigaa-ux-warning", content);
  if (warning && formLogin.parentElement === content) {
    warning.after(formLogin);
    if (actionsForm && actionsForm.parentElement === content) {
      formLogin.after(actionsForm);
    }
  }

  // ── 7. Rodapé: acessibilidade no link de versão ────────────────────────────
  const versionLink = safeQuery('#rodape a[onclick*="versao"]');
  if (versionLink) {
    versionLink.removeAttribute("style");
    versionLink.classList.add("sigaa-ux-sigeventos-version-link");
    if (!versionLink.getAttribute("href")) {
      versionLink.setAttribute("role", "button");
      versionLink.setAttribute("tabindex", "0");
      versionLink.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          versionLink.click();
        }
      });
    }
  }
})();
