/* SIGAA MAIS — Graduação · Registro da Atividade Curricular Complementar
   Enriquece cabeçalho, painel de usuário, instruções, barra de ações/legenda SVG,
   estado vazio ou listagem de registros e retorno ao portal, preservando JSF/MyFaces. */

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
    'form[action*="/graduacao/registro_atividade_autonoma/lista.jsf"]'
  );
  const isAtividadeAutonomaPage =
    window.location.pathname.includes(
      "/graduacao/registro_atividade_autonoma/lista.jsf"
    ) || Boolean(form);

  if (!isAtividadeAutonomaPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-atividade-autonoma-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-graduacao-atividade-autonoma-active"
  , "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Painel de avisos/erros e Instruções (.descricaoOperacao) ────────────
  const errorPanel = safeQuery("#conteudo #painel-erros");
  if (errorPanel) {
    errorPanel.classList.add("sigaa-ux-erros-panel");
    errorPanel.removeAttribute("style");
    const hasError = Boolean(errorPanel.querySelector("ul.erros, ul.error"));
    errorPanel.setAttribute("role", hasError ? "alert" : "status");
    const closeWrap = errorPanel.querySelector("#fechar-painel-erros");
    if (closeWrap) {
      closeWrap.removeAttribute("style");
      const closeLink = closeWrap.querySelector("a");
      if (closeLink) {
        closeLink.removeAttribute("style");
        closeLink.setAttribute("aria-label", "Fechar mensagens");
      }
    }
  }

  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 4. Barra de ações, legenda SVG, estado vazio e listagem ────────────────
  if (form) {
    form.classList.add("sigaa-ux-atividade-autonoma-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Ações e legenda");
      if (legend.parentElement && legend.parentElement.tagName === "CENTER") {
        legend.parentElement.classList.add("sigaa-ux-legend-wrap");
      }

      // Link de ação principal ("Cadastrar Novo Registro")
      legend.querySelectorAll("a").forEach((actionLink) => {
        actionLink.classList.add("sigaa-ux-action-pill");
        const innerImg = actionLink.querySelector("img");
        if (innerImg) innerImg.remove();
        if (!actionLink.querySelector(".sigaa-ux-action-pill-icon")) {
          actionLink.prepend(makeIcon("plus", "sigaa-ux-action-pill-icon"));
        }
      });

      // Ícones fora dos links (adicionar.gif antes do script/link, view.gif, alterar.gif)
      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = img.getAttribute("src") || "";

        if (src.includes("adicionar")) {
          const nextNode = img.nextSibling;
          if (nextNode && nextNode.nodeType === Node.TEXT_NODE && /^\s*:\s*$/.test(nextNode.textContent)) {
            nextNode.remove();
          }
          img.remove();
          return;
        }

        let iconName = "research";
        let iconClass = "sigaa-ux-legend-icon";
        if (src.includes("alterar")) {
          iconName = "highlight";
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

    // Estado vazio exibido como div vermelha fora de tabela
    Array.from(form.querySelectorAll(":scope > div")).forEach((div) => {
      if (div.classList.contains("sigaa-ux-legend-wrap") || div.querySelector(".infoAltRem")) {
        return;
      }
      const text = (div.textContent || "").replace(/\s+/g, " ").trim();
      if (/n[aã]o h[aá] registro/i.test(text)) {
        div.removeAttribute("style");
        div.classList.add("sigaa-ux-empty-card");
        if (!div.querySelector(".sigaa-ux-empty-state")) {
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.setAttribute("role", "status");
          box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
          const msg = document.createElement("span");
          msg.textContent = text;
          box.appendChild(msg);
          div.textContent = "";
          div.appendChild(box);
        }
      }
    });

    // Suporte completo caso haja tabela de listagem de registros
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
      const titleColIdx = headers.findIndex((h) => /atividade|descri[çc][aã]o|t[ií]tulo/i.test(h));

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const viewLink = row.querySelector('a:has(img[src*="view.gif"])');
        if (titleColIdx >= 0 && cells[titleColIdx] && viewLink) {
          const titleCell = cells[titleColIdx];
          const titleText = (titleCell.textContent || "").replace(/\s+/g, " ").trim();
          if (titleText && !titleCell.querySelector("a, button")) {
            const titleBtn = document.createElement("button");
            titleBtn.type = "button";
            titleBtn.className = "sigaa-ux-title-link";
            titleBtn.textContent = titleText;
            titleBtn.setAttribute("aria-label", `Visualizar registro: ${titleText}`);
            titleBtn.addEventListener("click", () => viewLink.click());
            titleCell.textContent = "";
            titleCell.appendChild(titleBtn);
          }
        }

        const actionConfigs = [
          {
            selector: 'a:has(img[src*="view.gif"])',
            icon: "research",
            label: "Visualizar Registro",
            danger: false
          },
          {
            selector: 'a:has(img[src*="alterar.gif"])',
            icon: "highlight",
            label: "Alterar Registro",
            danger: false
          },
          {
            selector: 'a:has(img[src*="delete"])',
            icon: "close",
            label: "Remover Registro",
            danger: true
          }
        ];

        actionConfigs.forEach(({ selector, icon, label, danger }) => {
          row.querySelectorAll(selector).forEach((link) => {
            const actionCell = link.closest("td");
            if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
            if (!link.classList.contains("sigaa-ux-view-action")) {
              link.classList.add("sigaa-ux-view-action");
              if (danger) link.classList.add("sigaa-ux-view-action-danger");
              link.setAttribute("title", label);
              link.setAttribute("aria-label", label);
              link.textContent = "";
              link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
            }
          });
        });
      });
    });
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
