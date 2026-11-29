/* SIGAA MAIS — Ensino · Consulta Geral de Turmas
   (/sigaa/ensino/turma/busca_turma.jsf)
   Enriquece cabeçalho, painel de usuário, menu acadêmico, formulário de busca,
   legenda, tabela de turmas, menu de opções e modal PainelTurma preservando JSF/A4J/Prototype. */

(() => {
  "use strict";

  const form =
    document.querySelector('form#form[action*="/ensino/turma/busca_turma.jsf"]') ||
    document.querySelector('form[action*="/ensino/turma/busca_turma.jsf"]:not(#form_menu_discente)');
  const isTargetPage =
    window.location.pathname.includes("/ensino/turma/busca_turma.jsf") ||
    Boolean(form);

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-ensino-turmas-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-ensino-turmas-active");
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
      const secondCell = tr.querySelector("td:nth-child(2)");

      if (checkbox && secondCell && secondCell.hasAttribute("colspan")) {
        tr.classList.add("sigaa-ux-checkbox-row");
        const label = secondCell.querySelector("label");
        if (label && checkbox.id) label.setAttribute("for", checkbox.id);
        return;
      }

      tr.classList.add("sigaa-ux-filter-row");
      const label = secondCell ? secondCell.querySelector("label") : null;
      if (checkbox && label && checkbox.id) {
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
              inp.setAttribute("aria-label", /periodo/i.test(inp.id || inp.name) ? "Período" : "Ano");
            }
          });
        } else if (inputs[0] && labelText && !inputs[0].getAttribute("aria-label")) {
          inputs[0].setAttribute("aria-label", labelText);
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

    // ── 4. Legenda e Tabela de Turmas ────────────────────────────────────────
    form.querySelectorAll(".infoAltRem").forEach((legend) => {
      legend.classList.add("sigaa-ux-legend");
      const img = legend.querySelector("img");
      const text = clean(legend.textContent).replace(/^:\s*/, "");
      if (img && text) {
        legend.textContent = "";
        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        const label = document.createElement("span");
        label.textContent = text;
        item.append(makeIcon("more", "sigaa-ux-legend-icon"), label);
        legend.appendChild(item);
      }
    });

    const turmasTable = form.querySelector("table#lista-turmas");
    if (turmasTable) {
      if (!turmasTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        turmasTable.parentNode.insertBefore(wrapper, turmasTable);
        wrapper.appendChild(turmasTable);
      }

      const headers = Array.from(turmasTable.querySelectorAll("thead th")).map((th) =>
        clean(th.textContent)
      );
      headers[1] = headers[1] || "Turma";

      turmasTable.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.classList.contains("destaque") || (row.id && row.id.startsWith("trOpcoes"))) {
          return;
        }

        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        cells.forEach((cell, idx) => {
          const menuImg = cell.querySelector('img[onclick*="exibirOpcoes"]');
          if (menuImg) {
            cell.classList.add("sigaa-ux-action-cell");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sigaa-ux-action-icon-link";
            btn.setAttribute("aria-label", menuImg.getAttribute("title") || "Visualizar menu");
            btn.setAttribute("title", menuImg.getAttribute("title") || "Visualizar menu");
            btn.setAttribute("onclick", menuImg.getAttribute("onclick") || "");
            btn.appendChild(makeIcon("more", "sigaa-ux-action-svg"));
            menuImg.replaceWith(btn);
            return;
          }

          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }

          if (idx === 1) {
            const turmaLink = cell.querySelector("a");
            if (turmaLink) turmaLink.classList.add("sigaa-ux-turma-link");
          } else if (idx === 5) {
            const statusText = clean(cell.textContent);
            if (statusText && !cell.querySelector(".sigaa-ux-status-badge")) {
              const badge = document.createElement("span");
              let variant = "sigaa-ux-status-badge--warn";
              if (/aberta/i.test(statusText)) variant = "sigaa-ux-status-badge--open";
              else if (/consolidada/i.test(statusText)) variant = "sigaa-ux-status-badge--closed";
              badge.className = `sigaa-ux-status-badge ${variant}`;
              badge.textContent = statusText;
              cell.textContent = "";
              cell.appendChild(badge);
            }
          }
        });
      });
    }
  }

  // ── 5. Retorno ao Portal do Discente, Rodapé e Modal PainelTurma ───────────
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

  const enhanceModal = () => {
    const modal = document.getElementById("painel-detalhar");
    if (!modal) return;
    const closeBtn = modal.querySelector(".ydlg-close");
    if (closeBtn && !closeBtn.querySelector(".sigaa-ux-close-svg")) {
      closeBtn.textContent = "";
      closeBtn.setAttribute("aria-label", "Fechar modal");
      closeBtn.appendChild(makeIcon("close", "sigaa-ux-close-svg"));
    }
  };

  if (document.body) {
    const modalObserver = new MutationObserver(() => enhanceModal());
    modalObserver.observe(document.body, { childList: true, subtree: true });
    enhanceModal();
  }
})();
