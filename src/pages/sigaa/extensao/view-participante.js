/* SIGAA MAIS — Extensão · Visualizar Dados do Participante
   Suporta forward JSF em /sigaa/extensao/DocumentosAutenticados/lista.jsf.
   Mantém o documento oficial original na impressão (@media print). */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva")
  ) {
    return;
  }

  const container = document.querySelector("#relatorio-container");
  if (!container) return;

  const titleText = (container.querySelector("#relatorio > h2")?.textContent || "").trim();
  const captionText = (container.querySelector("table.tabelaRelatorio > caption")?.textContent || "").trim();

  const isParticipanteView =
    /visualizar dados do participante/i.test(titleText) ||
    /informa[çc][õo]es do cadastro do participante/i.test(captionText);

  if (!isParticipanteView) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-participante-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-participante-active");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  }

  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();

  const header = container.querySelector("#relatorio-cabecalho");
  if (header && !header.querySelector(".sigaa-ux-part-header-brand")) {
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Visualizar Dados do Participante");

    const backLink = header.querySelector("#ufrn a");
    const portalHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = clean(header.querySelector(".dataAtual")?.textContent);

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-part-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-part-logo";
    const brasao = document.createElement("img");
    brasao.src = chrome.runtime.getURL("src/assets/ufopa-brasao.png");
    brasao.alt = "UFOPA";
    logo.appendChild(brasao);

    const textWrap = document.createElement("div");
    textWrap.className = "sigaa-ux-part-brand-text";
    const title = document.createElement("h1");
    title.className = "sigaa-ux-part-title";
    title.textContent = "Dados do Participante";
    const subtitle = document.createElement("p");
    subtitle.className = "sigaa-ux-part-subtitle";
    subtitle.textContent = dateText || "UFOPA — SIGAA · Extensão";
    textWrap.append(title, subtitle);
    brand.append(logo, textWrap);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-part-actions";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "sigaa-ux-part-btn";
    backBtn.append(makeIcon("arrowLeft", "sigaa-ux-btn-icon"), document.createTextNode("Voltar"));
    backBtn.addEventListener("click", () => window.history.back());

    const portalLink = document.createElement("a");
    portalLink.className = "sigaa-ux-part-btn";
    portalLink.href = portalHref;
    portalLink.append(makeIcon("graduation", "sigaa-ux-btn-icon"), document.createTextNode("Portal do Discente"));

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-part-btn";
    printBtn.append(makeIcon("printer", "sigaa-ux-btn-icon"), document.createTextNode("Imprimir"));
    printBtn.addEventListener("click", () => window.print());

    actions.append(backBtn, portalLink, printBtn);
    header.append(brand, actions);
  }
})();
