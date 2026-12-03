/* SIGAA MAIS — Ações Associadas · Declarações e Certificados
   Enriquece cabeçalho, painel de usuário, legenda e listagens de certificados/declarações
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

  const isViewPage = Boolean(
    document.querySelector('form[action*="/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf"]')
  );
  const form = document.querySelector(
    'form[action*="/projetos/DeclaracaoCertificado/certificados_declaracoes_discente.jsf"]'
  );
  const isCertificadosPage =
    !isViewPage &&
    ((window.location.pathname.includes("/projetos/DeclaracaoCertificado/certificados_declaracoes_discente.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isCertificadosPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-projetos-certificados-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-projetos-certificados-active");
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

  // ── 4. Mapeamento de ícones legados ────────────────────────────────────────
  const resolveActionMeta = (src) => {
    if (src.includes("businessman_view")) return { icon: "user", label: "Visualizar" };
    if (src.includes("comprovante")) return { icon: "fileCheck", label: "Emitir Declaração" };
    if (src.includes("certificate")) return { icon: "award", label: "Emitir Certificado" };
    if (src.includes("view.gif")) return { icon: "research", label: "Visualizar Ação" };
    return { icon: "fileText", label: "Ação" };
  };

  // ── 5. Legenda (.infoAltRem) ───────────────────────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    legend.querySelectorAll("br").forEach((br) => br.remove());
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      const { icon } = resolveActionMeta(src);

      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(icon, "sigaa-ux-legend-icon"));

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

  // ── 6. Cabeçalho geral (table.formulario) e subtabelas (table.subFormulario)
  const mainFormTable = safeQuery("#conteudo table.formulario");
  if (mainFormTable && !mainFormTable.querySelector("tbody tr")) {
    mainFormTable.classList.add("sigaa-ux-section-banner");
  }

  const createEmptyRow = (colSpan, message) => {
    const row = document.createElement("tr");
    row.className = "sigaa-ux-empty-row";
    const cell = document.createElement("td");
    cell.className = "sigaa-ux-empty-cell";
    cell.setAttribute("colspan", String(Math.max(1, colSpan)));
    const box = document.createElement("div");
    box.className = "sigaa-ux-empty-state";
    box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
    const msg = document.createElement("span");
    msg.textContent = message;
    box.appendChild(msg);
    cell.appendChild(box);
    row.appendChild(cell);
    return row;
  };

  document.querySelectorAll("#conteudo table.subFormulario").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headerCells = Array.from(table.querySelectorAll("thead th"));
    const headers = headerCells.map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );
    const colCount = headerCells.length || 1;

    let tbody = table.querySelector("tbody");
    if (!tbody) {
      tbody = document.createElement("tbody");
      table.appendChild(tbody);
    }

    const rows = Array.from(tbody.querySelectorAll("tr"));
    const hasMeaningfulRows = rows.some((row) => {
      const text = (row.textContent || "").replace(/\s+/g, " ").trim();
      return Boolean(text || row.querySelector("a, img, input, button"));
    });

    if (!hasMeaningfulRows) {
      rows.forEach((row) => row.remove());
      tbody.appendChild(
        createEmptyRow(colCount, "Nenhum certificado ou declaração disponível nesta categoria.")
      );
      return;
    }

    rows.forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      // Linha de estado vazio (colspan)
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        row.classList.add("sigaa-ux-empty-row");
        const emptyCell = cells[0];
        emptyCell.classList.add("sigaa-ux-empty-cell");
        if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
          const text =
            (emptyCell.textContent || "").replace(/\s+/g, " ").trim() ||
            "Nenhum certificado ou declaração disponível nesta categoria.";
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
          const msg = document.createElement("span");
          msg.textContent = text;
          box.appendChild(msg);
          emptyCell.textContent = "";
          emptyCell.appendChild(box);
        }
        return;
      }

      cells.forEach((cell, idx) => {
        if (headers[idx]) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      if (cells[0]) cells[0].classList.add("sigaa-ux-col-title");

      const viewLink = row.querySelector(
        'a:has(img[src*="businessman_view"]), a:has(img[src*="view.gif"])'
      );
      if (
        cells[0] &&
        viewLink &&
        !cells[0].querySelector("a, .sigaa-ux-title-link")
      ) {
        const titleText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (titleText) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = titleText;
          titleLink.setAttribute("aria-label", `Visualizar: ${titleText}`);
          titleLink.addEventListener("click", (event) => {
            event.preventDefault();
            viewLink.click();
          });
          cells[0].textContent = "";
          cells[0].appendChild(titleLink);
        }
      }

      const actionConfigs = [
        { selector: 'a:has(img[src*="businessman_view"])', icon: "user", label: "Visualizar" },
        { selector: 'a:has(img[src*="comprovante"])', icon: "fileCheck", label: "Emitir Declaração" },
        { selector: 'a:has(img[src*="certificate"])', icon: "award", label: "Emitir Certificado" },
        { selector: 'a:has(img[src*="view.gif"])', icon: "research", label: "Visualizar Ação" }
      ];

      actionConfigs.forEach(({ selector, icon, label }) => {
        const link = row.querySelector(selector);
        if (!link) return;
        const actionCell = link.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.setAttribute("data-label", label);
        }
        if (!link.classList.contains("sigaa-ux-view-action")) {
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", label);
          link.setAttribute("aria-label", label);
          link.textContent = "";
          link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
        }
      });
    });
  });

  // ── 7. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-projetos-footer");
})();
