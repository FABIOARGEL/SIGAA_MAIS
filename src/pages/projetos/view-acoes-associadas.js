/* SIGAA MAIS — Projetos · Visualização da Ação Acadêmica Integrada
   Enriquece cabeçalho, painel de usuário, card de projeto e subtabelas
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces). */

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
    'form[action*="/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf"]'
  );
  const isAcoesView =
    (window.location.pathname.includes("/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isAcoesView) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-acoes-view-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-acoes-view-active");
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

  // ── 3. Formulário de visualização e subtabelas ─────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-acoes-form");

    // Normaliza colspans legados (6/7/2 em linha única) para 3 colunas consistentes
    form.querySelectorAll(":scope > table.formulario > tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1) {
        cells[0].setAttribute("colspan", "3");
      }
    });

    const equipeTable = form.querySelector('table[id$=":tbEquipe"]');
    if (equipeTable) equipeTable.classList.add("sigaa-ux-equipe-table");

    const cronograma = document.getElementById("cronograma");
    if (cronograma && cronograma.parentElement) {
      cronograma.parentElement.classList.add("sigaa-ux-cronograma-scroll");
    }

    form.querySelectorAll("table.listagem:not(#cronograma), .sigaa-ux-equipe-table").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
    });

    // Substitui ícones das legendas (.infoAltRem) e links de ação (report.png, view.gif)
    form.querySelectorAll(".infoAltRem img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      const iconName = src.includes("report") ? "file" : "research";
      img.replaceWith(makeIcon(iconName, "sigaa-ux-legend-icon"));
    });

    form.querySelectorAll("table.listagem a:has(img)").forEach((link) => {
      const img = link.querySelector("img");
      if (!img) return;
      const src = img.getAttribute("src") || "";
      const iconName = src.includes("report") ? "file" : "research";
      const label = link.getAttribute("title") || (iconName === "file" ? "Visualizar Plano de Trabalho" : "Visualizar Arquivo");
      link.classList.add("sigaa-ux-view-action");
      link.setAttribute("title", label);
      link.setAttribute("aria-label", label);
      img.replaceWith(makeIcon(iconName, "sigaa-ux-view-icon"));
    });
  }

  // ── 4. Link de retorno e Rodapé ────────────────────────────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.parentElement.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-acoes-footer");
})();
