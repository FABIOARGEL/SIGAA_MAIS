/* SIGAA MAIS — NEE / CAENE · Entrar em Contato
   Enriquece cabeçalho, painel de usuário, formulário de contato com a CAENE,
   suporte responsivo ao TinyMCE, upload de arquivo e retorno ao portal,
   preservando integralmente JSF, multipart/form-data e handlers legados. */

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
    'form[action*="/nee/solicitacaoApoioNee/form_contato.jsf"]'
  );
  const isNeeContato =
    (window.location.pathname.includes("/nee/solicitacaoApoioNee/form_contato.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isNeeContato) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-nee-contato-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-nee-contato-active");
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

  // ── 4. Formulário de contato com a CAENE ───────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-nee-contato-form");

    const outerTable = form.querySelector(":scope > table.formulario");
    if (outerTable) outerTable.classList.add("sigaa-ux-nee-outer-table");

    const subTable = form.querySelector("table.subFormulario");
    if (subTable) {
      subTable.classList.add("sigaa-ux-nee-contato-card");

      const caption = subTable.querySelector(":scope > caption");
      if (caption && !caption.querySelector(".sigaa-ux-nee-caption-icon")) {
        caption.prepend(makeIcon("mceMail", "sigaa-ux-nee-caption-icon"));
      }

      subTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
        const labelCell = cells[0];
        const fieldCell = cells[1];
        if (!labelCell || !fieldCell) return;

        labelCell.classList.add("sigaa-ux-nee-field-label");
        fieldCell.classList.add("sigaa-ux-nee-field-control");

        const labelText = labelCell.textContent.replace(/:\s*$/, "").trim();
        const isRequired = labelCell.classList.contains("obrigatorio");
        if (isRequired && !labelCell.querySelector(".sigaa-ux-required-mark")) {
          const mark = document.createElement("span");
          mark.className = "sigaa-ux-required-mark";
          mark.setAttribute("aria-hidden", "true");
          mark.textContent = "*";
          labelCell.appendChild(mark);
        }

        fieldCell.querySelectorAll("input[type='text'], textarea, input[type='file']").forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
          if (isRequired) {
            control.setAttribute("aria-required", "true");
          }
        });
      });

      const submitBtn = subTable.querySelector('tfoot input[id*="btnCadastrar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = subTable.querySelector('tfoot input[id*="btnCancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }

    const reqLegend = form.querySelector(":scope > div.obrigatorio");
    if (reqLegend) {
      reqLegend.classList.add("sigaa-ux-required-legend");
      if (!reqLegend.querySelector(".sigaa-ux-required-mark")) {
        const mark = document.createElement("span");
        mark.className = "sigaa-ux-required-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "*";
        reqLegend.prepend(mark);
      }
    }

    // ── 4b. Modernização do TinyMCE (ícones SVG + tema do iframe) ────────────
    const syncEditorIframeTheme = () => {
      const theme = document.documentElement.getAttribute("data-sigaa-ux-theme") || "light";
      const bg = theme === "high-contrast" ? "#000000" : theme === "dark" ? "#2b2d31" : "#ffffff";
      const fg = theme === "high-contrast" ? "#ffffff" : theme === "dark" ? "#f2f3f5" : "#1c1c1c";
      form.querySelectorAll(".mceIframeContainer iframe").forEach((iframe) => {
        try {
          const doc = iframe.contentDocument;
          if (!doc || !doc.body) return;
          doc.body.style.backgroundColor = bg;
          doc.body.style.color = fg;
          doc.body.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
          doc.body.style.fontSize = "13px";
          doc.body.style.lineHeight = "1.55";
          doc.body.style.padding = "10px 12px";
        } catch (_) {
          // Ignora caso o iframe ainda esteja inicializando
        }
      });
    };

    const decorateEditor = () => {
      if (!form.querySelector(".mceLayout")) return;
      if (window.SigaaUX && window.SigaaUX.AvaForms && typeof window.SigaaUX.AvaForms.decorateTinyMce === "function") {
        window.SigaaUX.AvaForms.decorateTinyMce(form);
      }
      syncEditorIframeTheme();
      form.querySelectorAll(".mceIframeContainer iframe").forEach((iframe) => {
        if (iframe.dataset.sigaaUxThemeBound === "1") return;
        iframe.dataset.sigaaUxThemeBound = "1";
        iframe.addEventListener("load", syncEditorIframeTheme);
      });
    };

    decorateEditor();
    const editorObserver = new MutationObserver(() => {
      decorateEditor();
    });
    editorObserver.observe(form, { childList: true, subtree: true });

    const themeObserver = new MutationObserver(() => {
      syncEditorIframeTheme();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-sigaa-ux-theme"]
    });

    window.setTimeout(decorateEditor, 250);
    window.setTimeout(decorateEditor, 900);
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

  addClass(safeQuery("#rodape"), "sigaa-ux-nee-footer");
})();
