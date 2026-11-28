/* SIGAA MAIS — AVA Forms
   Formulários acadêmicos e editor RichFaces/TinyMCE de perfil na Turma Virtual. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaForms = (() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  if (!dom || !icons) return {};

  const { safeQuery, safeQueryAll } = dom;
  const { makeIcon, makeSvg } = icons;

  function resolveEditorIcon(element) {
    if (typeof element === "string") {
      const label = element.toLowerCase();
      return resolveEditorIcon({ getAttribute: (name) => name === "title" ? label : "" });
    }
    const label = [
      element.getAttribute("title"),
      element.getAttribute("alt"),
      element.className,
      element.id,
      element.getAttribute("src"),
      element.parentElement && element.parentElement.getAttribute("title")
    ].filter(Boolean).join(" ").toLowerCase();
    if (/mce_bold|bold|negrito/.test(label)) return "bold";
    if (/mce_italic|italic|itálico|italico/.test(label)) return "italic";
    if (/mce_underline|underline|sublinhado/.test(label)) return "underline";
    if (/cut|recortar|cortar|scissors/.test(label)) return "cut";
    if (/copy|copiar/.test(label)) return "copy";
    if (/paste|colar/.test(label)) return "paste";
    if (/backcolor|hilitecolor|highlight|marca-texto|marcador|cor de fundo|realce/.test(label)) return "highlight";
    if (/\bundo\b|\bdesfazer\b/.test(label)) return "undo";
    if (/\bredo\b|\brefazer\b/.test(label)) return "redo";
    if (/justify.?left|esquerda/.test(label)) return "alignLeft";
    if (/justify.?center|central/.test(label)) return "alignCenter";
    if (/justify.?right|direita/.test(label)) return "alignRight";
    if (/justify.?full|justificar/.test(label)) return "alignJustify";
    if (/bullist|bullet|marcadores|list-bulleted/.test(label)) return "listBulleted";
    if (/numlist|number|numerada|list-numbered/.test(label)) return "listNumbered";
    if (/link/.test(label)) return "link";
    if (/forecolor|cor do texto|\bcor\b/.test(label)) return "textColor";
    if (/search|buscar|find|localizar/.test(label)) return "find";
    if (/replace|substituir/.test(label)) return "replace";
    if (/strikethrough|strike|tachado/.test(label)) return "strikethrough";
    if (/mce_sub\b|subscript|subscrito/.test(label)) return "subscript";
    if (/mce_sup\b|superscript|sobrescrito/.test(label)) return "superscript";
    if (/charmap|caracter|special-character/.test(label)) return "specialCharacter";
    if (/chevron|arrow|dropdown/.test(label)) return "chevronDown";
    return null;
  }

  function setEditorButtonState(button, key) {
    if (/bold|italic|underline|strikethrough/.test(key)) {
      button.setAttribute("aria-pressed", String(
        button.classList.contains("mceButtonActive") ||
        button.classList.contains("mceActive") ||
        button.getAttribute("aria-pressed") === "true"
      ));
    }
    if (button.classList.contains("mceButtonDisabled") || button.hasAttribute("disabled")) {
      button.setAttribute("aria-disabled", "true");
    }
  }

  function decorateProfileEditor(form) {
    safeQueryAll(".mceLayout, .mceEditor, .mceToolbar", form).forEach((editor) => {
      editor.classList.add("sigaa-ux-ava-profile-editor");
    });

    safeQueryAll(".mceOpen svg.sigaa-ux-ava-editor-icon", form).forEach((stray) => stray.remove());

    safeQueryAll(".mceButton, .mceButtonEnabled, .mceButtonDisabled, .mceSplitButton .mceAction", form).forEach((button) => {
      if (button.classList.contains("mceOpen") || button.closest(".mceOpen, .mceListBox")) return;
      const label = button.getAttribute("title") ||
        button.getAttribute("aria-label") ||
        safeQuery("[title]", button)?.getAttribute("title") ||
        button.textContent.trim();
      if (label && !button.hasAttribute("aria-label")) button.setAttribute("aria-label", label);
      if (label && !button.hasAttribute("title")) button.setAttribute("title", label);
      button.classList.add("sigaa-ux-ava-editor-button");
      const legacyIcon = safeQuery(".mceIcon", button);
      if (legacyIcon) {
        if (!safeQuery(":scope > .sigaa-ux-ava-editor-icon", legacyIcon)) {
          const key = resolveEditorIcon(`${button.className} ${legacyIcon.className} ${label}`);
          if (key) {
            const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
            svg.setAttribute("aria-hidden", "true");
            legacyIcon.appendChild(svg);
            legacyIcon.classList.add("sigaa-ux-ava-editor-icon-host");
            setEditorButtonState(button, key);
          }
        }
        safeQueryAll("img", button).forEach((image) => {
          image.setAttribute("aria-hidden", "true");
          image.dataset.sigaaUxAvaLegacy = "true";
        });
        return;
      }
      if (safeQuery(":scope > .sigaa-ux-ava-editor-icon", button)) return;
      const key = resolveEditorIcon(`${button.className} ${label}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
      svg.setAttribute("aria-hidden", "true");
      button.appendChild(svg);
      setEditorButtonState(button, key);
      safeQueryAll("img", button).forEach((image) => {
        image.setAttribute("aria-hidden", "true");
        image.dataset.sigaaUxAvaLegacy = "true";
      });
    });

    safeQueryAll(".mceIcon", form).forEach((icon) => {
      if (icon.closest(".mceOpen, .mceListBox")) return;
      const button = icon.closest(".mceButton, .mceButtonEnabled, .mceButtonDisabled, .mceSplitButton .mceAction");
      if (!button || safeQuery(":scope > .sigaa-ux-ava-editor-icon", icon)) return;
      const key = resolveEditorIcon(`${button.className} ${icon.className} ${button.getAttribute("title") || ""}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
      svg.setAttribute("aria-hidden", "true");
      icon.appendChild(svg);
      icon.classList.add("sigaa-ux-ava-editor-icon-host");
    });

    safeQueryAll(".mceIframeContainer iframe", form).forEach((iframe) => {
      iframe.classList.add("sigaa-ux-ava-editor-frame");
      if (!iframe.hasAttribute("title")) iframe.setAttribute("title", "Área de edição do perfil da turma");
    });
  }

  function decorateAttendanceMap(form, page) {
    form.classList.add("sigaa-ux-ava-attendance-form");
    if (page) page.classList.add("sigaa-ux-ava-attendance-page");

    const legend = safeQuery("fieldset > legend", form) || safeQuery("legend", form);
    if (legend && !safeQuery(":scope > .sigaa-ux-ava-profile-icon", legend)) {
      legend.prepend(makeIcon("clipboardCheck", "sigaa-ux-ava-profile-icon"));
    }

    const infoBox = safeQuery(".descricaoOperacao", form);
    if (infoBox) infoBox.classList.add("sigaa-ux-ava-attendance-info");

    const summary = safeQuery(".botoes-show", form);
    if (summary) summary.classList.add("sigaa-ux-ava-attendance-summary");

    safeQueryAll("table.listing tbody tr", form).forEach((row) => {
      const cells = safeQueryAll("td", row);
      const statusCell = cells[cells.length - 1];
      if (!statusCell) return;
      statusCell.classList.add("sigaa-ux-ava-status-cell");
      const text = (statusCell.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      statusCell.classList.remove(
        "sigaa-ux-ava-status-present",
        "sigaa-ux-ava-status-unregistered",
        "sigaa-ux-ava-status-absent"
      );
      if (text.includes("presente")) {
        statusCell.classList.add("sigaa-ux-ava-status-present");
      } else if (text.includes("não registrada") || text.includes("nao registrada")) {
        statusCell.classList.add("sigaa-ux-ava-status-unregistered");
      } else if (text.includes("falta") || text.includes("ausente")) {
        statusCell.classList.add("sigaa-ux-ava-status-absent");
      }
    });
  }

  function decorateFormControls() {
    const profileTitle = safeQueryAll("#conteudo *").find((element) => {
      const text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      return /gerenciar seu perfil para esta turma/.test(text) &&
        !Array.from(element.children || []).some((child) =>
          /gerenciar seu perfil para esta turma/.test((child.textContent || "").replace(/\s+/g, " ").trim().toLowerCase())
        );
    });
    const page = safeQuery("#conteudo");
    const profileRoot = profileTitle && (profileTitle.closest("form") || profileTitle.parentElement);
    const attendanceForm = safeQuery("#conteudo form[action*='FrequenciaAluno/']");
    const profileForm = safeQuery("#conteudo form[action*='PerfilUsuarioAva/']") ||
      (!attendanceForm && safeQuery("#conteudo form:has(legend)"));
    const form = attendanceForm || profileForm || safeQuery("#formAva") || profileRoot || page;
    if (!form) return;
    form.classList.add("sigaa-ux-ava-form-surface");
    if (attendanceForm) decorateAttendanceMap(form, page);
    if (profileForm || profileTitle) form.classList.add("sigaa-ux-ava-profile-form");
    if (profileTitle) {
      profileTitle.classList.add("sigaa-ux-ava-profile-title");
      if (!safeQuery(":scope > .sigaa-ux-ava-profile-icon", profileTitle)) {
        profileTitle.prepend(makeIcon("fileText", "sigaa-ux-ava-profile-icon"));
      }
      if (page) page.classList.add("sigaa-ux-ava-profile-page");
    }

    safeQueryAll("input, textarea, select", form).forEach((control) => {
      control.classList.add("sigaa-ux-ava-control");
      if (!control.hasAttribute("aria-label")) {
        const label = control.id && safeQuery(`label[for="${CSS.escape(control.id)}"]`, form);
        if (label) control.setAttribute("aria-label", label.textContent.trim());
      }
    });

    safeQueryAll("input[type='submit'], input[type='button'], button, .rich-button, a.button", form).forEach((control) => {
      control.classList.add("sigaa-ux-ava-form-action");
      if (!control.hasAttribute("aria-label")) {
        const label = control.value || control.textContent || control.title;
        if (label.trim()) control.setAttribute("aria-label", label.trim());
      }
    });

    safeQueryAll("iframe, .rich-textarea, .rich-editor, [contenteditable='true']", form).forEach((editor) => {
      editor.classList.add("sigaa-ux-ava-editor");
      if (!editor.hasAttribute("title") && !editor.hasAttribute("aria-label")) {
        editor.setAttribute("aria-label", "Editor de perfil da turma");
      }
    });

    safeQueryAll("textarea", form).forEach((textarea) => {
      textarea.classList.add("sigaa-ux-ava-profile-textarea");
      if (!textarea.hasAttribute("aria-label")) textarea.setAttribute("aria-label", "Perfil da turma");
    });

    safeQueryAll(".botoes", form).forEach((actions) => actions.classList.add("sigaa-ux-ava-form-actions"));
    decorateProfileEditor(form);
  }

  return {
    decorateFormControls
  };
})();
