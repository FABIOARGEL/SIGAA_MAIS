/* SIGAA MAIS — Portal Público · Página Pública do Docente
   Rotas: /sigaa/public/docente/{portal,producao,disciplinas,relatorios,pesquisa,extensao,monitoria}.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  const path = window.location.pathname || "";
  if (!path.startsWith("/sigaa/public/docente/")) return;
  if (path.includes("busca_docentes.jsf")) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-public-docente-portal-active")) return;

  const sidebar = document.querySelector("#left.barra_professor");
  const center = document.getElementById("center");
  if (!sidebar || !center) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-docente-portal-active");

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

  function enhanceSidebar() {
    const nameEl = sidebar.querySelector("h3:not(.departamento):not(.situacao)");
    const nameText = nameEl ? (nameEl.textContent || "").replace(/\s+/g, " ").trim() : "";

    const situacaoEl = sidebar.querySelector("h3.situacao");
    if (situacaoEl && !(situacaoEl.textContent || "").trim()) {
      situacaoEl.hidden = true;
    }

    const photoBox = sidebar.querySelector(".foto_professor");
    if (photoBox) {
      const img = photoBox.querySelector("img");
      const addFallback = () => {
        if (photoBox.querySelector(".sigaa-ux-docente-portal-avatar-fallback")) return;
        const fb = makeIcon("user", "sigaa-ux-docente-portal-avatar-fallback");
        if (nameText) fb.setAttribute("title", nameText);
        photoBox.appendChild(fb);
      };

      if (img) {
        img.classList.add("sigaa-ux-docente-portal-avatar");
        img.setAttribute("loading", "lazy");
        if (nameText && !img.getAttribute("alt")) {
          img.setAttribute("alt", `Foto de ${nameText}`);
        }
        const onErr = () => {
          img.classList.add("sigaa-ux-docente-portal-avatar-hidden");
          addFallback();
        };
        img.addEventListener("error", onErr, { once: true });
        if (img.complete && img.naturalWidth === 0) onErr();
      } else {
        addFallback();
      }
    }

    const menuIcons = {
      perfil_pessoal: "user",
      publicacoes: "fileText",
      disciplinas_ministradas: "bookOpen",
      relatorios_ch: "clock",
      projetos_pesquisa: "research",
      projetos_extensao: "globe",
      projetos_monitoria: "users"
    };

    const menuItems = Array.from(sidebar.querySelectorAll("ul.menu_professor > li"));
    menuItems.forEach((li) => {
      const link = li.querySelector("a");
      if (!link) return;

      const href = link.getAttribute("href") || "";
      if (href && path && href.split("?")[0] === path) {
        li.classList.add("is-current");
        link.setAttribute("aria-current", "page");
      }

      if (!link.querySelector(".sigaa-ux-docente-portal-menu-icon")) {
        const cls = Array.from(li.classList).find((c) => menuIcons[c]);
        const iconKey = cls ? menuIcons[cls] : "file";
        link.prepend(makeIcon(iconKey, "sigaa-ux-docente-portal-menu-icon"));
      }
    });

    const homeLink = sidebar.querySelector("a.home-link");
    if (homeLink && !homeLink.querySelector(".sigaa-ux-docente-portal-home-icon")) {
      homeLink.prepend(makeIcon("home", "sigaa-ux-docente-portal-home-icon"));
    }

    const currentLi = sidebar.querySelector("ul.menu_professor > li.is-current");
    if (currentLi && window.innerWidth <= 768) {
      window.requestAnimationFrame(() => {
        currentLi.scrollIntoView({ inline: "center", block: "nearest" });
      });
    }
  }

  function sectionIconFor(section, headingText) {
    const hay = `${section.id || ""} ${headingText || ""}`.toLowerCase();
    if (hay.includes("perfil")) return "user";
    if (hay.includes("formacao") || hay.includes("formação")) return "graduation";
    if (hay.includes("contato")) return "mailOpen";
    if (hay.includes("producao") || hay.includes("produção") || hay.includes("publicac")) return "fileText";
    if (hay.includes("disciplina")) return "bookOpen";
    if (hay.includes("relatorio") || hay.includes("relatório") || hay.includes("pids")) return "clock";
    if (hay.includes("pesquisa")) return "research";
    if (hay.includes("extensao") || hay.includes("extensão") || hay.includes("atividade")) return "globe";
    if (hay.includes("monitoria")) return "users";
    return "fileText";
  }

  function enhanceSectionTable(table) {
    if (!table || table.dataset.sigaaUxDocenteTable === "1") return;
    table.dataset.sigaaUxDocenteTable = "1";

    const headers = [];
    const headRow = table.querySelector("thead tr");
    if (headRow) {
      Array.from(headRow.children).forEach((cell) => {
        const text = (cell.textContent || "").replace(/\s+/g, " ").trim();
        const span = Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10));
        if (span === 2) {
          headers.push("Código", text || "Descrição");
        } else {
          for (let i = 0; i < span; i += 1) {
            headers.push(text);
          }
        }
      });
    }

    table.querySelectorAll("tbody tr").forEach((tr) => {
      if (tr.querySelector("td.spacer")) {
        tr.classList.add("sigaa-ux-docente-spacer-row");
        return;
      }
      if (tr.querySelector("td.anoPeriodo, td.ano")) {
        tr.classList.add("sigaa-ux-docente-group-row");
        return;
      }

      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      cells.forEach((td, idx) => {
        if (!td.getAttribute("data-label")) {
          const label = headers[idx] || (td.classList.contains("codigo") ? "Código" : "");
          if (label) td.setAttribute("data-label", label);
        }
        if (td.querySelector("a[onclick], a.sigaa-ux-public-icon-action")) {
          td.classList.add("sigaa-ux-docente-action-cell");
        }
      });
    });
  }

  function enhanceCenter() {
    const idDocente = center.querySelector("#id-docente");
    if (idDocente) {
      const dept = idDocente.querySelector("p.departamento");
      if (dept && !dept.querySelector(".sigaa-ux-docente-portal-dept-icon")) {
        const text = (dept.textContent || "").replace(/\s+/g, " ").trim();
        const span = document.createElement("span");
        span.textContent = text;
        dept.replaceChildren(makeIcon("building", "sigaa-ux-docente-portal-dept-icon"), span);
      }

      if (!idDocente.querySelector(".sigaa-ux-docente-portal-id-text")) {
        const textWrap = document.createElement("div");
        textWrap.className = "sigaa-ux-docente-portal-id-text";
        while (idDocente.firstChild) {
          textWrap.appendChild(idDocente.firstChild);
        }
        idDocente.appendChild(textWrap);
      }

      const sidebarImg = sidebar.querySelector(".foto_professor img:not(.sigaa-ux-docente-portal-avatar-hidden)");
      if (sidebarImg && !idDocente.querySelector(".sigaa-ux-docente-portal-mobile-avatar")) {
        const mobileImg = document.createElement("img");
        mobileImg.className = "sigaa-ux-docente-portal-mobile-avatar";
        mobileImg.src = sidebarImg.src;
        mobileImg.alt = sidebarImg.alt || "";
        mobileImg.addEventListener("error", () => {
          mobileImg.classList.add("sigaa-ux-docente-portal-avatar-hidden");
        }, { once: true });
        idDocente.prepend(mobileImg);
      }
    }

    const rodape = document.getElementById("rodape");
    if (rodape && rodape.parentNode === center.parentNode && center.parentNode && center.parentNode.parentNode) {
      const corpo = center.parentNode;
      corpo.parentNode.insertBefore(rodape, corpo.nextSibling);
    }

    const candidates = [];
    Array.from(center.children).forEach((child) => {
      if (child.tagName === "FORM") {
        child.classList.add("sigaa-ux-docente-portal-form");
        Array.from(child.children).forEach((formChild) => {
          if (formChild.tagName === "DIV") candidates.push(formChild);
        });
      } else if (child.tagName === "DIV") {
        candidates.push(child);
      }
    });

    candidates.forEach((section) => {
      if (
        section.id === "id-docente" ||
        section.classList.contains("clear") ||
        section.classList.contains("infoAltRem")
      ) {
        return;
      }
      section.classList.add("sigaa-ux-docente-portal-section");

      const heading = section.querySelector(":scope > h4");
      if (heading && !heading.querySelector(".sigaa-ux-docente-portal-sec-icon")) {
        const headingText = (heading.textContent || "").replace(/\s+/g, " ").trim();
        heading.prepend(makeIcon(sectionIconFor(section, headingText), "sigaa-ux-docente-portal-sec-icon"));
      }

      section.querySelectorAll("dd a img").forEach((img) => {
        const link = img.closest("a");
        if (!link) return;
        img.classList.add("sigaa-ux-public-legacy-img-hidden");
        if (!link.querySelector(".sigaa-ux-docente-portal-inline-icon")) {
          link.prepend(makeIcon("externalLink", "sigaa-ux-docente-portal-inline-icon"));
        }
      });

      section.querySelectorAll("p.vazio").forEach((emptyP) => {
        if (emptyP.querySelector(".sigaa-ux-docente-portal-empty-icon")) return;
        const text = (emptyP.textContent || "").replace(/\s+/g, " ").trim();
        const span = document.createElement("span");
        span.textContent = text;
        emptyP.replaceChildren(makeIcon("info", "sigaa-ux-docente-portal-empty-icon"), span);
      });

      section.querySelectorAll("table.listagem").forEach(enhanceSectionTable);
    });
  }

  enhanceSidebar();
  enhanceCenter();
})();
