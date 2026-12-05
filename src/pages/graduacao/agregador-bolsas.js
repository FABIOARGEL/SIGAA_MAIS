/* SIGAA MAIS — Graduação · Vagas de Bolsas Disponíveis na UFOPA
   Enriquece cabeçalho, painel de usuário, formulário dinâmico de busca e resultados
   preservando mostrarFiltrosOportunidades(), RichFaces/A4J e Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isAcoesView = Boolean(
    document.querySelector('form[action*="/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf"]')
  );
  const form = document.querySelector(
    'form#busca[action*="/graduacao/agregador_bolsa/busca.jsf"], form[name="busca"][action*="/graduacao/agregador_bolsa/"]'
  );
  const isAgregadorBolsas =
    !isAcoesView &&
    ((window.location.pathname.includes("/graduacao/agregador_bolsa/busca.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isAgregadorBolsas) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-agregador-bolsas-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-agregador-bolsas-active");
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

  // ── 3. Formulário de busca: feedback visual e acessibilidade ───────────────
  if (form) {
    form.querySelectorAll("table.formulario > tbody > tr").forEach((row) => {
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
          if (control.tagName === "SELECT" && (control.value === "0" || control.value === "-1")) {
            return;
          }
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

    const reqImg = form.querySelector('img[src*="required.gif"]');
    if (reqImg && reqImg.parentElement) {
      const note = reqImg.parentElement;
      note.classList.add("sigaa-ux-required-note");
      note.removeAttribute("align");
      const star = document.createElement("span");
      star.className = "sigaa-ux-required-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = "*";
      reqImg.replaceWith(star);
    }
  }

  // ── 4. Legenda (.infoAltRem) e Tabela de resultados (table.listagem) ───────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "research";
      if (src.includes("aluno.png")) iconName = "user";
      else if (src.includes("email_go.png")) iconName = "mail";
      else if (src.includes("view.gif")) iconName = "research";

      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(iconName, "sigaa-ux-legend-icon"));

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

  const resultTables = document.querySelectorAll("#conteudo table.listagem");
  if (resultTables.length > 0 && form) {
    const caption = form.querySelector("table.formulario > caption");
    if (caption && !caption.querySelector(".sigaa-ux-filters-toggle")) {
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sigaa-ux-filters-toggle";

      const syncCollapsed = (collapsed) => {
        form.classList.toggle("sigaa-ux-filters-collapsed", collapsed);
        toggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        toggleBtn.textContent = collapsed ? "Mostrar filtros" : "Ocultar filtros";
      };

      syncCollapsed(true);
      toggleBtn.addEventListener("click", () => {
        syncCollapsed(!form.classList.contains("sigaa-ux-filters-collapsed"));
      });
      caption.appendChild(toggleBtn);
    }
  }

  resultTables.forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim()
    );

    let currentResp = "";

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        if (cells[0].classList.contains("responsavelBolsa")) {
          row.classList.add("sigaa-ux-group-row");
          currentResp = (cells[0].textContent || "")
            .replace(/\s+/g, " ")
            .replace(/^respons[áa]vel\s*:\s*/i, "")
            .trim();
        }
        return;
      }

      const detailLink = row.querySelector('a[id*="vetProjDetalhes"], a:has(img[src*="view.gif"])');

      const actionConfigs = [
        { selector: 'a[id*="vetProjDetalhes"], a:has(img[src*="view.gif"])', icon: "research", label: "Detalhes do projeto" },
        { selector: 'a[id*="cadastrarInteresse"], a:has(img[src*="aluno.png"])', icon: "user", label: "Participar da seleção" },
        { selector: 'a[id*="envMsgResponsavel"], a:has(img[src*="email_go.png"])', icon: "mail", label: "Enviar mensagem ao responsável" }
      ];

      actionConfigs.forEach(({ selector, icon, label }) => {
        const link = row.querySelector(selector);
        if (!link) return;
        const actionCell = link.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.removeAttribute("nowrap");
          actionCell.removeAttribute("width");
          actionCell.querySelectorAll("img.rich-spacer").forEach((sp) => sp.remove());
          let group = actionCell.querySelector(".sigaa-ux-action-group");
          if (!group) {
            group = document.createElement("div");
            group.className = "sigaa-ux-action-group";
            actionCell.appendChild(group);
          }
          group.appendChild(link);
        }
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const actionLabel = link.getAttribute("title") || label;
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", actionLabel);
          link.setAttribute("aria-label", actionLabel);
          const legacyImg = link.querySelector("img:not(.rich-spacer)");
          if (legacyImg) {
            legacyImg.replaceWith(makeIcon(icon, "sigaa-ux-view-icon"));
          } else if (!link.querySelector(".sigaa-ux-view-icon")) {
            link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
          }
        }
      });

      let rowResp = currentResp;

      cells.forEach((cell, idx) => {
        if (cell.classList.contains("sigaa-ux-col-action")) return;

        const headerText = headers[idx] || "";
        if (idx === 0) {
          cell.classList.add("sigaa-ux-col-title");
          if (detailLink && !cell.querySelector(".sigaa-ux-title-link")) {
            const titleText = (cell.textContent || "").replace(/\s+/g, " ").trim();
            if (titleText) {
              const titleLink = document.createElement("a");
              titleLink.className = "sigaa-ux-title-link";
              titleLink.href = "#";
              titleLink.textContent = titleText;
              titleLink.setAttribute("aria-label", `Ver detalhes de ${titleText}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                detailLink.click();
              });
              cell.textContent = "";
              cell.appendChild(titleLink);
            }
          }
        } else if (/unidade/i.test(headerText) || (!headerText && idx === 1)) {
          cell.classList.add("sigaa-ux-col-unit");
        } else if (/respons[áa]vel|orientador|coordenador/i.test(headerText) || (!headerText && cells.length >= 5 && idx === 2)) {
          cell.classList.add("sigaa-ux-col-resp");
          const cellResp = (cell.textContent || "").replace(/\s+/g, " ").trim();
          if (cellResp && !rowResp) rowResp = cellResp;
        } else if (/vaga/i.test(headerText) || (!headerText && ((cells.length >= 5 && idx === 3) || (cells.length === 4 && idx === 2)))) {
          cell.classList.add("sigaa-ux-col-vagas");
        }

        if (!cell.hasAttribute("data-label") && headers[idx]) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      const titleCell = row.querySelector("td.sigaa-ux-col-title");
      if (titleCell && rowResp && !titleCell.querySelector(".sigaa-ux-mobile-resp")) {
        const respEl = document.createElement("span");
        respEl.className = "sigaa-ux-mobile-resp";
        respEl.textContent = `Resp.: ${rowResp}`;
        titleCell.appendChild(respEl);
      }
    });
  });

  // ── 5. Link de retorno e Rodapé ────────────────────────────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.parentElement.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-agregador-footer");
})();
