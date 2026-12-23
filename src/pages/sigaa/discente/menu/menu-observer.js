/* SIGAA UX — Menu Observer
   Observador de mutações com debounce e controle eficiente de renderização dinâmica do JSCookMenu. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuObserver = (() => {
  "use strict";

  let _observer = null;
  let _bodyObserver = null;

  /**
   * Inicializa a observação controlada do menu.
   * Evita varreduras redundantes de todo o documento a cada mutação.
   * @param {HTMLElement} menuDropdown
   */
  function initObserver(menuDropdown) {
    if (!menuDropdown) return;
    const { prepareMenu } = SigaaUX.MenuControls;
    const { debounce } = SigaaUX.DOM;

    // Preparação inicial imediata do menu
    prepareMenu(menuDropdown);

    // Agendamento único para aguardar a inicialização assíncrona do JSF/JSCookMenu
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => prepareMenu(menuDropdown));
    } else {
      setTimeout(() => prepareMenu(menuDropdown), 200);
    }

    // Observador principal com debounce dentro do container de navegação
    const debouncedPrepare = debounce(() => {
      prepareMenu(menuDropdown);
    }, 20);

    _observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0 || m.type === "childList") {
          shouldUpdate = true;
          break;
        }
      }
      if (shouldUpdate) {
        debouncedPrepare();
      }
    });

    _observer.observe(menuDropdown, {
      childList: true,
      subtree: true
    });

    // Observador de nível raso (childList: true, SEM subtree: true) no document.body
    // para capturar apenas quando o JSCookMenu injeta novos submenus cmSubMenu na raiz
    if (document.body) {
      const debouncedBodySubmenu = debounce((addedTables) => {
        addedTables.forEach((node) => {
          if (node instanceof Element) {
            prepareMenu(node);
          }
        });
      }, 20);

      _bodyObserver = new MutationObserver((mutations) => {
        const submenus = [];
        for (const m of mutations) {
          m.addedNodes.forEach((node) => {
            if (node instanceof Element && (node.id?.includes("SubMenu") || node.querySelector?.('table[class*="ThemeOffice"]'))) {
              submenus.push(node);
            }
          });
        }
        if (submenus.length > 0) {
          debouncedBodySubmenu(submenus);
        }
      });

      _bodyObserver.observe(document.body, { childList: true });
    }
  }

  /**
   * Desconecta os observadores para permitir limpeza adequada.
   */
  function disconnect() {
    if (_observer) {
      _observer.disconnect();
      _observer = null;
    }
    if (_bodyObserver) {
      _bodyObserver.disconnect();
      _bodyObserver = null;
    }
  }

  return { initObserver, disconnect };
})();
