/* SIGAA MAIS — Avaliação Institucional
   Cobre lista.jsf, lista_anterior.jsf, relatorios/departamento.jsf e
   observacoes_turma_discente.jsf. Preserva JSF/MyFaces. */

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
    'form[action*="/avaliacao/calendario/lista.jsf"], ' +
    'form[action*="/avaliacao/calendario/lista_anterior.jsf"], ' +
    'form[action*="/avaliacao/relatorios/departamento.jsf"], ' +
    'form[action*="/avaliacao/observacoes_turma_discente.jsf"]'
  );
  const path = window.location.pathname;
  const isTargetPage =
    path.includes("/avaliacao/calendario/lista") ||
    path.includes("/avaliacao/relatorios/departamento.jsf") ||
    path.includes("/avaliacao/observacoes_turma_discente.jsf") ||
    Boolean(form);
  const action = form ? form.getAttribute("action") || "" : "";
  const isPrevious = /lista_anterior\.jsf/.test(action);
  const isFilterForm =
    /\/avaliacao\/(relatorios\/departamento|observacoes_turma_discente)\.jsf/.test(action) ||
    path.includes("/avaliacao/relatorios/departamento.jsf") ||
    path.includes("/avaliacao/observacoes_turma_discente.jsf");

  if (!isTargetPage || !form) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-avaliacao-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-avaliacao-active");
  if (isFilterForm) {
    document.body.classList.add("sigaa-ux-avaliacao-relatorio");
  }
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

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
  const quickList = userMenu && userMenu.querySelector("ul");
  if (userMenu && quickList) {
    userMenu.classList.add("sigaa-ux-user-actions");
    quickList.setAttribute("aria-label", "Ações rápidas do usuário");
    const quickIcons = {
      "módulos": "app",
      "cx. postal": "mail",
      "abrir chamado": "clipboard",
      "menu discente": "graduation",
      "alterar senha": "shield"
    };
    quickList.querySelectorAll(":scope > li").forEach((item) => {
      item.classList.add("sigaa-ux-user-action");
      const link = item.querySelector("a");
      if (!link) return;
      link.classList.add("sigaa-ux-user-action-link");
      const label = clean(link.textContent);
      const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
      if (!link.querySelector(".sigaa-ux-user-action-icon")) {
        link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
      }
      link.setAttribute("aria-label", label);
    });
  }

  // ── 3. Formulário, descrição, legenda e tabela ─────────────────────────────
  form.classList.add("sigaa-ux-avaliacao-form");
  form.querySelectorAll(":scope > br").forEach((br) => br.remove());

  const note = document.querySelector("#conteudo .descricaoOperacao");
  if (note) note.classList.add("sigaa-ux-operation-note");

  const legend = form.querySelector(".infoAltRem");
  if (legend) {
    legend.classList.add("sigaa-ux-legend");
    legend.querySelectorAll("br").forEach((br) => br.remove());
    const arrowImg = legend.querySelector('img[src*="seta.gif"]');
    if (arrowImg) arrowImg.replaceWith(makeIcon("clipboardCheck", "sigaa-ux-legend-icon"));
  }

  const table = form.querySelector("table.formulario");
  if (table) {
    table.removeAttribute("width");
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headCells = Array.from(table.querySelectorAll("thead td, thead th"));
    const headers = headCells.map((cell) => clean(cell.textContent));
    headCells.forEach((cell) => cell.removeAttribute("width"));

    const body = table.querySelector("tbody");
    const rows = body ? Array.from(body.querySelectorAll(":scope > tr")) : [];

    rows.forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      cells.forEach((cell, idx) => {
        const label = headers[idx] || (idx === cells.length - 1 ? "Ação" : "");
        if (label && !cell.getAttribute("data-label")) cell.setAttribute("data-label", label);

        const actionLink = cell.querySelector('a img[src*="seta.gif"]')?.closest("a");
        if (actionLink) {
          const img = actionLink.querySelector('img[src*="seta.gif"]');
          actionLink.classList.add("sigaa-ux-view-action");
          const fallback = isPrevious ? "Rever Avaliação Institucional" : "Preencher Avaliação Institucional";
          actionLink.setAttribute("aria-label", actionLink.title || fallback);
          if (!actionLink.title) actionLink.title = fallback;
          if (img) img.replaceWith(makeIcon("clipboardCheck", "sigaa-ux-action-icon"));
        }
      });
    });

    // Formulário de filtros (Relatório por Departamento / Observações dos Docentes)
    if (isFilterForm) {
      rows.forEach((row) => {
        const th = row.querySelector("th");
        const control = row.querySelector("select, input, textarea");
        if (th) th.removeAttribute("width");

        if (th && control) {
          if (control.id && !th.querySelector("label")) {
            const labelEl = document.createElement("label");
            labelEl.htmlFor = control.id;
            while (th.firstChild) labelEl.appendChild(th.firstChild);
            th.appendChild(labelEl);
          }
          if (th.classList.contains("required")) {
            control.setAttribute("aria-required", "true");
            const target = th.querySelector("label") || th;
            if (!target.querySelector(".sigaa-ux-required-mark")) {
              const mark = document.createElement("span");
              mark.className = "sigaa-ux-required-mark";
              mark.setAttribute("aria-hidden", "true");
              mark.textContent = "*";
              target.appendChild(mark);
            }
          }
        }
      });

      const submitBtn = table.querySelector('tfoot input[id$="botaoRelatorio"], tfoot input[id$="consultar"]');
      const cancelBtn = table.querySelector('tfoot input[id$="botaoCancelar"], tfoot input[id$="cancelar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");

      form.querySelectorAll('img[src*="required.gif"]').forEach((reqImg) => {
        const container = reqImg.parentElement;
        if (container) {
          container.removeAttribute("align");
          container.classList.add("sigaa-ux-required-legend");
        }
        const mark = document.createElement("span");
        mark.className = "sigaa-ux-required-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "*";
        reqImg.replaceWith(mark);
      });

      form.querySelectorAll(".obrigatorio").forEach((el) => {
        el.style.whiteSpace = "normal";
        el.classList.add("sigaa-ux-required-legend");
        if (!el.querySelector(".sigaa-ux-required-mark")) {
          const mark = document.createElement("span");
          mark.className = "sigaa-ux-required-mark";
          mark.setAttribute("aria-hidden", "true");
          mark.textContent = "*";
          el.prepend(mark);
        }
      });
    }

    // Estado vazio: nenhuma avaliação disponível
    if (!isFilterForm && body && rows.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = headers.length || 6;
      td.className = "sigaa-ux-empty-cell";
      const state = document.createElement("div");
      state.className = "sigaa-ux-empty-state";
      state.setAttribute("role", "status");
      state.append(makeIcon("clipboardCheck"));
      const text = document.createElement("span");
      text.textContent = isPrevious
        ? "Nenhuma avaliação institucional realizada para rever."
        : "Nenhuma avaliação institucional disponível para preenchimento.";
      state.append(text);
      td.append(state);
      tr.append(td);
      body.append(tr);
    }
  }

  // ── 4. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-avaliacao-footer");
})();
