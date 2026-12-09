/* SIGAA MAIS — SIPAC · Saldo do Cartão do Restaurante
   Enriquece cabeçalho, painel de usuário, orientações, tabela de saldo/operações
   e links de retorno mantendo compatibilidade total com JSF/MyFaces e jsfcljs. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form[action*="/restaurante/vendas/saldo_cartao.jsf"]'
  );
  const isSaldoCartaoPage =
    window.location.pathname.includes("/restaurante/vendas/saldo_cartao.jsf") ||
    Boolean(form);

  if (!isSaldoCartaoPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sipac-saldo-cartao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-saldo-cartao-active");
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
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Orientações (.descricaoOperacao) ────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Tipos de operações do Cartão do Restaurante");

    if (!notice.querySelector(".sigaa-ux-notice-header")) {
      const bodyWrap = document.createElement("div");
      bodyWrap.id = "sigaa-ux-saldo-notice-body";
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
      heading.textContent = "Operações do Cartão do Restaurante";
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

  // ── 4. Formulário, tabela de saldo e botões de retorno ─────────────────────
  if (form) {
    form.classList.add("sigaa-ux-saldo-form");

    const table = form.querySelector("table.listagem");
    if (table) {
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
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          const cell = cells[0];
          cell.classList.add("sigaa-ux-empty-cell");
          const em = cell.querySelector("em");
          if (em && !em.querySelector(".sigaa-ux-empty-icon")) {
            cell.querySelectorAll("br").forEach((br) => br.remove());
            em.classList.add("sigaa-ux-empty-state");
            em.prepend(makeIcon("wallet", "sigaa-ux-empty-icon"));
          }
          return;
        }
        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });
    }

    form.querySelectorAll(":scope > div").forEach((div) => {
      if (div.querySelector("p span") && /depreciada/i.test(div.textContent || "")) {
        div.classList.add("sigaa-ux-disclaimer");
        div.setAttribute("role", "note");
      }
      const sigaaLink = div.querySelector('a[onclick*="jsfcljs"]');
      if (sigaaLink) {
        div.classList.add("sigaa-ux-actions-bar");
        div.querySelectorAll("br").forEach((br) => br.remove());
        sigaaLink.classList.add("sigaa-ux-back-link", "sigaa-ux-back-link--primary");
        sigaaLink.textContent = "Voltar para o SIGAA";
        sigaaLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
      }
    });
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
