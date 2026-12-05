/* SIGAA MAIS — Monitoria · Visualização do Projeto de Ensino
   Suporta forward JSF em /sigaa/monitoria/ProjetoMonitoria/consultar_projeto.jsf.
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

  const form = container.querySelector('form[action*="/monitoria/ProjetoMonitoria/view.jsf"]');
  const captionText = (container.querySelector("table.tabelaRelatorio > caption")?.textContent || "")
    .replace(/\s+/g, " ")
    .trim();

  const isMonitoriaView =
    Boolean(form) ||
    window.location.pathname.includes("/monitoria/ProjetoMonitoria/view.jsf") ||
    /dados do projeto de ensino/i.test(captionText);

  if (!isMonitoriaView) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-monitoria-view-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-monitoria-view-active");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  }

  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();

  // ── 1. Cabeçalho moderno na tela (preserva #ufrn/#sinfo/#texto para @media print) ──
  const header = container.querySelector("#relatorio-cabecalho");
  if (header && !header.querySelector(".sigaa-ux-monview-header-brand")) {
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Visualização do Projeto de Ensino");

    const backLink = header.querySelector("#ufrn a");
    const portalHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = clean(header.querySelector(".dataAtual")?.textContent);

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-monview-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-monview-logo";
    const brasao = document.createElement("img");
    brasao.src = chrome.runtime.getURL("src/assets/ufopa-brasao.png");
    brasao.alt = "UFOPA";
    logo.appendChild(brasao);

    const textWrap = document.createElement("div");
    textWrap.className = "sigaa-ux-monview-brand-text";
    const title = document.createElement("h1");
    title.className = "sigaa-ux-monview-title";
    title.textContent = "Visualização do Projeto de Ensino";
    const subtitle = document.createElement("p");
    subtitle.className = "sigaa-ux-monview-subtitle";
    subtitle.textContent = dateText || "UFOPA — SIGAA · Monitoria";
    textWrap.append(title, subtitle);
    brand.append(logo, textWrap);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-monview-actions";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "sigaa-ux-monview-btn";
    backBtn.append(makeIcon("arrowLeft", "sigaa-ux-btn-icon"), document.createTextNode("Voltar"));
    backBtn.addEventListener("click", () => window.history.back());

    const portalLink = document.createElement("a");
    portalLink.className = "sigaa-ux-monview-btn";
    portalLink.href = portalHref;
    portalLink.append(makeIcon("graduation", "sigaa-ux-btn-icon"), document.createTextNode("Portal do Discente"));

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-monview-btn";
    printBtn.append(makeIcon("printer", "sigaa-ux-btn-icon"), document.createTextNode("Imprimir"));
    printBtn.addEventListener("click", () => window.print());

    actions.append(backBtn, portalLink, printBtn);
    header.append(brand, actions);
  }

  // ── 2. Ícones SVG na legenda e arquivos + data-label nas subtabelas ──────────
  container.querySelectorAll(".infoAltRem img").forEach((img) => {
    const icon = makeIcon("fileText", "sigaa-ux-legend-icon");
    icon.setAttribute("aria-hidden", "true");
    const nextNode = img.nextSibling;
    img.replaceWith(icon);
    if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
      nextNode.textContent = nextNode.textContent.replace(/^\s*:\s*/, "");
    }
  });

  container.querySelectorAll('a img[src*="view.gif"]').forEach((img) => {
    const link = img.closest("a");
    if (!link || link.classList.contains("sigaa-ux-view-action")) return;
    link.classList.add("sigaa-ux-view-action");
    if (!link.getAttribute("aria-label")) {
      link.setAttribute("aria-label", link.getAttribute("title") || "Visualizar Arquivo");
    }
    img.remove();
    const viewIcon = makeIcon("fileText", "sigaa-ux-view-icon");
    viewIcon.setAttribute("aria-hidden", "true");
    link.appendChild(viewIcon);
  });

  container.querySelectorAll("table.tabelaRelatorio table").forEach((subtable) => {
    const headers = Array.from(subtable.querySelectorAll("thead th")).map((th) => clean(th.textContent));
    if (headers.length === 0) return;
    subtable.classList.add("sigaa-ux-monview-subtable");
    subtable.querySelectorAll("tbody tr").forEach((tr) => {
      Array.from(tr.children).forEach((cell, idx) => {
        if (cell.tagName === "TD" && headers[idx] && !cell.hasAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });
    });
  });
})();
