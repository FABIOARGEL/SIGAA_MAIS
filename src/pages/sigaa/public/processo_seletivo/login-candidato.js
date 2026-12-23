/* SIGAA MAIS — Portal Público · Processos Seletivos (Área do Candidato - Login)
   Rota: /sigaa/public/processo_seletivo/login.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("formUsuario");
  const formAction = form ? form.getAttribute("action") || "" : "";
  const isFormMatch = Boolean(form && /\/processo_seletivo\/login\.jsf/i.test(formAction));
  const isRoute = /\/sigaa\/public\/processo_seletivo\/login\.jsf/i.test(path) && Boolean(form);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicProcessoLogin === "1") return;

  document.body.dataset.sigaaUxPublicProcessoLogin = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-processo-login-active");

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

  function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  // 1. Título principal com ícone user
  const h2 = form.querySelector(":scope > h2") || corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-ps-login-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-ps-login-title");
    h2.textContent = "";
    h2.append(makeIcon("user", "sigaa-ux-ps-login-title-icon"), label);
  }

  // 2. Descrição da operação
  const notice = form.querySelector(".descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
  }

  // 3. Tabela de login (#consulta)
  const loginTable = document.getElementById("consulta") || form.querySelector("table.formulario");
  if (loginTable) {
    loginTable.removeAttribute("style");
    loginTable.classList.add("sigaa-ux-ps-login-form");

    loginTable.querySelectorAll("tbody tr").forEach((tr) => {
      const th = tr.querySelector("th");
      const td = tr.querySelector("td");
      if (th) {
        th.removeAttribute("style");
        if (!clean(th.textContent)) {
          th.classList.add("sigaa-ux-empty-th");
        }
      }
      if (td) {
        const chk = td.querySelector('input[type="checkbox"]');
        if (chk) {
          tr.classList.add("sigaa-ux-checkbox-tr");
          td.classList.add("sigaa-ux-checkbox-cell");
        }
      }
    });

    const submitBtns = Array.from(loginTable.querySelectorAll('tfoot input[type="submit"]'));
    if (submitBtns[0]) submitBtns[0].classList.add("sigaa-ux-btn-primary");
    if (submitBtns[1]) submitBtns[1].classList.add("sigaa-ux-btn-secondary");
  }

  // 4. Links auxiliares (Meu primeiro acesso / Esqueci minha senha)
  const auxLinks = Array.from(form.querySelectorAll('a[onclick*="jsfcljs"]'));
  if (auxLinks.length > 0 && !form.querySelector(".sigaa-ux-login-links")) {
    const linksBar = document.createElement("div");
    linksBar.className = "sigaa-ux-login-links";

    const firstWrapper = auxLinks[0].parentElement;
    if (firstWrapper && firstWrapper.tagName === "DIV") {
      firstWrapper.parentNode.insertBefore(linksBar, firstWrapper);
    } else {
      form.appendChild(linksBar);
    }

    auxLinks.forEach((link) => {
      const oldDiv = link.parentElement;
      link.removeAttribute("style");
      link.classList.add("sigaa-ux-aux-link");
      linksBar.appendChild(link);
      if (oldDiv && oldDiv.tagName === "DIV" && !clean(oldDiv.textContent) && !oldDiv.querySelector("*")) {
        oldDiv.remove();
      }
    });

    Array.from(form.querySelectorAll(":scope > div")).forEach((div) => {
      if (
        !div.classList.contains("descricaoOperacao") &&
        !div.classList.contains("sigaa-ux-login-links") &&
        !clean(div.textContent) &&
        !div.querySelector("*")
      ) {
        div.remove();
      }
    });
  }

  // 5. Barra de retorno
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
    const wrapper = backLink.parentElement;
    if (wrapper && wrapper.tagName === "DIV") {
      wrapper.removeAttribute("style");
      wrapper.classList.add("sigaa-ux-back-bar");
    }
    const label = clean(backLink.textContent).replace(/^<<\s*/, "");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = label || "Voltar ao menu principal";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
