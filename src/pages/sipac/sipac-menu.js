/* SIGAA MAIS — SIPAC · Menu (JSCookMenu)
   1) Adiciona ícones SVG aos itens dos submenus (criados dinamicamente no hover).
   2) Expõe SigaaUX.SipacMenu.read() para o drawer mobile reutilizar os itens do menu. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.SipacMenu = (() => {
  "use strict";

  const ICON_RULES = [
    [/assinar/, "fileSignature"],
    [/telefon/, "smartphone"],
    [/cadastrar|nov[oa]|incluir|solicitar|criar/, "plus"],
    [/modificar|alterar|editar|atualizar/, "highlight"],
    [/acompanhar|consult|buscar|pesquis|visualizar|listar|ciencia/, "research"],
    [/requisi|compra|material|livro/, "bookOpen"],
    [/auxilio|financeir|despesa|saldo|cartao|pagamento/, "wallet"],
    [/process|protocolo|document/, "fileCheck"],
    [/restaurante|refei|cardapio|ru\b/, "utensils"],
    [/imprimir|emitir|comprovante/, "printer"],
    [/mensagem|caixa postal|email/, "mail"]
  ];

  function normalize(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function iconKeyFor(label, fallback) {
    const norm = normalize(label);
    const rule = ICON_RULES.find(([re]) => re.test(norm));
    return rule ? rule[1] : fallback || "file";
  }

  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }

  // ── Parser tolerante de literais de array JS (strings, null, _cmSplit) ────
  function parseLiteral(source, start) {
    let i = start;

    function skipSpace() {
      while (i < source.length && /\s/.test(source[i])) i += 1;
    }

    function parseString() {
      const quote = source[i];
      i += 1;
      let out = "";
      while (i < source.length && source[i] !== quote) {
        if (source[i] === "\\") {
          const next = source[i + 1];
          if (next === "u") {
            out += String.fromCharCode(parseInt(source.slice(i + 2, i + 6), 16));
            i += 6;
            continue;
          }
          out += next === "n" ? " " : next;
          i += 2;
          continue;
        }
        out += source[i];
        i += 1;
      }
      i += 1;
      return out;
    }

    function parseValue() {
      skipSpace();
      const ch = source[i];
      if (ch === "[") return parseArray();
      if (ch === "'" || ch === '"') {
        let value = parseString();
        skipSpace();
        while (source[i] === "+") {
          i += 1;
          skipSpace();
          if (source[i] === "'" || source[i] === '"') value += parseString();
          skipSpace();
        }
        return value;
      }
      const match = /^[A-Za-z_$][\w$]*|^-?\d+(\.\d+)?/.exec(source.slice(i));
      if (!match) throw new Error("literal inválido");
      i += match[0].length;
      return match[0] === "null" ? null : match[0] === "_cmSplit" ? "__split__" : match[0];
    }

    function parseArray() {
      const result = [];
      i += 1;
      for (;;) {
        skipSpace();
        if (source[i] === "]") {
          i += 1;
          return result;
        }
        if (source[i] === ",") {
          i += 1;
          continue;
        }
        result.push(parseValue());
      }
    }

    return parseArray();
  }

  function toItem(entry) {
    if (!Array.isArray(entry)) return null;
    const label = htmlToText(entry[1]);
    if (!label) return null;
    // No JSCookMenu os filhos são os elementos seguintes à posição 5 (cada um um array).
    const children = entry.slice(5).map(toItem).filter(Boolean);
    return {
      label,
      href: typeof entry[2] === "string" ? entry[2] : "",
      formId: typeof entry[3] === "string" ? entry[3] : "",
      iconSrc: typeof entry[0] === "string" ? entry[0] : "",
      children
    };
  }

  const STORAGE_KEY = "sigaa-ux-sipac-portal-aluno-menu";
  let cache = null;
  let pendingFetch = null;

  function saveCache(items) {
    try {
      if (items && items.length && window.sessionStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function loadCache() {
    try {
      if (!window.sessionStorage) return [];
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function parseFromText(text) {
    if (!text) return [];
    const draw = /cmDraw\s*\(\s*['"][^'"]*['"]\s*,\s*([A-Za-z_$][\w$]*)/.exec(text);
    if (!draw) return [];
    const assign = new RegExp(`(?:var\\s+)?${draw[1].replace(/\$/g, "\\$")}\\s*=\\s*\\[`).exec(text);
    if (!assign) return [];
    try {
      const start = assign.index + assign[0].length - 1;
      const parsed = parseLiteral(text, start);
      return parsed.map(toItem).filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  /** Lê os itens do JSCookMenu a partir do script inline ou do sessionStorage. */
  function read() {
    if (cache && cache.length) return cache;
    cache = [];
    const scripts = Array.from(document.querySelectorAll("script"));
    for (const script of scripts) {
      const items = parseFromText(script.textContent || "");
      if (items.length) {
        cache = items;
        saveCache(cache);
        break;
      }
    }
    if (!cache.length) {
      cache = loadCache();
    }
    return cache;
  }

  /**
   * Garante os itens do menu mesmo quando a subpágina é aberta diretamente
   * sem passar antes por /sipac/portal_aluno/index.jsf.
   */
  function readAsync() {
    const local = read();
    if (local.length) return Promise.resolve(local);
    if (!pendingFetch) {
      pendingFetch = fetch("/sipac/portal_aluno/index.jsf", { credentials: "same-origin" })
        .then((res) => (res.ok ? res.text() : ""))
        .then((html) => {
          const items = parseFromText(html);
          if (items.length) {
            cache = items;
            saveCache(cache);
          }
          return cache;
        })
        .catch(() => [])
        .finally(() => {
          pendingFetch = null;
        });
    }
    return pendingFetch;
  }

  // ── Ícones nos itens dos submenus ──────────────────────────────────────────
  function decorateSubmenus(root) {
    const { makeIcon } = window.SigaaUX.Icons || {};
    if (typeof makeIcon !== "function") return;

    root.querySelectorAll('td[class*="ThemeOfficeMenuItemText"], td[class*="ThemeOfficeMenuFolderText"]').forEach((cell) => {
      if (cell.dataset.sigaaUxIcon === "1") return;
      const label = (cell.textContent || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      cell.dataset.sigaaUxIcon = "1";
      cell.classList.add("sigaa-ux-submenu-text");
      cell.prepend(makeIcon(iconKeyFor(label), "sigaa-ux-submenu-icon"));
      if (cell.className.includes("ThemeOfficeMenuFolderText")) {
        cell.appendChild(makeIcon("chevronDown", "sigaa-ux-submenu-caret"));
      }
    });
  }

  function init() {
    if (!document.body) return;
    decorateSubmenus(document.body);
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) decorateSubmenus(node);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  /**
   * Dispara a ação do item como o JSCookMenu/MyFaces faz:
   * grava a ação no input oculto `jscook_action` e envia o formulário.
   * Em subpáginas sem `#formmenuadm`, obtém o ViewState do Portal do Aluno.
   */
  function activate(item) {
    if (!item || !item.href) return false;
    const form = item.formId ? document.getElementById(item.formId) : null;
    if (form) {
      const input = form.querySelector('input[name="jscook_action"]');
      if (!input) return false;
      input.value = item.href;
      form.submit();
      return true;
    }

    fetch("/sipac/portal_aluno/index.jsf", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error("HTTP " + res.status))))
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const remoteForm = doc.getElementById(item.formId || "formmenuadm");
        const viewState = remoteForm
          ? remoteForm.querySelector('input[name="javax.faces.ViewState"]')?.value
          : doc.querySelector('input[name="javax.faces.ViewState"]')?.value;
        if (!remoteForm || !viewState) {
          window.location.href = "/sipac/portal_aluno/index.jsf";
          return;
        }
        const tempForm = document.createElement("form");
        tempForm.method = "post";
        tempForm.action = remoteForm.getAttribute("action") || "/sipac/portal_aluno/index.jsf";
        tempForm.style.display = "none";

        const fields = {
          [item.formId || "formmenuadm"]: item.formId || "formmenuadm",
          jscook_action: item.href,
          "javax.faces.ViewState": viewState
        };
        Object.keys(fields).forEach((name) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = fields[name];
          tempForm.appendChild(input);
        });
        document.body.appendChild(tempForm);
        tempForm.submit();
      })
      .catch(() => {
        window.location.href = "/sipac/portal_aluno/index.jsf";
      });
    return true;
  }

  return { read, readAsync, iconKeyFor, decorateSubmenus, activate };
})();
