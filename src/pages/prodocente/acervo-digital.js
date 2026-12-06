/* SIGAA MAIS — Prodocente · Acervo Digital de Produções
   Enriquece cabeçalho, painel de usuário, card introdutório com ícone SVG,
   formulário de busca de produções, estado vazio/listagem e retorno ao portal,
   preservando JSF/Prototype. */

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
    'form#formBusca[action*="/prodocente/acervo_digital.jsf"], form[action*="/prodocente/acervo_digital.jsf"]'
  );
  const isAcervoDigital =
    (window.location.pathname.includes("/prodocente/acervo_digital.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isAcervoDigital) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-prodocente-acervo-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-prodocente-acervo-active");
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

  // ── 4. Card introdutório, formulário de busca e resultados ─────────────────
  if (form) {
    form.classList.add("sigaa-ux-acervo-form");

    const outerTable = form.querySelector(":scope > table");
    if (outerTable) {
      outerTable.classList.add("sigaa-ux-layout-table");
      const introRow = outerTable.querySelector(":scope > tbody > tr:first-child");
      if (introRow && introRow.querySelector('img[src*="acervo_digital"]')) {
        introRow.classList.add("sigaa-ux-operation-notice", "sigaa-ux-intro-row");
        introRow.setAttribute("role", "note");
        const img = introRow.querySelector('img[src*="acervo_digital"]');
        if (img) {
          const imgCell = img.closest("td");
          img.remove();
          if (imgCell && imgCell.textContent.trim() === "") {
            imgCell.style.display = "none";
          }
        }
      }
    }

    const searchTable = form.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.closest("table") !== searchTable) return;
        const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
        const labelEl = row.querySelector("td:nth-child(2)");
        const labelText = labelEl ? labelEl.textContent.replace(/:\s*$/, "").trim() : "";

        const controls = row.querySelectorAll('input[type="text"], select');
        controls.forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
        });

        if (!checkbox) return;

        const syncActiveState = () => {
          row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
        };
        syncActiveState();
        checkbox.addEventListener("change", syncActiveState);

        controls.forEach((control) => {
          const activateFilter = () => {
            if (control.tagName === "SELECT" && control.value === "-1") return;
            if (!checkbox.checked) {
              checkbox.checked = true;
              syncActiveState();
            }
          };
          control.addEventListener("change", activateFilter);
          if (control.type === "text") {
            control.addEventListener("input", () => {
              if (control.value.trim() !== "" && !checkbox.checked) {
                checkbox.checked = true;
                syncActiveState();
              }
            });
          }
        });
      });

      const submitBtn = searchTable.querySelector('tfoot input[id*="btnBuscar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="btnCancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // Estado vazio ("Nenhum resultado encontrado")
  document.querySelectorAll("#conteudo > center").forEach((center) => {
    const emEl = center.querySelector("i");
    if (!emEl) return;
    const text = (emEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!/nenhum resultado/i.test(text)) return;
    center.classList.add("sigaa-ux-empty-card");
    center.setAttribute("role", "status");
    center.textContent = "";
    center.append(makeIcon("books", "sigaa-ux-empty-icon"), document.createTextNode(text));
  });

  // Listagem de produções (quando houver resultados)
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th, thead td")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody > tr").forEach((row) => {
      if (row.closest("table") !== table) return;

      if (row.querySelector("td.subFormulario")) {
        row.classList.add("sigaa-ux-group-row");
        return;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      if (cells.length >= 5) {
        cells[0].classList.add("sigaa-ux-cell-title");
        cells[1].classList.add("sigaa-ux-cell-docente");
        cells[2].classList.add("sigaa-ux-cell-tipo");
        cells[3].classList.add("sigaa-ux-cell-ano");
        cells[4].classList.add("sigaa-ux-cell-download");
      }

      row.querySelectorAll('td a[target="_blank"]').forEach((extLink) => {
        if (extLink.querySelector("img")) return;
        extLink.classList.add("sigaa-ux-docente-link");
      });

      row.querySelectorAll('a:has(img[src*="view"]), a:has(img[src*="buscar"]), a:has(img[src*="pdf"]), a:has(img[src*="download"])').forEach((link) => {
        const actionCell = link.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const img = link.querySelector("img");
          const src = (img?.getAttribute("src") || "").toLowerCase();
          const iconName = src.includes("pdf")
            ? "filePdf"
            : src.includes("download")
              ? "download"
              : "research";
          const titleText =
            link.getAttribute("title") ||
            img?.getAttribute("title") ||
            img?.getAttribute("alt") ||
            "Visualizar produção";
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", titleText);
          link.setAttribute("aria-label", titleText);
          link.textContent = "";
          link.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
        }
      });

      const downloadCell = cells[4];
      if (downloadCell && !downloadCell.querySelector("a") && !downloadCell.querySelector(".sigaa-ux-no-file-text")) {
        downloadCell.classList.add("sigaa-ux-cell-no-file");
        const emptyText = document.createElement("span");
        emptyText.className = "sigaa-ux-no-file-text";
        emptyText.textContent = "Sem arquivo";
        downloadCell.textContent = "";
        downloadCell.appendChild(emptyText);
      }
    });
  });

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-prodocente-footer");
})();
