/* SIGAA MAIS — Geral · Consulta Geral de Componentes Curriculares
   (/sigaa/geral/componente_curricular/busca_geral.jsf)
   Enriquece cabeçalho, painel de usuário, menu acadêmico, formulário de busca,
   tabela de resultados e retorno preservando JSF, JSCookMenu e Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form =
    document.querySelector('form#formBusca[action*="/geral/componente_curricular/busca_geral.jsf"]') ||
    document.querySelector('form[action*="/geral/componente_curricular/busca_geral.jsf"]:not(#form_menu_discente)');
  const isTargetPage =
    Boolean(form) ||
    (window.location.pathname.includes("/geral/componente_curricular/busca_geral.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-componentes-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-componentes-active");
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

  // ── 3. Menu acadêmico, Breadcrumb e Formulário de Busca ───────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX?.MenuObserver?.initObserver) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    window.SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) {
    breadcrumb.classList.add("sigaa-ux-breadcrumb");
  }

  if (form) {
    form.classList.add("sigaa-ux-search-form");

    const table = form.querySelector("table.formulario");
    if (table) table.removeAttribute("width");

    form.querySelectorAll("table.formulario tbody > tr").forEach((tr) => {
      const checkbox = tr.querySelector('td:first-child input[type="checkbox"]');
      const label = tr.querySelector("td:nth-child(2) label");
      if (checkbox && label && checkbox.id) {
        label.setAttribute("for", checkbox.id);
      }

      // Garante aria-label nos controles que não têm <label for> próprio
      const control = tr.querySelector('td:nth-child(3) select, td:nth-child(3) input[type="text"]');
      if (control && label && !control.getAttribute("aria-label")) {
        const labelText = clean(label.textContent).replace(/:$/, "");
        if (labelText) control.setAttribute("aria-label", labelText);
      }

      if (tr.id === "linhaPeriodoEquivalencia") {
        tr.classList.add("sigaa-ux-period-row");
      }
      tr.classList.add(checkbox ? "sigaa-ux-filter-row" : "sigaa-ux-select-row");
    });

    // Substitui ícones legados de calendário pelo seletor nativo padrão
    form.querySelectorAll('img[src*="calendar.gif"]').forEach((img) => {
      const btn = document.createElement("span");
      btn.className = "sigaa-ux-inline-icon-btn";
      btn.setAttribute("role", "button");
      btn.setAttribute("tabindex", "0");
      btn.setAttribute("aria-label", "Abrir calendário");
      let textInput = null;
      let prev = img.previousElementSibling;
      while (prev) {
        if (prev.matches && prev.matches('input[type="text"]')) {
          textInput = prev;
          break;
        }
        prev = prev.previousElementSibling;
      }
      if (!textInput) {
        textInput = img.closest("td")?.querySelector('input[type="text"]') || null;
      }
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          btn.click();
        }
      });
      btn.appendChild(makeIcon("calendar", "sigaa-ux-inline-svg"));
      img.replaceWith(btn);
      if (textInput && SigaaUX.DOM.attachNativeDatePicker) {
        SigaaUX.DOM.attachNativeDatePicker(btn, textInput);
      }
    });

    form.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      const help = document.createElement("span");
      help.className = "sigaa-ux-inline-help";
      help.setAttribute("aria-label", "Ajuda sobre período de equivalência");
      const over = img.getAttribute("onmouseover") || img.getAttribute("onMouseOver");
      const out = img.getAttribute("onmouseout") || img.getAttribute("onMouseOut");
      if (over) help.setAttribute("onmouseover", over);
      if (out) help.setAttribute("onmouseout", out);
      help.appendChild(makeIcon("info", "sigaa-ux-inline-svg"));
      img.replaceWith(help);
    });

    form.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn");
      if (/buscar/i.test(btn.value) || btn.classList.contains("btn-primary")) {
        btn.classList.add("sigaa-ux-btn--primary");
      } else {
        btn.classList.add("sigaa-ux-btn--secondary");
      }
    });
  }

  // ── 4. Tabela de resultados (quando exibida após busca) ────────────────────
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) => clean(th.textContent));

    table.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }
      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
        cell.querySelectorAll("a img, input[type='image']").forEach((img) => {
          const parent = img.parentElement;
          if (!parent || parent.tagName !== "A") return;
          const titleText = img.getAttribute("title") || img.getAttribute("alt") || "Visualizar";
          parent.classList.add("sigaa-ux-action-icon-link");
          parent.setAttribute("aria-label", titleText);
          parent.setAttribute("title", titleText);
          img.replaceWith(makeIcon("find", "sigaa-ux-action-svg"));
        });
      });
    });
  });

  // ── 5. Retorno ao Portal do Discente e rodapé ──────────────────────────────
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
