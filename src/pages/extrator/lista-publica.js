/* SIGAA MAIS — Extrator · Relatório de Carga Horária Docente
   Enriquece cabeçalho, painel de usuário, card explicativo, formulário de
   emissão com autocomplete RichFaces, seletor de período e retorno ao portal. */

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
    'form#form[action*="/extrator/lista_publica.jsf"], form[action*="/extrator/lista_publica.jsf"]'
  );
  const isExtratorLista =
    (window.location.pathname.includes("/extrator/lista_publica.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isExtratorLista) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extrator-lista-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extrator-lista-active");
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

  // ── 4. Card explicativo da operação ────────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice && !notice.querySelector(".sigaa-ux-notice-icon")) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    const body = document.createElement("div");
    body.className = "sigaa-ux-notice-body";
    while (notice.firstChild) {
      body.appendChild(notice.firstChild);
    }
    notice.append(makeIcon("chart", "sigaa-ux-notice-icon"), body);
  }

  // ── 5. Formulário de critérios do relatório ────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-extrator-form");

    const docenteInput = form.querySelector('input[id="form:nomeDocente"]');
    if (docenteInput) {
      docenteInput.setAttribute("aria-label", "Docente");
      docenteInput.setAttribute("placeholder", "Digite o nome do docente...");
    }

    const mesInicio = form.querySelector('select[id="form:selectMesInicio"]');
    const anoInicio = form.querySelector('input[id="form:inputAnoInicio"]');
    const mesFinal = form.querySelector('select[id="form:selectMesFinal"]');
    const anoFinal = form.querySelector('input[id="form:inputAnoFinal"]');

    if (mesInicio) mesInicio.setAttribute("aria-label", "Mês inicial");
    if (anoInicio) anoInicio.setAttribute("aria-label", "Ano inicial");
    if (mesFinal) mesFinal.setAttribute("aria-label", "Mês final");
    if (anoFinal) anoFinal.setAttribute("aria-label", "Ano final");

    if (mesInicio && anoInicio && mesFinal && anoFinal && !mesInicio.closest(".sigaa-ux-period-range")) {
      const periodCell = mesInicio.closest("td");
      if (periodCell) {
        const range = document.createElement("div");
        range.className = "sigaa-ux-period-range";

        const startBound = document.createElement("div");
        startBound.className = "sigaa-ux-period-bound";
        startBound.append(mesInicio, document.createTextNode("/"), anoInicio);

        const sep = document.createElement("span");
        sep.className = "sigaa-ux-period-sep";
        sep.textContent = "até";

        const endBound = document.createElement("div");
        endBound.className = "sigaa-ux-period-bound";
        endBound.append(mesFinal, document.createTextNode("/"), anoFinal);

        range.append(startBound, sep, endBound);
        periodCell.textContent = "";
        periodCell.appendChild(range);
      }
    }

    const submitBtn = form.querySelector('tfoot input[id="form:btnGerar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

    const cancelBtn = form.querySelector('tfoot input[id="form:btnCancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");

    form.querySelectorAll('center:has(img[src*="required.gif"])').forEach((center) => {
      const textEl = center.querySelector(".fontePequena");
      const text = (textEl?.textContent || center.textContent || "").replace(/\s+/g, " ").trim();
      center.classList.add("sigaa-ux-required-note");
      center.textContent = "";
      center.append(makeIcon("info", "sigaa-ux-required-icon"), document.createTextNode(text));
    });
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

  addClass(safeQuery("#rodape"), "sigaa-ux-extrator-footer");
})();
