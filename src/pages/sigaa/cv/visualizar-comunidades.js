/* SIGAA MAIS — Comunidades Virtuais · Todas as Comunidades Associadas
   Enriquece cabeçalho, painel de usuário, descrição em cards, barra de ação SVG,
   eventual listagem de comunidades e retorno ao menu, preservando JSF/jsfcljs. */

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
    'form[action*="/cv/visualizar_comunidades.jsf"]'
  );
  const isVisualizarComunidades =
    (window.location.pathname.includes("/cv/visualizar_comunidades.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isVisualizarComunidades) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-cv-visualizar-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cv-visualizar-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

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

  // ── 4. Instruções (.descricaoOperacao), barra de ação e listagem ──────────
  if (form) {
    form.classList.add("sigaa-ux-cv-list-form");

    const notice = form.querySelector(".descricaoOperacao");
    if (notice) {
      notice.classList.add("sigaa-ux-operation-notice");
      notice.setAttribute("role", "note");
      const dl = notice.querySelector("dl");
      if (dl && !dl.querySelector(".sigaa-ux-cv-type-card")) {
        const dts = Array.from(dl.querySelectorAll(":scope > dt"));
        dts.forEach((dt) => {
          const card = document.createElement("div");
          card.className = "sigaa-ux-cv-type-card";
          const next = dt.nextElementSibling;
          dl.insertBefore(card, dt);
          card.appendChild(dt);
          if (next && next.tagName === "DD") {
            card.appendChild(next);
          }
        });
      }
    }

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Ações e legenda");

      legend.querySelectorAll("a").forEach((actionLink) => {
        actionLink.querySelectorAll("img, .sigaa-ux-legend-icon").forEach((el) => el.remove());
        const text = (actionLink.textContent || "").replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();

        actionLink.classList.add("sigaa-ux-action-pill");
        actionLink.textContent = "";
        actionLink.append(
          makeIcon("research", "sigaa-ux-action-pill-icon"),
          document.createTextNode(text || "Buscar Comunidades Virtuais")
        );
      });

      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "research";
        let iconClass = "sigaa-ux-legend-icon";

        if (src.includes("delete") || src.includes("cross")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
        } else if (src.includes("check") || src.includes("seta")) {
          iconName = "check";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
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
          { selector: 'a:has(img[src*="view"]), a:has(img[src*="buscar"])', icon: "research", label: "Visualizar comunidade", variant: "", isView: true },
          { selector: 'a:has(img[src*="seta"]), a:has(img[src*="check"])', icon: "check", label: "Acessar", variant: "sigaa-ux-view-action-success", isView: false },
          { selector: 'a:has(img[src*="delete"]), a:has(img[src*="cross"])', icon: "close", label: "Sair / Remover", variant: "sigaa-ux-view-action-danger", isView: false }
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
          const titleIdx = headers.findIndex((h) => /nome|comunidade|título/i.test(h));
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
  }

  // ── 5. Link de retorno (.linkRodape / Portal do Discente) e rodapé ────────
  const backLink =
    document.querySelector('#conteudo .linkRodape a') ||
    document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-cv-footer");
})();
