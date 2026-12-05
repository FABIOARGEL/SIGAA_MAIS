/* SIGAA MAIS — Biblioteca · Emitir Histórico de Empréstimos
   Enriquece cabeçalho, painel de usuário, cartão de identificação, período de datas e ações
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces/Calendar). */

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
    'form[action*="/biblioteca/circulacao/emiteHistoricoEmprestimos.jsf"]'
  );
  const isEmitirHistoricoPage =
    (window.location.pathname.includes("/biblioteca/circulacao/emiteHistoricoEmprestimos.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isEmitirHistoricoPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-historico-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-historico-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
  const { makeIcon, makeSvg } = SigaaUX.Icons;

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

  // ── 4. Observação (.descricaoOperacao) ─────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Observação sobre emissão de histórico");
    const firstP = notice.querySelector("p");
    if (firstP && !notice.querySelector(".sigaa-ux-notice-icon")) {
      firstP.prepend(makeIcon("info", "sigaa-ux-notice-icon"));
    }
  }

  // ── 5. Cartão do usuário e formulário de período ───────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-historico-form");

    const profileTable = form.querySelector("table.tabelaRelatorio");
    if (profileTable) {
      profileTable.classList.add("sigaa-ux-profile-card");
      const outerCells = profileTable.querySelectorAll(":scope > tbody > tr > td");
      if (outerCells[0]) outerCells[0].classList.add("sigaa-ux-profile-photo-cell");
      if (outerCells[1]) {
        outerCells[1].classList.add("sigaa-ux-profile-data-cell");
        outerCells[1].querySelectorAll("td").forEach((td) => {
          if (
            !(td.textContent || "").replace(/\u00a0/g, "").trim() &&
            !td.querySelector("input, select, a, button, img, svg")
          ) {
            td.dataset.empty = "true";
          }
        });
      }
      const photo = profileTable.querySelector("img");
      if (photo && !photo.getAttribute("alt")) {
        photo.setAttribute("alt", "Foto do discente");
      }
    }

    const periodTable = form.querySelector("table.formulario");
    if (periodTable) {
      periodTable.querySelectorAll("tbody tr").forEach((row) => {
        const ths = Array.from(row.querySelectorAll(":scope > th"));
        const tds = Array.from(row.querySelectorAll(":scope > td"));
        tds.forEach((td, idx) => {
          const input = td.querySelector('input[type="text"]');
          const calImg = td.querySelector('img[src*="calendar.gif"]');
          const th = ths[idx];
          const label = th
            ? (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim()
            : "";

          if (input && label && !input.getAttribute("aria-label")) {
            input.setAttribute("aria-label", label);
          }
          if (calImg && input) {
            calImg.classList.add("sigaa-ux-calendar-trigger");
            if (!td.querySelector(".sigaa-ux-cal-wrap")) {
              const calWrap = document.createElement("span");
              calWrap.className = "sigaa-ux-cal-wrap";

              const calBtn = document.createElement("button");
              calBtn.type = "button";
              calBtn.className = "sigaa-ux-calendar-btn";
              calBtn.setAttribute("aria-label", `Selecionar ${label || "data"}`);
              calBtn.setAttribute("title", `Selecionar ${label || "data"}`);
              calBtn.appendChild(makeSvg("calendar", "sigaa-ux-calendar-svg"));

              calImg.parentNode.insertBefore(calWrap, calImg);
              calWrap.appendChild(calBtn);
              calWrap.appendChild(calImg);
              if (SigaaUX.DOM.attachNativeDatePicker) {
                SigaaUX.DOM.attachNativeDatePicker(calWrap, input, calImg);
              }
            }
          }
          if (input && !td.querySelector(".sigaa-ux-date-field")) {
            const wrap = document.createElement("div");
            wrap.className = "sigaa-ux-date-field";
            const nodes = Array.from(td.childNodes);
            td.appendChild(wrap);
            nodes.forEach((n) => wrap.appendChild(n));
          }
        });
      });

      periodTable.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        const val = (btn.value || "").trim().toLowerCase();
        if (val.includes("cancelar")) {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
        } else {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
        }
      });
    }
  }

  // ── 6. Ícones SVG no calendário popup MyFaces ──────────────────────────────
  function enhanceCalendarPopup() {
    document
      .querySelectorAll(
        ".jscalendar-DB-div-style .jscalendar-DB-title-background-style img, .jscalendar-DB-div-style .jscalendar-DB-title-style img, .jscalendar-DB-div-style img[src*='close']"
      )
      .forEach((img) => {
        if (img.dataset.sigaaUxSvgReplaced === "1") return;
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = null;
        if (src.includes("left")) iconName = "chevronLeft";
        else if (src.includes("right")) iconName = "chevronRight";
        else if (src.includes("drop")) iconName = "chevronDown";
        else if (src.includes("close")) iconName = "close";
        if (!iconName) return;

        img.dataset.sigaaUxSvgReplaced = "1";
        img.style.display = "none";
        const svg = makeSvg(iconName, "sigaa-ux-cal-nav-svg");
        if (iconName === "close") {
          svg.classList.add("sigaa-ux-cal-close-svg");
          const closeTrigger = img.closest("a, td, span") || img.parentElement;
          if (closeTrigger && !closeTrigger.getAttribute("aria-label")) {
            closeTrigger.setAttribute("aria-label", "Fechar calendário");
            closeTrigger.setAttribute("title", "Fechar calendário");
          }
        }
        img.after(svg);
      });
  }

  enhanceCalendarPopup();
  const calObserver = new MutationObserver(debounce(enhanceCalendarPopup, 40));
  calObserver.observe(document.body, { childList: true, subtree: true });

  // ── 7. Link de retorno ao Portal do Discente e rodapé ─────────────────────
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
