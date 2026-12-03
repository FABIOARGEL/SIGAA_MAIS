/* SIGAA MAIS — Ensino · Consulta Geral de Turmas
   (/sigaa/ensino/turma/busca_turma.jsf)
   Enriquece cabeçalho, painel de usuário, menu acadêmico, formulário de busca,
   legenda, tabela de turmas, menu de opções e modal PainelTurma preservando JSF/A4J/Prototype. */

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
    document.querySelector('form#form[action*="/ensino/turma/busca_turma.jsf"]') ||
    document.querySelector('form[action*="/ensino/turma/busca_turma.jsf"]:not(#form_menu_discente)');
  const isTargetPage =
    Boolean(form) ||
    (window.location.pathname.includes("/ensino/turma/busca_turma.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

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
    const searchTable = form.querySelector("table.formulario");
    if (turmasTable && searchTable && !form.querySelector(".sigaa-ux-filter-toggle")) {
      const filterWrap = document.createElement("div");
      filterWrap.id = "sigaa-ux-turmas-filters";
      filterWrap.className = "sigaa-ux-filter-collapse";
      filterWrap.hidden = true;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sigaa-ux-filter-toggle";
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-controls", filterWrap.id);

      const left = document.createElement("span");
      left.className = "sigaa-ux-filter-toggle-left";
      left.append(
        makeIcon("research", "sigaa-ux-filter-toggle-icon"),
        document.createTextNode("Filtros de pesquisa")
      );
      const right = document.createElement("span");
      right.className = "sigaa-ux-filter-toggle-right";
      const hint = document.createElement("span");
      hint.className = "sigaa-ux-filter-toggle-hint";
      hint.textContent = "Mostrar filtros";
      right.append(hint, makeIcon("chevronDown", "sigaa-ux-filter-toggle-chevron"));

      toggleBtn.append(left, right);
      toggleBtn.addEventListener("click", () => {
        const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
        toggleBtn.setAttribute("aria-expanded", String(!expanded));
        filterWrap.hidden = expanded;
        hint.textContent = expanded ? "Mostrar filtros" : "Ocultar filtros";
      });

      searchTable.parentNode.insertBefore(toggleBtn, searchTable);
      searchTable.parentNode.insertBefore(filterWrap, searchTable);
      filterWrap.appendChild(searchTable);
    }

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
          if (headers[idx] && !clean(cell.textContent) && !cell.querySelector("a, button, img, svg")) {
            cell.textContent = "—";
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

      // Cards mobile compactos (espelham a tabela sem alterar o desktop)
      if (!turmasTable.parentNode.querySelector(".sigaa-ux-mobile-cards")) {
        const cardsWrap = document.createElement("div");
        cardsWrap.className = "sigaa-ux-mobile-cards";
        cardsWrap.setAttribute("aria-label", "Lista de turmas encontradas");

        let currentComp = { code: "", title: "" };
        let cardIdx = 0;

        Array.from(turmasTable.querySelectorAll("tbody > tr")).forEach((row) => {
          if (row.classList.contains("destaque")) {
            const raw = clean(row.textContent).replace(/\s*\([^)]*\)\s*$/, "");
            const parts = raw.split(/\s+-\s+/);
            currentComp = {
              code: parts.length > 1 ? clean(parts[0]) : "",
              title: parts.length > 1 ? clean(parts.slice(1).join(" - ")) : raw
            };
            return;
          }
          if (row.id && row.id.startsWith("trOpcoes")) return;
          const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
          if (cells.length < 9) return;

          cardIdx += 1;
          const card = document.createElement("article");
          card.className = "sigaa-ux-turma-card";

          const anoPeriodo = clean(cells[0].textContent);
          const turmaLink = cells[1].querySelector("a");
          const turmaText = clean(cells[1].textContent);
          const docenteText = clean(cells[2].textContent).replace(/\s*\((\d+h)\)\s*$/i, " · $1");
          const tipoText = clean(cells[3].textContent);
          const modalidadeText = clean(cells[4].textContent);
          const statusBadge = cells[5].querySelector(".sigaa-ux-status-badge");
          const statusText = clean(cells[5].textContent);
          const horarioText = clean(cells[6].textContent);
          const localText = clean(cells[7].textContent);
          const matCapText = clean(cells[8].textContent);
          const actionBtn = cells[9]?.querySelector("button.sigaa-ux-action-icon-link");
          const opcoesRow = row.nextElementSibling && row.nextElementSibling.id?.startsWith("trOpcoes")
            ? row.nextElementSibling
            : null;

          // 1. Topo: código + turma + status
          const top = document.createElement("div");
          top.className = "sigaa-ux-turma-card-top";
          const badges = document.createElement("div");
          badges.className = "sigaa-ux-turma-card-badges";
          if (currentComp.code) {
            const codeEl = document.createElement("span");
            codeEl.className = "sigaa-ux-turma-card-code";
            codeEl.textContent = currentComp.code;
            badges.appendChild(codeEl);
          }
          const turmaBtn = document.createElement("button");
          turmaBtn.type = "button";
          turmaBtn.className = "sigaa-ux-turma-card-turma";
          turmaBtn.textContent = turmaText;
          if (turmaLink) {
            turmaBtn.setAttribute("title", turmaLink.getAttribute("title") || "Ver detalhes dessa turma");
            turmaBtn.addEventListener("click", () => turmaLink.click());
          }
          badges.appendChild(turmaBtn);
          top.appendChild(badges);

          const statusEl = document.createElement("span");
          statusEl.className = statusBadge ? statusBadge.className : "sigaa-ux-status-badge";
          statusEl.classList.add("sigaa-ux-turma-card-status");
          statusEl.appendChild(
            makeIcon(/consolidada/i.test(statusText) ? "check" : "clock", "sigaa-ux-turma-card-status-icon")
          );
          const statusTxtNode = document.createElement("span");
          statusTxtNode.textContent = statusText;
          statusEl.appendChild(statusTxtNode);
          top.appendChild(statusEl);
          card.appendChild(top);

          // 2. Título e docente
          const titleEl = document.createElement("h3");
          titleEl.className = "sigaa-ux-turma-card-title";
          titleEl.textContent = currentComp.title || turmaText;
          card.appendChild(titleEl);

          if (docenteText && docenteText !== "—") {
            const teacherEl = document.createElement("p");
            teacherEl.className = "sigaa-ux-turma-card-teacher";
            teacherEl.textContent = docenteText;
            card.appendChild(teacherEl);
          }

          // 3. Faixa resumida (modalidade · local | mat./cap.)
          const meta = document.createElement("div");
          meta.className = "sigaa-ux-turma-card-meta";
          const metaLeft = document.createElement("span");
          metaLeft.className = "sigaa-ux-turma-card-meta-item";
          metaLeft.append(
            makeIcon("globe", "sigaa-ux-turma-card-meta-icon"),
            document.createTextNode([modalidadeText, localText].filter((v) => v && v !== "—").join(" · "))
          );
          const metaRight = document.createElement("span");
          metaRight.className = "sigaa-ux-turma-card-meta-item sigaa-ux-turma-card-meta-right";
          metaRight.append(
            makeIcon("users", "sigaa-ux-turma-card-meta-icon"),
            document.createTextNode(matCapText)
          );
          meta.append(metaLeft, metaRight);
          card.appendChild(meta);

          // 4. Rodapé: Mais detalhes + botão ...
          const detailsId = `sigaa-ux-turma-details-${cardIdx}`;
          const detailsEl = document.createElement("div");
          detailsEl.id = detailsId;
          detailsEl.className = "sigaa-ux-turma-card-details";
          detailsEl.hidden = true;
          [
            ["Ano/Período", anoPeriodo],
            ["Tipo", tipoText],
            ["Horário", horarioText]
          ].forEach(([lbl, val]) => {
            if (!val) return;
            const dRow = document.createElement("div");
            dRow.className = "sigaa-ux-turma-card-detail-row";
            const dLbl = document.createElement("span");
            dLbl.textContent = lbl;
            const dVal = document.createElement("span");
            dVal.textContent = val;
            dRow.append(dLbl, dVal);
            detailsEl.appendChild(dRow);
          });

          const footer = document.createElement("div");
          footer.className = "sigaa-ux-turma-card-footer";

          const detailsBtn = document.createElement("button");
          detailsBtn.type = "button";
          detailsBtn.className = "sigaa-ux-turma-card-details-btn";
          detailsBtn.setAttribute("aria-expanded", "false");
          detailsBtn.setAttribute("aria-controls", detailsId);
          detailsBtn.append(
            document.createTextNode("Mais detalhes"),
            makeIcon("chevronDown", "sigaa-ux-turma-card-chevron")
          );
          detailsBtn.addEventListener("click", () => {
            const expanded = detailsBtn.getAttribute("aria-expanded") === "true";
            detailsBtn.setAttribute("aria-expanded", String(!expanded));
            detailsEl.hidden = expanded;
          });
          footer.appendChild(detailsBtn);

          let actionsBox = null;
          if (opcoesRow) {
            actionsBox = document.createElement("div");
            actionsBox.className = "sigaa-ux-turma-card-actions";
            actionsBox.hidden = true;
            opcoesRow.querySelectorAll("ul.listaOpcoes a").forEach((origLink) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sigaa-ux-turma-card-action-btn";
              btn.textContent = clean(origLink.textContent);
              btn.addEventListener("click", () => origLink.click());
              actionsBox.appendChild(btn);
            });
          }

          if (actionBtn) {
            const menuBtn = document.createElement("button");
            menuBtn.type = "button";
            menuBtn.className = "sigaa-ux-turma-card-menu-btn";
            menuBtn.setAttribute("aria-label", actionBtn.getAttribute("aria-label") || "Visualizar menu");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.appendChild(makeIcon("more", "sigaa-ux-action-svg"));
            menuBtn.addEventListener("click", () => {
              if (!actionsBox) {
                actionBtn.click();
                return;
              }
              const expanded = menuBtn.getAttribute("aria-expanded") === "true";
              menuBtn.setAttribute("aria-expanded", String(!expanded));
              actionsBox.hidden = expanded;
            });
            footer.appendChild(menuBtn);
          }

          card.append(footer, detailsEl);
          if (actionsBox) card.appendChild(actionsBox);
          cardsWrap.appendChild(card);
        });

        turmasTable.parentNode.appendChild(cardsWrap);
      }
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
