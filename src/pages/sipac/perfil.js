/* SIGAA MAIS — SIPAC · Editar Perfil (/sipac/perfil.jsf)
   Enriquece título, cartão de perfil (foto, exclusão, upload, textareas) e
   retorno ao Portal do Aluno preservando JSF e o cabeçalho global do SIPAC. */

(() => {
  "use strict";

  const form = document.querySelector('form[action*="/sipac/perfil.jsf"]');
  const isPerfilPage =
    window.location.pathname.includes("/sipac/perfil.jsf") || Boolean(form);

  if (!isPerfilPage) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-sipac-perfil-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-perfil-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content =
      "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  const content = safeQuery("#conteudo");
  if (!content) return;

  // ── 1. Título da página ────────────────────────────────────────────────────
  const heading = content.querySelector(":scope > h2");
  if (heading) {
    heading.classList.add("sigaa-ux-page-title");
    if (!heading.querySelector(".sigaa-ux-title-icon")) {
      heading.prepend(makeIcon("user", "sigaa-ux-title-icon"));
    }
  }

  // ── 2. Formulário de perfil ────────────────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-perfil-form");
    const table = form.querySelector("table.formulario");
    if (table) {
      table.classList.add("sigaa-ux-perfil-card");
      table.removeAttribute("style");

      // Foto e botão "Excluir Foto"
      const photo = table.querySelector("#fotoPerfil");
      if (photo) {
        photo.classList.add("sigaa-ux-perfil-photo");
        if (!photo.getAttribute("alt")) {
          photo.setAttribute("alt", "Foto do perfil do usuário");
        }
        const photoCell = photo.closest("td");
        if (photoCell) {
          photoCell.classList.add("sigaa-ux-perfil-photo-cell");
          photoCell.querySelectorAll("br").forEach((br) => br.remove());
        }
      }

      const deleteBtn = table.querySelector('a[id$="btnExcluirFoto"], .btnExcluirFoto');
      if (deleteBtn) {
        deleteBtn.classList.add("sigaa-ux-btn-delete-photo");
        const cleanText = (deleteBtn.textContent || "")
          .replace(/^\s*X\s+/i, "")
          .replace(/\s+/g, " ")
          .trim() || "Excluir Foto";
        deleteBtn.textContent = cleanText;
        deleteBtn.setAttribute("aria-label", cleanText);
        if (!deleteBtn.querySelector(".sigaa-ux-btn-icon")) {
          deleteBtn.prepend(makeIcon("trash", "sigaa-ux-btn-icon"));
        }
      }

      // Limpa &nbsp; e <br> residuais nos campos e associa aria-label acessível
      table.querySelectorAll("tbody td").forEach((cell) => {
        if (cell.classList.contains("sigaa-ux-perfil-photo-cell")) return;
        cell.classList.add("sigaa-ux-perfil-field-cell");

        Array.from(cell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && /^[\s\u00a0]+$/.test(node.textContent)) {
            node.remove();
          }
        });
        cell.querySelectorAll(":scope > br").forEach((br) => br.remove());

        const labelEl = cell.querySelector(":scope > b");
        const infoEl = cell.querySelector(":scope > span.info");
        if (labelEl) {
          labelEl.classList.add("sigaa-ux-field-label");
          if (infoEl && !labelEl.parentElement.querySelector(".sigaa-ux-field-header")) {
            const headerRow = document.createElement("div");
            headerRow.className = "sigaa-ux-field-header";
            labelEl.parentNode.insertBefore(headerRow, labelEl);
            headerRow.append(labelEl, infoEl);
          }
        }

        const control = cell.querySelector('input[type="file"], textarea');
        if (control) {
          control.classList.add(
            control.tagName === "TEXTAREA" ? "sigaa-ux-textarea" : "sigaa-ux-file-input"
          );
          if (labelEl && !control.getAttribute("aria-label")) {
            control.setAttribute(
              "aria-label",
              (labelEl.textContent || "").replace(/[:\s]+$/, "").trim()
            );
          }
        }
      });

      // Botões do rodapé (Atualizar Perfil / Cancelar)
      table.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        const val = (btn.value || "").toLowerCase();
        btn.classList.add(
          "sigaa-ux-submit-btn",
          val.includes("cancelar") ? "sigaa-ux-submit-btn--secondary" : "sigaa-ux-submit-btn--primary"
        );
      });
    }
  }

  // ── 3. Link de retorno ao Portal do Aluno ──────────────────────────────────
  content.querySelectorAll('a[href*="/sipac/portal_aluno/"]').forEach((link) => {
    const parent = link.parentElement;
    if (parent && parent.tagName === "CENTER") {
      parent.classList.add("sigaa-ux-back-bar");
      parent.querySelectorAll("br").forEach((br) => br.remove());
      let prev = parent.previousElementSibling;
      while (prev && prev.tagName === "BR") {
        const toRemove = prev;
        prev = prev.previousElementSibling;
        toRemove.remove();
      }
    }
    link.classList.add("sigaa-ux-back-link");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });
})();
