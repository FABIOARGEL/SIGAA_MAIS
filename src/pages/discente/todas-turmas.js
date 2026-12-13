/* SIGAA MAIS — Portal do Discente · Todas as Turmas
   Enriquece cabeçalho, painel de usuário, legenda SVG, agrupadores de período,
   listagem de turmas virtuais e retorno ao portal, preservando JSF/MyFaces. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const hasAvaStructure = Boolean(
    document.querySelector("#baseLayout") &&
    document.querySelector("#formMenu #barraEsquerda") &&
    document.querySelector("#barraDireita") &&
    document.querySelector("#conteudo #formAva") &&
    (document.querySelector("#menuTurmaVirtual") ||
      document.querySelector("#formAcoesTurma") ||
      document.querySelector("#painelDadosUsuario"))
  );

  if (hasAvaStructure) return;

  const form = document.querySelector(
    'form[action*="/portais/discente/turmas.jsf"]'
  );
  const isTodasTurmasPage =
    Boolean(form) ||
    ((window.location.pathname.includes("/portais/discente/turmas.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) &&
      Boolean(document.querySelector("#conteudo table.listagem")));

  if (!isTodasTurmasPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-discente-turmas-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-discente-turmas-active");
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

  // ── 3. Legenda SVG ─────────────────────────────────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.classList.add("sigaa-ux-action-legend");
    legend.setAttribute("aria-label", "Legenda de ações");

    Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon("chevronRight", "sigaa-ux-legend-icon"));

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

  // ── 4. Listagem de turmas por período ──────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-todas-turmas-form");

    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const rawHeaders = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );
      const headers = rawHeaders.map((h, idx) =>
        h || (idx === rawHeaders.length - 1 ? "Acessar" : "")
      );
      const discColIdx = headers.findIndex((h) => /disciplina/i.test(h));

      let currentGroupRows = [];
      const allGroups = [];

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        if (cells.length === 1 && cells[0].classList.contains("periodo")) {
          row.classList.add("sigaa-ux-periodo-row");
          const periodCell = cells[0];
          const periodLabel = (periodCell.textContent || "").replace(/\s+/g, " ").trim();
          const groupRows = [];
          currentGroupRows = groupRows;
          allGroups.push({ row, periodCell, periodLabel, groupRows });

          if (!periodCell.querySelector(".sigaa-ux-periodo-toggle")) {
            const toggleBtn = document.createElement("button");
            toggleBtn.type = "button";
            toggleBtn.className = "sigaa-ux-periodo-toggle";
            toggleBtn.setAttribute("aria-expanded", "false");
            toggleBtn.setAttribute(
              "aria-label",
              periodLabel ? `Mostrar ou ocultar turmas de ${periodLabel}` : "Mostrar ou ocultar turmas"
            );

            const labelSpan = document.createElement("span");
            labelSpan.className = "sigaa-ux-periodo-label";
            labelSpan.textContent = periodLabel;

            const chevronWrap = document.createElement("span");
            chevronWrap.className = "sigaa-ux-periodo-chevron";
            chevronWrap.setAttribute("aria-hidden", "true");
            chevronWrap.appendChild(makeIcon("chevronDown", "sigaa-ux-periodo-chevron-icon"));

            toggleBtn.append(labelSpan, chevronWrap);
            toggleBtn.addEventListener("click", () => {
              const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
              const nextExpanded = !expanded;
              toggleBtn.setAttribute("aria-expanded", String(nextExpanded));
              row.classList.toggle("is-expanded", nextExpanded);
              groupRows.forEach((courseRow) => {
                courseRow.classList.toggle("sigaa-ux-periodo-collapsed", !nextExpanded);
              });
            });

            periodCell.textContent = "";
            periodCell.appendChild(toggleBtn);
          }
          return;
        }

        if (currentGroupRows) {
          currentGroupRows.push(row);
          row.classList.add("sigaa-ux-periodo-collapsed");
        }

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const accessLink = row.querySelector('a:has(img[src*="avancar.gif"])');
        if (accessLink) {
          const actionCell = accessLink.closest("td");
          if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");

          const discCell = discColIdx >= 0 ? cells[discColIdx] : cells[0];
          const discName = discCell
            ? (discCell.textContent || "").replace(/\s+/g, " ").trim()
            : "";

          if (discCell && discName && !discCell.querySelector("a, button")) {
            const titleBtn = document.createElement("button");
            titleBtn.type = "button";
            titleBtn.className = "sigaa-ux-title-link";
            titleBtn.textContent = discName;
            titleBtn.setAttribute("aria-label", `Acessar Turma Virtual: ${discName}`);
            titleBtn.addEventListener("click", () => accessLink.click());
            discCell.textContent = "";
            discCell.appendChild(titleBtn);
          }

          // Resumo conciso para o card mobile (Turma • CH • Horário + Data com calendário)
          const turmaText = cells[1] ? (cells[1].textContent || "").replace(/\s+/g, " ").trim() : "";
          const chText = cells[2] ? (cells[2].textContent || "").replace(/\s+/g, " ").trim() : "";
          const horarioCell = cells[3];
          const horarioRaw = horarioCell ? (horarioCell.textContent || "").replace(/\s+/g, " ").trim() : "";
          const dateMatch = horarioRaw.match(/\(([^)]+)\)/);
          const dateText = dateMatch ? dateMatch[1].replace(/\s*-\s*/g, " – ").trim() : "";
          const codeText = horarioRaw.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();

          if (discCell && !discCell.querySelector(".sigaa-ux-turma-mobile-meta")) {
            const parts = [];
            if (turmaText) parts.push(`Turma ${turmaText}`);
            if (chText) parts.push(chText);
            if (codeText) parts.push(codeText);

            if (parts.length) {
              const metaEl = document.createElement("div");
              metaEl.className = "sigaa-ux-turma-mobile-meta";
              parts.forEach((part, idx) => {
                if (idx > 0) {
                  const sep = document.createElement("span");
                  sep.className = "sigaa-ux-turma-meta-sep";
                  sep.setAttribute("aria-hidden", "true");
                  sep.textContent = "•";
                  metaEl.appendChild(sep);
                }
                const span = document.createElement("span");
                span.className = idx === 0 ? "sigaa-ux-turma-meta-strong" : "sigaa-ux-turma-meta-item";
                span.textContent = part;
                metaEl.appendChild(span);
              });
              discCell.appendChild(metaEl);
            }
          }

          if (horarioCell && dateText && !horarioCell.querySelector(".sigaa-ux-turma-mobile-dates")) {
            horarioCell.classList.add("sigaa-ux-cell-dates");
            const desktopSpan = document.createElement("span");
            desktopSpan.className = "sigaa-ux-horario-desktop";
            while (horarioCell.firstChild) desktopSpan.appendChild(horarioCell.firstChild);

            const dateRow = document.createElement("div");
            dateRow.className = "sigaa-ux-turma-mobile-dates";
            dateRow.append(
              makeIcon("calendar", "sigaa-ux-turma-date-icon"),
              document.createTextNode(dateText)
            );
            horarioCell.append(desktopSpan, dateRow);
          }

          if (!accessLink.classList.contains("sigaa-ux-select-action")) {
            accessLink.classList.add("sigaa-ux-select-action");
            const ariaLabel = discName
              ? `Acessar Turma Virtual: ${discName}`
              : "Acessar Turma Virtual";
            accessLink.setAttribute("title", "Acessar Turma Virtual");
            accessLink.setAttribute("aria-label", ariaLabel);
            accessLink.textContent = "";
            accessLink.appendChild(makeIcon("chevronRight", "sigaa-ux-select-icon"));
            const textSpan = document.createElement("span");
            textSpan.className = "sigaa-ux-select-label";
            textSpan.textContent = "Acessar";
            accessLink.appendChild(textSpan);
          }
        }
      });
    });
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-discente-footer");
})();
