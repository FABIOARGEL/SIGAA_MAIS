/* SIGAA UX — Utilitários DOM
   Helpers genéricos sem lógica de negócio.
   Uso: SigaaUX.DOM.safeQuery('#meu-id') */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.DOM = (() => {
  "use strict";

  /** Busca segura que retorna null em vez de lançar erro. */
  function safeQuery(selector, scope = document) {
    try { return scope.querySelector(selector); } catch (_) { return null; }
  }

  /** Versão de querySelectorAll que retorna Array vazio em caso de erro. */
  function safeQueryAll(selector, scope = document) {
    try { return Array.from(scope.querySelectorAll(selector)); } catch (_) { return []; }
  }

  /** Verifica se o elemento está visível e conectado ao DOM. */
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const s = window.getComputedStyle(el);
    return s.display !== "none" && s.visibility !== "hidden" && el.getClientRects().length > 0;
  }

  /** Adiciona classes a um elemento se ele existir. */
  function addClass(el, ...classes) {
    if (el) el.classList.add(...classes);
  }

  /** Debounce: adia execução enquanto chamadas se repetem. */
  function debounce(fn, ms) {
    let timer;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  /** Envolve a logo da UFOPA no cabeçalho com link de retorno ao Portal do Discente. */
  function linkHeaderBrand() {
    const mark = safeQuery("#info-sistema .sigaa-ux-brand-mark, #info-sistema .sigaa-ux-ava-brand-mark");
    if (!mark || mark.querySelector("a.sigaa-ux-brand-home-link") || mark.closest("a")) return;
    const link = document.createElement("a");
    link.className = "sigaa-ux-brand-home-link";
    link.href = "/sigaa/portais/discente/discente.jsf";
    link.setAttribute("aria-label", "Voltar ao Portal do Discente");
    link.setAttribute("title", "Voltar ao Portal do Discente");
    while (mark.firstChild) {
      link.appendChild(mark.firstChild);
    }
    mark.appendChild(link);
  }

  /** Padroniza #painel-erros globalmente (posição abaixo do menu, ícone SVG, botão X acessível). */
  function enhanceErrorPanels() {
    const panel = safeQuery("#painel-erros");
    if (!panel) return;

    const menuDropdown = safeQuery("#conteudo #menu-dropdown");
    if (menuDropdown && panel.parentElement) {
      if (panel.compareDocumentPosition(menuDropdown) & Node.DOCUMENT_POSITION_FOLLOWING) {
        menuDropdown.insertAdjacentElement("afterend", panel);
      }
    }

    if (panel.dataset.sigaaUxAlertReady === "1") return;
    panel.dataset.sigaaUxAlertReady = "1";

    const isError = Boolean(panel.querySelector("ul.erros, ul.error"));
    const isWarning = !isError && Boolean(panel.querySelector("ul.warning"));
    const variant = isError ? "error" : isWarning ? "warning" : "info";

    panel.classList.add("sigaa-ux-alert", `sigaa-ux-alert--${variant}`);
    panel.setAttribute("role", isError ? "alert" : "status");

    if (!panel.querySelector(".sigaa-ux-alert-icon")) {
      const svgNS = "http://www.w3.org/2000/svg";
      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-alert-icon";
      iconWrap.setAttribute("aria-hidden", "true");

      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");

      if (isError) {
        svg.innerHTML = '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>';
      } else if (isWarning) {
        svg.innerHTML = '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4m0 4h.01"/>';
      } else {
        svg.innerHTML = '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/>';
      }
      iconWrap.appendChild(svg);
      panel.prepend(iconWrap);
    }

    const closeWrap = panel.querySelector("#fechar-painel-erros");
    const legacyLink = closeWrap ? closeWrap.querySelector("a") : null;
    if (closeWrap && !closeWrap.querySelector(".sigaa-ux-alert-close")) {
      if (legacyLink) {
        legacyLink.classList.add("sigaa-ux-alert-legacy-close");
        legacyLink.setAttribute("tabindex", "-1");
        legacyLink.setAttribute("aria-hidden", "true");
      }

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "sigaa-ux-alert-close";
      closeBtn.setAttribute("aria-label", "Fechar mensagem");
      closeBtn.setAttribute("title", "Fechar mensagem");

      const svgNS = "http://www.w3.org/2000/svg";
      const closeSvg = document.createElementNS(svgNS, "svg");
      closeSvg.setAttribute("viewBox", "0 0 24 24");
      closeSvg.setAttribute("fill", "none");
      closeSvg.setAttribute("stroke", "currentColor");
      closeSvg.setAttribute("stroke-width", "2.2");
      closeSvg.setAttribute("stroke-linecap", "round");
      closeSvg.setAttribute("aria-hidden", "true");
      closeSvg.innerHTML = '<path d="M18 6 6 18M6 6l12 12"/>';
      closeBtn.appendChild(closeSvg);

      closeBtn.addEventListener("click", () => {
        if (panel.isConnected) panel.remove();
      });

      closeWrap.appendChild(closeBtn);
    }
  }

  /** Substitui quaisquer ícones legados (.gif/.png) restantes em #conteudo .infoAltRem por SVGs. */
  function enhanceLegendIcons() {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    if (!icons || typeof icons.makeIcon !== "function") return;
    safeQueryAll("#conteudo .infoAltRem img").forEach((img) => {
      if (img.closest("#baseLayout")) return;
      const src = (img.getAttribute("src") || "").toLowerCase();
      let iconName = "research";
      if (src.includes("seta") || src.includes("avancar") || src.includes("next") || src.includes("go")) {
        iconName = "chevronRight";
      } else if (src.includes("put") || src.includes("download") || src.includes("baixar")) {
        iconName = "download";
      } else if (src.includes("delete") || src.includes("trash") || src.includes("excluir") || src.includes("lixo")) {
        iconName = "trash";
      } else if (src.includes("pdf")) {
        iconName = "filePdf";
      } else if (src.includes("add") || src.includes("novo")) {
        iconName = "plus";
      } else if (src.includes("check") || src.includes("ok")) {
        iconName = "check";
      } else if (src.includes("edit") || src.includes("alterar") || src.includes("doc")) {
        iconName = "fileText";
      }
      img.replaceWith(icons.makeIcon(iconName, "sigaa-ux-legend-icon"));
    });
  }

  /** Anexa seletor nativo <input type="date"> sincronizado (dd/MM/yyyy ou separador customizado) sobre o botão de calendário. */
  function attachNativeDatePicker(host, textInput, legacyTrigger, separator = "/") {
    if (!host || !textInput || host.querySelector(".sigaa-ux-date-proxy")) return null;

    const sep = separator || "/";
    const toIso = (br) => {
      const m = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec((br || "").trim());
      return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
    };
    const toBr = (iso) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || "").trim());
      return m ? `${m[3]}${sep}${m[2]}${sep}${m[1]}` : "";
    };

    host.classList.add("sigaa-ux-date-picker-host");
    if (legacyTrigger) {
      legacyTrigger.classList.add("sigaa-ux-legacy-cal-hidden");
      if (legacyTrigger === host) host.removeAttribute("onclick");
    } else if (host.hasAttribute("onclick")) {
      host.removeAttribute("onclick");
    }

    const dateProxy = document.createElement("input");
    dateProxy.type = "date";
    dateProxy.className = "sigaa-ux-date-proxy";
    dateProxy.tabIndex = -1;
    dateProxy.setAttribute("aria-hidden", "true");
    dateProxy.value = toIso(textInput.value);

    dateProxy.addEventListener("pointerdown", () => {
      dateProxy.value = toIso(textInput.value);
    });

    dateProxy.addEventListener("change", () => {
      const br = toBr(dateProxy.value);
      if (br) {
        textInput.value = br;
        textInput.dispatchEvent(new Event("input", { bubbles: true }));
        textInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    textInput.addEventListener("input", () => {
      const iso = toIso(textInput.value);
      if (iso) dateProxy.value = iso;
    });

    host.addEventListener("click", (event) => {
      if (event.target === dateProxy) return;
      dateProxy.value = toIso(textInput.value);
      if (typeof dateProxy.showPicker === "function") {
        try {
          dateProxy.showPicker();
        } catch (_) {
          // Fallback silencioso
        }
      }
    });

    host.appendChild(dateProxy);
    return dateProxy;
  }

  function hideLegacyModeSwitcher() {
    if (typeof document === "undefined") return;
    safeQueryAll('body > p[align="center"], #rodape ~ p[align="center"], body > div > p[align="center"]').forEach((p) => {
      const text = (p.textContent || "").toLowerCase();
      if (text.includes("modo mobile") && text.includes("modo cl")) {
        p.classList.add("sigaa-ux-mode-switcher");
        const prev = p.previousElementSibling;
        if (prev && prev.tagName === "HR") prev.classList.add("sigaa-ux-mode-switcher");
      }
    });
  }

  if (typeof document !== "undefined") {
    const scheduleEnhancements = () => {
      linkHeaderBrand();
      enhanceErrorPanels();
      enhanceLegendIcons();
      hideLegacyModeSwitcher();
      window.requestAnimationFrame(() => {
        linkHeaderBrand();
        enhanceErrorPanels();
        enhanceLegendIcons();
        hideLegacyModeSwitcher();
      });
      window.setTimeout(() => {
        linkHeaderBrand();
        enhanceErrorPanels();
        enhanceLegendIcons();
        hideLegacyModeSwitcher();
      }, 120);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scheduleEnhancements, { once: true });
    } else {
      scheduleEnhancements();
    }
  }

  /** Cria controlador para alternar filhos originais e modernos sem innerHTML. */
  function createNodeSwapper() {
    const origNodes = new WeakMap();
    const modernNodes = new WeakMap();
    return {
      saveOriginal(el) {
        if (el && !origNodes.has(el)) origNodes.set(el, Array.from(el.childNodes));
      },
      toOriginal(el) {
        if (!el || !origNodes.has(el)) return false;
        modernNodes.set(el, Array.from(el.childNodes));
        el.replaceChildren(...origNodes.get(el));
        return true;
      },
      toModern(el) {
        if (!el || !modernNodes.has(el)) return false;
        el.replaceChildren(...modernNodes.get(el));
        return true;
      }
    };
  }

  return { safeQuery, safeQueryAll, isVisible, addClass, debounce, attachNativeDatePicker, createNodeSwapper };
})();
