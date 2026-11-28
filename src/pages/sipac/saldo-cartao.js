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
      "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
    );

    if (!systemHeader.querySelector(".sigaa-ux-header-tools")) {
      const tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      [".ajuda", "#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".orcamento"), "sigaa-ux-budget");

    const swapLink = userInfo.querySelector('.unidade a[href*="alteraUnidade.do"]');
    const swapImg = swapLink ? swapLink.querySelector("img") : null;
    if (swapLink && swapImg) {
      swapLink.classList.add("sigaa-ux-swap-unit-link");
      swapLink.setAttribute("aria-label", swapImg.alt || "Modificar a Unidade do Usuário");
      swapImg.replaceWith(makeIcon("swap", "sigaa-ux-swap-icon"));
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "caixa postal": "mail",
        "portal do aluno": "graduation",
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

  // ── 3. Orientações (.descricaoOperacao) ────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Tipos de operações do Cartão do Restaurante");
    if (!notice.querySelector(".sigaa-ux-notice-header")) {
      const header = document.createElement("div");
      header.className = "sigaa-ux-notice-header";
      header.appendChild(makeIcon("info", "sigaa-ux-notice-icon"));
      const heading = document.createElement("strong");
      heading.textContent = "Operações do Cartão do Restaurante";
      header.appendChild(heading);
      notice.prepend(header);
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

  // ── 5. Link de retorno ao Portal do Aluno e rodapé ─────────────────────────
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

  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");
})();
