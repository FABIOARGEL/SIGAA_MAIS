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

  const isLoginPage = Boolean(document.getElementById("formLoginCursosEventosExtensao"));
  const isViewPage = Boolean(
    document.querySelector(
      '#conteudo table.visualizacao, #corpo table.visualizacao, form[action*="/extensao/Atividade/view.jsf"], form[action*="/extensao/viewDadosCursoEvento.jsf"]'
    )
  );
  const form = document.querySelector(
    'form[action*="/extensao/areaInternaCursosEventosExtensao.jsf"], #formListaCursosEventosExtensao, #formCadastroParticipantes'
  );
  const isAreaInterna =
    !isLoginPage &&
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
  if (header && document.body.dataset.sigaaUxPublicShellReady !== "1") {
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
    if (divs[0]) {
      divs[0].classList.add("sigaa-ux-participant-info");
      divs[0].style.removeProperty("width");
      divs[0].style.removeProperty("float");
      divs[0].style.removeProperty("margin-left");
    }
    if (divs[1]) {
      divs[1].classList.add("sigaa-ux-participant-actions");
      divs[1].style.removeProperty("width");
      divs[1].style.removeProperty("margin-left");
      divs[1].style.removeProperty("margin-right");
    }
    const exitLink = participantBar.querySelector("a");
    if (exitLink) {
      exitLink.classList.add("sigaa-ux-participant-exit");
      exitLink.style.removeProperty("color");
      exitLink.setAttribute("aria-label", "Sair da área interna de cursos e eventos");
    }
  }

  // ── 3. Painel lateral e área central ───────────────────────────────────────
  const sidePanel = safeQuery("#painelLateralAreaInterna");
  const centralPanel = safeQuery("#painelCentralAreaInterna1");
  if (centralPanel) {
    centralPanel.classList.add("sigaa-ux-central-panel");
  }

  if (sidePanel) {
    const hasMenuContent = Boolean(sidePanel.querySelector("a, button, li, #menuLateral"));
    if (!hasMenuContent) {
      sidePanel.classList.add("sigaa-ux-side-empty");
    } else {
      sidePanel.classList.add("sigaa-ux-side-filled");
      sidePanel.style.removeProperty("width");
      sidePanel.style.removeProperty("float");
      sidePanel.style.removeProperty("clear");
      sidePanel.style.removeProperty("height");

      if (centralPanel && sidePanel.parentNode === centralPanel.parentNode && !document.querySelector(".sigaa-ux-ext-interna-layout")) {
        const layout = document.createElement("div");
        layout.className = "sigaa-ux-ext-interna-layout";
        sidePanel.parentNode.insertBefore(layout, sidePanel);
        layout.append(sidePanel, centralPanel);
      }

      const menuItems = sidePanel.querySelectorAll("#menuLateral .operacao, #menuLateral .operacao-over");
      menuItems.forEach((item) => {
        item.classList.add("sigaa-ux-ext-menu-item");
        item.removeAttribute("onmouseover");
        item.removeAttribute("onmouseout");
        item.querySelectorAll("[onmouseover], [onmouseout]").forEach((el) => {
          el.removeAttribute("onmouseover");
          el.removeAttribute("onmouseout");
        });

        const link = item.querySelector("a");
        if (!link || link.dataset.sigaaUxIconReady === "1") return;
        link.dataset.sigaaUxIconReady = "1";

        const raw = (link.textContent || "").replace(/\s+/g, " ").trim();
        let iconKey = "chevronRight";
        if (/alterar cadastro|senha/i.test(raw)) iconKey = "user";
        else if (/abertos/i.test(raw)) iconKey = "calendar";
        else if (/meus cursos/i.test(raw)) iconKey = "list";

        const label = document.createElement("span");
        label.textContent = raw;
        link.textContent = "";
        link.append(makeIcon(iconKey, "sigaa-ux-ext-menu-icon"), label);
      });
    }
  }

  // ── 4. Painel de avisos (#painel-erros) e Orientações (.descricaoOperacao) ─
  const alertPanel = safeQuery("#painel-erros");
  if (alertPanel) {
    alertPanel.classList.add("sigaa-ux-alert");
    alertPanel.style.removeProperty("position");
    alertPanel.style.removeProperty("padding-bottom");
    const closeWrap = alertPanel.querySelector("#fechar-painel-erros");
    if (closeWrap) {
      closeWrap.style.removeProperty("position");
      closeWrap.style.removeProperty("bottom");
      closeWrap.style.removeProperty("right");
      const closeLink = closeWrap.querySelector("a");
      if (closeLink) {
        closeLink.style.removeProperty("color");
        closeLink.style.removeProperty("font-size");
      }
    }
  }

  const descriptionBox = safeQuery("#painelCentralAreaInterna1 .descricaoOperacao");
  if (descriptionBox) {
    descriptionBox.style.removeProperty("width");
    descriptionBox.style.removeProperty("margin");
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
  function enhanceDateRangeCell(fieldCell) {
    const calImgs = Array.from(fieldCell.querySelectorAll('img[src*="calendar.gif"]'));
    if (calImgs.length === 0) return;

    fieldCell.classList.add("sigaa-ux-date-range-cell");
    const dateInputs = Array.from(fieldCell.querySelectorAll('input[type="text"]'));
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

    Array.from(fieldCell.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = node.textContent.trim();
        if (txt === "a" || txt === "até") {
          const sep = document.createElement("span");
          sep.className = "sigaa-ux-date-sep";
          sep.textContent = "até";
          node.parentNode.replaceChild(sep, node);
        }
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "I") {
        const txt = (node.textContent || "").trim().toLowerCase();
        if (txt === "a" || txt === "até") {
          const sep = document.createElement("span");
          sep.className = "sigaa-ux-date-sep";
          sep.textContent = "até";
          node.parentNode.replaceChild(sep, node);
        }
      }
    });
  }

  const searchTable = safeQuery("#formListaCursosEventosExtensao table.formulario");
  if (searchTable) {
    searchTable.classList.add("sigaa-ux-search-form");
    searchTable.querySelectorAll("tbody tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length >= 3) {
        cells[0].classList.add("sigaa-ux-form-check");
        cells[1].classList.add("sigaa-ux-form-label");
        cells[2].classList.add("sigaa-ux-form-field");
        enhanceDateRangeCell(cells[2]);
      } else if (cells.length === 2) {
        cells[0].classList.add("sigaa-ux-form-label");
        cells[1].classList.add("sigaa-ux-form-field");
        enhanceDateRangeCell(cells[1]);
      }
    });
  }

  // ── 5b. Formulário de Cadastro/Alteração (#formCadastroParticipantes) ──────
  const profileForm = safeQuery("#formCadastroParticipantes");
  const profileTable = profileForm ? profileForm.querySelector("table.formulario") : null;
  if (profileForm && profileTable) {
    profileTable.classList.add("sigaa-ux-profile-form");
    profileTable.style.removeProperty("width");

    profileTable.querySelectorAll(":scope > tbody > tr").forEach((tr) => {
      const directCells = Array.from(tr.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
      if (
        directCells.length === 1 &&
        directCells[0].tagName === "TD" &&
        !directCells[0].classList.contains("subFormulario") &&
        !directCells[0].querySelector("table, input, select, textarea") &&
        (directCells[0].textContent || "").replace(/\u00a0/g, "").trim() === ""
      ) {
        tr.classList.add("sigaa-ux-spacer-row");
      }
    });

    const radioTable = profileForm.querySelector('table[id*="exibirNomeSocialEmDocumentos"]');
    if (radioTable) {
      radioTable.classList.add("sigaa-ux-radio-group");
    }

    profileTable.querySelectorAll(":scope > tbody > tr > td[colspan='4'] > table").forEach((nested) => {
      if (!nested.classList.contains("sigaa-ux-radio-group")) {
        nested.classList.add("sigaa-ux-nested-auth-table");
        nested.style.removeProperty("width");
      }
    });

    const birthInput = profileForm.querySelector('input[id*="dataNascimento"]');
    const birthCalImg = birthInput && birthInput.parentElement ? birthInput.parentElement.querySelector('img[src*="calendar.gif"]') : null;
    if (birthInput && birthCalImg && !birthInput.closest(".sigaa-ux-date-group")) {
      if (!birthInput.getAttribute("placeholder")) {
        birthInput.setAttribute("placeholder", "dd/mm/aaaa");
      }
      const group = document.createElement("span");
      group.className = "sigaa-ux-date-group";
      birthInput.parentNode.insertBefore(group, birthInput);
      group.appendChild(birthInput);
      const trigger = wrapLegacyIconWithSvg(
        birthCalImg,
        "calendar",
        "sigaa-ux-calendar-trigger",
        "Selecionar data de nascimento no calendário"
      );
      if (trigger) {
        group.appendChild(trigger);
        if (SigaaUX.DOM.attachNativeDatePicker) {
          SigaaUX.DOM.attachNativeDatePicker(trigger, birthInput, birthCalImg);
        }
      }
    }

    const cepRow = profileForm.querySelector("tr.linhaCep");
    if (cepRow) {
      const cepLink = cepRow.querySelector('a[onclick*="ConsultadorCep"]');
      const cepImg = cepLink ? cepLink.querySelector('img[src*="buscar.gif"]') : null;
      if (cepLink && cepImg && !cepLink.classList.contains("sigaa-ux-cep-trigger")) {
        cepLink.classList.add("sigaa-ux-cep-trigger");
        cepLink.setAttribute("title", "Buscar endereço pelo CEP");
        cepLink.setAttribute("aria-label", "Buscar endereço pelo CEP");
        cepImg.remove();
        cepLink.appendChild(makeIcon("find", "sigaa-ux-cep-icon"));
      }
    }

    profileForm.querySelectorAll("center").forEach((centerEl) => {
      const reqImg = centerEl.querySelector('img[src*="required.gif"]');
      if (!reqImg) return;
      centerEl.classList.add("sigaa-ux-required-legend");
      const badge = document.createElement("span");
      badge.className = "sigaa-ux-required-dot";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "*";
      reqImg.replaceWith(badge);
      centerEl.querySelectorAll("br").forEach((br) => br.remove());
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

  // Estado vazio fora da tabela (<center style="color:red;"> ou <div style="color:red;">)
  document.querySelectorAll('#formListaCursosEventosExtensao > center, #formListaCursosEventosExtensao > div[style*="color:red"]').forEach((emptyEl) => {
    if (emptyEl.querySelector(".sigaa-ux-empty-state")) return;
    const text = (emptyEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) return;
    const box = document.createElement("div");
    box.className = "sigaa-ux-empty-state";
    const icon = makeIcon("info", "sigaa-ux-empty-icon");
    icon.setAttribute("aria-hidden", "true");
    const msg = document.createElement("span");
    msg.textContent = text;
    box.append(icon, msg);
    emptyEl.removeAttribute("style");
    emptyEl.textContent = "";
    emptyEl.appendChild(box);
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
