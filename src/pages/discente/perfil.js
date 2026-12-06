/* SIGAA MAIS — Portal do Discente · Editar Perfil
   Enriquece cabeçalho, painel do usuário, orientações, foto de perfil,
   campos do formulário e confirmação de dados, preservando JSF/MyFaces. */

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
    'form[action*="/portais/discente/perfil.jsf"]'
  );
  const isPerfilPage =
    (window.location.pathname.includes("/portais/discente/perfil.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isPerfilPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-discente-perfil-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-discente-perfil-active");
  document.documentElement.classList.add("sigaa-ux-document");

  if (
    window.SigaaUX &&
    window.SigaaUX.MobileNav &&
    typeof window.SigaaUX.MobileNav.destroy === "function"
  ) {
    window.SigaaUX.MobileNav.destroy();
  }

  const { safeQuery, addClass, attachNativeDatePicker } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "cx. postal": "mail",
        "abrir chamado": "clipboard",
        "menu discente": "graduation",
        "alterar senha": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (!link) return;
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Orientações (.descricaoOperacao) ────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Orientações sobre a foto do perfil");
    if (!notice.querySelector(".sigaa-ux-notice-header")) {
      const header = document.createElement("div");
      header.className = "sigaa-ux-notice-header";
      header.appendChild(makeIcon("info", "sigaa-ux-notice-icon"));
      const heading = document.createElement("strong");
      heading.textContent = "Orientações importantes";
      header.appendChild(heading);
      notice.prepend(header);
    }
  }

  // ── 4. Formulário de Edição de Perfil ──────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-perfil-form");
    const table = form.querySelector("table.formulario");
    if (table) {
      const photoImg = table.querySelector("#fotoPerfil");
      if (photoImg) {
        if (!photoImg.getAttribute("alt")) {
          photoImg.setAttribute("alt", "Foto atual do perfil do discente");
        }
        const photoCell = photoImg.closest("td");
        if (photoCell) {
          photoCell.classList.add("sigaa-ux-perfil-photo-cell");
        }
      }

      const deletePhotoBtn = table.querySelector("#btnExcluirFoto");
      if (deletePhotoBtn) {
        deletePhotoBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-danger-outline");
        deletePhotoBtn.setAttribute("aria-label", "Excluir foto atual do perfil");
        if (!deletePhotoBtn.querySelector(".sigaa-ux-btn-icon")) {
          deletePhotoBtn.replaceChildren(
            makeIcon("trash", "sigaa-ux-btn-icon"),
            document.createTextNode("Excluir Foto")
          );
        }
      }

      const fileBox = table.querySelector("#fotoArquivo");
      if (fileBox) {
        fileBox.classList.add("sigaa-ux-perfil-file-box");
        const uploadCell = fileBox.closest("td");
        if (uploadCell) {
          uploadCell.classList.add("sigaa-ux-perfil-upload-cell");
        }
      }

      const flashBox = table.querySelector("#fotoFlash");
      if (flashBox) {
        flashBox.classList.add("sigaa-ux-perfil-webcam-box");
      }

      const fileInput = table.querySelector("#alterarFoto");
      if (fileInput && !fileInput.getAttribute("aria-label")) {
        fileInput.setAttribute("aria-label", "Selecionar arquivo de imagem para foto do perfil");
      }

      table.querySelectorAll("tbody > tr > td[colspan='2']").forEach((cell) => {
        if (cell.querySelector(".confirmaSenha")) {
          cell.classList.add("sigaa-ux-perfil-confirm-cell");
          return;
        }
        if (cell.querySelector("textarea, input[type='text']")) {
          cell.classList.add("sigaa-ux-perfil-field-cell");
        }
      });

      const lattesInput = table.querySelector("#curriculoLattes");
      if (lattesInput) {
        if (!lattesInput.getAttribute("placeholder")) {
          lattesInput.setAttribute("placeholder", "Ex.: http://lattes.cnpq.br/0000000000000000");
        }
        lattesInput.setAttribute("autocomplete", "url");
      }

      table.querySelectorAll("textarea, input[type='text']").forEach((field) => {
        if (!field.getAttribute("aria-label") && field.title) {
          field.setAttribute("aria-label", field.title);
        }
      });

      const confirmTable = table.querySelector("table.confirmacao");
      if (confirmTable) {
        confirmTable.querySelectorAll("tr").forEach((row) => {
          const th = row.querySelector("th");
          const input = row.querySelector("input:not([type='hidden'])");
          if (th && input && !input.getAttribute("aria-label")) {
            const labelText = (th.textContent || "")
              .replace(/\s+/g, " ")
              .replace(/:\s*$/, "")
              .trim();
            if (labelText) input.setAttribute("aria-label", labelText);
          }
        });

        const cpfInput = confirmTable.querySelector("#cpf");
        if (cpfInput) {
          cpfInput.setAttribute("inputmode", "numeric");
          cpfInput.setAttribute("autocomplete", "off");
        }

        const senhaInput = confirmTable.querySelector("#senha");
        if (senhaInput) {
          senhaInput.setAttribute("autocomplete", "current-password");
        }

        confirmTable.querySelectorAll("td img, td input[type='image']").forEach((calImg) => {
          if (calImg.dataset.sigaaUxPerfilCalReady === "1") return;
          calImg.dataset.sigaaUxPerfilCalReady = "1";
          let input = calImg.previousElementSibling;
          let betweenSpan = null;
          if (input && input.tagName === "SPAN" && !input.classList.contains("sigaa-ux-perfil-date-wrap")) {
            betweenSpan = input;
            input = input.previousElementSibling;
          }
          while (input && (input.tagName !== "INPUT" || (input.type && input.type !== "text"))) {
            input = input.previousElementSibling;
          }
          if (!input || input.tagName !== "INPUT") return;

          const wrap = document.createElement("span");
          wrap.className = "sigaa-ux-perfil-date-wrap";
          input.parentNode.insertBefore(wrap, input);
          wrap.appendChild(input);
          if (betweenSpan) wrap.appendChild(betweenSpan);

          const iconBtn = document.createElement("button");
          iconBtn.type = "button";
          iconBtn.className = "sigaa-ux-perfil-cal-icon";
          iconBtn.setAttribute("aria-label", "Selecionar data no calendário");
          iconBtn.appendChild(makeIcon("calendar", "sigaa-ux-perfil-cal-svg"));
          wrap.appendChild(iconBtn);
          wrap.appendChild(calImg);

          if (typeof attachNativeDatePicker === "function") {
            attachNativeDatePicker(iconBtn, input, calImg);
          } else {
            calImg.style.setProperty("display", "none", "important");
          }
        });
      }

      table.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        const val = (btn.value || "").trim().toLowerCase();
        if (val === "cancelar") {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
        } else {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
        }
      });
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ──────────────────────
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
