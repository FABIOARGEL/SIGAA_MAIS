/* SIGAA MAIS — Menu Search & Tree Parser
   Extrai a árvore completa do JSCookMenu (menu, submenu, submenu do submenu)
   e fornece busca recursiva para o drawer mobile e para a barra de busca desktop. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuSearch = (() => {
  "use strict";

  let cachedTree = null;

  function normalize(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function decodeHtmlText(raw) {
    if (!raw) return "";
    const cleaned = String(raw).replace(/<[^>]*>/g, " ");
    const doc = new DOMParser().parseFromString(cleaned, "text/html");
    return (doc.body ? doc.body.textContent || "" : cleaned).replace(/\s+/g, " ").trim();
  }

  /**
   * Faz o parse seguro (sem eval) do array JS `menu_form_menu_discente_discente_menu`
   * presente no script inline do #menu-dropdown.
   */
  function parseMenuArrayLiteral(source) {
    let markerIdx = source.indexOf("menu_form_menu_discente_discente_menu");
    if (markerIdx === -1) {
      markerIdx = source.indexOf("form_menu_discente_discente_menu");
    }
    if (markerIdx === -1) return null;

    const startIdx = source.indexOf("[", markerIdx);
    if (startIdx === -1) return null;

    let pos = startIdx;
    const len = source.length;

    function skipWhitespaceAndTokens() {
      while (pos < len) {
        const ch = source[pos];
        if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === ",") {
          pos += 1;
          continue;
        }
        if (source.startsWith("_cmSplit", pos)) {
          pos += 8;
          continue;
        }
        break;
      }
    }

    function parseString(quote) {
      pos += 1; // skip opening quote
      let out = "";
      while (pos < len) {
        const ch = source[pos];
        if (ch === "\\") {
          pos += 1;
          if (pos < len) {
            const esc = source[pos];
            if (esc === "n") out += "\n";
            else if (esc === "r") out += "\r";
            else if (esc === "t") out += "\t";
            else out += esc;
            pos += 1;
          }
          continue;
        }
        if (ch === quote) {
          pos += 1;
          return out;
        }
        out += ch;
        pos += 1;
      }
      return out;
    }

    function parseValue() {
      skipWhitespaceAndTokens();
      if (pos >= len) return undefined;
      const ch = source[pos];
      if (ch === "[") return parseArray();
      if (ch === "'" || ch === '"') return parseString(ch);
      if (source.startsWith("null", pos)) {
        pos += 4;
        return null;
      }
      // Fallback para qualquer outro literal simples
      let token = "";
      while (pos < len && source[pos] !== "," && source[pos] !== "]") {
        token += source[pos];
        pos += 1;
      }
      return token.trim();
    }

    function parseArray() {
      pos += 1; // skip '['
      const arr = [];
      while (pos < len) {
        skipWhitespaceAndTokens();
        if (pos >= len || source[pos] === "]") {
          if (source[pos] === "]") pos += 1;
          return arr;
        }
        const val = parseValue();
        if (val !== undefined) arr.push(val);
      }
      return arr;
    }

    return parseArray();
  }

  function convertNode(rawNode) {
    if (!Array.isArray(rawNode) || rawNode.length < 2) return null;
    const label = decodeHtmlText(rawNode[1]);
    if (!label) return null;

    const action = typeof rawNode[2] === "string" ? rawNode[2] : null;
    const formName = typeof rawNode[3] === "string" ? rawNode[3] : "menu:form_menu_discente";
    const children = [];

    for (let i = 5; i < rawNode.length; i += 1) {
      if (Array.isArray(rawNode[i])) {
        const child = convertNode(rawNode[i]);
        if (child) children.push(child);
      }
    }

    return {
      label,
      normalizedLabel: normalize(label),
      action,
      formName,
      isFolder: children.length > 0,
      children
    };
  }

  const MENU_CACHE_KEY = "sigaa_ux_discente_menu_cache_v1";

  function readCachedMenu() {
    try {
      const raw = window.localStorage.getItem(MENU_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.tree) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeCachedMenu(tree) {
    if (!Array.isArray(tree) || !tree.length) return;
    try {
      const form = document.getElementById("menu:form_menu_discente");
      const id = form?.querySelector('input[name="id"]')?.value || "";
      const viewState = form?.querySelector('input[name="javax.faces.ViewState"]')?.value || "";
      window.localStorage.setItem(MENU_CACHE_KEY, JSON.stringify({ tree, id, viewState }));
    } catch (_) {
      // ignora quota/storage bloqueado
    }
  }

  function getTree() {
    if (cachedTree) return cachedTree;
    const scripts = Array.from(document.querySelectorAll("#menu-dropdown script, script"));
    for (const script of scripts) {
      const text = script.textContent || "";
      if (
        !text.includes("menu_form_menu_discente_discente_menu") &&
        !text.includes("form_menu_discente_discente_menu")
      ) {
        continue;
      }
      const parsed = parseMenuArrayLiteral(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedTree = parsed.map(convertNode).filter(Boolean);
        writeCachedMenu(cachedTree);
        return cachedTree;
      }
    }
    const cached = readCachedMenu();
    cachedTree = cached ? cached.tree : [];
    return cachedTree;
  }

  let isSubmittingAction = false;

  function submitHiddenMenuForm(formAction, fields) {
    const tempForm = document.createElement("form");
    tempForm.method = "post";
    tempForm.action = formAction || "/sigaa/portais/discente/discente.jsf";
    tempForm.style.display = "none";

    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      tempForm.appendChild(input);
    });
    document.body.appendChild(tempForm);
    tempForm.submit();
  }

  function triggerAction(action, formName) {
    if (!action || isSubmittingAction) return false;

    const directMatch = action.match(/menu_form_menu_discente_discente_menu:A](https?:\/\/.+|\/.+)$/);
    if (directMatch && !directMatch[1].startsWith("#{")) {
      window.location.assign(directMatch[1]);
      return true;
    }

    const existingForm =
      (formName && document.forms && document.forms[formName]) ||
      document.getElementById(formName || "menu:form_menu_discente") ||
      document.querySelector('form[name="menu:form_menu_discente"]');

    if (existingForm) {
      let actionInput = existingForm.querySelector('input[name="jscook_action"]');
      if (!actionInput) {
        actionInput = document.createElement("input");
        actionInput.type = "hidden";
        actionInput.name = "jscook_action";
        existingForm.appendChild(actionInput);
      }
      actionInput.value = action;
      existingForm.submit();
      return true;
    }

    isSubmittingAction = true;
    fetch("/sigaa/verPortalDiscente.do", { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const freshForm =
          (formName && doc.querySelector(`form[name="${formName}"], form[id="${formName}"]`)) ||
          doc.querySelector('form[name="menu:form_menu_discente"], form[id="menu:form_menu_discente"]');
        if (!freshForm) throw new Error("Menu form not found");

        const fields = {};
        freshForm.querySelectorAll('input[type="hidden"]').forEach((input) => {
          if (input.name) fields[input.name] = input.value;
        });
        fields.jscook_action = action;

        submitHiddenMenuForm(
          freshForm.getAttribute("action") || "/sigaa/portais/discente/discente.jsf",
          fields
        );
      })
      .catch(() => {
        isSubmittingAction = false;
        const cached = readCachedMenu();
        const viewState =
          document.querySelector('input[name="javax.faces.ViewState"]')?.value ||
          (cached && cached.viewState) ||
          "j_id1";
        submitHiddenMenuForm("/sigaa/portais/discente/discente.jsf", {
          "menu:form_menu_discente": "menu:form_menu_discente",
          id: (cached && cached.id) || "",
          jscook_action: action,
          "javax.faces.ViewState": viewState
        });
      });

    return true;
  }

  function flattenMatches(query) {
    const normQuery = normalize(query);
    if (!normQuery) return [];
    const tree = getTree();
    const directMatches = [];
    const ancestorMatches = [];

    function walk(nodes, path, ancestorMatched) {
      nodes.forEach((node) => {
        const currentPath = [...path, node.label];
        const labelNorm = node.normalizedLabel || normalize(node.label);
        const selfMatched = labelNorm.includes(normQuery);
        const isMatched = ancestorMatched || selfMatched;

        if (node.action && isMatched) {
          const entry = {
            label: node.label,
            path: path.join(" › "),
            fullPath: currentPath.join(" › "),
            action: node.action,
            formName: node.formName
          };
          if (selfMatched) {
            directMatches.push(entry);
          } else {
            ancestorMatches.push(entry);
          }
        }
        if (node.children && node.children.length > 0) {
          walk(node.children, currentPath, isMatched);
        }
      });
    }

    walk(tree, [], false);
    return [...directMatches, ...ancestorMatches];
  }

  function highlightMatch(text, query) {
    const frag = document.createDocumentFragment();
    const normText = normalize(text);
    const normQuery = normalize(query);
    const idx = normQuery ? normText.indexOf(normQuery) : -1;
    if (idx === -1) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }

    // Mapeia índice normalizado aproximado para o texto original
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.trim().length);
    const after = text.slice(idx + query.trim().length);
    if (before) frag.appendChild(document.createTextNode(before));
    const mark = document.createElement("mark");
    mark.className = "sigaa-ux-search-mark";
    mark.textContent = match;
    frag.appendChild(mark);
    if (after) frag.appendChild(document.createTextNode(after));
    return frag;
  }

  function initDesktopSearch(menuDropdown) {
    if (!menuDropdown || document.querySelector(".sigaa-ux-desktop-menu-search")) return;
    const wrapper = menuDropdown.querySelector(".wrapper") || menuDropdown;
    const tree = getTree();
    if (!tree.length) return;

    const { makeIcon } = SigaaUX.Icons;
    const menuIconFor =
      (SigaaUX.MenuControls && SigaaUX.MenuControls.menuIconFor) || (() => "file");

    const container = document.createElement("div");
    container.className = "sigaa-ux-desktop-menu-search";

    const field = document.createElement("div");
    field.className = "sigaa-ux-desktop-search-field";

    const iconWrap = document.createElement("span");
    iconWrap.className = "sigaa-ux-desktop-search-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.appendChild(makeIcon("research", "sigaa-ux-desktop-search-svg"));

    const input = document.createElement("input");
    input.type = "search";
    input.className = "sigaa-ux-desktop-search-input";
    input.placeholder = "Buscar no menu (ex: notas, histórico, matrícula)...";
    input.setAttribute("aria-label", "Buscar opção no menu acadêmico");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", "sigaa-ux-desktop-search-listbox");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-desktop-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca do menu");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeIcon("close", "sigaa-ux-desktop-search-clear-svg"));

    field.append(iconWrap, input, clearBtn);

    const resultsBox = document.createElement("div");
    resultsBox.className = "sigaa-ux-desktop-search-results";
    resultsBox.id = "sigaa-ux-desktop-search-listbox";
    resultsBox.setAttribute("role", "listbox");
    resultsBox.hidden = true;

    container.append(field, resultsBox);
    const systemHeader = document.getElementById("info-sistema");
    const headerTools = systemHeader?.querySelector(".sigaa-ux-header-tools, .dir");
    if (systemHeader && headerTools) {
      systemHeader.insertBefore(container, headerTools);
    } else if (systemHeader) {
      systemHeader.appendChild(container);
    } else {
      wrapper.prepend(container);
    }

    let activeIndex = -1;

    function closeResults() {
      resultsBox.hidden = true;
      input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
    }

    function updateActiveOption(options) {
      options.forEach((opt, idx) => {
        const isSelected = idx === activeIndex;
        opt.classList.toggle("is-active", isSelected);
        opt.setAttribute("aria-selected", String(isSelected));
        if (isSelected) opt.scrollIntoView({ block: "nearest" });
      });
    }

    function renderResults() {
      const rawQuery = input.value;
      const trimmed = rawQuery.trim();
      clearBtn.hidden = !trimmed;

      if (!trimmed) {
        resultsBox.replaceChildren();
        closeResults();
        return;
      }

      const matches = flattenMatches(trimmed);
      resultsBox.replaceChildren();
      activeIndex = -1;

      const header = document.createElement("div");
      header.className = "sigaa-ux-desktop-search-count";
      header.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "opção encontrada" : "opções encontradas"}`
        : `Nenhuma opção encontrada para "${trimmed}"`;
      resultsBox.appendChild(header);

      matches.slice(0, 50).forEach((item, idx) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "sigaa-ux-desktop-search-item";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.id = `sigaa-ux-desktop-opt-${idx}`;

        const itemIcon = makeIcon(menuIconFor(item.label, ""), "sigaa-ux-desktop-search-item-icon");
        const textWrap = document.createElement("span");
        textWrap.className = "sigaa-ux-desktop-search-item-text";

        const titleEl = document.createElement("span");
        titleEl.className = "sigaa-ux-desktop-search-item-title";
        titleEl.appendChild(highlightMatch(item.label, trimmed));

        const pathEl = document.createElement("span");
        pathEl.className = "sigaa-ux-desktop-search-item-path";
        pathEl.appendChild(highlightMatch(item.path, trimmed));

        textWrap.append(titleEl, pathEl);
        option.append(itemIcon, textWrap);

        option.addEventListener("click", () => {
          closeResults();
          triggerAction(item.action, item.formName);
        });

        resultsBox.appendChild(option);
      });

      resultsBox.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    input.addEventListener("input", renderResults);
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderResults();
    });

    clearBtn.addEventListener("click", () => {
      input.value = "";
      renderResults();
      input.focus();
    });

    input.addEventListener("keydown", (event) => {
      const options = Array.from(resultsBox.querySelectorAll(".sigaa-ux-desktop-search-item"));
      if (event.key === "Escape") {
        closeResults();
        input.blur();
        return;
      }
      if (!options.length || resultsBox.hidden) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        activeIndex = (activeIndex + 1) % options.length;
        updateActiveOption(options);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeIndex = activeIndex <= 0 ? options.length - 1 : activeIndex - 1;
        updateActiveOption(options);
      } else if (event.key === "Enter" && activeIndex >= 0 && options[activeIndex]) {
        event.preventDefault();
        options[activeIndex].click();
      }
    });

    document.addEventListener("click", (event) => {
      if (!container.contains(event.target)) {
        closeResults();
      }
    });
  }

  return {
    getTree,
    triggerAction,
    flattenMatches,
    initDesktopSearch
  };
})();
