/* SIGAA MAIS — Portal Público · Docentes da UFOPA
   Rota: /sigaa/public/docente/busca_docentes.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  const path = window.location.pathname || "";
  if (!path.includes("/sigaa/public/docente/busca_docentes.jsf")) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-public-docentes-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-docentes-active");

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

  function enhanceForm() {
    const nomeInput = document.getElementById("form:nome");
    if (nomeInput && !nomeInput.getAttribute("placeholder")) {
      nomeInput.setAttribute("placeholder", "Digite o nome do docente...");
    }

    const formCaption = document.querySelector("#form table.formulario caption");
    if (formCaption && !formCaption.querySelector(".sigaa-ux-docente-caption-icon")) {
      formCaption.prepend(makeIcon("research", "sigaa-ux-docente-caption-icon"));
    }
  }

  function createAvatarFallback(name) {
    const fallback = makeIcon("user", "sigaa-ux-docente-avatar-fallback");
    fallback.setAttribute("aria-hidden", "true");
    if (name) fallback.setAttribute("title", name);
    return fallback;
  }

  function enhanceResults() {
    const listTable = document.querySelector("#corpo table.listagem");
    if (!listTable) return;

    listTable.classList.add("sigaa-ux-docentes-grid-table");
    const wrapper = listTable.closest(".sigaa-ux-table-scroll");
    if (wrapper) {
      wrapper.classList.add("sigaa-ux-docentes-grid-wrap");
    }

    const caption = listTable.querySelector("caption");
    if (caption && !caption.querySelector(".sigaa-ux-docente-caption-icon")) {
      caption.prepend(makeIcon("users", "sigaa-ux-docente-caption-icon"));
    }

    const rows = Array.from(listTable.querySelectorAll(":scope > tbody > tr"));
    rows.forEach((row) => {
      row.classList.add("sigaa-ux-docente-card");

      const nameEl = row.querySelector("span.nome");
      const nameText = nameEl ? (nameEl.textContent || "").replace(/\s+/g, " ").trim() : "";

      const photoCell = row.querySelector("td.foto");
      if (photoCell) {
        const img = photoCell.querySelector("img");
        if (img) {
          img.classList.add("sigaa-ux-docente-avatar");
          img.setAttribute("loading", "lazy");
          if (nameText && !img.getAttribute("alt")) {
            img.setAttribute("alt", `Foto de ${nameText}`);
          }
          const handleImgError = () => {
            if (photoCell.querySelector(".sigaa-ux-docente-avatar-fallback")) return;
            img.classList.add("sigaa-ux-docente-avatar-hidden");
            photoCell.appendChild(createAvatarFallback(nameText));
          };
          img.addEventListener("error", handleImgError, { once: true });
          if (img.complete && img.naturalWidth === 0) {
            handleImgError();
          }
        } else if (!photoCell.querySelector(".sigaa-ux-docente-avatar-fallback")) {
          photoCell.appendChild(createAvatarFallback(nameText));
        }
      }

      const deptEl = row.querySelector("span.departamento");
      if (deptEl && !deptEl.querySelector(".sigaa-ux-docente-dept-icon")) {
        const deptText = (deptEl.textContent || "").replace(/\s+/g, " ").trim();
        const deptSpan = document.createElement("span");
        deptSpan.className = "sigaa-ux-docente-dept-text";
        deptSpan.textContent = deptText;
        deptEl.replaceChildren(makeIcon("building", "sigaa-ux-docente-dept-icon"), deptSpan);
      }

      const paginaEl = row.querySelector("span.pagina");
      const infoCell = row.querySelector("td:not(.foto)");
      if (infoCell) {
        infoCell.classList.add("sigaa-ux-docente-info");
      }

      const profileLink = paginaEl ? paginaEl.querySelector("a") : null;
      if (profileLink && !profileLink.classList.contains("sigaa-ux-docente-profile-btn")) {
        profileLink.classList.add("sigaa-ux-docente-profile-btn");
        const label = document.createElement("span");
        label.className = "sigaa-ux-docente-link-label";
        label.textContent = "Ver página pública";
        profileLink.replaceChildren(
          makeIcon("user", "sigaa-ux-docente-link-icon"),
          label,
          makeIcon("chevronRight", "sigaa-ux-docente-link-arrow")
        );
      }

      if (paginaEl && !row.querySelector("td.sigaa-ux-docente-actions")) {
        const actionsCell = document.createElement("td");
        actionsCell.className = "sigaa-ux-docente-actions";
        actionsCell.appendChild(paginaEl);
        row.appendChild(actionsCell);
      }

      if (profileLink) {
        row.addEventListener("click", (event) => {
          if (event.target.closest("a")) return;
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) return;
          profileLink.click();
        });
      }
    });
  }

  enhanceForm();
  enhanceResults();
})();
