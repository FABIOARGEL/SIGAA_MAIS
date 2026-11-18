/* SIGAA UX — Menu Keyboard Navigation
   Tab/Shift+Tab hierárquico, setas, Enter, Espaço, Home/End e Escape. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuKeyboard = (() => {
  "use strict";

  let _initialized = false;
  let _keyboardMode = false;
  let _activeMainCell = null;
  let _suppressNextMainFocus = null;

  function focusWithoutScroll(element) {
    if (!element) return false;
    try { element.focus({ preventScroll: true }); }
    catch (_) { element.focus(); }
    return document.activeElement === element;
  }

  /**
   * Resolve a categoria principal dona da célula atualmente focada.
   * A associação é feita pelas relações reais de pai/tabela, nunca por índice.
   */
  function getRootCell(cell, isMainCell, getParentCell) {
    if (!cell) return null;
    if (isMainCell(cell)) return cell;

    let table = cell.closest("table");
    const visited = new Set();
    while (table && !visited.has(table)) {
      visited.add(table);
      const parent = getParentCell(table);
      if (!parent) return null;
      if (isMainCell(parent)) return parent;
      table = parent.closest("table");
    }
    return null;
  }

  function getControlFromTarget(target) {
    return target && target.closest
      ? target.closest(".sigaa-ux-menu-control")
      : null;
  }

  /**
   * Inicializa os listeners de teclado e foco. A navegação mantém um único
   * submenu fixado enquanto o foco permanecer dentro da mesma categoria.
   */
  function initKeyboard() {
    if (_initialized) return;
    _initialized = true;

    const {
      isFolderCell,
      isMainCell,
      visibleCellsInTable,
      mainBarCells,
      menuButton
    } = SigaaUX.MenuCells;

    const {
      focusCell,
      getParentCell,
      openSubmenu,
      closeSubmenu,
      closeAllSubmenus,
      pinSubmenuForKeyboard,
      releaseKeyboardPin
    } = SigaaUX.MenuHover;

    function setKeyboardOwner(rootCell) {
      if (!rootCell) return;
      _activeMainCell = rootCell;
      pinSubmenuForKeyboard(rootCell);
    }

    function releaseKeyboardOwner(closeMenus = true) {
      _activeMainCell = null;
      releaseKeyboardPin();
      if (closeMenus) closeAllSubmenus();
    }

    function openForFocusedMainCell(cell, moveFocus = false) {
      if (!cell || !isMainCell(cell) || !isFolderCell(cell)) return Promise.resolve(null);
      setKeyboardOwner(cell);
      return openSubmenu(cell, moveFocus, { requireFocus: true });
    }

    function focusNextElementAfterMenu(button) {
      releaseKeyboardOwner(true);
      const menuDropdown = document.querySelector("#menu-dropdown");
      if (!menuDropdown) {
        if (button) button.blur();
        return;
      }

      const focusableSelector = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled]):not([type="hidden"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
      ].join(",");

      const allFocusable = Array.from(document.querySelectorAll(focusableSelector)).filter((el) => {
        if (el.closest("#menu-dropdown") || el.closest('table[class*="ThemeOffice"]') || el.closest('div[id^="cmSubMenu"]')) {
          return false;
        }
        return SigaaUX.DOM.isVisible(el);
      });

      const nextElement = allFocusable.find((el) =>
        (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
      );

      if (nextElement) focusWithoutScroll(nextElement);
      else if (button) button.blur();
    }

    function focusPrevElementBeforeMenu(button) {
      releaseKeyboardOwner(true);
      const menuDropdown = document.querySelector("#menu-dropdown");
      if (!menuDropdown) {
        if (button) button.blur();
        return;
      }

      const focusableSelector = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled]):not([type="hidden"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
      ].join(",");

      const previousElements = Array.from(document.querySelectorAll(focusableSelector)).filter((el) => {
        if (el.closest("#menu-dropdown") || el.closest('table[class*="ThemeOffice"]') || el.closest('div[id^="cmSubMenu"]')) {
          return false;
        }
        return SigaaUX.DOM.isVisible(el) &&
          (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
      });

      if (previousElements.length) focusWithoutScroll(previousElements[previousElements.length - 1]);
      else if (button) button.blur();
    }

    // O foco recebido via Tab abre a categoria correspondente, sem mover o foco.
    // Ao entrar em uma opção, a associação de pai mantém o submenu fixado.
    document.addEventListener("focusin", (event) => {
      if (!_keyboardMode) return;
      const button = getControlFromTarget(event.target);

      if (!button) {
        if (_activeMainCell) releaseKeyboardOwner(true);
        return;
      }

      const cell = button.closest("td");
      if (!cell) return;

      if (isMainCell(cell)) {
        if (_suppressNextMainFocus === cell) {
          _suppressNextMainFocus = null;
          _activeMainCell = null;
          releaseKeyboardPin();
          return;
        }
        openForFocusedMainCell(cell, false);
        return;
      }

      const rootCell = getRootCell(cell, isMainCell, getParentCell);
      if (rootCell) setKeyboardOwner(rootCell);
    }, true);

    // Ao alternar para outra janela/aba, não deixa um submenu fixado na página.
    window.addEventListener("blur", () => {
      if (_keyboardMode) releaseKeyboardOwner(true);
    });

    // Interação por ponteiro devolve o controle ao JSCookMenu original.
    const releaseKeyboardModeForPointer = () => {
      _keyboardMode = false;
      _suppressNextMainFocus = null;
      _activeMainCell = null;
      releaseKeyboardPin();
    };
    document.addEventListener("pointerdown", releaseKeyboardModeForPointer, true);
    document.addEventListener("pointermove", releaseKeyboardModeForPointer, { capture: true, passive: true });

    document.addEventListener("keydown", (event) => {
      const button = getControlFromTarget(event.target);
      if (event.key === "Tab") _keyboardMode = true;
      if (!button) return;

      // Também considera teclado quando o foco foi colocado diretamente em uma opção.
      _keyboardMode = true;
      const cell = button.closest("td");
      if (!cell) return;

      const folder = isFolderCell(cell);
      const isMain = isMainCell(cell);
      const table = cell.closest("table");

      if (event.key === "Tab") {
        if (isMain) {
          const mainItems = mainBarCells();
          const index = mainItems.indexOf(cell);

          if (!event.shiftKey) {
            if (index === mainItems.length - 1) {
              event.preventDefault();
              focusNextElementAfterMenu(button);
              return;
            }
            if (index >= 0 && index < mainItems.length - 1) {
              event.preventDefault();
              // Não fechar antes da mudança: focusin abrirá e fixará a nova categoria.
              focusCell(mainItems[index + 1]);
              return;
            }
          } else {
            if (index === 0) {
              event.preventDefault();
              focusPrevElementBeforeMenu(button);
              return;
            }
            if (index > 0) {
              event.preventDefault();
              focusCell(mainItems[index - 1]);
              return;
            }
          }
          return;
        }

        const siblings = visibleCellsInTable(table);
        const index = siblings.indexOf(cell);

        if (!event.shiftKey) {
          if (index >= 0 && index < siblings.length - 1) {
            event.preventDefault();
            focusCell(siblings[index + 1]);
            return;
          }

          event.preventDefault();
          const parentCell = getParentCell(table);
          const rootParent = parentCell && isMainCell(parentCell)
            ? parentCell
            : (parentCell ? getRootCell(parentCell, isMainCell, getParentCell) : null);

          if (rootParent) {
            const mainItems = mainBarCells();
            const parentIndex = mainItems.indexOf(rootParent);
            if (parentIndex >= 0 && parentIndex < mainItems.length - 1) {
              focusCell(mainItems[parentIndex + 1]);
              return;
            }
          }
          focusNextElementAfterMenu(button);
          return;
        }

        if (index > 0) {
          event.preventDefault();
          focusCell(siblings[index - 1]);
          return;
        }

        event.preventDefault();
        const parentCell = getParentCell(table);
        if (parentCell) focusCell(parentCell);
        return;
      }

      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        if (folder) {
          if (isMain) openForFocusedMainCell(cell, true);
          else openSubmenu(cell, true);
        } else {
          button.click();
        }
        return;
      }

      if (isMain) {
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          openForFocusedMainCell(cell, true);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          openForFocusedMainCell(cell, false);
        }
        return;
      }

      const siblings = visibleCellsInTable(table);
      const index = siblings.indexOf(cell);

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!siblings.length) return;
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (Math.max(index, 0) + offset + siblings.length) % siblings.length;
        focusCell(siblings[nextIndex]);
        return;
      }

      if (event.key === "ArrowRight") {
        if (folder) {
          event.preventDefault();
          openSubmenu(cell, true);
        }
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "Escape") {
        event.preventDefault();
        const parentCell = getParentCell(table);
        if (parentCell) {
          closeSubmenu(table);
          if (isMainCell(parentCell)) {
            _suppressNextMainFocus = parentCell;
            _activeMainCell = null;
            releaseKeyboardPin(parentCell);
          }
          focusCell(parentCell);
        } else {
          releaseKeyboardOwner(true);
          button.blur();
        }
        return;
      }

      if (event.key === "Home" || event.key === "End") {
        if (siblings.length) {
          event.preventDefault();
          focusCell(event.key === "Home" ? siblings[0] : siblings[siblings.length - 1]);
        }
      }
    }, true);
  }

  return { initKeyboard };
})();
