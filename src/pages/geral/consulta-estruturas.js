/* SIGAA MAIS — Geral · Consulta de Estrutura Curricular de Graduação
   (/sigaa/geral/estrutura_curricular/busca_geral.jsf e /sigaa/graduacao/curriculo/lista.jsf)
   Enriquece cabeçalho, painel de usuário, formulário de busca, legenda,
   tabela de resultados e barra de retorno preservando JSF, A4J, jsfcljs e Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container") ||
    document.querySelector("#conteudo table.visualizacao") ||
    document.querySelector('form#formulario[action*="/geral/estrutura_curricular/resumo.jsf"]') ||
    document.querySelector('form[action*="/ensino/inscricao_atividade_campo/"]') ||
    window.location.pathname.includes("/geral/estrutura_curricular/resumo.jsf")
  ) {
    return;
  }

  const form =
    document.querySelector('form[action*="/geral/estrutura_curricular/busca_geral.jsf"]:not(#form_menu_discente)') ||
    document.querySelector('form[action*="/graduacao/curriculo/lista.jsf"]:not(#form_menu_discente):has(table.formulario)') ||
    (document.querySelector("form#busca") && /estrutura\s+curricular/i.test(document.querySelector("#conteudo h2.tituloPagina, form#busca table.formulario caption")?.textContent || ""));
  const isTargetPage =
    Boolean(form) ||
    ((window.location.pathname.includes("/geral/estrutura_curricular/busca_geral.jsf") ||
      window.location.pathname.includes("/graduacao/curriculo/lista.jsf")) &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-estruturas-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-estruturas-active");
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

  // ── 3. Menu acadêmico (se presente), Breadcrumb e Formulário de Busca ──────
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
      const secondCell = tr.querySelector("td:nth-child(2)");

      // Linha "Buscar somente estruturas curriculares ativas" (colspan="2")
      if (checkbox && secondCell && secondCell.hasAttribute("colspan")) {
        tr.classList.add("sigaa-ux-only-active-row");
        const labelText = clean(secondCell.textContent);
        if (checkbox.id && labelText) {
          const label = document.createElement("label");
          label.setAttribute("for", checkbox.id);
          label.textContent = labelText;
          secondCell.textContent = "";
          secondCell.appendChild(label);
        }
        return;
      }

      tr.classList.add("sigaa-ux-filter-row");

      if (secondCell) {
        let label = secondCell.querySelector("label");
        if (!label && checkbox && checkbox.id) {
          const text = clean(secondCell.textContent);
          if (text) {
            label = document.createElement("label");
            label.setAttribute("for", checkbox.id);
            label.textContent = text;
            secondCell.textContent = "";
            secondCell.appendChild(label);
          }
        } else if (label && checkbox && checkbox.id) {
          label.setAttribute("for", checkbox.id);
        }

        const labelText = label ? clean(label.textContent).replace(/:$/, "") : "";
        const thirdCell = tr.querySelector("td:nth-child(3)");
        if (thirdCell) {
          const inputs = thirdCell.querySelectorAll('select, input[type="text"]');
          if (inputs.length > 1) {
            tr.classList.add("sigaa-ux-ano-periodo-row");
            inputs.forEach((inp) => {
              if (!inp.getAttribute("aria-label")) {
                const isPeriod = /periodo/i.test(inp.id || inp.name);
                inp.setAttribute("aria-label", isPeriod ? "Período" : "Ano");
              }
            });
          } else if (inputs[0] && labelText && !inputs[0].getAttribute("aria-label")) {
            inputs[0].setAttribute("aria-label", labelText);
          }
        }
      }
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

  // ── 4. Legenda (.infoAltRem) e Tabela de Resultados ────────────────────────
  const getActionIconKey = (src) => {
    if (src.includes("report")) return "fileText";
    if (src.includes("requisicoes")) return "clipboardCheck";
    return "find";
  };

  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    legend.classList.add("sigaa-ux-legend");
    const items = [];
    let currentIcon = null;

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        currentIcon = getActionIconKey(node.getAttribute("src") || "");
      } else if (node.nodeType === Node.TEXT_NODE && currentIcon) {
        const text = clean(node.textContent).replace(/^:\s*/, "");
        if (text) {
          items.push({ icon: currentIcon, text });
          currentIcon = null;
        }
      }
    });

    if (items.length > 0) {
      legend.textContent = "";
      items.forEach(({ icon, text }) => {
        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        const label = document.createElement("span");
        label.textContent = text;
        item.append(makeIcon(icon, "sigaa-ux-legend-icon"), label);
        legend.appendChild(item);
      });
    }
  });

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead td, thead th"))
      .map((cell) => clean(cell.textContent))
      .filter(Boolean);

    table.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }

      const viewLink = row.querySelector('a[id*="detalhar"], a[title="Detalhar"]');

      cells.forEach((cell, idx) => {
        const actionLinks = Array.from(cell.querySelectorAll("a"));
        const hasActionImg = actionLinks.some((a) => a.querySelector("img"));

        if (hasActionImg) {
          cell.classList.add("sigaa-ux-action-cell");
          actionLinks.forEach((link) => {
            const img = link.querySelector("img");
            if (!img) return;
            const src = img.getAttribute("src") || "";
            const iconKey = getActionIconKey(src);
            const titleText =
              link.getAttribute("title") || img.getAttribute("alt") || "Visualizar";
            link.classList.add("sigaa-ux-action-icon-link");
            link.setAttribute("aria-label", titleText);
            link.setAttribute("title", titleText);
            img.replaceWith(makeIcon(iconKey, "sigaa-ux-action-svg"));
          });
          return;
        }

        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }

        if (idx === 0) {
          const codeText = clean(cell.textContent);
          if (codeText && !cell.querySelector(".sigaa-ux-code-badge")) {
            const badge = document.createElement("span");
            badge.className = "sigaa-ux-code-badge";
            badge.textContent = codeText;
            cell.textContent = "";
            cell.appendChild(badge);
          }
        } else if (idx === 2 && viewLink) {
          cell.classList.add("sigaa-ux-title-cell");
          const titleText = clean(cell.textContent);
          if (titleText && !cell.querySelector(".sigaa-ux-title-link")) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = titleText;
            titleLink.setAttribute("aria-label", `Detalhar ${titleText}`);
            titleLink.addEventListener("click", (e) => {
              e.preventDefault();
              viewLink.click();
            });
            cell.textContent = "";
            cell.appendChild(titleLink);
          }
        } else if (idx === 3) {
          const statusText = clean(cell.textContent);
          if (statusText && !cell.querySelector(".sigaa-ux-status-badge")) {
            const badge = document.createElement("span");
            const isConsolidated = /consolidada/i.test(statusText);
            badge.className = `sigaa-ux-status-badge ${
              isConsolidated ? "sigaa-ux-status-badge--active" : "sigaa-ux-status-badge--pending"
            }`;
            badge.textContent = statusText;
            cell.textContent = "";
            cell.appendChild(badge);
          }
        }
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
