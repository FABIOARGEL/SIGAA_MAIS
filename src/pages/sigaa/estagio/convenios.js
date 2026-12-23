/* SIGAA MAIS — Estágio · Consulta de Convênio de Estágio
   Enriquece cabeçalho, painel de usuário, formulário de busca (filtros,
   calendários, rádios), legenda SVG, listagem de convênios e retorno ao portal,
   preservando Prototype, MyFaces PopupCalendar e jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container") ||
    document.querySelector('form[action*="/estagio/estagio/form.jsf"]')
  ) {
    return;
  }

  const form = document.querySelector(
    'form[action*="/estagio/convenio_estagio/lista.jsf"]'
  );
  const isConveniosPage =
    (window.location.pathname.includes("/estagio/convenio_estagio/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isConveniosPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-estagio-convenios-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-estagio-convenios-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
  const { makeIcon, makeSvg } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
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

  // ── 4. Formulário de busca, legenda SVG e listagem de convênios ────────────
  if (form) {
    form.classList.add("sigaa-ux-convenios-form");

    const searchTable = form.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.closest("table") !== searchTable) return;
        const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
        const labelEl = row.querySelector("th, td:nth-child(2)");
        const labelText = labelEl ? labelEl.textContent.replace(/:\s*$/, "").trim() : "";

        const controls = row.querySelectorAll('input[type="text"], select');
        controls.forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            const titleAttr = control.getAttribute("title");
            control.setAttribute("aria-label", titleAttr ? `${labelText}: ${titleAttr}` : labelText);
          }
        });

        // Marca o campo de período de efetivação e substitui ícones de calendário por SVG
        if (row.querySelector('input[id*="dataInicioEfetivacao"]')) {
          const fieldCell = row.querySelector("td:nth-child(3)");
          if (fieldCell) {
            fieldCell.classList.add("sigaa-ux-date-range-cell");
            const dateInputs = Array.from(fieldCell.querySelectorAll('input[type="text"]'));
            fieldCell.querySelectorAll('img[src*="calendar.gif"]').forEach((calImg, idx) => {
              if (calImg.closest(".sigaa-ux-calendar-wrap")) return;
              const wrap = document.createElement("span");
              wrap.className = "sigaa-ux-calendar-wrap";
              wrap.setAttribute("title", "Abrir calendário");
              calImg.classList.add("sigaa-ux-calendar-trigger-img");
              calImg.setAttribute("alt", "Abrir calendário");
              calImg.parentNode.insertBefore(wrap, calImg);
              wrap.appendChild(makeIcon("calendar", "sigaa-ux-calendar-icon"));
              wrap.appendChild(calImg);
              if (dateInputs[idx] && SigaaUX.DOM.attachNativeDatePicker) {
                SigaaUX.DOM.attachNativeDatePicker(wrap, dateInputs[idx], calImg);
              }
            });
          }
        }

        // Marca tabela interna de rádios (Agente de Integração)
        const nestedTable = row.querySelector("td:nth-child(3) table");
        if (nestedTable) {
          nestedTable.classList.add("sigaa-ux-radio-group");
        }

        if (!checkbox) return;

        const syncActiveState = () => {
          row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
        };
        syncActiveState();
        checkbox.addEventListener("change", syncActiveState);

        controls.forEach((control) => {
          const activateFilter = () => {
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

        row.querySelectorAll('input[type="radio"]').forEach((radio) => {
          radio.addEventListener("change", () => {
            if (!checkbox.checked) {
              checkbox.checked = true;
              syncActiveState();
            }
          });
        });
      });

      const submitBtn = searchTable.querySelector('tfoot input[id*="btBuscar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="btCancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }

    // Legenda de ações (.infoAltRem)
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
        } else if (src.includes("alterar")) {
          iconName = "highlight";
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

    // Tabela de resultados (table.listagem)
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

        // Estado vazio
        const firstText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (cells.length === 1 && /nenhum|não há|não foram/i.test(firstText)) {
          row.classList.add("sigaa-ux-empty-row");
          const emptyCell = cells[0];
          emptyCell.classList.add("sigaa-ux-empty-cell");
          if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
            const box = document.createElement("div");
            box.className = "sigaa-ux-empty-state";
            box.setAttribute("role", "status");
            box.appendChild(makeIcon("briefcase", "sigaa-ux-empty-icon"));
            const msg = document.createElement("span");
            msg.textContent = firstText;
            box.appendChild(msg);
            emptyCell.textContent = "";
            emptyCell.appendChild(box);
          }
          return;
        }

        cells.forEach((cell, idx) => {
          const header = headers[idx] || "";
          if (header && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", header);
          }
          if (/n[º°o]\s*de\s*conv/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-num");
          } else if (/concedente/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-concedente");
          } else if (/t[íi]tulo/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-title");
          } else if (/vig[êe]ncia/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-vigencia");
            cell.setAttribute("data-label", "Vigência");
          } else if (/tipo/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-tipo");
          } else if (/solicitado\s*por/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-solicitante");
          } else if (/data\s*solicita/i.test(header)) {
            cell.classList.add("sigaa-ux-conv-data");
            cell.setAttribute("data-label", "Solicitação");
          } else if (/situa/i.test(header)) {
            cell.classList.add("sigaa-ux-cell-status", "sigaa-ux-conv-status");
            if (!cell.querySelector(".sigaa-ux-status-pill")) {
              const statusText = (cell.textContent || "").replace(/\s+/g, " ").trim();
              if (statusText) {
                const pill = document.createElement("span");
                pill.className = "sigaa-ux-status-pill";
                pill.textContent = statusText;
                cell.textContent = "";
                cell.appendChild(pill);
              }
            }
          }
        });

        const actionConfigs = [
          { selector: 'a:has(img[src*="seta"])', icon: "check", label: "Selecionar Convênio de Estágio", shortLabel: "Selecionar", variant: "sigaa-ux-view-action-success", isPrimary: true },
          { selector: 'a:has(img[src*="view"])', icon: "research", label: "Visualizar Convênio", shortLabel: "Visualizar", variant: "", isPrimary: true },
          { selector: 'a:has(img[src*="alterar"])', icon: "highlight", label: "Alterar", shortLabel: "Alterar", variant: "" },
          { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Remover", shortLabel: "Remover", variant: "sigaa-ux-view-action-danger" }
        ];

        let primaryActionLink = null;
        actionConfigs.forEach(({ selector, icon, label, shortLabel, variant, isPrimary }) => {
          row.querySelectorAll(selector).forEach((link) => {
            if (isPrimary && !primaryActionLink) primaryActionLink = link;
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
              const labelSpan = document.createElement("span");
              labelSpan.className = "sigaa-ux-action-label";
              labelSpan.textContent = shortLabel || label;
              link.appendChild(labelSpan);
            }
          });
        });

        // Torna a coluna Título clicável delegando ao link principal de seleção
        if (primaryActionLink) {
          const titleIdx = headers.findIndex((h) => /título/i.test(h));
          const titleCell = titleIdx >= 0 ? cells[titleIdx] : null;
          if (titleCell && !titleCell.querySelector("a, button")) {
            const text = titleCell.textContent.replace(/\s+/g, " ").trim();
            if (text) {
              const titleBtn = document.createElement("button");
              titleBtn.type = "button";
              titleBtn.className = "sigaa-ux-title-link";
              titleBtn.textContent = text;
              titleBtn.addEventListener("click", () => primaryActionLink.click());
              titleCell.textContent = "";
              titleCell.appendChild(titleBtn);
            }
          }
        }
      });
    });
  }

  // ── 5. Ícones SVG no calendário popup MyFaces ──────────────────────────────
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

  enhanceCalendarPopup();
  const calObserver = new MutationObserver(debounce(enhanceCalendarPopup, 40));
  calObserver.observe(document.body, { childList: true, subtree: true });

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
