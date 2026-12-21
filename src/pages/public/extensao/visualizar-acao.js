/* SIGAA MAIS — Portal Público · Visualização da Ação de Extensão
   Suporta forwards JSF em /sigaa/public/docente/extensao.jsf,
   /sigaa/public/extensao/consulta_extensao.jsf e /sigaa/link/public/extensao/visualizacaoAcaoExtensao/*
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.querySelector("#left.barra_professor")) return;

  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("form#form") : null;
  if (!corpo || !form) return;

  const action = String(form.getAttribute("action") || "");
  const pageTitle = corpo.querySelector(":scope > h2");
  const titleText = pageTitle ? (pageTitle.textContent || "").replace(/\s+/g, " ").trim() : "";
  const mainTable = form.querySelector("table.visualizacao");
  const hasTeam = Boolean(form.querySelector("table.equipeProjeto"));

  const isTarget =
    /viewDadosCursoEvento/i.test(action) ||
    (Boolean(mainTable) && (hasTeam || /a[cç][aã]o de extens[aã]o/i.test(titleText)));

  if (!isTarget) return;
  if (!document.body || document.body.dataset.sigaaUxPublicExtensaoView === "1") return;

  document.body.dataset.sigaaUxPublicExtensaoView = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-extensao-view-active");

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

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function sectionIconFor(headingText) {
    const key = normalizeText(headingText);
    if (key.includes("resumo")) return "fileText";
    if (key.includes("programa")) return "calendar";
    if (key.includes("publico")) return "users";
    if (key.includes("membro") || key.includes("equipe")) return "users";
    if (key.includes("foto")) return "image";
    return "fileText";
  }

  // 1. Título principal com ícone SVG
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-ext-view-title-icon")) {
    const span = document.createElement("span");
    span.textContent = titleText || "Visualização da Ação de Extensão";
    pageTitle.replaceChildren(makeIcon("globe", "sigaa-ux-ext-view-title-icon"), span);
  }

  // 2. Enriquecer tabela principal
  if (mainTable) {
    const caption = mainTable.querySelector("caption");
    if (caption && !caption.querySelector(".sigaa-ux-ext-view-cap-icon")) {
      const capText = (caption.textContent || "").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = capText;
      caption.replaceChildren(makeIcon("info", "sigaa-ux-ext-view-cap-icon"), span);
    }

    mainTable.querySelectorAll("td").forEach((td) => {
      if (td.querySelector("a, img, input, select")) return;
      const text = (td.textContent || "").replace(/\s+/g, " ").trim();
      if (/^https?:\/\/\S+$/i.test(text)) {
        const link = document.createElement("a");
        link.href = text;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "sigaa-ux-ext-view-url-link";
        const span = document.createElement("span");
        span.textContent = text;
        link.append(makeIcon("externalLink", "sigaa-ux-ext-view-inline-icon"), span);
        td.replaceChildren(link);
      }
    });
  }

  // 3. Agrupar seções por <h4> de forma não destrutiva
  const topHeadings = Array.from(form.children).filter((el) => el.tagName === "H4");
  topHeadings.forEach((h4) => {
    const section = document.createElement("section");
    section.className = "sigaa-ux-ext-view-section";
    form.insertBefore(section, h4);

    let node = h4;
    while (node) {
      const next = node.nextSibling;
      if (node !== h4 && node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName;
        if (
          tag === "H4" ||
          tag === "CENTER" ||
          (tag === "INPUT" && node.getAttribute("type") === "hidden") ||
          (tag === "DIV" && node.querySelector('a[href*="history.go"]'))
        ) {
          break;
        }
      }
      section.appendChild(node);
      node = next;
    }

    const headingText = (h4.textContent || "").replace(/\s+/g, " ").trim();
    const headingKey = normalizeText(headingText);

    // Remover <br> espaçadores diretos vazios
    Array.from(section.children).forEach((child) => {
      if (child.tagName === "BR") child.remove();
    });

    if (!h4.querySelector(".sigaa-ux-ext-view-sec-icon")) {
      const titleWrap = document.createElement("span");
      titleWrap.className = "sigaa-ux-ext-view-sec-title";
      const labelSpan = document.createElement("span");
      labelSpan.textContent = headingText;
      titleWrap.append(makeIcon(sectionIconFor(headingText), "sigaa-ux-ext-view-sec-icon"), labelSpan);
      h4.replaceChildren(titleWrap);
    }

    // Seção Membros da Equipe
    const teamTables = Array.from(section.querySelectorAll("table.equipeProjeto"));
    if (teamTables.length > 0) {
      const countBadge = document.createElement("span");
      countBadge.className = "sigaa-ux-ext-view-count";
      countBadge.textContent = String(teamTables.length);
      countBadge.setAttribute("aria-label", `${teamTables.length} membros`);
      h4.appendChild(countBadge);

      const grid = document.createElement("div");
      grid.className = "sigaa-ux-ext-view-team-grid";
      section.appendChild(grid);

      teamTables.forEach((tbl) => {
        const fotoTd = tbl.querySelector("td.foto");
        if (fotoTd) {
          const img = fotoTd.querySelector("img");
          const addFallback = () => {
            if (fotoTd.querySelector(".sigaa-ux-ext-view-avatar-fallback")) return;
            const fallback = document.createElement("span");
            fallback.className = "sigaa-ux-ext-view-avatar-fallback";
            fallback.setAttribute("aria-hidden", "true");
            fallback.appendChild(makeIcon("user"));
            fotoTd.prepend(fallback);
          };

          if (img) {
            const src = String(img.getAttribute("src") || "");
            const isPlaceholder = /no_picture\.(png|gif|jpe?g)/i.test(src);
            if (isPlaceholder) {
              img.classList.add("sigaa-ux-ext-view-avatar-hidden");
              addFallback();
            } else {
              img.classList.add("sigaa-ux-ext-view-avatar");
              const memberNameEl = tbl.querySelector("td.descricao .nome");
              const memberName = memberNameEl
                ? (memberNameEl.textContent || "").replace(/\s+/g, " ").trim()
                : "";
              if (memberName && !img.getAttribute("alt")) {
                img.setAttribute("alt", `Foto de ${memberName}`);
              }
              const onErr = () => {
                img.classList.add("sigaa-ux-ext-view-avatar-hidden");
                addFallback();
              };
              img.addEventListener("error", onErr, { once: true });
              if (img.complete && img.naturalWidth === 0) onErr();
            }
          } else {
            addFallback();
          }
        }

        tbl.querySelectorAll("td.descricao font").forEach((fontEl) => {
          fontEl.classList.add("sigaa-ux-ext-view-role-badge");
        });

        grid.appendChild(tbl);
      });
    }

    // Seção Lista de Fotos vazia
    if (headingKey.includes("foto")) {
      section.querySelectorAll("p").forEach((p) => {
        const text = (p.textContent || "").replace(/\s+/g, " ").trim();
        if (/n[aã]o h[aá] fotos/i.test(text) && !p.querySelector(".sigaa-ux-ext-view-empty-icon")) {
          p.classList.add("sigaa-ux-ext-view-empty");
          const span = document.createElement("span");
          span.textContent = text;
          p.replaceChildren(makeIcon("info", "sigaa-ux-ext-view-empty-icon"), span);
        }
      });
    }
  });

  // Limpar <br> espaçadores soltos filhos diretos de form
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });

  // 4. CTA de Inscrição
  const ctaLink = form.querySelector('center a[href*="acessarAreaInscrito"]');
  if (ctaLink && !ctaLink.classList.contains("sigaa-ux-ext-view-cta-btn")) {
    const centerWrap = ctaLink.closest("center");
    if (centerWrap) centerWrap.classList.add("sigaa-ux-ext-view-cta-wrap");
    ctaLink.classList.add("sigaa-ux-ext-view-cta-btn");
    const ctaText = (ctaLink.textContent || "").replace(/\s+/g, " ").trim() || "Fazer inscrição";
    const span = document.createElement("span");
    span.className = "sigaa-ux-ext-view-cta-text";
    span.textContent = ctaText;
    ctaLink.replaceChildren(span, makeIcon("externalLink", "sigaa-ux-ext-view-cta-icon"));
  }

  // 5. Botão Voltar
  const backLink = form.querySelector('a[href*="history.go(-1)"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-ext-view-back-icon")) {
    const backDiv = backLink.closest("div");
    if (backDiv && backDiv !== corpo && backDiv !== form) {
      backDiv.classList.add("sigaa-ux-ext-view-back-wrap");
    }
    backLink.classList.add("sigaa-ux-ext-view-back-link");
    const cleanText = (backLink.textContent || "")
      .replace(/[«<]+/g, "")
      .replace(/\s+/g, " ")
      .trim() || "Voltar";
    const label = cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
    const span = document.createElement("span");
    span.textContent = label;
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-ext-view-back-icon"), span);
  }
})();
