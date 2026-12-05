/* SIGAA MAIS — SIPAC · Alterar Unidade
   Enriquece cabeçalho, painel de usuário, formulário de seleção de unidade
   e retorno ao Portal do Aluno, preservando Struts/scripts legados. */

(() => {
  "use strict";

  const form = document.querySelector('form[name="alteraUnidadeForm"], form[action*="/sipac/alteraUnidade.do"]');
  const isAlteraUnidadePage =
    window.location.pathname.includes("/alteraUnidade.do") || Boolean(form);

  if (!isAlteraUnidadePage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sipac-altera-unidade-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-altera-unidade-active");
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

    const unitEl = userInfo.querySelector(".unidade");
    const swapLink = unitEl ? unitEl.querySelector('a[href*="alteraUnidade.do"]') : null;
    if (unitEl && swapLink) {
      const unitText = (unitEl.textContent || "").replace(/\s+/g, " ").trim();
      swapLink.classList.add("sigaa-ux-unit-link");
      swapLink.textContent = unitText || "Alterar Unidade";
      unitEl.textContent = "";
      unitEl.appendChild(swapLink);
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

  // ── 3. Formulário de Alteração de Unidade ──────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-altera-unidade-form");

    form.querySelectorAll("table.formulario > tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
      if (cells.length >= 2) {
        cells[0].classList.add("sigaa-ux-field-label");
        cells[1].classList.add("sigaa-ux-field-control");
        const sel = cells[1].querySelector("select");
        if (sel && !sel.getAttribute("aria-label")) {
          const label = (cells[0].textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (label) sel.setAttribute("aria-label", label);
        }
      }
    });

    form.querySelectorAll('tfoot input[type="submit"], tfoot input[type="button"], tfoot button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      if (btn.type === "submit") {
        btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
      } else {
        btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
      }
    });
  }

  // ── 4. Link de retorno ao Portal do Aluno e rodapé ─────────────────────────
  const backLink = document.querySelector('#conteudo center a[href*="portal_aluno"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");
})();
