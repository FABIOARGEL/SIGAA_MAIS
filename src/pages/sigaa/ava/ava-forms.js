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
    [/justify.?full|justific/, "mceAlignJustify"],
    [/bullist|bullet|marcadores|n[ãa]o ordenada/, "mceBullets"],
    [/numlist|numerada|ordenada/, "mceNumbers"],
    [/mce_image|imagem|(^|[^a-z])image([^a-z]|$)/, "mceImage"],
    [/mce_unlink|unlink|desvincular|remover link/, "mceUnlink"],
    [/mce_link|(^|[^a-z])link([^a-z]|$)|vincular/, "mceLink"],
    [/mce_anchor|anchor|[âa]ncora/, "mceAnchor"],
    [/mce_outdent|outdent|diminuir recuo/, "mceOutdent"],
    [/mce_indent|indent|aumentar recuo/, "mceIndent"],
    [/mce_fullscreen|fullscreen|tela inteira|tela cheia/, "mceFullscreen"],
    [/mce_preview|preview|pr[eé]-visualiz|visualizar/, "mcePreview"],
    [/mce_code|(^|[^a-z])code([^a-z]|$)|c[oó]digo html/, "mceCode"],
    [/mce_cleanup|cleanup|limpar c[oó]digo/, "mceCleanup"],
    [/mce_advhr|advhr|mce_hr|linha horizontal/, "mceHr"],
    [/mce_table|tabela|(^|[^a-z])table([^a-z]|$)/, "mceTable"],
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

  function decorateMceMenus(root = document.body) {
    if (!root) return;
    safeQueryAll(".mceMenu a", root).forEach((link) => {
      const iconHost = safeQuery(".mceIcon", link);
      if (!iconHost) return;
      iconHost.classList.add("sigaa-ux-ava-menu-icon-host");
      if (safeQuery(".sigaa-ux-ava-menu-icon", iconHost)) return;
      const text = safeQuery(".mceText", link)?.textContent || link.textContent || "";
      const key = resolveEditorIcon(`${iconHost.className} ${link.className} ${text}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-menu-icon");
      svg.setAttribute("aria-hidden", "true");
      iconHost.textContent = "";
      iconHost.appendChild(svg);
    });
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
      if (legacyIcon && legacyIcon.tagName !== "IMG") {
        const key = resolveEditorIcon(`${button.id || ""} ${button.className} ${legacyIcon.className} ${label}`);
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
      const key = resolveEditorIcon(`${button.id || ""} ${button.className} ${label}`);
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
      const key = resolveEditorIcon(`${button.id || ""} ${button.className} ${icon.className} ${button.getAttribute("title") || ""}`);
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

    safeQueryAll(".mceToolbar", form).forEach((toolbar) => {
      if (toolbar.dataset.sigaaUxPressedObs === "1") return;
      toolbar.dataset.sigaaUxPressedObs = "1";
      new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          const target = mutation.target;
          if (!(target instanceof Element)) return;
          if (!target.matches(".mceButton, .mceButtonEnabled, .mceButtonDisabled")) return;
          if (target.hasAttribute("aria-pressed")) {
            const pressed =
              target.classList.contains("mceButtonActive") ||
              target.classList.contains("mceActive");
            const nextValue = String(pressed);
            if (target.getAttribute("aria-pressed") !== nextValue) {
              target.setAttribute("aria-pressed", nextValue);
            }
          }
        });
      }).observe(toolbar, {
        subtree: true,
        attributes: true,
        attributeFilter: ["class"]
      });
    });

    decorateMceMenus(document.body);
    if (document.body && document.body.dataset.sigaaUxMceMenuObs !== "1") {
      document.body.dataset.sigaaUxMceMenuObs = "1";
      new MutationObserver(() => {
        if (safeQuery(".mceMenu", document.body)) {
          decorateMceMenus(document.body);
        }
      }).observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  function decorateAttendanceMap(form, page) {
    form.classList.add("sigaa-ux-ava-attendance-form");
    if (page) page.classList.add("sigaa-ux-ava-attendance-page");

    const legend = safeQuery("fieldset > legend", form) || safeQuery("legend", form);
    const existingIcon = legend && safeQuery(":scope > .sigaa-ux-ava-profile-icon", legend);
    if (existingIcon) existingIcon.remove();

    const infoBox = safeQuery(".descricaoOperacao", form);
    if (infoBox) infoBox.classList.add("sigaa-ux-ava-attendance-info");

    const summary = safeQuery(".botoes-show", form);
    if (summary) summary.classList.add("sigaa-ux-ava-attendance-summary");

    safeQueryAll("table.listing thead th", form).forEach((th) => {
      if (!th.hasAttribute("scope")) th.setAttribute("scope", "col");
    });

    safeQueryAll("table.listing tbody tr", form).forEach((row) => {
      const cells = safeQueryAll("td", row);
      if (cells[0] && !cells[0].hasAttribute("data-label")) cells[0].setAttribute("data-label", "Data");
      const statusCell = cells[cells.length - 1];
      if (!statusCell) return;
      if (!statusCell.hasAttribute("data-label")) statusCell.setAttribute("data-label", "Situação");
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

  function decorateEmptyListings(root) {
    if (!root) return;
    safeQueryAll("p.empty-listing", root).forEach((empty) => {
      empty.classList.add("sigaa-ux-ava-empty-state");
      if (!safeQuery(":scope > .sigaa-ux-ava-empty-icon", empty)) {
        empty.prepend(makeIcon("info", "sigaa-ux-ava-empty-icon"));
      }
    });
  }

  function decorateForumListing(forumForm) {
    if (!forumForm) return;
    forumForm.classList.add("sigaa-ux-ava-forum-form");
    const fieldset = forumForm.closest("fieldset");
    if (fieldset) {
      fieldset.classList.add("sigaa-ux-ava-forum-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-forum-legend");
    }
    decorateEmptyListings(forumForm);
  }

  function decorateListingTable(listingForm, options = {}) {
    if (!listingForm) return;
    const isReference = Boolean(options.isReference);
    const isFile = Boolean(options.isFile);
    const isEvalDate = Boolean(options.isEvalDate);
    listingForm.classList.add("sigaa-ux-ava-news-form");
    if (isReference) listingForm.classList.add("sigaa-ux-ava-ref-form");
    if (isFile) listingForm.classList.add("sigaa-ux-ava-file-form");
    if (isEvalDate) listingForm.classList.add("sigaa-ux-ava-eval-form");
    const fieldset = safeQuery("fieldset", listingForm);
    if (fieldset) {
      fieldset.classList.add("sigaa-ux-ava-news-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-news-legend");
    }

    safeQueryAll(".infoAltRem", listingForm).forEach((legendBar) => {
      legendBar.classList.add("sigaa-ux-ava-news-legend-bar");
      Array.from(legendBar.childNodes).forEach((node) => {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/^\s*:\s*/, "");
        }
      });
      safeQueryAll('img[src*="zoom.png"]', legendBar).forEach((img) => {
        img.replaceWith(makeIcon("eye", "sigaa-ux-ava-news-svg"));
      });
      safeQueryAll('img[src*="page_white_put.png"]', legendBar).forEach((img) => {
        img.replaceWith(makeIcon("download", "sigaa-ux-ava-news-svg"));
      });
      safeQueryAll(":scope > .sigaa-ux-legend-icon", legendBar).forEach((legacySpan) => {
        legacySpan.replaceWith(makeIcon(isFile ? "download" : "eye", "sigaa-ux-ava-news-svg"));
      });
      if (isFile && !legendBar.dataset.sigaaUxFileLegendReady) {
        legendBar.dataset.sigaaUxFileLegendReady = "1";
        const downloadAllLink = safeQuery("a", legendBar);
        if (downloadAllLink) {
          downloadAllLink.classList.add("sigaa-ux-ava-download-all");
          if (!safeQuery(".sigaa-ux-ava-news-svg, svg", downloadAllLink)) {
            downloadAllLink.prepend(makeIcon("download", "sigaa-ux-ava-news-svg"));
          }
        }
        const legendIcon = safeQuery(":scope > .sigaa-ux-ava-news-svg", legendBar);
        const legendText = Array.from(legendBar.childNodes).find(
          (node) => node.nodeType === 3 && (node.textContent || "").trim()
        );
        if (legendIcon && legendText) {
          const item = document.createElement("span");
          item.className = "sigaa-ux-ava-file-legend-item";
          legendIcon.replaceWith(item);
          item.append(legendIcon, legendText);
        }
      }
    });

    safeQueryAll("table.listing", listingForm).forEach((table) => {
      if (table.dataset.sigaaUxListingReady === "1") return;
      table.dataset.sigaaUxListingReady = "1";
      table.classList.add("sigaa-ux-ava-news-table");
      if (isReference) table.classList.add("sigaa-ux-ava-ref-table");
      if (isFile) table.classList.add("sigaa-ux-ava-file-table");
      if (isEvalDate) table.classList.add("sigaa-ux-ava-eval-table");
      const headers = safeQueryAll("thead th", table).map((th, index, list) => {
        if (!th.hasAttribute("scope")) th.setAttribute("scope", "col");
        if (isFile && index === list.length - 1) {
          th.style.removeProperty("width");
          th.removeAttribute("width");
        }
        return (th.textContent || "").replace(/\s+/g, " ").trim();
      });
      safeQueryAll("tbody tr", table).forEach((row) => {
        const cells = safeQueryAll("td", row);
        if (isReference) {
          if (cells[0]) cells[0].setAttribute("data-label", headers[0] || "Nome");
          if (cells[1]) cells[1].setAttribute("data-label", headers[1] || "Tipo");
          if (cells[2]) {
            cells[2].setAttribute("data-label", headers[2] || "URL");
            const urlLink = safeQuery("a", cells[2]);
            if (urlLink && !(urlLink.textContent || "").trim() && (urlLink.getAttribute("href") || "") === "http://") {
              urlLink.hidden = true;
              if (!safeQuery(".sigaa-ux-ava-ref-empty", cells[2])) {
                const dash = document.createElement("span");
                dash.className = "sigaa-ux-ava-ref-empty";
                dash.textContent = "—";
                cells[2].appendChild(dash);
              }
            }
          }
          if (cells[3]) {
            cells[3].setAttribute("data-label", headers[3] || "Tópico de Aula");
            if (!(cells[3].textContent || "").replace(/\s+/g, " ").trim()) {
              const p = safeQuery("p", cells[3]) || cells[3];
              p.textContent = "—";
            }
          }
          if (cells[4]) cells[4].setAttribute("data-label", "Ações");
        } else if (isFile) {
          const downloadLink = cells[3] && safeQuery("a", cells[3]);
          const fileTitle = cells[0] ? (cells[0].textContent || "").replace(/\s+/g, " ").trim() : "";
          if (cells[0]) {
            cells[0].setAttribute("data-label", headers[0] || "Título");
            cells[0].classList.add("first");
            if (downloadLink && fileTitle && !safeQuery("a, button", cells[0])) {
              const titleLink = document.createElement("a");
              titleLink.href = "#";
              titleLink.className = "sigaa-ux-ava-file-title-link";
              titleLink.textContent = fileTitle;
              titleLink.setAttribute("title", `Baixar ${fileTitle}`);
              titleLink.setAttribute("aria-label", `Baixar ${fileTitle}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                downloadLink.click();
              });
              cells[0].textContent = "";
              cells[0].appendChild(titleLink);
            }
          }
          if (cells[1]) {
            cells[1].setAttribute("data-label", headers[1] || "Descrição");
            if (!(cells[1].textContent || "").replace(/\s+/g, " ").trim() && !safeQuery(".sigaa-ux-ava-ref-empty", cells[1])) {
              const dash = document.createElement("span");
              dash.className = "sigaa-ux-ava-ref-empty";
              dash.textContent = "—";
              cells[1].appendChild(dash);
            }
          }
          if (cells[2]) {
            cells[2].setAttribute("data-label", headers[2] || "Tópico de Aula");
            if (!(cells[2].textContent || "").replace(/\s+/g, " ").trim() && !safeQuery(".sigaa-ux-ava-ref-empty", cells[2])) {
              const dash = document.createElement("span");
              dash.className = "sigaa-ux-ava-ref-empty";
              dash.textContent = "—";
              cells[2].appendChild(dash);
            }
          }
          if (cells[3]) {
            cells[3].classList.add("icon");
            cells[3].setAttribute("data-label", "Ações");
            cells[3].style.removeProperty("width");
            cells[3].removeAttribute("width");
          }
        } else if (isEvalDate) {
          const viewLink = cells[3] && safeQuery("a", cells[3]);
          const evalTitle = cells[2] ? (cells[2].textContent || "").replace(/\s+/g, " ").trim() : "";
          if (cells[0]) cells[0].setAttribute("data-label", headers[0] || "Data");
          if (cells[1]) cells[1].setAttribute("data-label", headers[1] || "Hora");
          if (cells[2]) {
            cells[2].setAttribute("data-label", headers[2] || "Descrição");
            if (viewLink && evalTitle && !safeQuery("a, button", cells[2])) {
              const titleLink = document.createElement("a");
              titleLink.href = "#";
              titleLink.className = "sigaa-ux-ava-file-title-link";
              titleLink.textContent = evalTitle;
              titleLink.setAttribute("title", `Visualizar ${evalTitle}`);
              titleLink.setAttribute("aria-label", `Visualizar ${evalTitle}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                viewLink.click();
              });
              cells[2].textContent = "";
              cells[2].appendChild(titleLink);
            }
          }
          if (cells[3]) {
            cells[3].classList.add("icon");
            cells[3].setAttribute("data-label", "Ações");
          }
        } else {
          if (cells[0]) cells[0].setAttribute("data-label", "Título");
          if (cells[1]) cells[1].setAttribute("data-label", "Data");
          if (cells[2]) cells[2].setAttribute("data-label", "Ações");
        }
        safeQueryAll("td.icon a", row).forEach((link) => {
          link.classList.add("sigaa-ux-ava-view-action");
          if (!link.getAttribute("aria-label")) {
            const rowTitle = (isEvalDate ? cells[2] : cells[0])
              ? ((isEvalDate ? cells[2] : cells[0]).textContent || "").replace(/\s+/g, " ").trim()
              : "";
            link.setAttribute(
              "aria-label",
              isReference
                ? "Visualizar referência"
                : isFile
                  ? (rowTitle ? `Baixar arquivo: ${rowTitle}` : "Baixar arquivo")
                  : isEvalDate
                    ? (rowTitle ? `Visualizar avaliação: ${rowTitle}` : "Visualizar avaliação")
                    : "Visualizar notícia"
            );
          }
          if (!link.getAttribute("title")) {
            link.setAttribute("title", isFile ? "Baixar Arquivo" : "Visualizar");
          }
          safeQueryAll('img[src*="zoom.png"]', link).forEach((img) => {
            img.replaceWith(makeIcon("eye", "sigaa-ux-ava-news-svg"));
          });
          safeQueryAll('img[src*="page_white_put.png"]', link).forEach((img) => {
            img.replaceWith(makeIcon("download", "sigaa-ux-ava-news-svg"));
          });
        });
      });
    });
  }

  function decorateReferenceView(refShowForm) {
    if (!refShowForm) return;
    refShowForm.classList.add("sigaa-ux-ava-ref-show-form");
    const fieldset = safeQuery("fieldset", refShowForm);
    if (fieldset) {
      fieldset.classList.add("sigaa-ux-ava-ref-show-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-ref-show-legend");
    }

    const metaTable = safeQuery("fieldset > table:first-of-type", refShowForm);
    if (metaTable && metaTable.dataset.sigaaUxRefMetaReady !== "1") {
      metaTable.dataset.sigaaUxRefMetaReady = "1";
      metaTable.classList.add("sigaa-ux-ava-ref-meta-table");
      safeQueryAll("tr", metaTable).forEach((row) => {
        const th = safeQuery("th", row);
        const td = safeQuery("td", row);
        if (!td) return;
        const label = (th?.textContent || "").replace(/[:\s]+/g, " ").trim().toLowerCase();
        const urlLink = safeQuery("a", td);
        if (urlLink && !(urlLink.textContent || "").trim() && (urlLink.getAttribute("href") || "") === "http://") {
          urlLink.hidden = true;
          if (!safeQuery(".sigaa-ux-ava-ref-empty", td)) {
            const dash = document.createElement("span");
            dash.className = "sigaa-ux-ava-ref-empty";
            dash.textContent = "—";
            td.appendChild(dash);
          }
        } else if (label.includes("detalhes") && !(td.textContent || "").replace(/\s+/g, " ").trim()) {
          if (!safeQuery(".sigaa-ux-ava-ref-empty", td)) {
            const dash = document.createElement("span");
            dash.className = "sigaa-ux-ava-ref-empty";
            dash.textContent = "—";
            td.appendChild(dash);
          }
        }
      });
    }

    safeQueryAll("table.subformulario table", refShowForm).forEach((innerTable) => {
      if (innerTable.dataset.sigaaUxRefTableReady === "1") return;
      innerTable.dataset.sigaaUxRefTableReady = "1";
      innerTable.classList.add("sigaa-ux-ava-ref-data-table");
      const headers = safeQueryAll("thead th", innerTable).map((th) => {
        if (!th.hasAttribute("scope")) th.setAttribute("scope", "col");
        return (th.textContent || "").replace(/\s+/g, " ").trim();
      });
      safeQueryAll("tbody tr", innerTable).forEach((row) => {
        safeQueryAll("td", row).forEach((td, idx) => {
          if (headers[idx]) td.setAttribute("data-label", headers[idx]);
          if (!(td.textContent || "").replace(/\s+/g, " ").trim()) {
            td.textContent = "—";
          }
          if ((td.getAttribute("style") || "").toLowerCase().includes("green")) {
            td.classList.add("sigaa-ux-ava-ref-available");
          }
        });
      });
    });

    safeQueryAll('.botoes-show input[type="submit"][value*="Voltar" i]', refShowForm).forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-secondary");
    });
  }

  function decorateNewsView(newsShowForm) {
    if (!newsShowForm) return;
    newsShowForm.classList.add("sigaa-ux-ava-news-show-form");
    const fieldset = safeQuery("fieldset", newsShowForm);
    if (fieldset) {
      fieldset.classList.add("sigaa-ux-ava-news-show-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-news-show-legend");
    }
    const list = safeQuery("ul.form", newsShowForm);
    if (list) list.classList.add("sigaa-ux-ava-news-show-list");
    safeQueryAll('.botoes-show input[type="submit"][value*="Voltar" i]', newsShowForm).forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-secondary");
    });
  }

  function decorateTaskListing(taskForm) {
    if (!taskForm) return;
    taskForm.classList.add("sigaa-ux-ava-task-form");
    const outerFieldset = safeQuery(":scope > fieldset", taskForm);
    if (outerFieldset) {
      outerFieldset.classList.add("sigaa-ux-ava-news-fieldset");
      const legend = safeQuery(":scope > legend", outerFieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-news-legend");
    }

    safeQueryAll(".infoAltRem", taskForm).forEach((legendBar) => {
      legendBar.classList.add("sigaa-ux-ava-news-legend-bar", "sigaa-ux-ava-task-legend-bar");
      if (legendBar.dataset.sigaaUxTaskLegendReady === "1") return;
      legendBar.dataset.sigaaUxTaskLegendReady = "1";
      safeQueryAll('img[src*="enviar_tarefa.png"]', legendBar).forEach((img) => {
        img.replaceWith(makeIcon("send", "sigaa-ux-ava-news-svg"));
      });
      safeQueryAll('img[src*="note.png"]', legendBar).forEach((img) => {
        img.replaceWith(makeIcon("fileText", "sigaa-ux-ava-news-svg"));
      });
      safeQueryAll('img[src*="accept.png"]', legendBar).forEach((img) => {
        img.replaceWith(makeIcon("check", "sigaa-ux-ava-news-svg sigaa-ux-ava-task-status-icon"));
      });
      const nodes = Array.from(legendBar.childNodes);
      const grouped = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (node.nodeType === 1 && node.matches(".sigaa-ux-ava-news-svg")) {
          const next = nodes[i + 1];
          const item = document.createElement("span");
          item.className = "sigaa-ux-ava-task-legend-item";
          item.appendChild(node);
          if (next && next.nodeType === 3) {
            next.textContent = next.textContent.replace(/^\s*:\s*/, "");
            if (next.textContent.trim()) item.appendChild(next);
            i += 1;
          }
          grouped.push(item);
        }
      }
      if (grouped.length) {
        legendBar.textContent = "";
        grouped.forEach((item) => legendBar.appendChild(item));
      }
    });

    const outerTable = safeQuery("table.tarefas", taskForm);
    if (outerTable) outerTable.classList.add("sigaa-ux-ava-task-outer");

    safeQueryAll("table.tarefas fieldset", taskForm).forEach((group) => {
      group.classList.add("sigaa-ux-ava-task-group");
      const groupLegend = safeQuery(":scope > legend", group);
      if (groupLegend) groupLegend.classList.add("sigaa-ux-ava-task-group-legend");
    });

    safeQueryAll("table.tarefas table.listing", taskForm).forEach((table) => {
      if (table.dataset.sigaaUxTaskReady === "1") return;
      table.dataset.sigaaUxTaskReady = "1";
      table.classList.add("sigaa-ux-ava-task-table");
      table.removeAttribute("width");
      safeQueryAll("thead th", table).forEach((th) => {
        if (!th.hasAttribute("scope")) th.setAttribute("scope", "col");
      });

      const rows = safeQueryAll(":scope > tbody > tr", table);
      let lastMainRow = null;
      const mobileCards = [];
      let currentCardData = null;
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        const cells = safeQueryAll(":scope > td", row);
        if (cells.length >= 6) {
          row.classList.add("sigaa-ux-ava-task-main-row");
          lastMainRow = row;
          const titleText = cells[1] ? (cells[1].textContent || "").replace(/\s+/g, " ").trim() : "";
          const periodText = cells[2] ? (cells[2].textContent || "").replace(/\s+/g, " ").trim() : "";
          const gradeText = cells[3] ? (cells[3].textContent || "").replace(/\s+/g, " ").trim() : "";
          const submissionsText = cells[4] ? (cells[4].textContent || "").replace(/\s+/g, " ").trim() : "";
          const sendLink = cells[5] && safeQuery("a", cells[5]);
          const viewLink = cells[6] && safeQuery("a", cells[6]);
          const primaryLink = sendLink || viewLink;
          const isCorrected = Boolean(cells[0] && safeQuery('img[src*="accept.png"], .sigaa-ux-ava-task-status-icon', cells[0]));

          currentCardData = {
            titleText,
            periodText: periodText.replace(/^de\s+/i, "").replace(/\s+a\s+(?=\d{2}\/\d{2})/i, " – "),
            gradeText,
            submissionsText,
            sendLink,
            viewLink,
            isCorrected,
            descCell: null
          };
          mobileCards.push(currentCardData);

          if (cells[0]) {
            cells[0].classList.add("sigaa-ux-ava-task-status-cell");
            cells[0].setAttribute("data-label", "Situação");
            cells[0].style.removeProperty("border-left");
            cells[0].style.removeProperty("border-right");
            const acceptImg = safeQuery('img[src*="accept.png"]', cells[0]);
            if (acceptImg) {
              const checkIcon = makeIcon("check", "sigaa-ux-ava-task-status-icon");
              checkIcon.setAttribute("title", "Tarefa Corrigida");
              checkIcon.setAttribute("aria-label", "Tarefa Corrigida");
              acceptImg.replaceWith(checkIcon);
            } else if (!(cells[0].textContent || "").trim() && !safeQuery("svg", cells[0])) {
              const pending = document.createElement("span");
              pending.className = "sigaa-ux-ava-task-pending";
              pending.textContent = "—";
              pending.setAttribute("title", "Pendente");
              cells[0].appendChild(pending);
            }
          }
          if (cells[1]) {
            cells[1].classList.add("sigaa-ux-ava-task-title-cell");
            cells[1].setAttribute("data-label", "Título");
            if (primaryLink && titleText && !safeQuery("a, button", cells[1])) {
              const titleLink = document.createElement("a");
              titleLink.href = "#";
              titleLink.className = "sigaa-ux-ava-file-title-link";
              titleLink.textContent = titleText;
              titleLink.setAttribute("title", sendLink ? `Enviar ${titleText}` : `Visualizar ${titleText}`);
              titleLink.setAttribute("aria-label", sendLink ? `Enviar ${titleText}` : `Visualizar ${titleText}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                primaryLink.click();
              });
              cells[1].textContent = "";
              cells[1].appendChild(titleLink);
            }
          }
          if (cells[2]) {
            cells[2].classList.add("sigaa-ux-ava-task-period-cell");
            cells[2].setAttribute("data-label", "Período de Entrega");
            cells[2].style.removeProperty("width");
          }
          if (cells[3]) {
            cells[3].classList.add("sigaa-ux-ava-task-grade-cell");
            cells[3].setAttribute("data-label", "Possui Nota");
          }
          if (cells[4]) {
            cells[4].classList.add("sigaa-ux-ava-task-submissions-cell");
            cells[4].setAttribute("data-label", "Envios");
          }
          if (cells[5]) {
            cells[5].classList.add("sigaa-ux-ava-task-action-cell");
            cells[5].setAttribute("data-label", "Enviar");
            if (sendLink) {
              sendLink.classList.add("sigaa-ux-ava-view-action");
              if (!sendLink.getAttribute("aria-label")) {
                sendLink.setAttribute("aria-label", titleText ? `Enviar tarefa: ${titleText}` : "Enviar tarefa");
              }
              safeQueryAll('img[src*="enviar_tarefa.png"]', sendLink).forEach((img) => {
                img.replaceWith(makeIcon("send", "sigaa-ux-ava-news-svg"));
              });
            }
          }
          if (cells[6]) {
            cells[6].classList.add("sigaa-ux-ava-task-action-cell");
            cells[6].setAttribute("data-label", "Visualizar");
            if (viewLink) {
              viewLink.classList.add("sigaa-ux-ava-view-action");
              if (!viewLink.getAttribute("aria-label")) {
                viewLink.setAttribute("aria-label", titleText ? `Visualizar tarefa: ${titleText}` : "Visualizar tarefa");
              }
              safeQueryAll('img[src*="note.png"]', viewLink).forEach((img) => {
                img.replaceWith(makeIcon("fileText", "sigaa-ux-ava-news-svg"));
              });
            }
          }
        } else if (cells.length === 1) {
          row.classList.add("sigaa-ux-ava-task-desc-row");
          cells[0].classList.add("sigaa-ux-ava-task-desc-cell");
          cells[0].setAttribute("data-label", "Descrição");
          if (currentCardData) currentCardData.descCell = cells[0];
        }
      }
      if (lastMainRow) lastMainRow.classList.add("sigaa-ux-ava-task-last-main");

      if (mobileCards.length && !safeQuery(":scope + .sigaa-ux-ava-task-mobile-list", table)) {
        const list = document.createElement("div");
        list.className = "sigaa-ux-ava-task-mobile-list";
        mobileCards.forEach((item) => {
          const card = document.createElement("article");
          card.className = "sigaa-ux-ava-task-card";

          const header = document.createElement("div");
          header.className = "sigaa-ux-ava-task-card-header";
          const titleWrap = document.createElement("div");
          titleWrap.className = "sigaa-ux-ava-task-card-title-wrap";
          const eyebrow = document.createElement("span");
          eyebrow.className = "sigaa-ux-ava-task-card-eyebrow";
          eyebrow.textContent = "AVALIAÇÃO";
          const title = document.createElement("h3");
          title.className = "sigaa-ux-ava-task-card-title";
          title.textContent = item.titleText || "Tarefa";
          titleWrap.append(eyebrow, title);
          header.appendChild(titleWrap);

          if (item.isCorrected || item.sendLink) {
            const badge = document.createElement("span");
            badge.className = item.isCorrected
              ? "sigaa-ux-ava-task-card-badge is-done"
              : "sigaa-ux-ava-task-card-badge is-pending";
            if (item.isCorrected) badge.appendChild(makeIcon("check", "sigaa-ux-ava-task-card-badge-icon"));
            const badgeText = document.createElement("span");
            badgeText.textContent = item.isCorrected ? "Corrigida" : "Pendente";
            badge.appendChild(badgeText);
            header.appendChild(badge);
          }
          card.appendChild(header);

          const meta = document.createElement("div");
          meta.className = "sigaa-ux-ava-task-card-meta";

          const periodBox = document.createElement("div");
          periodBox.className = "sigaa-ux-ava-task-card-meta-box is-full";
          const periodLabel = document.createElement("span");
          periodLabel.className = "sigaa-ux-ava-task-card-meta-label";
          periodLabel.append(makeIcon("clock", "sigaa-ux-ava-task-card-meta-icon"), document.createTextNode("Período de entrega"));
          const periodVal = document.createElement("span");
          periodVal.className = "sigaa-ux-ava-task-card-meta-value";
          periodVal.textContent = item.periodText || "—";
          periodBox.append(periodLabel, periodVal);

          const gradeBox = document.createElement("div");
          gradeBox.className = "sigaa-ux-ava-task-card-meta-box";
          const gradeLabel = document.createElement("span");
          gradeLabel.className = "sigaa-ux-ava-task-card-meta-label";
          gradeLabel.textContent = "Possui nota";
          const gradeVal = document.createElement("span");
          gradeVal.className = "sigaa-ux-ava-task-card-meta-value is-strong";
          gradeVal.textContent = item.gradeText || "—";
          gradeBox.append(gradeLabel, gradeVal);

          const enviosBox = document.createElement("div");
          enviosBox.className = "sigaa-ux-ava-task-card-meta-box";
          const enviosLabel = document.createElement("span");
          enviosLabel.className = "sigaa-ux-ava-task-card-meta-label";
          enviosLabel.textContent = "Envios";
          const enviosVal = document.createElement("span");
          enviosVal.className = "sigaa-ux-ava-task-card-meta-value is-strong";
          enviosVal.textContent = item.submissionsText || "0";
          enviosBox.append(enviosLabel, enviosVal);

          meta.append(periodBox, gradeBox, enviosBox);
          card.appendChild(meta);

          if (item.descCell && (item.descCell.textContent || "").trim()) {
            const descWrap = document.createElement("div");
            descWrap.className = "sigaa-ux-ava-task-card-desc";
            const descLabel = document.createElement("div");
            descLabel.className = "sigaa-ux-ava-task-card-desc-label";
            descLabel.textContent = "Descrição";
            const descBody = document.createElement("div");
            descBody.className = "sigaa-ux-ava-task-card-desc-body";
            Array.from(item.descCell.cloneNode(true).childNodes).forEach((child) => {
              descBody.appendChild(child);
            });
            descWrap.append(descLabel, descBody);
            card.appendChild(descWrap);
          }

          if (item.sendLink || item.viewLink) {
            const actions = document.createElement("div");
            actions.className = "sigaa-ux-ava-task-card-actions";
            if (item.sendLink) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sigaa-ux-ava-task-card-cta";
              btn.append(makeIcon("send", "sigaa-ux-ava-task-card-cta-icon"), document.createTextNode("Enviar tarefa"));
              btn.addEventListener("click", () => item.sendLink.click());
              actions.appendChild(btn);
            }
            if (item.viewLink) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sigaa-ux-ava-task-card-cta";
              btn.append(makeIcon("fileText", "sigaa-ux-ava-task-card-cta-icon"), document.createTextNode("Visualizar envio"));
              btn.addEventListener("click", () => item.viewLink.click());
              actions.appendChild(btn);
            }
            card.appendChild(actions);
          }

          list.appendChild(card);
        });
        table.insertAdjacentElement("afterend", list);
      }
    });
  }

  function decorateTaskView(taskViewForm) {
    if (!taskViewForm) return;
    taskViewForm.classList.add("sigaa-ux-ava-task-view-form");

    const fieldsets = safeQueryAll(":scope > fieldset", taskViewForm);
    fieldsets.forEach((fieldset, fsIndex) => {
      fieldset.classList.add("sigaa-ux-ava-task-view-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) {
        legend.classList.add("sigaa-ux-ava-news-legend", "sigaa-ux-ava-task-view-legend");
        if (fsIndex === 0 && !safeQuery(".sigaa-ux-ava-task-card-badge", legend)) {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-ava-task-card-badge is-done";
          badge.appendChild(makeIcon("check", "sigaa-ux-ava-task-card-badge-icon"));
          const badgeText = document.createElement("span");
          badgeText.textContent = "Enviada";
          badge.appendChild(badgeText);
          legend.appendChild(badge);
        }
      }
    });

    safeQueryAll(".infoAltRem", taskViewForm).forEach((legendBar) => {
      legendBar.classList.add("sigaa-ux-ava-task-view-legend-hidden");
    });

    safeQueryAll("ul.form", taskViewForm).forEach((list) => {
      list.classList.add("sigaa-ux-ava-task-view-list");
      safeQueryAll(":scope > li", list).forEach((item) => {
        const label = safeQuery(":scope > label", item);
        if (label) {
          label.textContent = (label.textContent || "").replace(/:\s*$/, "").trim();
        }
        const labelText = (label ? label.textContent : "").toLowerCase();
        const field = safeQuery(".campo", item);
        if (!field) return;

        const fileLink = safeQuery("a", field);
        if (fileLink && labelText.includes("arquivo")) {
          item.classList.add("sigaa-ux-ava-task-view-file-row");
          if (!item.dataset.sigaaUxTaskFileReady) {
            item.dataset.sigaaUxTaskFileReady = "1";
            const fileName = (fileLink.textContent || "").replace(/\s+/g, " ").trim();
            const isPdf = /\.pdf$/i.test(fileName);

            const iconBox = document.createElement("span");
            iconBox.className = "sigaa-ux-ava-task-file-icon-box";
            iconBox.setAttribute("aria-hidden", "true");
            iconBox.appendChild(makeIcon(isPdf ? "filePdf" : "fileText", "sigaa-ux-ava-task-file-type-icon"));

            const metaWrap = document.createElement("div");
            metaWrap.className = "sigaa-ux-ava-task-file-meta";
            const metaLabel = document.createElement("span");
            metaLabel.className = "sigaa-ux-ava-task-file-meta-label";
            metaLabel.textContent = "Arquivo";
            const metaName = document.createElement("span");
            metaName.className = "sigaa-ux-ava-task-file-meta-name";
            metaName.textContent = fileName || "Arquivo enviado";
            metaWrap.append(metaLabel, metaName);

            fileLink.classList.add("sigaa-ux-ava-view-action");
            fileLink.setAttribute("aria-label", fileName ? `Baixar ${fileName}` : "Baixar arquivo enviado");
            fileLink.setAttribute("title", fileName ? `Baixar ${fileName}` : "Baixar arquivo enviado");
            fileLink.textContent = "";
            fileLink.appendChild(makeIcon("download", "sigaa-ux-ava-news-svg"));

            field.textContent = "";
            field.classList.add("sigaa-ux-ava-task-file-card");
            field.append(iconBox, metaWrap, fileLink);
          }
          return;
        }

        if (labelText.includes("nota")) {
          item.classList.add("sigaa-ux-ava-task-view-box-row", "is-inline");
        } else if (labelText.includes("coment")) {
          const isEmpty = !(field.textContent || "").replace(/\s+/g, " ").trim();
          if (isEmpty && !safeQuery("a, svg, .sigaa-ux-ava-ref-empty", field)) {
            const dash = document.createElement("span");
            dash.className = "sigaa-ux-ava-ref-empty";
            dash.textContent = "—";
            field.appendChild(dash);
            item.classList.add("sigaa-ux-ava-task-view-plain-row");
          } else {
            item.classList.add("sigaa-ux-ava-task-view-box-row", "is-stacked");
          }
        }
      });
    });

    safeQueryAll('.botoes-show input[type="submit"][value*="Voltar" i]', taskViewForm).forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-secondary", "sigaa-ux-ava-task-legacy-back");
      const container = btn.parentElement;
      if (container && !safeQuery(".sigaa-ux-ava-task-back-btn", container)) {
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "sigaa-ux-ava-task-back-btn";
        backBtn.append(makeIcon("arrowLeft", "sigaa-ux-ava-task-back-icon"), document.createTextNode("Voltar"));
        backBtn.addEventListener("click", () => btn.click());
        container.appendChild(backBtn);
      }
    });
  }

  function decorateCourseStats(statsForm) {
    if (!statsForm) return;
    statsForm.classList.add("sigaa-ux-ava-stats-form");
    const fieldset = safeQuery(":scope > fieldset", statsForm);
    if (fieldset) {
      fieldset.classList.add("sigaa-ux-ava-stats-fieldset");
      const legend = safeQuery(":scope > legend", fieldset);
      if (legend) legend.classList.add("sigaa-ux-ava-news-legend", "sigaa-ux-ava-stats-legend");
      safeQueryAll(":scope > br", fieldset).forEach((br) => br.remove());
    }
    const chartImg = safeQuery("img[src*='cewolf']", statsForm);
    if (chartImg) {
      chartImg.classList.add("sigaa-ux-ava-stats-img");
      chartImg.removeAttribute("border");
      if (!chartImg.getAttribute("alt")) {
        chartImg.setAttribute("alt", "Gráfico de estatísticas da turma");
      }
      if (!chartImg.closest(".sigaa-ux-ava-stats-chart")) {
        const frame = document.createElement("div");
        frame.className = "sigaa-ux-ava-stats-chart";
        chartImg.replaceWith(frame);
        frame.appendChild(chartImg);
      }
    }
  }

  function decorateTimeline(timelineForm, page) {
    if (!timelineForm) return;
    timelineForm.classList.add("sigaa-ux-ava-timeline-form");
    if (page) page.classList.add("sigaa-ux-ava-timeline-page");
    const wrapper = timelineForm.parentElement;
    if (wrapper) {
      const headerFs = safeQuery(":scope > fieldset", wrapper);
      if (headerFs) {
        headerFs.classList.add("sigaa-ux-ava-timeline-header-fs");
        const legend = safeQuery(":scope > legend", headerFs);
        if (legend) legend.classList.add("sigaa-ux-ava-news-legend");
      }
    }

    safeQueryAll("table.formulario td img, table.formulario td input[type='image']", timelineForm).forEach((calImg) => {
      if (calImg.dataset.sigaaUxTimelineCalReady === "1") return;
      calImg.dataset.sigaaUxTimelineCalReady = "1";
      let input = calImg.previousElementSibling;
      let betweenSpan = null;
      if (input && input.tagName === "SPAN" && !input.classList.contains("sigaa-ux-ava-timeline-date-wrap")) {
        betweenSpan = input;
        input = input.previousElementSibling;
      }
      while (input && (input.tagName !== "INPUT" || (input.type && input.type !== "text"))) {
        input = input.previousElementSibling;
      }
      if (!input || input.tagName !== "INPUT") return;

      const wrap = document.createElement("span");
      wrap.className = "sigaa-ux-ava-timeline-date-wrap";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      if (betweenSpan) wrap.appendChild(betweenSpan);

      const iconBtn = document.createElement("span");
      iconBtn.className = "sigaa-ux-ava-timeline-cal-icon";
      iconBtn.setAttribute("aria-hidden", "true");
      iconBtn.appendChild(makeIcon("calendar", "sigaa-ux-ava-news-svg"));
      wrap.appendChild(iconBtn);
      wrap.appendChild(calImg);

      if (typeof dom.attachNativeDatePicker === "function") {
        dom.attachNativeDatePicker(iconBtn, input, calImg);
      } else {
        calImg.style.setProperty("display", "none", "important");
      }
    });

    const emptySpan = !safeQuery("#timeline", timelineForm) &&
      safeQueryAll(":scope > span", timelineForm).find((el) => /nenhum registro encontrado/i.test(el.textContent || ""));
    if (emptySpan) {
      emptySpan.classList.add("sigaa-ux-ava-timeline-empty");
      if (!safeQuery(".sigaa-ux-ava-empty-icon", emptySpan)) {
        const iconBox = document.createElement("span");
        iconBox.className = "sigaa-ux-ava-empty-icon";
        iconBox.setAttribute("aria-hidden", "true");
        iconBox.appendChild(makeIcon("info", "sigaa-ux-ava-empty-svg"));
        emptySpan.prepend(iconBox);
      }
    }
  }

  function decorateFormControls() {
    const profileTitle = safeQueryAll("#conteudo *").find((element) => {
      if (element.closest("#sigaa-ux-ava-breadcrumb")) return false;
      const text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      return /gerenciar seu perfil para esta turma/.test(text) &&
        !Array.from(element.children || []).some((child) =>
          /gerenciar seu perfil para esta turma/.test((child.textContent || "").replace(/\s+/g, " ").trim().toLowerCase())
        );
    });
    const page = safeQuery("#conteudo");
    const syllabus = window.SigaaUX && window.SigaaUX.AvaSyllabus;
    if (syllabus && syllabus.decorateSyllabus(page)) return;
    const profileRoot = profileTitle && (profileTitle.closest("form") || profileTitle.parentElement);
    const attendanceForm = safeQuery("#conteudo form[action*='FrequenciaAluno/']");
    const newsShowForm = safeQuery("#conteudo form[action*='NoticiaTurma/mostrar']");
    const newsForm = !newsShowForm && safeQuery("#conteudo form[action*='NoticiaTurma/']");
    const refShowForm = safeQuery("#conteudo form[action*='IndicacaoReferencia/mostrar']");
    const refForm = !refShowForm && safeQuery("#conteudo form[action*='IndicacaoReferencia/']:has(table.listing)");
    const fileForm = safeQuery("#conteudo form[action*='ArquivoTurma/']:has(table.listing)");
    const videoForm = safeQuery("#conteudo form[action*='VideoTurma/']:has(table.listing)");
    const evalShowForm = safeQuery("#conteudo form[action*='DataAvaliacao/mostrar']");
    const evalDateForm = !evalShowForm && safeQuery("#conteudo form[action*='DataAvaliacao/']:has(table.listing)");
    const taskForm = safeQuery("#conteudo form[action*='TarefaTurma/']:has(table.tarefas)");
    const taskViewForm = !taskForm && safeQuery("#conteudo form[action*='TarefaTurma/']:not(:has(table.tarefas))");
    const statsForm = safeQuery("#conteudo form[action*='estatisticas']:has(img[src*='cewolf']), #conteudo form:has(legend):has(img[src*='cewolf'])");
    const timelineForm = safeQuery("#conteudo form[action*='Relatorios/timeline'], #conteudo form:has(#timeline)");
    const forumForm = safeQuery("#conteudo form[action*='ForumTurma/']");
    const emptyListingForm = !attendanceForm && !newsShowForm && !newsForm && !refShowForm && !refForm && !fileForm && !videoForm && !evalShowForm && !evalDateForm && !taskForm && !taskViewForm && !statsForm && !timelineForm && !forumForm &&
      safeQuery("#conteudo form:has(p.empty-listing)");
    const profileForm = safeQuery("#conteudo form[action*='PerfilUsuarioAva/']") ||
      (!attendanceForm && !newsShowForm && !newsForm && !refShowForm && !refForm && !fileForm && !videoForm && !evalShowForm && !evalDateForm && !taskForm && !taskViewForm && !statsForm && !timelineForm && !forumForm && !emptyListingForm &&
        safeQuery("#conteudo form:has(legend):not(:has(table.listing))"));
    if (forumForm) decorateForumListing(forumForm);
    if (newsShowForm) decorateNewsView(newsShowForm);
    if (newsForm) decorateListingTable(newsForm);
    if (refShowForm) decorateReferenceView(refShowForm);
    if (refForm) decorateListingTable(refForm, { isReference: true });
    if (fileForm) decorateListingTable(fileForm, { isFile: true });
    if (videoForm) decorateListingTable(videoForm);
    if (evalShowForm) {
      evalShowForm.classList.add("sigaa-ux-ava-eval-show-form");
      decorateNewsView(evalShowForm);
    }
    if (evalDateForm) decorateListingTable(evalDateForm, { isEvalDate: true });
    if (taskForm) decorateTaskListing(taskForm);
    if (taskViewForm) decorateTaskView(taskViewForm);
    if (statsForm) decorateCourseStats(statsForm);
    if (timelineForm) decorateTimeline(timelineForm, page);
    if (emptyListingForm) {
      emptyListingForm.classList.add("sigaa-ux-ava-empty-listing-form");
      decorateEmptyListings(emptyListingForm);
    }
    const form = attendanceForm || newsShowForm || newsForm || refShowForm || refForm || fileForm || videoForm || evalShowForm || evalDateForm || taskForm || taskViewForm || statsForm || timelineForm || emptyListingForm || profileForm || safeQuery("#formAva") || profileRoot || page;
    if (!form) return;
    form.classList.add("sigaa-ux-ava-form-surface");
    if (attendanceForm) decorateAttendanceMap(form, page);
    if (profileForm || profileTitle) form.classList.add("sigaa-ux-ava-profile-form");
    if (profileTitle) {
      profileTitle.classList.add("sigaa-ux-ava-profile-title");
      const strayIcon = safeQuery(":scope > .sigaa-ux-ava-profile-icon", profileTitle);
      if (strayIcon) strayIcon.remove();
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
    safeQueryAll('.botoes input[type="submit"][value*="Cancelar" i]', form).forEach((btn) => {
      btn.classList.add("sigaa-ux-btn-secondary");
    });
    decorateProfileEditor(form);
  }

  return {
    decorateFormControls,
    decorateTinyMce: decorateProfileEditor
  };
})();
