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

  let cache = null;

  /** Lê os itens do JSCookMenu a partir do script inline da página. */
  function read() {
    if (cache) return cache;
    cache = [];
    const scripts = Array.from(document.querySelectorAll("script"));
    for (const script of scripts) {
      const text = script.textContent || "";
      const draw = /cmDraw\s*\(\s*['"][^'"]*['"]\s*,\s*([A-Za-z_$][\w$]*)/.exec(text);
      if (!draw) continue;
      const assign = new RegExp(`(?:var\\s+)?${draw[1].replace(/\$/g, "\\$")}\\s*=\\s*\\[`).exec(text);
      if (!assign) continue;
      try {
        const start = assign.index + assign[0].length - 1;
        const parsed = parseLiteral(text, start);
        cache = parsed.map(toItem).filter(Boolean);
        if (cache.length) break;
      } catch (_) {
        cache = [];
      }
    }
    return cache;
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
   */
  function activate(item) {
    const form = item.formId ? document.getElementById(item.formId) : null;
    if (!form || !item.href) return false;
    const input = form.querySelector('input[name="jscook_action"]');
    if (!input) return false;
    input.value = item.href;
    form.submit();
    return true;
  }

  return { read, iconKeyFor, decorateSubmenus, activate };
})();
