/* SIGAA MAIS — Ensino · Inscrever na Atividade de Campo
   (/sigaa/ensino/inscricao_atividade_campo/filtro_atividade.jsf)
   Enriquece cabeçalho, painel de usuário, formulário de busca, ícones de calendário
   SVG, tabela de atividades e link de retorno preservando JSF e PopUpCalendar. */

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
    document.querySelector('form#formulario[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"]') ||
    document.querySelector('form[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"]#formulario');
  const isTargetPage =
    (window.location.pathname.includes("/ensino/inscricao_atividade_campo/filtro_atividade.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"]:not(#form_menu_discente)'));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-atividade-campo-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-atividade-campo-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, safeQueryAll, addClass, debounce } = SigaaUX.DOM;
  const { makeIcon, makeSvg } = SigaaUX.Icons;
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

  // ── 3. Breadcrumb, Descrição e Formulário de Busca ─────────────────────────
  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) breadcrumb.classList.add("sigaa-ux-breadcrumb");

  addClass(safeQuery("#conteudo .descricaoOperacao"), "sigaa-ux-info-box");

  if (searchForm) {
    searchForm.classList.add("sigaa-ux-search-form");

    const titleCheckbox = safeQuery("#formulario\\:filtroTitulo", searchForm);
    const titleInput = safeQuery('input[type="text"][name*="j_id"]', searchForm);
    const periodCheckbox = safeQuery("#formulario\\:periodo", searchForm);
    const startInput = safeQuery("#formulario\\:Data_de_Inicio_do_Periodo_da_Atividade", searchForm);
    const endInput = safeQuery("#formulario\\:Data_de_Fim_do_Periodo_da_Atividade", searchForm);
    const turmaCheckbox = safeQuery("#formulario\\:turma", searchForm);
    const turmaSelect = safeQuery("select", searchForm);
    const publicoCheckbox = safeQuery("#formulario\\:checkfiltroPublicoGeral", searchForm);
    const abertasCheckbox = safeQuery("#formulario\\:checkfiltroApenasInscricoesAbertas", searchForm);

    const bindCheckboxLabel = (checkbox) => {
      if (!checkbox || !checkbox.id) return;
      const row = checkbox.closest("tr");
      if (!row) return;
      const labelCell = row.children[1];
      if (!labelCell || labelCell.querySelector("label")) return;
      const text = clean(labelCell.textContent);
      if (!text) return;
      const label = document.createElement("label");
      label.setAttribute("for", checkbox.id);
      label.className = "sigaa-ux-field-label";
      label.textContent = text;
      labelCell.textContent = "";
      labelCell.appendChild(label);
    };

    [titleCheckbox, periodCheckbox, turmaCheckbox, publicoCheckbox, abertasCheckbox].forEach(
      bindCheckboxLabel
    );

    if (titleCheckbox && !titleCheckbox.getAttribute("aria-label")) {
      titleCheckbox.setAttribute("aria-label", "Filtrar por título da atividade");
    }
    if (titleInput) {
      if (!titleInput.getAttribute("aria-label")) titleInput.setAttribute("aria-label", "Título da atividade");
      if (!titleInput.getAttribute("placeholder")) titleInput.setAttribute("placeholder", "Digite o título da atividade...");
    }
    if (periodCheckbox && !periodCheckbox.getAttribute("aria-label")) {
      periodCheckbox.setAttribute("aria-label", "Filtrar por período da atividade");
    }
    if (startInput && !startInput.getAttribute("aria-label")) {
      startInput.setAttribute("aria-label", "Data de início do período");
      startInput.setAttribute("placeholder", "dd/mm/aaaa");
    }
    if (endInput && !endInput.getAttribute("aria-label")) {
      endInput.setAttribute("aria-label", "Data de fim do período");
      endInput.setAttribute("placeholder", "dd/mm/aaaa");
    }
    if (turmaCheckbox && !turmaCheckbox.getAttribute("aria-label")) {
      turmaCheckbox.setAttribute("aria-label", "Filtrar por turma envolvida");
    }
    if (turmaSelect) {
      turmaSelect.style.width = "";
      if (!turmaSelect.getAttribute("aria-label")) {
        turmaSelect.setAttribute("aria-label", "Turma envolvida");
      }
    }
    if (publicoCheckbox && !publicoCheckbox.getAttribute("aria-label")) {
      publicoCheckbox.setAttribute("aria-label", "Atividades de Campo para o Público Geral");
    }
    if (abertasCheckbox && !abertasCheckbox.getAttribute("aria-label")) {
      abertasCheckbox.setAttribute("aria-label", "Atividades de Campo com Inscrições abertas");
    }

    // Organiza período e substitui calendar.gif por botões SVG acessíveis
    if (startInput && endInput) {
      const periodCell = startInput.closest("td");
      if (periodCell && !periodCell.querySelector(".sigaa-ux-date-range")) {
        const range = document.createElement("div");
        range.className = "sigaa-ux-date-range";

        const startField = document.createElement("span");
        startField.className = "sigaa-ux-date-field";
        const endField = document.createElement("span");
        endField.className = "sigaa-ux-date-field";
        const sep = document.createElement("span");
        sep.className = "sigaa-ux-date-sep";
        sep.textContent = "até";

        const calImgs = safeQueryAll('img[src*="calendar.gif"]', periodCell);
        const startImg = calImgs[0];
        const endImg = calImgs[1];

        const makeDateBtn = (img, label, targetInput) => {
          if (!img) return null;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sigaa-ux-date-btn";
          btn.setAttribute("aria-label", label);
          btn.setAttribute("title", label);
          btn.appendChild(makeIcon("calendar", "sigaa-ux-date-icon"));
          if (targetInput && SigaaUX.DOM.attachNativeDatePicker) {
            SigaaUX.DOM.attachNativeDatePicker(btn, targetInput);
          }
          return btn;
        };

        const startBtn = makeDateBtn(startImg, "Abrir calendário para data inicial", startInput);
        const endBtn = makeDateBtn(endImg, "Abrir calendário para data final", endInput);
        const startSpan = safeQuery('[id$="Data_de_Inicio_do_Periodo_da_AtividadeSpan"]', periodCell);
        const endSpan = safeQuery('[id$="Data_de_Fim_do_Periodo_da_AtividadeSpan"]', periodCell);

        startField.append(startInput);
        if (startSpan) startField.append(startSpan);
        if (startBtn) startField.append(startBtn);

        endField.append(endInput);
        if (endSpan) endField.append(endSpan);
        if (endBtn) endField.append(endBtn);

        if (startImg) startImg.remove();
        if (endImg) endImg.remove();
        Array.from(periodCell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && /at[ée]/i.test(node.textContent)) {
            node.remove();
          }
        });

        range.append(startField, sep, endField);
        periodCell.prepend(range);
      }
    }

    searchForm.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn");
      if (/buscar/i.test(btn.value) || btn.classList.contains("btn-primary")) {
        btn.classList.add("sigaa-ux-btn--primary");
      } else {
        btn.classList.add("sigaa-ux-btn--secondary");
      }
    });
  }

  // ── 4. Tabela de Atividades e Estado Vazio ─────────────────────────────────
  const resolveActionIcon = (img, link) => {
    const src = (img.getAttribute("src") || "").toLowerCase();
    const label = clean(link?.getAttribute("title") || img.getAttribute("title") || img.getAttribute("alt") || "").toLowerCase();
    if (src.includes("view") || src.includes("buscar") || label.includes("visualizar") || label.includes("detalhe")) return "research";
    if (src.includes("delete") || label.includes("excluir") || label.includes("cancelar")) return "trash";
    if (src.includes("seta") || src.includes("avancar") || label.includes("inscrever")) return "chevron";
    if (src.includes("report") || label.includes("relat")) return "file";
    return "check";
  };

  safeQueryAll(".infoAltRem img").forEach((img) => {
    if (img.dataset.sigaaUxSvgReplaced === "1") return;
    img.dataset.sigaaUxSvgReplaced = "1";
    const iconKey = resolveActionIcon(img, null);
    img.style.display = "none";
    img.after(makeIcon(iconKey, "sigaa-ux-legend-icon"));
  });

  safeQueryAll('form[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"]:not(#formulario):not(#form_menu_discente)').forEach((resForm) => {
    resForm.classList.add("sigaa-ux-results-form");
    resForm.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const emptyP = table.querySelector("p.vazio");
      if (emptyP && !emptyP.closest(".sigaa-ux-empty-state")) {
        const emptyBox = document.createElement("div");
        emptyBox.className = "sigaa-ux-empty-state";
        const icon = makeIcon("calendar", "sigaa-ux-empty-icon");
        emptyP.parentNode.insertBefore(emptyBox, emptyP);
        emptyBox.append(icon, emptyP);
      }

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) => clean(th.textContent));
      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.querySelector("p.vazio, .sigaa-ux-empty-state")) {
          row.classList.add("sigaa-ux-empty-row");
          return;
        }
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        cells.forEach((td, idx) => {
          if (!td.hasAttribute("data-label") && headers[idx]) {
            td.setAttribute("data-label", headers[idx]);
          } else if (!td.hasAttribute("data-label") && td.classList.contains("colIcone")) {
            td.setAttribute("data-label", "Ações");
          }
        });

        row.querySelectorAll(".colIcone a, td a").forEach((link) => {
          const img = link.querySelector("img");
          if (!img || img.dataset.sigaaUxSvgReplaced === "1") return;
          img.dataset.sigaaUxSvgReplaced = "1";
          const actionLabel = clean(link.getAttribute("title") || img.getAttribute("title") || img.getAttribute("alt") || "Abrir");
          link.classList.add("sigaa-ux-view-action");
          if (!link.getAttribute("aria-label")) link.setAttribute("aria-label", actionLabel);
          if (!link.getAttribute("title")) link.setAttribute("title", actionLabel);
          img.style.display = "none";
          link.prepend(makeIcon(resolveActionIcon(img, link), "sigaa-ux-action-icon"));
        });

        const primaryAction = row.querySelector(".colIcone a.sigaa-ux-view-action") || row.querySelector("a.sigaa-ux-view-action");
        const titleCell = cells[0];
        if (primaryAction && titleCell && !titleCell.querySelector("a, button, .sigaa-ux-title-link")) {
          const titleText = clean(titleCell.textContent);
          if (titleText) {
            const titleBtn = document.createElement("button");
            titleBtn.type = "button";
            titleBtn.className = "sigaa-ux-title-link";
            titleBtn.textContent = titleText;
            titleBtn.addEventListener("click", () => primaryAction.click());
            titleCell.textContent = "";
            titleCell.appendChild(titleBtn);
          }
        }
      });
    });
  });

  // ── 5. Ícones SVG no calendário popup MyFaces ──────────────────────────────
  function enhanceCalendarPopup() {
    document.querySelectorAll(".jscalendar-DB-div-style .jscalendar-DB-title-background-style img").forEach((img) => {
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
      img.after(makeSvg(iconName, "sigaa-ux-cal-nav-svg"));
    });
  }

  enhanceCalendarPopup();
  const calObserver = new MutationObserver(debounce(enhanceCalendarPopup, 40));
  calObserver.observe(document.body, { childList: true, subtree: true });

  // ── 6. Retorno ao Portal do Discente e Rodapé ──────────────────────────────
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
