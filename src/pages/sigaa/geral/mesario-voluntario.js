/* SIGAA MAIS — Geral · Mesário Voluntário
   Enriquece cabeçalho, painel de usuário, card informativo, formulário de
   inscrição, legenda de obrigatoriedade e retorno ao portal, preservando JSF. */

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
    'form[action*="/geral/mesario_voluntario/form.jsf"]'
  );
  const isMesarioVoluntario =
    (window.location.pathname.includes("/geral/mesario_voluntario/form.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isMesarioVoluntario) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-mesario-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-mesario-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Navegação acadêmica (se presente) ───────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Descrição da operação ───────────────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.querySelectorAll(":scope > br").forEach((br) => br.remove());
  }

  // ── 5. Formulário de inscrição ─────────────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-mesario-form");

    const tituloInput = form.querySelector('input[id*="tituloEleitor"]');
    const zonaInput = form.querySelector('input[id*="zona"]');
    const secaoInput = form.querySelector('input[id*="secao"]');

    if (tituloInput && !tituloInput.getAttribute("aria-label")) {
      tituloInput.setAttribute("aria-label", "Título de Eleitor");
    }
    if (zonaInput && !zonaInput.getAttribute("aria-label")) {
      zonaInput.setAttribute("aria-label", "Zona Eleitoral");
    }
    if (secaoInput && !secaoInput.getAttribute("aria-label")) {
      secaoInput.setAttribute("aria-label", "Seção Eleitoral");
    }

    const tfoot = form.querySelector("table.formulario tfoot");
    if (tfoot) {
      tfoot.querySelectorAll('input[type="submit"]').forEach((btn, idx) => {
        if (idx === 0 || /inscrever/i.test(btn.value)) {
          btn.classList.add("sigaa-ux-btn-primary");
        } else {
          btn.classList.add("sigaa-ux-btn-secondary");
        }
      });
    }
  }

  document.querySelectorAll('#conteudo center:has(img[src*="required.gif"])').forEach((center) => {
    const textEl = center.querySelector(".fontePequena");
    const text = (textEl?.textContent || center.textContent || "").replace(/\s+/g, " ").trim();
    center.classList.add("sigaa-ux-required-note");
    center.textContent = "";
    center.append(makeIcon("info", "sigaa-ux-required-icon"), document.createTextNode(text));
  });

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-geral-footer");
})();
