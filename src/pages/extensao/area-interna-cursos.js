/* SIGAA MAIS — Extensão · Área Interna de Cursos e Eventos de Extensão
   Enriquece cabeçalho, barra do participante, filtros de busca, legenda e listagem
   de inscrições abertas mantendo compatibilidade com desktop, mobile e JSF/MyFaces. */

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
    document.querySelector(
      '#conteudo table.visualizacao, #corpo table.visualizacao, form[action*="/extensao/Atividade/view.jsf"], form[action*="/extensao/viewDadosCursoEvento.jsf"]'
    )
  );
  const form = document.querySelector(
    'form[action*="/extensao/areaInternaCursosEventosExtensao.jsf"], #formListaCursosEventosExtensao'
  );
  const isAreaInterna =
    !isViewPage &&
    ((window.location.pathname.includes("/extensao/areaInternaCursosEventosExtensao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isAreaInterna) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-area-interna-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-area-interna-active");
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

  // ── 1. Cabeçalho institucional público (#cabecalho) ────────────────────────
  const header = safeQuery("#cabecalho");
  if (header) {
    header.classList.add("sigaa-ux-public-header");
    header.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const ident = header.querySelector("#identificacao");
    if (ident) {
      ident.classList.add("sigaa-ux-public-ident");
      if (!ident.querySelector(".sigaa-ux-brand-mark")) {
        ident.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
      const homeLink = ident.querySelector("#home");
      if (homeLink && !homeLink.textContent.trim()) {
        homeLink.setAttribute("aria-label", "Página inicial do SIGAA Público");
      }
    }

    const menuInfo = header.querySelector("#menu_info");
    if (menuInfo) {
      menuInfo.classList.add("sigaa-ux-public-tools");
      menuInfo.querySelectorAll("a").forEach((link) => {
        link.classList.add("sigaa-ux-public-tool-link");
        link.querySelectorAll("img, i, svg").forEach((el) => el.remove());
        // Remove caracteres PUA/ícones quebrados (ex.: "Login ▯")
        Array.from(link.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            node.textContent = node.textContent.replace(/[\uE000-\uF8FF\uFFFD\u25A0-\u25FF]/g, "").trim();
          }
        });
        if (!link.querySelector(".sigaa-ux-public-tool-icon")) {
          const isLogin = /login/i.test(link.textContent || "");
          const icon = makeIcon(isLogin ? "user" : "info", "sigaa-ux-public-tool-icon");
          icon.setAttribute("aria-hidden", "true");
          link.prepend(icon);
        }
      });
    }
  }

  // ── 2. Faixa do participante (#cabecalhoInternoCursosEventosExtensao) ───────
  const participantBar = safeQuery("#cabecalhoInternoCursosEventosExtensao");
  if (participantBar) {
    participantBar.classList.add("sigaa-ux-participant-bar");
    const divs = Array.from(participantBar.querySelectorAll(":scope > div"));
    if (divs[0]) divs[0].classList.add("sigaa-ux-participant-info");
    if (divs[1]) divs[1].classList.add("sigaa-ux-participant-actions");
    const exitLink = participantBar.querySelector("a");
    if (exitLink) {
      exitLink.classList.add("sigaa-ux-participant-exit");
      exitLink.setAttribute("aria-label", "Sair da área interna de cursos e eventos");
    }
  }

  // ── 3. Painel lateral vazio e área central ─────────────────────────────────
  const sidePanel = safeQuery("#painelLateralAreaInterna");
  if (sidePanel) {
    const hasMenuContent = Boolean(sidePanel.querySelector("a, button, li, #menuLateral"));
    if (!hasMenuContent) {
      sidePanel.classList.add("sigaa-ux-side-empty");
    }
  }

  const centralPanel = safeQuery("#painelCentralAreaInterna1");
  if (centralPanel) {
    centralPanel.classList.add("sigaa-ux-central-panel");
  }

  // ── 4. Orientações (.descricaoOperacao) ────────────────────────────────────
  const descriptionBox = safeQuery("#painelCentralAreaInterna1 .descricaoOperacao");
  if (descriptionBox) {
    descriptionBox.classList.add("sigaa-ux-operation-notice");
    descriptionBox.setAttribute("role", "note");
    descriptionBox.setAttribute("aria-label", "Orientações sobre inscrições abertas");
  }

  function wrapLegacyIconWithSvg(img, iconName, wrapperClass, titleText) {
    if (!img || img.closest(".sigaa-ux-icon-trigger")) return null;
    const trigger = document.createElement("span");
    trigger.className = `sigaa-ux-icon-trigger ${wrapperClass}`;
    if (titleText) trigger.setAttribute("title", titleText);
    img.parentNode.insertBefore(trigger, img);
    trigger.appendChild(makeIcon(iconName, "sigaa-ux-trigger-svg"));
    img.classList.add("sigaa-ux-legacy-hitbox");
    trigger.appendChild(img);
    return trigger;
  }

  // ── 5. Formulário de busca (table.formulario) ──────────────────────────────
  const searchTable = safeQuery("#formListaCursosEventosExtensao table.formulario");
  if (searchTable) {
    searchTable.classList.add("sigaa-ux-search-form");
    searchTable.querySelectorAll("tbody tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length >= 3) {
        cells[0].classList.add("sigaa-ux-form-check");
        cells[1].classList.add("sigaa-ux-form-label");
        cells[2].classList.add("sigaa-ux-form-field");

        const calImgs = Array.from(cells[2].querySelectorAll('img[src*="calendar.gif"]'));
        if (calImgs.length > 0) {
          cells[2].classList.add("sigaa-ux-date-range-cell");
          const dateInputs = Array.from(cells[2].querySelectorAll('input[type="text"]'));
          dateInputs.forEach((input, idx) => {
            if (!input.getAttribute("placeholder")) {
              input.setAttribute("placeholder", "dd/mm/aaaa");
            }
            const calImg = calImgs[idx];
            if (calImg && !input.closest(".sigaa-ux-date-group")) {
              const group = document.createElement("span");
              group.className = "sigaa-ux-date-group";
              input.parentNode.insertBefore(group, input);
              group.appendChild(input);
              const trigger = wrapLegacyIconWithSvg(
                calImg,
                "calendar",
                "sigaa-ux-calendar-trigger",
                "Selecionar data no calendário"
              );
              if (trigger) {
                group.appendChild(trigger);
                if (SigaaUX.DOM.attachNativeDatePicker) {
                  SigaaUX.DOM.attachNativeDatePicker(trigger, input, calImg);
                }
              }
            }
          });

          Array.from(cells[2].childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              const txt = node.textContent.trim();
              if (txt === "a" || txt === "até") {
                const sep = document.createElement("span");
                sep.className = "sigaa-ux-date-sep";
                sep.textContent = "até";
                node.parentNode.replaceChild(sep, node);
              }
            }
          });
        }
      }
    });
  }

  // ── 6. Mapeamento de ícones legados ────────────────────────────────────────
  const resolveActionMeta = (src) => {
    if (src.includes("view.gif")) return { icon: "find", label: "Ver Detalhes" };
    if (src.includes("seta.gif")) return { icon: "plus", label: "Inscrever-se" };
    if (src.includes("associado_pequeno")) return { icon: "layers", label: "Mini Atividades" };
    return { icon: "fileText", label: "Ação" };
  };

  // ── 7. Legenda (.infoAltRem) ───────────────────────────────────────────────
  const legend = safeQuery("#formListaCursosEventosExtensao .infoAltRem");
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

  // ── 8. Tabela de Inscrições Abertas (table.listagem) ───────────────────────
  const columnLabels = [
    "Título",
    "Tipo",
    "Inscrições até",
    "Vagas · Total",
    "Vagas · Aprovadas",
    "Vagas · Pendentes",
    "Vagas · Restantes"
  ];

  document.querySelectorAll("#formListaCursosEventosExtensao table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        row.classList.add("sigaa-ux-empty-row");
        const emptyCell = cells[0];
        emptyCell.classList.add("sigaa-ux-empty-cell");
        if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
          const text = (emptyCell.textContent || "").replace(/\s+/g, " ").trim();
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          const emptyIcon = makeIcon("info", "sigaa-ux-empty-icon");
          emptyIcon.setAttribute("aria-hidden", "true");
          box.appendChild(emptyIcon);
          const msg = document.createElement("span");
          msg.textContent = text;
          box.appendChild(msg);
          emptyCell.textContent = "";
          emptyCell.appendChild(box);
        }
        return;
      }

      cells.forEach((cell, idx) => {
        if (columnLabels[idx]) {
          cell.setAttribute("data-label", columnLabels[idx]);
        }
      });

      if (cells[0]) cells[0].classList.add("sigaa-ux-col-title");
      if (cells[1]) cells[1].classList.add("sigaa-ux-col-type");
      if (cells[2]) cells[2].classList.add("sigaa-ux-col-date");
      if (cells[3]) cells[3].classList.add("sigaa-ux-col-num");
      if (cells[4]) cells[4].classList.add("sigaa-ux-col-num");
      if (cells[5]) cells[5].classList.add("sigaa-ux-col-num");
      if (cells[6]) cells[6].classList.add("sigaa-ux-col-num");

      let primaryViewLink = null;
      row.querySelectorAll("a img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        const link = img.closest("a");
        if (!link) return;

        const { icon, label } = resolveActionMeta(src);
        const actionLabel = (link.getAttribute("title") || label).trim();
        const actionCell = link.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.setAttribute("data-label", actionLabel);
        }

        if (!link.classList.contains("sigaa-ux-view-action")) {
          link.classList.add("sigaa-ux-view-action");
          if (src.includes("seta.gif")) link.classList.add("sigaa-ux-enroll-action");
          link.setAttribute("title", actionLabel);
          link.setAttribute("aria-label", actionLabel);
          link.textContent = "";
          link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
        }

        if (src.includes("view.gif") && !primaryViewLink) {
          primaryViewLink = link;
        }
      });

      cells.slice(7).forEach((cell) => {
        if (!cell.querySelector("a")) {
          cell.classList.add("sigaa-ux-col-action-empty");
        }
      });

      const titleCell = cells[0];
      const titleSpan = titleCell ? titleCell.querySelector("span") : null;
      if (primaryViewLink && titleSpan && !titleCell.querySelector("a")) {
        const titleText = (titleSpan.textContent || "").replace(/\s+/g, " ").trim();
        if (titleText) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = titleText;
          titleLink.setAttribute("title", primaryViewLink.getAttribute("title") || "Ver Detalhes");
          titleLink.addEventListener("click", (event) => {
            event.preventDefault();
            primaryViewLink.click();
          });
          titleSpan.textContent = "";
          titleSpan.appendChild(titleLink);
        }
      }
    });
  });

  // Estado vazio fora da tabela (<center style="color:red;">)
  document.querySelectorAll("#formListaCursosEventosExtensao > center").forEach((centerEl) => {
    if (centerEl.querySelector(".sigaa-ux-empty-state")) return;
    const text = (centerEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) return;
    const box = document.createElement("div");
    box.className = "sigaa-ux-empty-state";
    const icon = makeIcon("info", "sigaa-ux-empty-icon");
    icon.setAttribute("aria-hidden", "true");
    const msg = document.createElement("span");
    msg.textContent = text;
    box.append(icon, msg);
    centerEl.removeAttribute("style");
    centerEl.textContent = "";
    centerEl.appendChild(box);
  });

  // ── 9. Link de retorno (Página Inicial) e rodapé ───────────────────────────
  const homeBackForm = Array.from(document.querySelectorAll("#corpo form")).find((f) => {
    const link = f.querySelector("a");
    return link && (link.textContent || "").toLowerCase().includes("página inicial");
  });
  if (homeBackForm && homeBackForm.parentElement) {
    homeBackForm.parentElement.classList.add("sigaa-ux-back-bar");
    const link = homeBackForm.querySelector("a");
    if (link) {
      link.classList.add("sigaa-ux-back-link");
      if (!link.querySelector(".sigaa-ux-back-icon")) {
        link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
      }
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
