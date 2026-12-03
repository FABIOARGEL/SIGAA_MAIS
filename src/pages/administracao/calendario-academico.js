/* SIGAA MAIS — Administração · Consulta de Calendário Acadêmico
   (/sigaa/administracao/calendario_academico/consulta.jsf)
   Enriquece cabeçalho, painel de usuário, legenda, lista de calendários por período
   e link de retorno preservando JSF e jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const listForm =
    document.querySelector('form#form[action*="/administracao/calendario_academico/consulta.jsf"]') ||
    document.querySelector('form[action*="/administracao/calendario_academico/consulta.jsf"]:not(#form_menu_discente)');
  const viewForm =
    document.querySelector('form#form[action*="/administracao/calendario_academico/view.jsf"]') ||
    document.querySelector('form[action*="/administracao/calendario_academico/view.jsf"]:not(#form_menu_discente)');
  const form = listForm || viewForm;
  const isTargetPage =
    (window.location.pathname.includes("/administracao/calendario_academico/consulta.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/administracao/calendario_academico/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-calendario-academico-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-calendario-academico-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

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
    if (title) {
      title.querySelectorAll("span").forEach((span) => {
        span.textContent = span.textContent.replace(/\s*-\s*$/, "").trim();
      });
    }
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
      tools.querySelectorAll("style").forEach((s) => s.remove());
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
    const period = userInfo.querySelector(".periodo-atual");
    if (period) {
      period.classList.add("sigaa-ux-semester");
      period.querySelectorAll("br").forEach((br) => br.remove());
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        modulos: "app",
        "caixa-postal": "mail",
        chamado: "info",
        menus: "graduation",
        "dados-pessoais": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) return;
        item.classList.add("sigaa-ux-user-action");
        link.classList.add("sigaa-ux-user-action-link");
        const iconKey =
          Object.keys(quickIcons).find((cls) => item.classList.contains(cls)) || "file";
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(iconKey, "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", clean(link.textContent));
      });
    }
  }

  // ── 3. Breadcrumb, Legenda e Tabela de Calendários ─────────────────────────
  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) breadcrumb.classList.add("sigaa-ux-breadcrumb");

  if (listForm) {
    listForm.classList.add("sigaa-ux-cal-list-form");

    const legend = safeQuery(".infoAltRem", listForm);
    if (legend) {
      legend.classList.add("sigaa-ux-legend");
      const img = legend.querySelector('img[src*="view.gif"]');
      if (img) {
        const wrap = document.createElement("span");
        wrap.className = "sigaa-ux-legend-item";
        wrap.append(makeIcon("find", "sigaa-ux-legend-icon"));
        img.replaceWith(wrap);
        const next = wrap.nextSibling;
        if (next && next.nodeType === Node.TEXT_NODE) {
          wrap.append(document.createTextNode(clean(next.textContent).replace(/^:\s*/, "")));
          next.remove();
        }
      }
    }

    listForm.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      table.querySelectorAll("tr:not(.secao)").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length < 2) return;

        let actionLink = null;
        cells[1].querySelectorAll('a img[src*="view.gif"]').forEach((img) => {
          const parent = img.parentElement;
          if (!parent || parent.tagName !== "A") return;
          actionLink = parent;
          const titleText = parent.getAttribute("title") || "Visualizar Calendário Acadêmico";
          parent.classList.add("sigaa-ux-action-icon-link");
          parent.setAttribute("aria-label", titleText);
          img.replaceWith(makeIcon("find", "sigaa-ux-action-svg"));
        });

        const titleCell = cells[0];
        if (titleCell && actionLink && !titleCell.querySelector(".sigaa-ux-title-link")) {
          const text = clean(titleCell.textContent);
          if (text) {
            const link = document.createElement("a");
            link.href = "#";
            link.className = "sigaa-ux-title-link";
            link.textContent = text;
            link.addEventListener("click", (event) => {
              event.preventDefault();
              actionLink.click();
            });
            titleCell.replaceChildren(link);
          }
        }
      });
    });
  }

  if (viewForm) {
    viewForm.classList.add("sigaa-ux-cal-view-form");
    viewForm.querySelectorAll("table.visualizacao, table.visualizacao th[width]").forEach((el) => {
      el.removeAttribute("width");
    });
    viewForm.querySelectorAll("table.visualizacao td:not(.subFormulario)").forEach((td) => {
      if (/^n[ãa]o\s+defini?do$/i.test(clean(td.textContent))) {
        td.classList.add("sigaa-ux-cal-undefined");
      }
    });
  }

  // ── 4. Retorno ao Portal do Discente, Voltar e Rodapé ─────────────────────
  document.querySelectorAll('#conteudo center a[href*="history.go"]').forEach((link) => {
    const center = link.closest("center");
    if (center) center.classList.add("sigaa-ux-back-bar");
    link.classList.add("sigaa-ux-back-link");
    link.textContent = clean(link.textContent).replace(/^<<\s*/, "");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });
  document.querySelectorAll('a[href*="verPortalDiscente.do"]').forEach((link) => {
    if (link.closest("#cabecalho") || link.closest("#conteudo")) return;
    const bar = link.parentElement;
    if (bar) bar.classList.add("sigaa-ux-back-bar");
    link.classList.add("sigaa-ux-back-link");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });

  addClass(safeQuery("#rodape"), "sigaa-ux-footer");
})();
