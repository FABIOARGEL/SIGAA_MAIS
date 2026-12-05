/* SIGAA MAIS — Extensão · Contato com Coordenador
   Suporta forward JSF em /sigaa/graduacao/agregador_bolsa/busca.jsf e rota direta. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector('form[action*="/extensao/Atividade/form_contato.jsf"]');
  const isContato =
    Boolean(form) ||
    (window.location.pathname.includes("/extensao/Atividade/form_contato.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isContato) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-contato-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-contato-active");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  }

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // ── 1. Cabeçalho institucional (#info-sistema) ─────────────────────────────
  const infoSistema = safeQuery("#info-sistema");
  if (infoSistema) {
    addClass(infoSistema, "sigaa-ux-system-header");
    const h1 = infoSistema.querySelector("h1");
    const h3 = infoSistema.querySelector("h3");
    addClass(h1, "sigaa-ux-brand-title");
    addClass(h3, "sigaa-ux-system-subtitle");
    if (!infoSistema.querySelector(".sigaa-ux-brand-mark")) {
      const mark = makeIcon("brand", "sigaa-ux-brand-mark");
      mark.setAttribute("aria-hidden", "true");
      infoSistema.prepend(mark);
    }
    if (h1 && h3 && !infoSistema.querySelector(".sigaa-ux-brand-copy")) {
      const copy = document.createElement("div");
      copy.className = "sigaa-ux-brand-copy";
      h1.parentNode.insertBefore(copy, h1);
      copy.append(h1, h3);
    }
    const dir = infoSistema.querySelector(".dir");
    if (dir) {
      dir.classList.add("sigaa-ux-header-tools");
      dir.querySelectorAll(".acessibilidade").forEach((el) => el.classList.add("sigaa-ux-accessibility-tools"));
      addClass(dir.querySelector(".sair-sistema a"), "sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário (#painel-usuario) ─────────────────────────────────
  const painelUsuario = safeQuery("#painel-usuario");
  if (painelUsuario) {
    addClass(painelUsuario, "sigaa-ux-user-panel");
    const infoUsuario = painelUsuario.querySelector("#info-usuario");
    if (infoUsuario) {
      infoUsuario.classList.add("sigaa-ux-user-info");
      addClass(infoUsuario.querySelector(".periodo-atual"), "sigaa-ux-semester");
      addClass(infoUsuario.querySelector(".usuario"), "sigaa-ux-user-name");
      addClass(infoUsuario.querySelector(".unidade"), "sigaa-ux-user-unit");
    }
    const menuUsuario = painelUsuario.querySelector("#menu-usuario");
    if (menuUsuario) {
      menuUsuario.classList.add("sigaa-ux-user-actions");
      const quickIcons = {
        modulos: "app",
        "cx. postal": "mail",
        "abrir chamado": "externalLink",
        "menu discente": "home",
        "alterar senha": "settings"
      };
      menuUsuario.querySelectorAll("li").forEach((li) => li.classList.add("sigaa-ux-user-action"));
      menuUsuario.querySelectorAll("a").forEach((link) => {
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const key = Object.keys(quickIcons).find((k) => label.toLowerCase().includes(k));
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          const icon = makeIcon(quickIcons[key] || "file", "sigaa-ux-user-action-icon");
          icon.setAttribute("aria-hidden", "true");
          link.prepend(icon);
        }
        if (label) link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Formulário de contato e campos obrigatórios ─────────────────────────
  if (form) {
    form.querySelectorAll("table.subFormulario > tbody > tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length >= 2) {
        cells[0].classList.add("sigaa-ux-form-label");
        cells[1].classList.add("sigaa-ux-form-field");
        const control = cells[1].querySelector("input, textarea, select");
        if (control && !control.getAttribute("aria-label")) {
          const labelText = (cells[0].textContent || "").replace(/[:*]/g, "").trim();
          if (labelText) control.setAttribute("aria-label", labelText);
        }
      }
    });

    form.querySelectorAll('img[src*="required.gif"]').forEach((reqImg) => {
      const parent = reqImg.closest("center") || reqImg.parentElement;
      if (parent) {
        parent.classList.add("sigaa-ux-required-note");
        parent.removeAttribute("align");
      }
      const star = document.createElement("span");
      star.className = "sigaa-ux-required-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = "*";
      reqImg.replaceWith(star);
    });
  }

  // ── 4. Link de retorno e rodapé ────────────────────────────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.parentElement.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      const icon = makeIcon("arrowLeft", "sigaa-ux-back-icon");
      icon.setAttribute("aria-hidden", "true");
      backLink.prepend(icon);
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
