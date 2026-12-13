/* SIGAA MAIS — Geral · Consulta Geral de Unidades Acadêmicas
   (/sigaa/geral/unidade/busca_geral.jsf)
   Enriquece cabeçalho, painel de usuário, menu acadêmico, formulário de busca,
   legenda, tabela de unidades e link de retorno preservando JSF/JSCookMenu. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const searchForm =
    document.querySelector('form#formBuscaUnidade[action*="/geral/unidade/busca_geral.jsf"]') ||
    document.querySelector('form[action*="/geral/unidade/busca_geral.jsf"]:not(#form_menu_discente)');
  const detailForm =
    document.querySelector('form[action*="/geral/unidade/resumo.jsf"]:not(#form_menu_discente)');
  const form = searchForm || detailForm;
  const isTargetPage =
    Boolean(form) ||
    ((window.location.pathname.includes("/geral/unidade/busca_geral.jsf") ||
      window.location.pathname.includes("/geral/unidade/resumo.jsf")) &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-unidades-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-unidades-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Menu acadêmico, Breadcrumb e Formulário de Busca ───────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX?.MenuObserver?.initObserver) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    window.SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) breadcrumb.classList.add("sigaa-ux-breadcrumb");

  if (searchForm) {
    searchForm.classList.add("sigaa-ux-search-form");

    const checkNome = searchForm.querySelector("#checkNome");
    const paramNome = searchForm.querySelector("#paramNome");
    const checkTipo = searchForm.querySelector("#checkTipo");
    const tipoSelect = searchForm.querySelector("#tipo");
    const checkAtivo = searchForm.querySelector("#checkAtivo");

    if (checkNome && !checkNome.getAttribute("aria-label")) {
      checkNome.setAttribute("aria-label", "Buscar por nome da unidade");
    }
    if (paramNome) {
      if (!paramNome.getAttribute("aria-label")) paramNome.setAttribute("aria-label", "Nome da unidade");
      if (!paramNome.getAttribute("placeholder")) paramNome.setAttribute("placeholder", "Digite o nome da unidade...");
    }
    if (checkTipo && !checkTipo.getAttribute("aria-label")) {
      checkTipo.setAttribute("aria-label", "Buscar por tipo de unidade");
    }
    if (tipoSelect && !tipoSelect.getAttribute("aria-label")) {
      tipoSelect.setAttribute("aria-label", "Tipo de unidade acadêmica");
    }
    if (checkAtivo && !checkAtivo.getAttribute("aria-label")) {
      checkAtivo.setAttribute("aria-label", "Filtrar por situação ativa");
    }

    const bindRowLabel = (input, targetId) => {
      if (!input || !targetId) return;
      const th = input.closest("tr")?.querySelector("th");
      if (!th || th.querySelector("label")) return;
      const text = clean(th.textContent);
      if (!text) return;
      const label = document.createElement("label");
      label.setAttribute("for", targetId);
      label.textContent = text;
      th.replaceChildren(label);
    };
    bindRowLabel(paramNome, "paramNome");
    bindRowLabel(tipoSelect, "tipo");
    bindRowLabel(checkAtivo, "checkAtivo");

    searchForm.querySelectorAll("table.formulario table").forEach((nested) => {
      nested.classList.add("sigaa-ux-inline-radio-table");
    });

    searchForm.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn");
      if (/buscar/i.test(btn.value) || btn.id === "btnBuscar") {
        btn.classList.add("sigaa-ux-btn--primary");
      } else {
        btn.classList.add("sigaa-ux-btn--secondary");
      }
    });
  }

  if (detailForm) {
    detailForm.classList.add("sigaa-ux-detail-form");
    detailForm.querySelectorAll("table.formulario td[width]").forEach((td) => {
      td.removeAttribute("width");
    });
  }

  // ── 4. Legenda com SVG e Tabela de Resultados ─────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.classList.add("sigaa-ux-legend");
    legend.querySelectorAll("br").forEach((br) => br.remove());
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

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th, thead td")).map((cell) =>
      clean(cell.textContent)
    );

    const mobileCards = document.createElement("div");
    mobileCards.className = "sigaa-ux-mobile-cards";
    mobileCards.setAttribute("aria-label", "Lista de unidades acadêmicas");

    table.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }

      let rowActionLink = null;
      cells.forEach((cell, idx) => {
        const label = headers[idx] || (cell.querySelector("a") ? "Ação" : "");
        if (label && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", label);
        }

        cell.querySelectorAll('a img[src*="view.gif"]').forEach((img) => {
          const parent = img.parentElement;
          if (!parent || parent.tagName !== "A") return;
          rowActionLink = parent;
          const titleText = img.getAttribute("title") || img.getAttribute("alt") || "Detalhar Unidade Acadêmica";
          parent.classList.add("sigaa-ux-action-icon-link");
          parent.setAttribute("aria-label", titleText);
          parent.setAttribute("title", titleText);
          img.replaceWith(makeIcon("find", "sigaa-ux-action-svg"));
        });
      });

      const codigoText = clean(cells[0]?.textContent);
      const unidadeText = clean(cells[1]?.textContent);
      const siglaText = clean(cells[2]?.textContent);
      const tipoText = clean(cells[3]?.textContent);

      const unidadeCell = cells[1];
      if (unidadeCell && rowActionLink && !unidadeCell.querySelector(".sigaa-ux-title-link")) {
        if (unidadeText) {
          const link = document.createElement("a");
          link.href = "#";
          link.className = "sigaa-ux-title-link";
          link.textContent = unidadeText;
          link.addEventListener("click", (event) => {
            event.preventDefault();
            rowActionLink.click();
          });
          unidadeCell.replaceChildren(link);
        }
      }

      if (unidadeText) {
        const card = document.createElement("article");
        card.className = "sigaa-ux-unidade-card";

        if (tipoText) {
          const pill = document.createElement("span");
          pill.className = "sigaa-ux-unidade-pill";
          pill.append(makeIcon("graduation", "sigaa-ux-unidade-pill-icon"));
          const pillText = document.createElement("span");
          pillText.textContent = tipoText;
          pill.appendChild(pillText);
          card.appendChild(pill);
        }

        const titleEl = document.createElement("h3");
        titleEl.className = "sigaa-ux-unidade-title";
        titleEl.textContent = unidadeText;
        card.appendChild(titleEl);

        const stats = document.createElement("div");
        stats.className = "sigaa-ux-unidade-stats";

        const makeStat = (label, value) => {
          const box = document.createElement("div");
          box.className = "sigaa-ux-unidade-stat";
          const lbl = document.createElement("span");
          lbl.className = "sigaa-ux-unidade-stat-label";
          lbl.textContent = label;
          const val = document.createElement("span");
          val.className = "sigaa-ux-unidade-stat-value";
          val.textContent = value || "—";
          box.append(lbl, val);
          return box;
        };

        stats.append(makeStat("Código", codigoText), makeStat("Sigla", siglaText));
        card.appendChild(stats);

        if (rowActionLink) {
          const actionBtn = document.createElement("button");
          actionBtn.type = "button";
          actionBtn.className = "sigaa-ux-unidade-action";
          actionBtn.setAttribute("aria-label", `Ver detalhes de ${unidadeText}`);
          actionBtn.append(makeIcon("find", "sigaa-ux-unidade-action-icon"));
          const btnText = document.createElement("span");
          btnText.textContent = "Ver detalhes";
          actionBtn.appendChild(btnText);
          actionBtn.addEventListener("click", () => rowActionLink.click());
          card.appendChild(actionBtn);
        }

        mobileCards.appendChild(card);
      }
    });

    if (mobileCards.children.length && table.parentNode) {
      table.parentNode.appendChild(mobileCards);
    }
  });

  // ── 5. Retorno ao Portal do Discente, Voltar, Rodapé e Navegação Mobile ───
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

  if (window.SigaaUX?.MobileNav?.init) {
    window.SigaaUX.MobileNav.init();
  }
})();
