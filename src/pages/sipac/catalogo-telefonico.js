/* SIGAA MAIS — SIPAC · Catálogo Telefônico
   Enriquece cabeçalho, painel de usuário, orientações recolhíveis, formulário
   de busca, listagem de resultados e retorno ao Portal do Aluno preservando JSF. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form[action*="/faturas/telefones/consultas/consulta_catalogo_telefonico.jsf"]'
  );
  const isCatalogoPage =
    window.location.pathname.includes(
      "/faturas/telefones/consultas/consulta_catalogo_telefonico.jsf"
    ) || Boolean(form);

  if (!isCatalogoPage) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-sipac-catalogo-telefonico-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-sipac-catalogo-telefonico-active"
  );
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content =
      "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Orientações recolhíveis (.descricaoOperacao) ─────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Dicas de busca do Catálogo Telefônico");

    if (!notice.querySelector(".sigaa-ux-notice-header")) {
      const bodyWrap = document.createElement("div");
      bodyWrap.id = "sigaa-ux-catalogo-notice-body";
      bodyWrap.className = "sigaa-ux-notice-body";
      while (notice.firstChild) {
        bodyWrap.appendChild(notice.firstChild);
      }

      const header = document.createElement("div");
      header.className = "sigaa-ux-notice-header";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sigaa-ux-notice-toggle";
      toggleBtn.setAttribute("aria-controls", bodyWrap.id);

      const titleWrap = document.createElement("span");
      titleWrap.className = "sigaa-ux-notice-title";
      titleWrap.appendChild(makeIcon("info", "sigaa-ux-notice-icon"));
      const heading = document.createElement("strong");
      heading.textContent = "Como buscar no Catálogo Telefônico";
      titleWrap.appendChild(heading);

      toggleBtn.append(
        titleWrap,
        makeIcon("chevronDown", "sigaa-ux-notice-chevron")
      );
      header.appendChild(toggleBtn);
      notice.append(header, bodyWrap);

      const setNoticeCollapsed = (collapsed) => {
        notice.classList.toggle("is-collapsed", collapsed);
        bodyWrap.hidden = collapsed;
        toggleBtn.setAttribute("aria-expanded", String(!collapsed));
      };

      const mobileQuery = window.matchMedia("(max-width: 768px)");
      setNoticeCollapsed(mobileQuery.matches);

      toggleBtn.addEventListener("click", () => {
        notice.dataset.userToggled = "1";
        setNoticeCollapsed(!bodyWrap.hidden);
      });

      if (typeof mobileQuery.addEventListener === "function") {
        mobileQuery.addEventListener("change", (ev) => {
          if (!notice.dataset.userToggled) {
            setNoticeCollapsed(ev.matches);
          }
        });
      }
    }
  }

  // ── 4. Formulário de busca, estado vazio e tabela de resultados ────────────
  if (form) {
    form.classList.add("sigaa-ux-catalogo-form");

    form.querySelectorAll(":scope > br").forEach((br) => br.remove());

    const keywordInput = form.querySelector('table.formulario input[type="text"]');
    if (keywordInput) {
      if (!keywordInput.id) {
        keywordInput.id = "sigaa-ux-catalogo-palavra-chave";
      }
      if (!keywordInput.getAttribute("placeholder")) {
        keywordInput.setAttribute(
          "placeholder",
          "Ex.: direção da proad, computação ou 3215-3148"
        );
      }
      const row = keywordInput.closest("tr");
      const labelCell = row ? row.querySelector("td:first-child") : null;
      if (labelCell && !labelCell.querySelector("label")) {
        const labelEl = document.createElement("label");
        labelEl.setAttribute("for", keywordInput.id);
        labelEl.textContent = (labelCell.textContent || "").trim();
        labelCell.textContent = "";
        labelCell.appendChild(labelEl);
      }
    }

    form.querySelectorAll('table.formulario tfoot input[type="submit"]').forEach((btn) => {
      if (/cancelar/i.test(btn.value || "")) {
        btn.classList.add("sigaa-ux-btn-secondary");
      } else {
        btn.classList.add("sigaa-ux-btn-primary");
      }
    });

    const emptyParagraph = Array.from(form.querySelectorAll(":scope > p")).find((p) =>
      /não existem linhas telefônicas/i.test(p.textContent || "")
    );
    if (emptyParagraph && !emptyParagraph.querySelector(".sigaa-ux-empty-state")) {
      const msgText = (emptyParagraph.textContent || "").replace(/\s+/g, " ").trim();
      const box = document.createElement("div");
      box.className = "sigaa-ux-empty-state";
      box.setAttribute("role", "status");
      box.appendChild(makeIcon("smartphone", "sigaa-ux-empty-icon"));
      const span = document.createElement("span");
      span.textContent = msgText;
      box.appendChild(span);
      emptyParagraph.replaceWith(box);
    }

    const resultTable = form.querySelector("table.listagem");
    if (resultTable) {
      if (!resultTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        resultTable.parentNode.insertBefore(wrapper, resultTable);
        wrapper.appendChild(resultTable);
      }

      const headers = Array.from(resultTable.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      resultTable.querySelectorAll("tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });
    }
  }

  // ── 3. Link de retorno ao Portal do Aluno ──────────────────────────────────
  const portalAlunoLink = document.querySelector('#conteudo > center > a[href*="portal_aluno"]');
  if (portalAlunoLink && portalAlunoLink.parentElement) {
    const center = portalAlunoLink.parentElement;
    center.classList.add("sigaa-ux-back-bar");
    center.querySelectorAll("br").forEach((br) => br.remove());
    portalAlunoLink.classList.add("sigaa-ux-back-link");
    if (!portalAlunoLink.querySelector(".sigaa-ux-back-icon")) {
      portalAlunoLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }
})();
