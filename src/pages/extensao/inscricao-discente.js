/* SIGAA MAIS — Extensão · Confirmação de Inscrição para Seleção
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

  const form = document.querySelector('form[action*="/extensao/DiscenteExtensao/inscricao_discente.jsf"]');
  const isInscricao =
    Boolean(form) ||
    (window.location.pathname.includes("/extensao/DiscenteExtensao/inscricao_discente.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isInscricao) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-inscricao-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-inscricao-active", "sigaa-ux-page-shell");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  }

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Formulário de inscrição e campos obrigatórios ───────────────────────
  if (form) {
    form.querySelectorAll('img[src*="required.gif"]').forEach((reqImg) => {
      const parent = reqImg.parentElement;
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

  document.querySelectorAll('#conteudo > center img[src*="required.gif"]').forEach((reqImg) => {
    const center = reqImg.closest("center");
    if (center) {
      center.classList.add("sigaa-ux-required-note");
    }
    const star = document.createElement("span");
    star.className = "sigaa-ux-required-star";
    star.setAttribute("aria-hidden", "true");
    star.textContent = "*";
    reqImg.replaceWith(star);
  });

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
