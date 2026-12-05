/* SIGAA MAIS — Monitoria · Consultar Situação dos Projetos de Ensino
   Enriquece cabeçalho, painel de usuário e formulário de busca de projetos de ensino
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces/Prototype). */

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
    'form#formBusca[action*="/monitoria/ProjetoMonitoria/consultar_projeto.jsf"], form[name="formBusca"][action*="/monitoria/ProjetoMonitoria/"]'
  );
  const isMonitoriaProjetos =
    (window.location.pathname.includes("/monitoria/ProjetoMonitoria/consultar_projeto.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isMonitoriaProjetos) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-monitoria-projetos-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-monitoria-projetos-active");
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

  // ── 3. Formulário de busca: feedback visual, sub-tabela e acessibilidade ───
  if (form) {
    const rows = form.querySelectorAll("table.formulario > tbody > tr");
    rows.forEach((row) => {
      const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
      const label = row.querySelector("td:nth-child(2) label");
      const labelText = label ? label.textContent.replace(/:\s*$/, "").trim() : "";

      // Marca sub-tabela interna de Componente Curricular
      const subtable = row.querySelector("td:nth-child(3) table");
      if (subtable) {
        subtable.classList.add("sigaa-ux-componente-subtable");
      }

      if (!checkbox) return;

      const syncActiveState = () => {
        row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
      };
      syncActiveState();
      checkbox.addEventListener("change", syncActiveState);

      const controls = row.querySelectorAll('input[type="text"], select');
      controls.forEach((control) => {
        // Garante aria-label acessível quando o <label for> aponta para o checkbox
        if (!control.getAttribute("aria-label")) {
          if (control.id === "formBusca:codigo") {
            control.setAttribute("aria-label", "Código do Componente");
          } else if (control.id === "disciplina") {
            control.setAttribute("aria-label", "Nome do Componente");
          } else if (labelText) {
            control.setAttribute("aria-label", labelText);
          }
        }

        const activateFilter = () => {
          if (control.tagName === "SELECT" && control.value === "0") {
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

  // ── 4. Resultados pós-busca ou estado vazio ────────────────────────────────
  const resultTables = document.querySelectorAll("#conteudo table.listagem");
  if (resultTables.length > 0 && form) {
    const filterTable = form.querySelector("table.formulario");
    const caption = filterTable && filterTable.querySelector(":scope > caption");
    const filterBody = filterTable && filterTable.querySelector(":scope > tbody");
    if (caption && !caption.querySelector(".sigaa-ux-filters-toggle")) {
      if (filterBody && !filterBody.id) {
        filterBody.id = "sigaa-ux-monitoria-filters-body";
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
    const src = img.getAttribute("src") || "";
    const iconName = src.includes("seta") ? "chevronRight" : "research";
    const icon = makeIcon(iconName, "sigaa-ux-legend-icon");
    icon.setAttribute("aria-hidden", "true");
    img.replaceWith(icon);
  });

  // Envolve tabelas de resultados, substitui lupa por SVG, cria link no título e data-label mobile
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

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        row.classList.add("sigaa-ux-group-row");
        cells[0].classList.add("sigaa-ux-group-cell");
        return;
      }

      const viewLink = row.querySelector('a[id*="btViewProjeto"], a:has(img[src*="view.gif"])');
      if (viewLink && !viewLink.classList.contains("sigaa-ux-view-action")) {
        const actionTitle = viewLink.getAttribute("title") || "Visualizar Projeto de Monitoria";
        viewLink.classList.add("sigaa-ux-view-action");
        viewLink.setAttribute("title", actionTitle);
        viewLink.setAttribute("aria-label", actionTitle);
        const legacyImg = viewLink.querySelector("img");
        if (legacyImg) {
          legacyImg.replaceWith(makeIcon("research", "sigaa-ux-view-icon"));
        } else if (!viewLink.querySelector(".sigaa-ux-view-icon")) {
          viewLink.appendChild(makeIcon("research", "sigaa-ux-view-icon"));
        }
      }

      cells.forEach((td, idx) => {
        if (td.contains(viewLink)) {
          td.classList.add("sigaa-ux-col-action");
          return;
        }

        if (idx === 1) {
          td.classList.add("sigaa-ux-col-title");
          if (viewLink && !td.querySelector(".sigaa-ux-title-link")) {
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
              titleLink.href = "#";
              titleLink.setAttribute("aria-label", `Visualizar projeto: ${titleNodes.map((n) => n.textContent || "").join("").trim()}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                viewLink.click();
              });
              td.insertBefore(titleLink, titleNodes[0]);
              titleNodes.forEach((n) => titleLink.appendChild(n));
            }
          }
        }

        if (!td.hasAttribute("data-label") && headers[idx]) {
          td.setAttribute("data-label", headers[idx]);
        }
      });
    });
  });

  // Estado vazio legado (<center><i> Nenhum Projeto localizado </i></center>)
  document.querySelectorAll("#conteudo > center").forEach((centerEl) => {
    const italic = centerEl.querySelector("i");
    if (!italic || centerEl.classList.contains("sigaa-ux-empty-state")) return;
    const box = document.createElement("div");
    box.className = "sigaa-ux-empty-state";
    box.setAttribute("role", "status");
    box.append(makeIcon("research", "sigaa-ux-empty-icon"));
    const text = document.createElement("span");
    text.textContent = (italic.textContent || "").replace(/\s+/g, " ").trim();
    box.appendChild(text);
    centerEl.replaceWith(box);
  });

  // ── 5. Link de retorno e Rodapé ────────────────────────────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.removeAttribute("style");
    backLink.parentElement.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-monitoria-footer");
})();
