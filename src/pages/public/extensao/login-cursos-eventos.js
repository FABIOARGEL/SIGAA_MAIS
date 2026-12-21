/* SIGAA MAIS — Portal Público · Login para Cursos e Eventos de Extensão
   Rota: /sigaa/public/extensao/loginCursosEventosExtensao.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("formLoginCursosEventosExtensao");
  const isRoute = /^\/sigaa\/public\/extensao\/loginCursosEventosExtensao\.jsf/i.test(path);
  const isFormMatch = Boolean(
    form && /loginCursosEventosExtensao\.jsf/i.test(form.getAttribute("action") || "")
  );

  if (!isRoute && !isFormMatch) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !form || !document.body) return;
  if (document.body.dataset.sigaaUxPublicExtLogin === "1") return;

  document.body.dataset.sigaaUxPublicExtLogin = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-ext-login-active");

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
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && h2.dataset.sigaaUxExtLoginTitle !== "1") {
    h2.dataset.sigaaUxExtLoginTitle = "1";
    const text = (h2.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    h2.classList.add("sigaa-ux-ext-login-title");
    h2.textContent = "";
    h2.append(makeIcon("lock", "sigaa-ux-ext-login-title-icon"), span);
  }

  // 2. Formulário de login
  const table = form.querySelector("table.formulario");
  if (table) {
    table.style.removeProperty("width");
    table.classList.add("sigaa-ux-ext-login-table");
  }

  const emailInput = form.querySelector("#formLoginCursosEventosExtensao\\:email");
  if (emailInput) {
    emailInput.setAttribute("autocomplete", "email");
    emailInput.setAttribute("placeholder", "Digite seu e-mail cadastrado");
    emailInput.setAttribute("aria-label", "E-mail");
  }

  const senhaInput = form.querySelector("#formLoginCursosEventosExtensao\\:senha");
  if (senhaInput) {
    senhaInput.setAttribute("autocomplete", "current-password");
    senhaInput.setAttribute("placeholder", "Digite sua senha");
    senhaInput.setAttribute("aria-label", "Senha");
  }

  const submitBtn = form.querySelector("#formLoginCursosEventosExtensao\\:entrar");
  if (submitBtn) {
    submitBtn.classList.add("sigaa-ux-ext-login-submit");
  }

  // 3. Agrupa links secundários (Esqueci minha senha / Ainda não possuo cadastro)
  const footerTd = form.querySelector("table.formulario tfoot td");
  if (footerTd && !footerTd.querySelector(".sigaa-ux-ext-login-links")) {
    const links = Array.from(footerTd.querySelectorAll("a"));
    if (links.length > 0) {
      const wrap = document.createElement("div");
      wrap.className = "sigaa-ux-ext-login-links";
      links.forEach((link) => {
        link.classList.add("sigaa-ux-ext-login-link");
        wrap.appendChild(link);
      });
      footerTd.querySelectorAll("br").forEach((br) => br.remove());
      Array.from(footerTd.childNodes).forEach((node) => {
        if (node.nodeType === 3 && !node.textContent.trim()) {
          node.remove();
        }
      });
      footerTd.appendChild(wrap);
    }
  }
})();
