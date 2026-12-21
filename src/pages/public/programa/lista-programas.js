/* SIGAA MAIS — Portal Público · Programas de Pós-Graduação da UFOPA
   Rota: /sigaa/public/programa/lista.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("#form") : null;
  const isTarget =
    /^\/sigaa\/public\/programa\/lista\.jsf$/i.test(path) ||
    Boolean(
      form &&
        String(form.getAttribute("action") || "").includes("/programa/lista.jsf") &&
        (form.querySelector("#form\\:nomePrograma") || form.querySelector("#form\\:programas"))
    );

  if (!isTarget || !corpo || !form) return;
  if (!document.body || document.body.dataset.sigaaUxPublicProgramas === "1") return;

  document.body.dataset.sigaaUxPublicProgramas = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-programas-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-programas-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("graduation", "sigaa-ux-programas-title-icon"), span);
  }

  // 2. Formulário de critérios de consulta
  const formTable = form.querySelector("table.formulario");
  if (formTable) {
    const caption = formTable.querySelector("caption");
    if (caption && !caption.querySelector(".sigaa-ux-programas-caption-icon")) {
      const capText = document.createElement("span");
      capText.textContent = cleanText(caption);
      caption.replaceChildren(makeIcon("research", "sigaa-ux-programas-caption-icon"), capText);
    }

    const fieldRows = Array.from(formTable.querySelectorAll(":scope > tbody > tr"));
    fieldRows.forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length < 2) return;
      const labelCell = cells[0];
      const fieldCell = cells[1];
      const control = fieldCell.querySelector("input, select, textarea");
      const rawLabel = cleanText(labelCell);

      if (control && rawLabel && !labelCell.querySelector("label")) {
        const label = document.createElement("label");
        if (control.id) label.setAttribute("for", control.id);
        label.className = "sigaa-ux-programas-field-label";
        label.textContent = rawLabel;
        labelCell.replaceChildren(label);
      }
    });

    const nomeInput = form.querySelector("#form\\:nomePrograma");
    if (nomeInput && !nomeInput.getAttribute("placeholder")) {
      nomeInput.setAttribute("placeholder", "Digite uma palavra-chave do programa...");
    }

    const buscarBtn = form.querySelector("#form\\:buscar");
    if (buscarBtn) buscarBtn.classList.add("sigaa-ux-programas-btn-primary");

    const cancelarBtn = form.querySelector("#form\\:cancelar");
    if (cancelarBtn) cancelarBtn.classList.add("sigaa-ux-programas-btn-secondary");

    const tfootTd = formTable.querySelector("tfoot td");
    if (tfootTd) {
      Array.from(tfootTd.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.textContent = "";
      });
    }
  }

  // 3. Legenda com ícone SVG
  const legendEl = form.querySelector(".legenda");
  if (legendEl && !legendEl.dataset.sigaaUxEnhanced) {
    legendEl.dataset.sigaaUxEnhanced = "1";
    const chip = document.createElement("span");
    chip.className = "sigaa-ux-programas-legend-item";
    const label = document.createElement("span");
    label.textContent = "Visualizar Programa";
    chip.append(makeIcon("externalLink", "sigaa-ux-programas-legend-icon"), label);
    legendEl.replaceChildren(chip);
  }

  // 4. Agrupar listagem por centro em grade de cards (preserva links originais dentro de #form)
  const listTable = form.querySelector("table.listagem");
  if (listTable && !form.querySelector(".sigaa-ux-programas-grid")) {
    const tfoot = listTable.querySelector("tfoot");
    const caption = listTable.querySelector("caption");
    const summaryText = cleanText(tfoot) || cleanText(caption);

    const groups = [];
    let currentGroup = null;

    const rows = Array.from(listTable.querySelectorAll(":scope > tbody > tr"));
    rows.forEach((tr) => {
      const subCell = tr.querySelector("td.subListagem");
      if (subCell) {
        currentGroup = {
          title: cleanText(subCell),
          items: []
        };
        groups.push(currentGroup);
        return;
      }

      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (!cells.length) return;
      const mainLink = cells[0].querySelector("a");
      const actionLink = cells[1] ? cells[1].querySelector("a") : null;
      if (!mainLink && !actionLink) return;

      if (!currentGroup) {
        currentGroup = {
          title: "Programas",
          items: []
        };
        groups.push(currentGroup);
      }

      currentGroup.items.push({
        mainLink,
        actionLink
      });
    });

    if (groups.length > 0) {
      const totalPrograms = groups.reduce((sum, group) => sum + group.items.length, 0);

      // Barra de resumo acima da grade
      const metaBar = document.createElement("div");
      metaBar.className = "sigaa-ux-programas-meta";

      const countBadge = document.createElement("div");
      countBadge.className = "sigaa-ux-programas-count";
      const countText = document.createElement("span");
      const centerNoun = groups.length === 1 ? "centro" : "centros";
      const progNoun = totalPrograms === 1 ? "programa encontrado" : "programas encontrados";
      countText.textContent = `${totalPrograms} ${progNoun} em ${groups.length} ${centerNoun}`;
      countBadge.append(makeIcon("list", "sigaa-ux-programas-meta-icon"), countText);
      metaBar.appendChild(countBadge);

      if (legendEl) {
        metaBar.appendChild(legendEl);
      }

      const grid = document.createElement("div");
      grid.className = "sigaa-ux-programas-grid";

      groups.forEach((group) => {
        const card = document.createElement("section");
        card.className = "sigaa-ux-programas-card";
        card.setAttribute("aria-label", group.title);

        const header = document.createElement("header");
        header.className = "sigaa-ux-programas-card-header";

        const titleWrap = document.createElement("div");
        titleWrap.className = "sigaa-ux-programas-card-title-wrap";

        const titleEl = document.createElement("h3");
        titleEl.className = "sigaa-ux-programas-card-title";
        titleEl.textContent = group.title;

        titleWrap.append(makeIcon("building", "sigaa-ux-programas-card-icon"), titleEl);

        const badge = document.createElement("span");
        badge.className = "sigaa-ux-programas-card-badge";
        badge.textContent = String(group.items.length);
        badge.setAttribute(
          "aria-label",
          `${group.items.length} ${group.items.length === 1 ? "programa" : "programas"}`
        );

        header.append(titleWrap, badge);

        const list = document.createElement("ul");
        list.className = "sigaa-ux-programas-list";

        group.items.forEach(({ mainLink, actionLink }) => {
          const li = document.createElement("li");
          li.className = "sigaa-ux-programas-item";

          const linkToUse = mainLink || actionLink;
          if (mainLink) {
            mainLink.classList.add("sigaa-ux-programas-item-link");
            const labelText = cleanText(mainLink);
            mainLink.textContent = labelText;
            li.appendChild(mainLink);
          } else if (actionLink) {
            const fallbackLink = document.createElement("a");
            fallbackLink.className = "sigaa-ux-programas-item-link";
            fallbackLink.href = actionLink.getAttribute("href") || "#";
            fallbackLink.textContent = actionLink.getAttribute("title") || "Visualizar Programa";
            li.appendChild(fallbackLink);
          }

          if (actionLink) {
            actionLink.classList.add("sigaa-ux-programas-action-btn");
            const actionTitle = actionLink.getAttribute("title") || "Visualizar Programa";
            actionLink.setAttribute("aria-label", actionTitle);
            actionLink.setAttribute("title", actionTitle);
            actionLink.replaceChildren(makeIcon("chevronRight", "sigaa-ux-programas-action-icon"));
            li.appendChild(actionLink);
          } else if (linkToUse) {
            const iconSpan = makeIcon("chevronRight", "sigaa-ux-programas-action-icon");
            li.appendChild(iconSpan);
          }

          list.appendChild(li);
        });

        card.append(header, list);
        grid.appendChild(card);
      });

      const scrollWrap = listTable.closest(".sigaa-ux-table-scroll");
      const insertRef = scrollWrap || listTable;
      insertRef.parentNode.insertBefore(metaBar, insertRef);
      insertRef.parentNode.insertBefore(grid, insertRef);

      if (summaryText) {
        const summaryEl = document.createElement("p");
        summaryEl.className = "sigaa-ux-programas-summary";
        summaryEl.textContent = summaryText;
        insertRef.parentNode.insertBefore(summaryEl, insertRef);
      }

      listTable.classList.add("sigaa-ux-programas-legacy-hidden");
      if (scrollWrap) scrollWrap.classList.add("sigaa-ux-programas-legacy-hidden");
    }
  }

  // Limpar <br> espaçadores soltos de #form e #corpo
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });

  // 5. Botão Voltar com ícone SVG
  const backLink = corpo.querySelector('center a[href*="history.go"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-programas-back-icon")) {
    const centerWrap = backLink.closest("center");
    if (centerWrap) centerWrap.classList.add("sigaa-ux-programas-back-wrap");
    backLink.classList.add("sigaa-ux-programas-back-link");
    const label = cleanText(backLink).replace(/[«<]+/g, "").trim() || "Voltar";
    const span = document.createElement("span");
    span.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-programas-back-icon"), span);
  }
})();
