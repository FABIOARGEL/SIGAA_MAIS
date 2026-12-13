/* SIGAA MAIS — Monitoria · Documentos Autenticados de Monitoria
   Enriquece cabeçalho, painel de usuário, legenda e listagem de certificados/declarações
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces). */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isMonitoriaDocumentos =
    (window.location.pathname.includes("/monitoria/DocumentosAutenticados/lista_discentes.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[action*="/monitoria/DocumentosAutenticados/lista_discentes.jsf"]'));

  if (!isMonitoriaDocumentos) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-monitoria-documentos-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-monitoria-documentos-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Legenda (.infoAltRem) ───────────────────────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    const imgs = Array.from(legend.querySelectorAll("img"));
    imgs.forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "research";
      if (src.includes("businessman_view")) iconName = "user";
      else if (src.includes("comprovante")) iconName = "file";
      else if (src.includes("certificate")) iconName = "award";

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

  // ── 4. Tabela de Documentos (table.listagem) ───────────────────────────────
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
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
      if (cells.length === 0) return;

      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        row.classList.add("sigaa-ux-empty-row");
        const emptyCell = cells[0];
        emptyCell.classList.add("sigaa-ux-empty-cell");
        if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
          const text = (emptyCell.textContent || "").replace(/\s+/g, " ").trim();
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.setAttribute("role", "status");
          box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
          const msg = document.createElement("span");
          msg.textContent = text;
          box.appendChild(msg);
          emptyCell.textContent = "";
          emptyCell.appendChild(box);
        }
        return;
      }

      cells.forEach((cell, idx) => {
        if (headers[idx]) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      if (cells[0]) cells[0].classList.add("sigaa-ux-col-title");

      const actionConfigs = [
        { selector: 'a:has(img[src*="businessman_view"])', icon: "user", label: "Visualizar" },
        { selector: 'a:has(img[src*="comprovante"])', icon: "file", label: "Emitir Declaração" },
        { selector: 'a:has(img[src*="certificate"])', icon: "award", label: "Emitir Certificado" }
      ];

      actionConfigs.forEach(({ selector, icon, label }) => {
        const link = row.querySelector(selector);
        if (!link) return;
        const actionCell = link.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.setAttribute("data-label", label);
        }
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const actionLabel = link.getAttribute("title") || label;
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", actionLabel);
          link.setAttribute("aria-label", actionLabel);
          const legacyImg = link.querySelector("img");
          if (legacyImg) {
            legacyImg.replaceWith(makeIcon(icon, "sigaa-ux-view-icon"));
          } else {
            link.textContent = "";
            link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
          }
        }
      });
    });
  });

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.parentElement.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
