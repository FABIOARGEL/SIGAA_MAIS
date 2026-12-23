/* SIGAA MAIS — Pesquisa · Lista de Projetos de Pesquisa
   Enriquece cabeçalho, painel de usuário e formulário de busca de projetos
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const hasOtherModuleForm = Boolean(
    document.querySelector(
      '#conteudo form[action*="/sae/"], #conteudo form[action*="/graduacao/"], #conteudo form[action*="/extensao/"], #conteudo form[action*="/monitoria/"], #conteudo form[action*="/biblioteca/"], #conteudo form[action*="/estagio/"], #conteudo form[action*="/ensino/"], #conteudo form[action*="/diplomas/"], #conteudo form[action*="/projetos/"]'
    )
  );

  const headingText = (document.querySelector("#conteudo > h2")?.textContent || "").trim();
  const isPesquisaContext =
    (window.location.pathname.includes("/pesquisa/") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[action*="/pesquisa/"]')) ||
    /projeto de pesquisa|plano de trabalho/i.test(headingText);

  const isPesquisaView =
    !hasOtherModuleForm &&
    ((window.location.pathname.includes("/pesquisa/projetoPesquisa/criarProjetoPesquisa.do") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(document.querySelector("form#formPlanoTrabalho")) ||
      (isPesquisaContext && Boolean(document.querySelector("table.visualizacao"))));

  const isPlanosList =
    !isPesquisaView &&
    !hasOtherModuleForm &&
    ((window.location.pathname.includes("/pesquisa/planoTrabalho/wizard.do") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(document.querySelector("#conteudo h2.tituloPagina"))) &&
    Boolean(document.querySelector("#conteudo table.listagem:not(.voltar table.listagem)"));

  const isPesquisaProjetos =
    isPesquisaView ||
    isPlanosList ||
    (window.location.pathname.includes("/pesquisa/projetoPesquisa/buscarProjetos.do") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[name="projetoPesquisaForm"]'));

  if (!isPesquisaProjetos) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-pesquisa-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-pesquisa-active");
  if (isPesquisaView) {
    document.body.classList.add("sigaa-ux-pesquisa-view-active");
  }
  if (isPlanosList) {
    document.body.classList.add("sigaa-ux-planos-list-active");
  }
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

  // ── 3. Formulário de busca: feedback visual e auto-marcação acessível ──────
  const form = safeQuery('form[name="projetoPesquisaForm"]');
  if (form) {
    const rows = form.querySelectorAll("table.formulario > tbody > tr");
    rows.forEach((row) => {
      const checkbox = row.querySelector('td:first-child input[type="checkbox"][name="filtros"]');
      if (!checkbox) return;

      const syncActiveState = () => {
        row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
      };
      syncActiveState();
      checkbox.addEventListener("change", syncActiveState);

      // Marca o filtro ao alterar/digitar nos controles via teclado ou toque
      const controls = row.querySelectorAll(
        'input[type="text"], input[type="radio"], select'
      );
      controls.forEach((control) => {
        const activateFilter = () => {
          if (control.tagName === "SELECT" && control.value === "-1") {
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
  }

  // ── 4. Resultados pós-busca: cards mobile, badges e toggle de filtros ──────
  const resultTables = document.querySelectorAll("#conteudo table.listagem:not(.voltar table.listagem)");
  if (resultTables.length > 0 && form) {
    const filterTable = form.querySelector("table.formulario");
    const caption = filterTable && filterTable.querySelector(":scope > caption.listagem");
    const filterBody = filterTable && filterTable.querySelector(":scope > tbody");
    if (caption && !caption.querySelector(".sigaa-ux-filters-toggle")) {
      if (filterBody && !filterBody.id) {
        filterBody.id = "sigaa-ux-pesquisa-filters-body";
      }
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sigaa-ux-filters-toggle";
      if (filterBody && filterBody.id) {
        toggleBtn.setAttribute("aria-controls", filterBody.id);
      }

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

  // Substitui os GIFs da legenda (.infoAltRem) por ícones SVG do SIGAA MAIS
  document.querySelectorAll("#conteudo .infoAltRem img").forEach((img) => {
    if (img.previousElementSibling?.classList.contains("sigaa-ux-legend-icon")) return;
    const src = (img.getAttribute("src") || "").toLowerCase();
    let iconName = "research";
    if (src.includes("seta")) iconName = "chevronRight";
    else if (src.includes("delete") || src.includes("excluir")) iconName = "trash";
    const icon = makeIcon(iconName, "sigaa-ux-legend-icon");
    icon.setAttribute("aria-hidden", "true");
    img.replaceWith(icon);
  });

  // Remove <style> legado embutido que injeta padding/borda em table.listagem e tr.ano
  document.querySelectorAll("#conteudo > style").forEach((styleEl) => {
    const css = styleEl.textContent || "";
    if (css.includes("table.listagem tr.ano") || /table\.listagem\s+(th|td)/.test(css)) {
      styleEl.remove();
    }
  });

  const clearCellBorders = (table) => {
    if (document.documentElement.getAttribute("data-sigaa-ux-theme") === "high-contrast") {
      return;
    }
    table.removeAttribute("border");
    table.removeAttribute("rules");
    table.setAttribute("cellspacing", "0");
    table.setAttribute("cellpadding", "0");
    table.querySelectorAll("thead, tbody, tfoot, tr, th, td").forEach((el) => {
      el.style.setProperty("border", "0", "important");
      el.style.setProperty("border-top", "0", "important");
      el.style.setProperty("border-right", "0", "important");
      el.style.setProperty("border-bottom", "0", "important");
      el.style.setProperty("border-left", "0", "important");
      el.style.setProperty("border-width", "0", "important");
      el.style.setProperty("border-style", "none", "important");
      el.style.setProperty("border-color", "transparent", "important");
      el.style.setProperty("outline", "0", "important");
      el.style.setProperty("box-shadow", "none", "important");
    });
  };

  const buildMobileProjectCards = (table) => {
    if (isPlanosList) return;
    const scrollWrap = table.closest(".sigaa-ux-table-scroll");
    if (!scrollWrap || scrollWrap.nextElementSibling?.classList.contains("sigaa-ux-project-cards")) {
      return;
    }

    const section = document.createElement("section");
    section.className = "sigaa-ux-project-cards";

    const captionText = (table.querySelector("caption")?.textContent || "Projetos de Pesquisa encontrados").replace(/\s+/g, " ").trim();
    section.setAttribute("aria-label", captionText);

    const header = document.createElement("div");
    header.className = "sigaa-ux-project-cards-head";
    header.textContent = captionText;
    section.appendChild(header);

    const list = document.createElement("div");
    list.className = "sigaa-ux-project-cards-list";

    table.querySelectorAll("tbody tr").forEach((row) => {
      if (row.classList.contains("ano") || row.classList.contains("orientador")) {
        const yearText = (row.textContent || "").replace(/\s+/g, " ").trim();
        if (yearText) {
          const yearBar = document.createElement("div");
          yearBar.className = "sigaa-ux-project-year";
          yearBar.textContent = yearText;
          list.appendChild(yearBar);
        }
        return;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length < 6) return;

      const codigo = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
      const centro = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
      const titleCell = cells[2];
      const titleLinkEl = titleCell.querySelector(".sigaa-ux-title-link");
      const titleText = (titleLinkEl ? titleLinkEl.textContent : titleCell.childNodes[0]?.textContent || "").replace(/\s+/g, " ").trim();
      const coordText = (titleCell.querySelector("i")?.textContent || "").replace(/\s+/g, " ").trim();
      const tipo = (cells[3].textContent || "").replace(/\s+/g, " ").trim();
      const situacao = (cells[4].textContent || "").replace(/\s+/g, " ").trim();
      const dataCadastro = (cells[5].textContent || "").replace(/\s+/g, " ").trim();
      const viewAnchor = row.querySelector('a[href*="criarProjetoPesquisa.do"], a[href*="planoTrabalho/wizard.do"]');
      const viewHref = viewAnchor ? viewAnchor.getAttribute("href") : "";

      const card = document.createElement("article");
      card.className = "sigaa-ux-project-card";

      const topRow = document.createElement("div");
      topRow.className = "sigaa-ux-project-card-top";

      const codeEl = document.createElement("span");
      codeEl.className = "sigaa-ux-project-code";
      codeEl.textContent = codigo || "Sem código";
      topRow.appendChild(codeEl);

      if (situacao) {
        const statusEl = document.createElement("span");
        statusEl.className = "sigaa-ux-project-status";
        const upper = situacao.toUpperCase();
        if (upper.includes("ANDAMENTO") || upper.includes("APROVADO") || upper.includes("RENOVADO")) {
          statusEl.classList.add("is-active");
        }
        statusEl.textContent = situacao;
        topRow.appendChild(statusEl);
      }

      card.appendChild(topRow);

      if (titleText) {
        const titleEl = viewHref ? document.createElement("a") : document.createElement("p");
        titleEl.className = "sigaa-ux-project-title";
        if (viewHref) titleEl.href = viewHref;
        titleEl.textContent = titleText;
        card.appendChild(titleEl);
      }

      if (coordText) {
        const coordEl = document.createElement("p");
        coordEl.className = "sigaa-ux-project-coord";
        coordEl.textContent = coordText;
        card.appendChild(coordEl);
      }

      const metaParts = [];
      if (centro) metaParts.push(["Centro", centro]);
      if (tipo) metaParts.push(["Tipo", tipo]);
      if (dataCadastro) metaParts.push(["Cadastro", dataCadastro]);

      if (metaParts.length > 0) {
        const metaRow = document.createElement("div");
        metaRow.className = "sigaa-ux-project-meta";
        metaParts.forEach(([label, value]) => {
          const item = document.createElement("span");
          item.className = "sigaa-ux-project-meta-item";
          const labelSpan = document.createElement("span");
          labelSpan.className = "sigaa-ux-project-meta-label";
          labelSpan.textContent = `${label}: `;
          const valSpan = document.createElement("strong");
          valSpan.textContent = value;
          item.append(labelSpan, valSpan);
          metaRow.appendChild(item);
        });
        card.appendChild(metaRow);
      }

      if (viewHref) {
        const btn = document.createElement("a");
        btn.className = "sigaa-ux-project-action";
        btn.href = viewHref;
        btn.setAttribute("aria-label", "Visualizar Projeto");
        const icon = makeIcon("research", "sigaa-ux-view-icon");
        icon.setAttribute("aria-hidden", "true");
        const btnLabel = document.createElement("span");
        btnLabel.textContent = "Visualizar Projeto";
        btn.append(icon, btnLabel);
        card.appendChild(btn);
      }

      list.appendChild(card);
    });

    section.appendChild(list);

    const footerText = (table.querySelector("tfoot td")?.textContent || "").replace(/\s+/g, " ").trim();
    if (footerText) {
      const footer = document.createElement("div");
      footer.className = "sigaa-ux-project-cards-foot";
      footer.textContent = footerText;
      section.appendChild(footer);
    }

    scrollWrap.insertAdjacentElement("afterend", section);
  };

  resultTables.forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    clearCellBorders(table);

    if (typeof MutationObserver !== "undefined") {
      const themeObserver = new MutationObserver(() => {
        if (document.documentElement.getAttribute("data-sigaa-ux-theme") === "high-contrast") {
          table.querySelectorAll("thead, tbody, tfoot, tr, th, td").forEach((el) => {
            ["border", "border-top", "border-right", "border-bottom", "border-left", "border-width", "border-style", "border-color", "outline", "box-shadow"].forEach((prop) => {
              el.style.removeProperty(prop);
            });
          });
        } else {
          clearCellBorders(table);
        }
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-sigaa-ux-theme"],
      });
    }

    table.querySelectorAll("thead th").forEach((th) => {
      if (th.textContent && th.textContent.includes("/")) {
        th.textContent = th.textContent.replace(/\s*\/\s*/g, " / ");
      }
    });

    table.querySelectorAll("tbody tr").forEach((row) => {
      if (row.classList.contains("ano") || row.classList.contains("orientador")) return;
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      const viewLink = row.querySelector(
        'a[href*="criarProjetoPesquisa.do"], a[href*="planoTrabalho/wizard.do"]'
      );
      const viewHref = viewLink ? viewLink.getAttribute("href") : "";
      const titleColIdx = isPlanosList ? 0 : 2;

      cells.forEach((td, idx) => {
        if (idx === titleColIdx) {
          td.classList.add("sigaa-ux-col-title");
          if (viewHref && !td.querySelector(".sigaa-ux-title-link")) {
            const titleNodes = [];
            for (const node of Array.from(td.childNodes)) {
              if (node.nodeType === Node.ELEMENT_NODE && (node.tagName === "BR" || node.tagName === "I")) {
                break;
              }
              titleNodes.push(node);
            }
            const hasText = titleNodes.some((n) => (n.textContent || "").trim() !== "");
            if (hasText) {
              const titleLink = document.createElement("a");
              titleLink.className = "sigaa-ux-title-link";
              titleLink.href = viewHref;
              td.insertBefore(titleLink, titleNodes[0]);
              titleNodes.forEach((n) => titleLink.appendChild(n));
            }
          }
        } else if (
          td.querySelector('a[href*="criarProjetoPesquisa.do"], a[href*="planoTrabalho/wizard.do"]')
        ) {
          td.classList.add("sigaa-ux-col-action");
          const link = td.querySelector(
            'a[href*="criarProjetoPesquisa.do"], a[href*="planoTrabalho/wizard.do"]'
          );
          if (link && !link.classList.contains("sigaa-ux-view-action")) {
            link.classList.add("sigaa-ux-view-action");
            const actionLabel = isPlanosList ? "Visualizar Plano de Trabalho" : "Visualizar Projeto";
            link.setAttribute("title", actionLabel);
            link.setAttribute("aria-label", actionLabel);
            link.textContent = "";
            link.appendChild(makeIcon("research", "sigaa-ux-view-icon"));
          }
        }
      });
    });

    buildMobileProjectCards(table);
  });

  // ── 5. Visualização de Projeto de Pesquisa (criarProjetoPesquisa.do) ───────
  if (isPesquisaView) {
    const odsImg = document.querySelector('table.visualizacao img[src*="/img/ODS/"]');
    if (odsImg) {
      const odsCell = odsImg.closest("td");
      if (odsCell) odsCell.classList.add("sigaa-ux-ods-cell");
    }

    const cronograma = document.getElementById("cronograma");
    if (cronograma && cronograma.parentElement) {
      cronograma.parentElement.classList.add("sigaa-ux-cronograma-scroll");
    }

    document.querySelectorAll('table.visualizacao a[href*="planoTrabalho/wizard.do"]').forEach((link) => {
      const table = link.closest("table.subFormulario");
      if (table) table.classList.add("sigaa-ux-planos-table");

      link.classList.add("sigaa-ux-view-action");
      link.setAttribute("title", "Visualizar Plano");
      link.setAttribute("aria-label", "Visualizar Plano");
      link.textContent = "";
      link.appendChild(makeIcon("research", "sigaa-ux-view-icon"));

      const row = link.closest("tr");
      const titleCell = row && row.querySelector("td:first-child");
      const href = link.getAttribute("href");
      if (titleCell && href && !titleCell.querySelector(".sigaa-ux-title-link")) {
        const titleLink = document.createElement("a");
        titleLink.className = "sigaa-ux-title-link";
        titleLink.href = href;
        titleLink.textContent = titleCell.textContent;
        titleCell.textContent = "";
        titleCell.appendChild(titleLink);
      }
    });
  }

  // ── 6. Rodapé ──────────────────────────────────────────────────────────────
  addClass(safeQuery("#rodape"), "sigaa-ux-pesquisa-footer");
})();
