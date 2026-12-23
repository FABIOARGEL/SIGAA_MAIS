/* SIGAA MAIS — Portal Público · Resultado da Autenticação de Documento
   Rotas: /sigaa/public/autenticidade/form.jsf (forward para autentico.jsf) e autentico.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  const path = window.location.pathname || "";
  if (!/^\/sigaa\/public\/autenticidade\/(form|autentico)\.jsf$/i.test(path)) return;

  const corpo = document.getElementById("corpo");
  const card = corpo ? corpo.querySelector(".descricaoOperacao") : null;
  if (!corpo || !card) return;

  const hasAuthForm = Boolean(card.querySelector('form[action*="autentico.jsf"]'));
  const hasAuthGif = Boolean(card.querySelector('img[src*="autenticacao.gif"]'));
  if (!hasAuthForm && !hasAuthGif) return;
  if (!document.body || document.body.dataset.sigaaUxPublicAutentico === "1") return;

  document.body.dataset.sigaaUxPublicAutentico = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-autentico-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-auth-res-title-icon")) {
    const text = (pageTitle.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    pageTitle.replaceChildren(makeIcon("shield", "sigaa-ux-auth-res-title-icon"), span);
  }

  // 2. Remover <br> extras dentro dos <h1> da .descricaoOperacao
  card.querySelectorAll("h1 br").forEach((br) => br.remove());

  // 3. Substituir autenticacao.gif por badge SVG
  const authGif = card.querySelector('img[src*="autenticacao.gif"]');
  if (authGif) {
    authGif.classList.add("sigaa-ux-auth-res-legacy-hidden");
    if (!card.querySelector(".sigaa-ux-auth-res-badge")) {
      const badge = document.createElement("div");
      badge.className = "sigaa-ux-auth-res-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.appendChild(makeIcon("shield", "sigaa-ux-auth-res-badge-icon"));
      authGif.parentNode.insertBefore(badge, authGif);
    }
  }

  // 4. Substituir view.gif e estilizar link "Visualizar documento"
  const authForm = card.querySelector("form#form") || card.querySelector('form[action*="autentico.jsf"]');
  if (authForm) {
    authForm.querySelectorAll('img[src*="view.gif"]').forEach((img) => {
      img.classList.add("sigaa-ux-auth-res-legacy-hidden");
    });

    const viewLink = authForm.querySelector("a");
    if (viewLink && !viewLink.classList.contains("sigaa-ux-auth-res-view-btn")) {
      viewLink.classList.add("sigaa-ux-auth-res-view-btn");
      const text = (viewLink.textContent || "").replace(/\s+/g, " ").trim() || "Visualizar documento";
      const span = document.createElement("span");
      span.textContent = text;
      viewLink.replaceChildren(makeIcon("fileText", "sigaa-ux-auth-res-btn-icon"), span);
    }
  }

  // 5. Link de retorno ao menu principal
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-auth-res-back-icon")) {
    const parentDiv = backLink.closest("div");
    if (parentDiv && parentDiv !== corpo) {
      parentDiv.classList.add("sigaa-ux-auth-res-back-wrap");
    }
    backLink.classList.add("sigaa-ux-auth-res-back-link");
    const cleanText = (backLink.textContent || "")
      .replace(/[«<]+/g, "")
      .replace(/\s+/g, " ")
      .trim() || "Voltar ao menu principal";
    const label = cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
    const span = document.createElement("span");
    span.textContent = label;
    backLink.replaceChildren(makeIcon("home", "sigaa-ux-auth-res-back-icon"), span);
  }
})();
