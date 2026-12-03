/* SIGAA MAIS — Relações Internacionais · Editais de Mobilidade (Realizar Inscrição)
   Enriquece cabeçalho, painel de usuário, painel de erros, instruções,
   formulário de filtro, legenda SVG, listagem de editais e retorno ao portal,
   preservando A4J/RichFaces, Prototype e JSF/MyFaces. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const filterForm = document.querySelector(
    'form#formListaEditais, form[action*="/relacoes_internacionais/edital_mobilidade/lista.jsf"]'
  );
  const isEditaisMobilidade =
    (window.location.pathname.includes("/relacoes_internacionais/edital_mobilidade/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(filterForm);

  if (!isEditaisMobilidade) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-relacoes-editais-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-relacoes-editais-active");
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

  // ── 4. Painel de avisos/erros e instruções ─────────────────────────────────
  const errorPanel = safeQuery("#painel-erros");
  if (errorPanel) {
    errorPanel.classList.add("sigaa-ux-error-panel");
    errorPanel.setAttribute("role", "alert");
    errorPanel.querySelectorAll("ul.erros li").forEach((li) => {
      if (!li.querySelector(".sigaa-ux-error-icon")) {
        li.prepend(makeIcon("info", "sigaa-ux-error-icon"));
      }
    });
    const closeLink = errorPanel.querySelector("#fechar-painel-erros a");
    if (closeLink) {
      closeLink.classList.add("sigaa-ux-error-close");
      closeLink.setAttribute("aria-label", "Fechar mensagens");
      closeLink.textContent = "";
      closeLink.append(makeIcon("close", "sigaa-ux-error-close-icon"), document.createTextNode("Fechar"));
    }
  }

  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Formulário de filtro de editais ─────────────────────────────────────
  if (filterForm) {
    filterForm.classList.add("sigaa-ux-relacoes-form");

    const searchTable = filterForm.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.closest("table") !== searchTable) return;
        const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
        const labelEl = row.querySelector("th, td:nth-child(2)");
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

      const submitBtn = searchTable.querySelector('tfoot input[id*="buscarEdital"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="CancelarBusca"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // ── 6. Formulário de resultados, legenda SVG e listagem ────────────────────
  const forms = Array.from(
    document.querySelectorAll('form[action*="/relacoes_internacionais/edital_mobilidade/lista.jsf"]')
  );
  forms.forEach((form) => {
    if (form === filterForm) return;
    form.classList.add("sigaa-ux-relacoes-results-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Legenda de ações");

      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "research";
        let iconClass = "sigaa-ux-legend-icon";

        if (src.includes("seta") || src.includes("check")) {
          iconName = "check";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
        } else if (src.includes("delete")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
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

    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      table.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const actionConfigs = [
          { selector: 'a:has(img[src*="view"])', icon: "research", label: "Visualizar Edital", variant: "", isView: true },
          { selector: 'a:has(img[src*="seta"])', icon: "check", label: "Realizar Inscrição", variant: "sigaa-ux-view-action-success", isView: false },
          { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Remover", variant: "sigaa-ux-view-action-danger", isView: false }
        ];

        let primaryViewLink = null;
        actionConfigs.forEach(({ selector, icon, label, variant, isView }) => {
          row.querySelectorAll(selector).forEach((link) => {
            if (isView && !primaryViewLink) primaryViewLink = link;
            const actionCell = link.closest("td");
            if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
            if (!link.classList.contains("sigaa-ux-view-action")) {
              link.classList.add("sigaa-ux-view-action");
              if (variant) link.classList.add(variant);
              const titleText = link.getAttribute("title") || label;
              link.setAttribute("title", titleText);
              link.setAttribute("aria-label", titleText);
              link.textContent = "";
              link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
            }
          });
        });

        if (primaryViewLink) {
          const titleIdx = headers.findIndex((h) => /título|edital|descri/i.test(h));
          const titleCell =
            (titleIdx >= 0 ? cells[titleIdx] : null) ||
            cells.find((c) => !c.classList.contains("sigaa-ux-cell-actions") && c.textContent.trim());
          if (titleCell && !titleCell.querySelector("a, button")) {
            const text = titleCell.textContent.replace(/\s+/g, " ").trim();
            if (text) {
              const titleBtn = document.createElement("button");
              titleBtn.type = "button";
              titleBtn.className = "sigaa-ux-title-link";
              titleBtn.textContent = text;
              titleBtn.addEventListener("click", () => primaryViewLink.click());
              titleCell.textContent = "";
              titleCell.appendChild(titleBtn);
            }
          }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-relacoes-footer");
})();
