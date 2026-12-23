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
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-contato-active", "sigaa-ux-page-shell");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  }

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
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
