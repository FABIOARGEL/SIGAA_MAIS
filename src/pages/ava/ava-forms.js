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

  // Mapeia a barra do TinyMCE para o conjunto de ícones SVG dedicado (mce*).
  const MCE_ICON_RULES = [
    [/removeformat|limpar formata|remover formata/, "mceRemoveFormat"],
    [/mce_bold|bold|negrito/, "mceBold"],
    [/mce_italic|italic|itálico|italico/, "mceItalic"],
    [/mce_underline|underline|sublinhado/, "mceUnderline"],
    [/strikethrough|strike|tachado/, "mceStrike"],
    [/mce_cut|recortar|cortar|(^|[^a-z])cut([^a-z]|$)/, "mceCut"],
    [/mce_copy|copiar/, "mceCopy"],
    [/mce_paste|colar|paste/, "mcePaste"],
    [/mce_replace|replace|substituir/, "mceReplace"],
    [/mce_search|search|buscar|localizar|procurar|find/, "mceFind"],
    [/backcolor|hilitecolor|highlight|marca-texto|marcador|cor de fundo|realce/, "mceHighlight"],
    [/forecolor|cor do texto|(^|[^a-z])cor([^a-z]|$)/, "mceTextColor"],
    [/undo|desfazer/, "mceUndo"],
    [/redo|refazer/, "mceRedo"],
    [/justify.?left|esquerda/, "mceAlignLeft"],
    [/justify.?center|centraliz|centro/, "mceAlignCenter"],
    [/justify.?right|direita/, "mceAlignRight"],
    [/justify.?full|justificar/, "mceAlignJustify"],
    [/bullist|bullet|marcadores|n[ãa]o ordenada/, "mceBullets"],
    [/numlist|numerada|ordenada/, "mceNumbers"],
    [/mce_image|imagem|(^|[^a-z])image([^a-z]|$)/, "mceImage"],
    [/mce_link|(^|[^a-z])link([^a-z]|$)|vincular/, "mceLink"],
    [/mce_sub(?![a-z])|subscript|subscrito/, "mceSub"],
    [/mce_sup(?![a-z])|superscript|sobrescrito/, "mceSup"],
    [/charmap|caracter|special/, "mceSigma"]
  ];

  function resolveMceKey(label) {
    const text = String(label || "").toLowerCase();
    const match = MCE_ICON_RULES.find(([pattern]) => pattern.test(text));
    return match ? match[1] : null;
  }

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
    const mceKey = resolveMceKey(label);
    if (mceKey) return mceKey;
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
    if (/mce_image|\bimage\b|imagem/.test(label)) return "image";
    if (/chevron|arrow|dropdown/.test(label)) return "chevronDown";
    return null;
  }

  function setEditorButtonState(button, key) {
    if (/bold|italic|underline|strike/.test(String(key).toLowerCase())) {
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

    safeQueryAll(".mceButton, .mceButtonEnabled, .mceButtonDisabled, .mceSplitButton a.mceAction", form).forEach((button) => {
      if (button.classList.contains("mceOpen") || button.closest(".mceOpen, .mceListBox")) return;
      const label = button.getAttribute("title") ||
        button.getAttribute("aria-label") ||
        safeQuery("[title]", button)?.getAttribute("title") ||
        button.textContent.trim();
      if (label && !button.hasAttribute("aria-label")) button.setAttribute("aria-label", label);
      if (label && !button.hasAttribute("title")) button.setAttribute("title", label);
      button.classList.add("sigaa-ux-ava-editor-button");
      if (safeQuery(".sigaa-ux-ava-editor-icon", button)) return;
      const legacyIcon = safeQuery(".mceIcon", button);
      if (legacyIcon) {
        const key = resolveEditorIcon(`${button.className} ${legacyIcon.className} ${label}`);
        if (key) {
          const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
          svg.setAttribute("aria-hidden", "true");
          legacyIcon.appendChild(svg);
          legacyIcon.classList.add("sigaa-ux-ava-editor-icon-host");
          setEditorButtonState(button, key);
        }
        safeQueryAll("img", button).forEach((image) => {
          image.setAttribute("aria-hidden", "true");
          image.dataset.sigaaUxAvaLegacy = "true";
        });
        return;
      }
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
      const button = icon.closest(".mceButton, .mceButtonEnabled, .mceButtonDisabled, .mceSplitButton a.mceAction");
      if (!button || safeQuery(".sigaa-ux-ava-editor-icon", button)) return;
      const key = resolveEditorIcon(`${button.className} ${icon.className} ${button.getAttribute("title") || ""}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
      svg.setAttribute("aria-hidden", "true");
      icon.appendChild(svg);
      icon.classList.add("sigaa-ux-ava-editor-icon-host");
    });

    const syncIframeTheme = (iframe) => {
      const theme = document.documentElement.getAttribute("data-sigaa-ux-theme") || "light";
      const bg = theme === "high-contrast" ? "#000000" : theme === "dark" ? "#2b2d31" : "#ffffff";
      const fg = theme === "high-contrast" ? "#ffffff" : theme === "dark" ? "#f2f3f5" : "#1c1c1c";
      try {
        const doc = iframe.contentDocument;
        if (!doc || !doc.body) return;
        doc.body.style.backgroundColor = bg;
        doc.body.style.color = fg;
        doc.body.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
        doc.body.style.fontSize = "13px";
        doc.body.style.lineHeight = "1.55";
        doc.body.style.padding = "10px 12px";
      } catch (_) {
        // Ignora caso o iframe ainda esteja carregando
      }
    };

    safeQueryAll(".mceIframeContainer iframe", form).forEach((iframe) => {
      iframe.classList.add("sigaa-ux-ava-editor-frame");
      if (!iframe.hasAttribute("title")) iframe.setAttribute("title", "Área de edição do perfil da turma");
      syncIframeTheme(iframe);
      if (iframe.dataset.sigaaUxThemeBound !== "1") {
        iframe.dataset.sigaaUxThemeBound = "1";
        iframe.addEventListener("load", () => syncIframeTheme(iframe));
      }
    });

    if (document.documentElement.dataset.sigaaUxMceThemeObs !== "1") {
      document.documentElement.dataset.sigaaUxMceThemeObs = "1";
      new MutationObserver(() => {
        safeQueryAll(".mceIframeContainer iframe").forEach(syncIframeTheme);
      }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-sigaa-ux-theme"]
      });
    }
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
    decorateFormControls,
    decorateTinyMce: decorateProfileEditor
  };
})();
