/* SIGAA MAIS — Estágio · Cadastro de Estágio
   Enriquece cabeçalho, painel de usuário, instruções, legenda SVG, tabelas de
   visualização (Concedente/Discente), formulário completo de pré-cadastro de estágio,
   grades de horário, calendários e retorno ao portal, preservando JSF/RichFaces/A4J. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const formCadastro = document.querySelector(
    'form#form[action*="/estagio/estagio/form.jsf"], form#formDados[action*="/estagio/estagio/form.jsf"], form[action*="/estagio/estagio/form.jsf"]'
  );
  const isCadastroEstagio =
    (window.location.pathname.includes("/estagio/estagio/form.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(formCadastro);

  if (!isCadastroEstagio) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-estagio-cadastro-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-estagio-cadastro-active");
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

  // ── 4. Instruções e Legenda SVG ────────────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend && !legend.classList.contains("sigaa-ux-action-legend")) {
    legend.classList.add("sigaa-ux-action-legend");
    legend.setAttribute("aria-label", "Legenda de ações");

    Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
      const src = (img.getAttribute("src") || "").toLowerCase();
      let iconName = "fileText";
      let iconClass = "sigaa-ux-legend-icon";

      if (src.includes("delete")) {
        iconName = "close";
        iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
      } else if (src.includes("comprovante")) {
        iconName = "clipboard";
      } else if (src.includes("download")) {
        iconName = "file";
      } else if (src.includes("report")) {
        iconName = "fileText";
      }

      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(iconName, iconClass));

      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(item, img);
      img.remove();

      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const cleanText = nextNode.textContent.replace(/^\s*:\s*/, "").trim();
        if (cleanText) {
          const textSpan = document.createElement("span");
          textSpan.textContent = cleanText;
          item.appendChild(textSpan);
        }
        nextNode.remove();
      }
    });
  }

  // ── 5. Enriquecimento idempotente dos formulários (suporta AJAX A4J) ───────
  function enhanceShiftGridMobileTabs(table, wrap) {
    if (table.dataset.sigaaUxTabsReady === "1") return;
    table.dataset.sigaaUxTabsReady = "1";

    const dayHeaders = Array.from(table.querySelectorAll("thead tr:first-child th")).slice(1);
    const dayNames = dayHeaders.length === 7
      ? dayHeaders.map((th) => (th.textContent || "").replace(/\s+/g, " ").trim())
      : ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

    const bodyRows = Array.from(table.querySelectorAll("tbody > tr"));
    bodyRows.forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TH" || el.tagName === "TD");
      if (cells.length < 15) return;
      cells[0].classList.add("sigaa-ux-shift-period-cell");
      for (let i = 1; i < cells.length; i += 1) {
        const dayIdx = Math.floor((i - 1) / 2);
        const isStart = (i - 1) % 2 === 0;
        const cell = cells[i];
        cell.dataset.day = String(dayIdx);
        cell.classList.add(isStart ? "sigaa-ux-shift-start-cell" : "sigaa-ux-shift-end-cell");
        const input = cell.querySelector('input[type="text"]');
        if (input && !input.getAttribute("placeholder")) {
          input.setAttribute("placeholder", isStart ? "Entrada" : "Saída");
        }
      }
    });

    const captionEl = table.querySelector(":scope > caption");
    const mobileHeader = document.createElement("div");
    mobileHeader.className = "sigaa-ux-shift-mobile-header";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = (captionEl ? captionEl.textContent : "Horário de Entrada e Saída")
      .replace(/\s+/g, " ")
      .trim();
    const reqSpan = document.createElement("span");
    reqSpan.className = "sigaa-ux-shift-req";
    reqSpan.textContent = " *";
    mobileHeader.append(titleSpan, reqSpan);

    const tabsBar = document.createElement("div");
    tabsBar.className = "sigaa-ux-shift-day-tabs";
    tabsBar.setAttribute("role", "tablist");
    tabsBar.setAttribute("aria-label", "Dias da semana para horário de entrada e saída");

    const setActiveDay = (dayIndex) => {
      table.dataset.activeDay = String(dayIndex);
      tabsBar.querySelectorAll(".sigaa-ux-shift-day-tab").forEach((btn, idx) => {
        const active = idx === dayIndex;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      table.querySelectorAll("tbody th[data-day], tbody td[data-day]").forEach((cell) => {
        if (cell.dataset.day === String(dayIndex)) {
          cell.dataset.dayActive = "1";
        } else {
          delete cell.dataset.dayActive;
        }
      });
    };

    dayNames.forEach((name, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-shift-day-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.textContent = name;
      btn.addEventListener("click", () => setActiveDay(idx));
      tabsBar.appendChild(btn);
    });

    wrap.insertBefore(mobileHeader, table);
    wrap.insertBefore(tabsBar, table);
    setActiveDay(0);
  }

  function resolveShiftPeriodLabel(startTime) {
    const hour = parseInt((startTime || "").split(":")[0], 10);
    if (!Number.isFinite(hour)) return "";
    if (hour < 12) return "Matutino";
    if (hour < 18) return "Vespertino";
    return "Noturno";
  }

  function buildMobileScheduleCards(table) {
    const container = document.createElement("div");
    container.className = "sigaa-ux-schedule-cards";

    const rows = Array.from(table.querySelectorAll("tr"));
    const headerRow = rows.find((r) => r.classList.contains("titulo")) || rows[0];
    const headerCells = headerRow
      ? Array.from(headerRow.children).map((c) => (c.textContent || "").replace(/\s+/g, " ").trim())
      : [];

    // Ordem visual Segunda -> Domingo (colunas da tabela: 1=Dom, 2=Seg, 3=Ter, 4=Qua, 5=Qui, 6=Sex, 7=Sab)
    const dayOrder = [
      { col: 2, label: "SEG" },
      { col: 3, label: "TER" },
      { col: 4, label: "QUA" },
      { col: 5, label: "QUI" },
      { col: 6, label: "SEX" },
      { col: 7, label: "SÁB" },
      { col: 1, label: "DOM" }
    ];

    const slotRows = rows.filter((r) => {
      if (r === headerRow) return false;
      const tds = Array.from(r.children).filter((el) => el.tagName === "TD");
      return tds.length >= 8;
    });

    const dayBlocks = [];
    dayOrder.forEach(({ col, label }) => {
      const blocks = [];
      let current = null;

      slotRows.forEach((row) => {
        const tds = Array.from(row.children).filter((el) => el.tagName === "TD");
        const timeRange = (tds[0]?.textContent || "").replace(/\s+/g, " ").trim();
        const code = (tds[col]?.textContent || "").replace(/\s+/g, " ").trim();
        const parts = timeRange.split("-").map((s) => s.trim());
        const start = parts[0] || "";
        const end = parts[1] || "";

        if (!code || code === "---") {
          if (current) {
            blocks.push(current);
            current = null;
          }
          return;
        }

        const period = resolveShiftPeriodLabel(start);
        if (current && current.code === code && current.period === period) {
          current.end = end || current.end;
          current.count += 1;
        } else {
          if (current) blocks.push(current);
          current = { code, period, start, end, count: 1 };
        }
      });

      if (current) blocks.push(current);
      if (blocks.length > 0) {
        dayBlocks.push({
          dayLabel: (headerCells[col] || label).toUpperCase().replace("SAB", "SÁB"),
          blocks
        });
      }
    });

    const header = document.createElement("div");
    header.className = "sigaa-ux-schedule-cards-header";
    const titleEl = document.createElement("span");
    titleEl.textContent = "HORÁRIOS DO DISCENTE";
    const countEl = document.createElement("span");
    countEl.className = "sigaa-ux-schedule-days-count";
    if (dayBlocks.length === 0) {
      countEl.textContent = "Sem aulas";
    } else {
      countEl.textContent = `${dayBlocks.length} ${dayBlocks.length === 1 ? "dia com aula" : "dias com aula"}`;
    }
    header.append(titleEl, countEl);
    container.appendChild(header);

    if (dayBlocks.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sigaa-ux-schedule-empty";
      empty.textContent = "Nenhum horário de aula cadastrado no período atual.";
      container.appendChild(empty);
      return container;
    }

    dayBlocks.forEach(({ dayLabel, blocks }) => {
      const dayCard = document.createElement("div");
      dayCard.className = "sigaa-ux-schedule-day-card";

      blocks.forEach((b) => {
        const slot = document.createElement("div");
        slot.className = "sigaa-ux-schedule-slot";

        const badge = document.createElement("span");
        badge.className = "sigaa-ux-schedule-day-badge";
        badge.textContent = dayLabel;

        const info = document.createElement("div");
        info.className = "sigaa-ux-schedule-slot-info";
        const codeEl = document.createElement("strong");
        codeEl.className = "sigaa-ux-schedule-slot-code";
        codeEl.textContent = b.code;
        const metaEl = document.createElement("span");
        metaEl.className = "sigaa-ux-schedule-slot-meta";
        const aulasTxt = `${b.count} ${b.count === 1 ? "aula" : "aulas"}`;
        metaEl.textContent = b.period ? `${aulasTxt} (${b.period})` : aulasTxt;
        info.append(codeEl, metaEl);

        const timeEl = document.createElement("span");
        timeEl.className = "sigaa-ux-schedule-slot-time";
        timeEl.textContent = b.start && b.end ? `${b.start} - ${b.end}` : b.start || "";

        slot.append(badge, info, timeEl);
        dayCard.appendChild(slot);
      });

      container.appendChild(dayCard);
    });

    return container;
  }

  function enhanceForms() {
    const conteudo = safeQuery("#conteudo");
    if (!conteudo) return;

    // Marca os formulários da página
    conteudo.querySelectorAll('form[action*="/estagio/estagio/form.jsf"]').forEach((f) => {
      f.classList.add("sigaa-ux-cadastro-form");
    });

    // Ícones de ação no bloco de dados do discente e supervisores
    const inlineActionConfigs = [
      { selector: 'a:has(img[src*="report"])', icon: "fileText", label: "Histórico", variant: "" },
      { selector: 'a:has(img[src*="comprovante"])', icon: "clipboard", label: "Atestado de Matrícula", variant: "" },
      { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Remover Supervisor", variant: "sigaa-ux-view-action-danger" },
      { selector: 'a:has(img[src*="download"])', icon: "file", label: "Baixar Arquivo", variant: "" }
    ];

    inlineActionConfigs.forEach(({ selector, icon, label, variant }) => {
      conteudo.querySelectorAll(selector).forEach((link) => {
        if (link.classList.contains("sigaa-ux-view-action")) return;
        const img = link.querySelector("img");
        if (!img) return;
        const titleText = link.getAttribute("title") || img.getAttribute("title") || label;
        link.classList.add("sigaa-ux-view-action");
        if (variant) link.classList.add(variant);
        link.setAttribute("title", titleText);
        link.setAttribute("aria-label", titleText);
        img.replaceWith(makeIcon(icon, "sigaa-ux-view-icon"));
      });
    });

    // Substitui ícones legados de ajuda (ajuda.gif) por botão SVG acessível
    conteudo.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      const onmouseover = img.getAttribute("onmouseover") || "";
      const idMatch = onmouseover.match(/getElementById\(['"]([^'"]+)['"]\)/);
      const popup = idMatch
        ? document.getElementById(idMatch[1])
        : img.nextElementSibling && img.nextElementSibling.querySelector(".popUp");
      const helpText = popup ? (popup.textContent || "").replace(/\s+/g, " ").trim() : "Ajuda";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-help-trigger";
      btn.setAttribute("title", helpText);
      btn.setAttribute("aria-label", `Ajuda: ${helpText}`);
      btn.setAttribute("aria-expanded", "false");
      if (popup && popup.id) {
        btn.setAttribute("aria-controls", popup.id);
      }
      btn.appendChild(makeIcon("helpCircle", "sigaa-ux-help-icon"));

      if (popup) {
        popup.classList.add("sigaa-ux-help-popup");
        const setOpen = (open) => {
          popup.classList.toggle("is-open", open);
          popup.style.visibility = open ? "visible" : "hidden";
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        };
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(!popup.classList.contains("is-open"));
        });
        btn.addEventListener("mouseenter", () => setOpen(true));
        btn.addEventListener("mouseleave", () => setOpen(false));
        btn.addEventListener("focus", () => setOpen(true));
        btn.addEventListener("blur", () => setOpen(false));
      }

      img.replaceWith(btn);
    });

    // Tabelas de rádio internas (Alterna Teoria e Prática, etc.)
    conteudo.querySelectorAll('table[id*="alternaTeoriaPratica"]').forEach((t) => {
      t.classList.add("sigaa-ux-radio-group");
    });

    // Envolve grades largas (Horário de Entrada e Saída + Horários do Discente) em scroll container no desktop
    // e gera visualização mobile sem scroll (cards de horários e abas por dia)
    conteudo.querySelectorAll("table#horario").forEach((table) => {
      table.classList.add("sigaa-ux-schedule-grid");
      let wrap = table.closest(".sigaa-ux-matrix-scroll");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.className = "sigaa-ux-matrix-scroll sigaa-ux-schedule-desktop-wrap";
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
      } else {
        wrap.classList.add("sigaa-ux-schedule-desktop-wrap");
      }

      if (!wrap.nextElementSibling || !wrap.nextElementSibling.classList.contains("sigaa-ux-schedule-cards")) {
        const cardsContainer = buildMobileScheduleCards(table);
        wrap.after(cardsContainer);
      }
    });

    conteudo.querySelectorAll('table.subFormulario[border="1"]').forEach((table) => {
      table.classList.add("sigaa-ux-shift-grid");
      let wrap = table.closest(".sigaa-ux-matrix-scroll");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.className = "sigaa-ux-matrix-scroll sigaa-ux-shift-wrap";
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
      } else {
        wrap.classList.add("sigaa-ux-shift-wrap");
      }

      enhanceShiftGridMobileTabs(table, wrap);
    });

    // Sub-tabela de supervisores adicionados
    conteudo.querySelectorAll("table.listagem").forEach((table) => {
      table.classList.add("sigaa-ux-supervisors-table");
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrap = document.createElement("div");
        wrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
      }
      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );
      table.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        Array.from(row.children)
          .filter((el) => el.tagName === "TD")
          .forEach((cell, idx) => {
            if (headers[idx] && !cell.getAttribute("data-label")) {
              cell.setAttribute("data-label", headers[idx]);
            }
          });
      });
    });

    // Calendários MyFaces (Data de Início e Data de Fim)
    conteudo.querySelectorAll('img[src*="calendar.gif"]').forEach((calImg) => {
      if (calImg.closest(".sigaa-ux-calendar-wrap")) return;
      const td = calImg.closest("td");
      const dateInput = td ? td.querySelector('input[type="text"]') : null;
      if (td) td.classList.add("sigaa-ux-date-cell");

      const wrap = document.createElement("span");
      wrap.className = "sigaa-ux-calendar-wrap";
      wrap.setAttribute("title", "Abrir calendário");
      calImg.classList.add("sigaa-ux-calendar-trigger-img");
      calImg.setAttribute("alt", "Abrir calendário");
      calImg.parentNode.insertBefore(wrap, calImg);
      wrap.appendChild(makeIcon("calendar", "sigaa-ux-calendar-icon"));
      wrap.appendChild(calImg);

      if (dateInput && SigaaUX.DOM.attachNativeDatePicker) {
        SigaaUX.DOM.attachNativeDatePicker(wrap, dateInput, calImg);
      }
    });

    // Botões de ação
    conteudo.querySelectorAll('input[id*="btProximo"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-primary");
    });
    conteudo.querySelectorAll('input[id*="btCancel"], input[id*="addSupervisor"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-secondary");
    });

    // Marca linhas de seção (subFormulario) e linha de textarea (Plano de Atividades)
    conteudo.querySelectorAll("table.formulario > tbody > tr").forEach((row) => {
      const subTd = row.querySelector(":scope > td.subFormulario");
      if (subTd) {
        row.classList.add("sigaa-ux-section-row");
        if (/hor[áa]rios do discente/i.test(subTd.textContent || "")) {
          row.classList.add("sigaa-ux-schedule-heading-row");
        }
      } else if (row.querySelector(":scope > th > textarea, :scope > td > textarea")) {
        row.classList.add("sigaa-ux-textarea-row");
      } else if (row.querySelector("table.subFormulario, table.listagem, table#horario")) {
        row.classList.add("sigaa-ux-nested-block-row");
      }
    });

    // Acessibilidade em inputs sem label for explícito
    conteudo.querySelectorAll("table.formulario input[type='text'], table.formulario select, table.formulario textarea").forEach((el) => {
      if (el.getAttribute("aria-label") || el.getAttribute("title")) return;
      const cell = el.closest("td, th");
      const prevTh = cell && cell.previousElementSibling && cell.previousElementSibling.tagName === "TH"
        ? cell.previousElementSibling
        : null;
      if (prevTh) {
        const text = (prevTh.textContent || "").replace(/:\s*$/, "").replace(/\s+/g, " ").trim();
        if (text) el.setAttribute("aria-label", text);
      }
    });
  }

  function enhanceCalendarPopup() {
    document.querySelectorAll(".jscalendar-DB-div-style .jscalendar-DB-title-style img").forEach((img) => {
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
      img.after(svg);
    });
  }

  enhanceForms();
  enhanceCalendarPopup();

  const observer = new MutationObserver(
    debounce(() => {
      enhanceForms();
      enhanceCalendarPopup();
    }, 60)
  );
  observer.observe(document.body, { childList: true, subtree: true });

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-estagio-footer");
})();
