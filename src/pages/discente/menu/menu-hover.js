/* SIGAA UX — Menu Hover & Submenus
   Abertura, fechamento e posicionamento de submenus do JSCookMenu. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuHover = (() => {
  "use strict";

  let _hoverDispatching = false;
  let submenuOperationQueue = Promise.resolve();
  const submenuTableByCell = new WeakMap();
  const pendingOpenByCell = new WeakMap();
  const keyboardPinnedCells = new Set();
  let keyboardPinObserver = null;

  /**
   * Serializa operações que dependem do estado global do JSCookMenu.
   * O SIGAA pode reutilizar tabelas de submenu; duas aberturas simultâneas
   * não podem disputar a mesma árvore de navegação.
   */
  function enqueueSubmenuOperation(operation) {
    const task = submenuOperationQueue.then(operation, operation);
    submenuOperationQueue = task.then(() => undefined, () => undefined);
    return task;
  }

  function tableFromElement(element) {
    if (!element) return null;
    if (element.tagName === "TABLE") return element;
    return typeof element.querySelector === "function"
      ? element.querySelector("table")
      : null;
  }

  function isSubmenuOwnedByCell(table, cell) {
    if (!table || !cell) return false;
    const mappedParent = SigaaUX.MenuCells.menuParentByTable.get(table);
    if (mappedParent) return mappedParent === cell;
    return Boolean(cell.id && table.getAttribute("data-sigaa-ux-parent") === cell.id);
  }

  /**
   * Resolve somente submenus cuja relação com a célula esteja comprovada.
   * aria-controls isolado não é suficiente: pode conter um vínculo antigo.
   */
  function getSubmenuForCell(cell) {
    if (!cell) return null;
    const { menuButton } = SigaaUX.MenuCells;
    const button = menuButton(cell);
    const tracked = submenuTableByCell.get(cell);
    if (tracked && tracked.isConnected && isSubmenuOwnedByCell(tracked, cell)) {
      return tracked;
    }

    const controlledId = button && button.getAttribute("aria-controls");
    const controlledElement = controlledId && document.getElementById(controlledId);
    const controlledTable = tableFromElement(controlledElement);
    if (controlledTable && controlledTable.isConnected && isSubmenuOwnedByCell(controlledTable, cell)) {
      submenuTableByCell.set(cell, controlledTable);
      return controlledTable;
    }

    if (cell.id) {
      const mappedTable = Array.from(document.querySelectorAll("table[data-sigaa-ux-parent]"))
        .find((table) => table.getAttribute("data-sigaa-ux-parent") === cell.id);
      if (mappedTable && mappedTable.isConnected) {
        submenuTableByCell.set(cell, mappedTable);
        SigaaUX.MenuCells.menuParentByTable.set(mappedTable, cell);
        return mappedTable;
      }
    }

    return null;
  }

  function associateSubmenu(table, cell) {
    if (!table || !cell) return null;
    const { menuButton } = SigaaUX.MenuCells;
    const { submenuIdRef } = SigaaUX.MenuControls;
    if (!cell.id) cell.id = `sigaa-ux-folder-${submenuIdRef()}`;
    if (!table.id) table.id = `sigaa-ux-submenu-${submenuIdRef()}`;
    table.setAttribute("data-sigaa-ux-parent", cell.id);
    submenuTableByCell.set(cell, table);
    SigaaUX.MenuCells.menuParentByTable.set(table, cell);
    const button = menuButton(cell);
    if (button) {
      button.setAttribute("aria-controls", table.id);
      button.setAttribute("aria-expanded", "true");
    }
    return table;
  }

  function submenuWrapper(table) {
    if (!table) return null;
    return table.closest('div[id*="SubMenu"]') ||
      (table.parentElement && table.parentElement !== document.body ? table.parentElement : null);
  }

  /**
   * Mantém a tabela e seu invólucro visíveis mesmo quando o JSCookMenu legado
   * tenta ocultá-los ao perder o hover. O bloqueio só existe enquanto o foco
   * por teclado permanecer dentro da categoria/submenu atual.
   */
  function forceSubmenuVisible(table, cell) {
    if (!table || !table.isConnected) return;
    const wrapper = submenuWrapper(table);

    if (wrapper && wrapper !== document.documentElement && wrapper !== document.body) {
      const wrapperStyle = window.getComputedStyle(wrapper);
      if (wrapperStyle.display === "none" || wrapper.style.display === "none") {
        wrapper.style.setProperty("display", "block", "important");
      }
      if (wrapperStyle.visibility === "hidden" || wrapper.style.visibility === "hidden") {
        wrapper.style.setProperty("visibility", "visible", "important");
      }
    }

    const tableStyle = window.getComputedStyle(table);
    if (tableStyle.display === "none" || table.style.display === "none") {
      table.style.setProperty("display", "table", "important");
    }
    if (tableStyle.visibility === "hidden" || table.style.visibility === "hidden") {
      table.style.setProperty("visibility", "visible", "important");
    }

    const parentCell = cell || getParentCell(table);
    const button = parentCell && SigaaUX.MenuCells.menuButton(parentCell);
    if (button) button.setAttribute("aria-expanded", "true");
  }

  function stopKeyboardPinObserver() {
    if (keyboardPinObserver) {
      keyboardPinObserver.disconnect();
      keyboardPinObserver = null;
    }
  }

  function refreshKeyboardPinnedSubmenus() {
    if (!keyboardPinnedCells.size) return;
    for (const cell of Array.from(keyboardPinnedCells)) {
      if (!cell || !cell.isConnected) {
        keyboardPinnedCells.delete(cell);
        continue;
      }
      const table = getSubmenuForCell(cell);
      if (table) forceSubmenuVisible(table, cell);
    }
    if (!keyboardPinnedCells.size) stopKeyboardPinObserver();
  }

  function startKeyboardPinObserver() {
    if (keyboardPinObserver || !document.body) return;
    keyboardPinObserver = new MutationObserver(() => {
      refreshKeyboardPinnedSubmenus();
    });
    keyboardPinObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style", "class"],
      subtree: true
    });
  }

  /**
   * Fixa aberto apenas o submenu da categoria atualmente percorrida pelo teclado.
   * Chamar novamente com outra categoria transfere a fixação sem deixar irmãos abertos.
   */
  function pinSubmenuForKeyboard(cell) {
    if (!cell) return;
    for (const pinnedCell of Array.from(keyboardPinnedCells)) {
      if (pinnedCell !== cell) keyboardPinnedCells.delete(pinnedCell);
    }
    keyboardPinnedCells.add(cell);
    startKeyboardPinObserver();
    const table = getSubmenuForCell(cell);
    if (table) forceSubmenuVisible(table, cell);
  }

  function releaseKeyboardPin(cell) {
    if (cell) keyboardPinnedCells.delete(cell);
    else keyboardPinnedCells.clear();
    if (!keyboardPinnedCells.size) stopKeyboardPinObserver();
  }

  function focusFirstSubmenuItem(table) {
    if (!table) return false;
    forceSubmenuVisible(table);
    const { prepareMenu } = SigaaUX.MenuControls;
    prepareMenu(table);
    const cells = SigaaUX.MenuCells.visibleCellsInTable(table);
    return cells.length ? focusCell(cells[0]) : false;
  }

  /**
   * Retorna tabelas de menu visíveis no documento.
   * @returns {HTMLTableElement[]}
   */
  function visibleMenuTables() {
    const { menuTableSelector } = SigaaUX.MenuCells;
    const { isVisible } = SigaaUX.DOM;
    return Array.from(document.querySelectorAll(menuTableSelector)).filter(isVisible);
  }

  /**
   * Despacha um único mouseover na célula e, quando existir, na célula
   * auxiliar esquerda. O evento propagado já alcança a linha e seus pais;
   * não invoca novamente handlers inline nem dispara eventos duplicados.
   * @param {HTMLTableCellElement} cell
   */
  function dispatchMenuHover(cell) {
    if (!cell || _hoverDispatching) return;
    _hoverDispatching = true;
    try {
      const rect = cell.getBoundingClientRect();
      const opts = {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: rect.left + (rect.width ? rect.width / 2 : 10),
        clientY: rect.top + (rect.height ? rect.height / 2 : 10)
      };
      cell.dispatchEvent(new MouseEvent("mouseover", opts));

      const leftCell = cell.previousElementSibling;
      if (leftCell && /Left/i.test(leftCell.className || "")) {
        leftCell.dispatchEvent(new MouseEvent("mouseover", opts));
      }
    } finally {
      _hoverDispatching = false;
    }
  }

  /**
   * Calcula a distância euclidiana entre uma célula e uma tabela de submenu.
   * @param {Element} cell
   * @param {Element} table
   * @returns {number}
   */
  function distanceBetween(cell, table) {
    const a = cell.getBoundingClientRect();
    const b = table.getBoundingClientRect();
    const dx = b.left > a.right ? b.left - a.right : (b.right < a.left ? a.left - b.right : 0);
    const dy = b.top > a.bottom ? b.top - a.bottom : (b.bottom < a.top ? a.top - b.bottom : 0);
    return Math.hypot(dx, dy);
  }

  /**
   * Aguarda o JSCookMenu renderizar dinamicamente o submenu no DOM.
   * @param {HTMLTableCellElement} cell
   * @param {Set<HTMLTableElement>} before
   * @returns {Promise<HTMLTableElement|null>}
   */
  async function waitForSubmenu(cell, before) {
    const sourceTable = cell.closest("table");
    const mainTable = document.querySelector("#menu_form_menu_discente_discente_menu > table") ||
                      document.querySelector("#menu_form_menu_discente_discente_menu table");

    for (let attempt = 0; attempt < 30; attempt += 1) {
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      const candidates = visibleMenuTables().filter((table) =>
        table !== sourceTable && table !== mainTable && !table.contains(cell)
      );

      const owned = candidates.filter((table) => getParentCell(table) === cell);
      if (owned.length === 1) return owned[0];

      const fresh = candidates.filter((table) => !before.has(table));
      if (fresh.length === 1) return fresh[0];
      if (fresh.length > 1) {
        fresh.sort((a, b) => distanceBetween(cell, a) - distanceBetween(cell, b));
        const nearestDistance = distanceBetween(cell, fresh[0]);
        const secondDistance = distanceBetween(cell, fresh[1]);
        // Só usa proximidade quando há uma diferença clara entre candidatos.
        if (secondDistance - nearestDistance > 12) return fresh[0];
      }

      // Compatibilidade com JSCookMenu quando o mouseover nativo abre a tabela
      // antes do listener da extensão. Uma única candidata fora da tabela atual
      // é inequívoca; não aplicar limite de distância (categorias ficam longe).
      if (attempt > 3 && candidates.length === 1) {
        return candidates[0];
      }
    }
    return null;
  }

  /**
   * Move somente o foco. O foco recebido por Tab pode revelar visualmente
   * o submenu da categoria; entrar nele continua sendo ação explícita (seta/Enter).
   * @param {HTMLTableCellElement} cell
   * @returns {boolean}
   */
  function focusCell(cell) {
    const { menuButton } = SigaaUX.MenuCells;
    const { isVisible } = SigaaUX.DOM;
    const button = menuButton(cell);
    if (!button || !isVisible(cell)) return false;
    try { button.focus({ preventScroll: true }); } catch (_) { button.focus(); }
    return true;
  }

  /**
   * Retorna a célula pai associada a uma tabela de submenu.
   * @param {HTMLTableElement} table
   * @returns {HTMLTableCellElement|null}
   */
  function getParentCell(table) {
    if (!table) return null;
    const { menuParentByTable } = SigaaUX.MenuCells;
    const direct = menuParentByTable.get(table);
    if (direct && direct.isConnected) return direct;

    const parentId = table.getAttribute("data-sigaa-ux-parent");
    if (parentId) {
      const parent = document.getElementById(parentId);
      if (parent && parent.isConnected) {
        menuParentByTable.set(table, parent);
        submenuTableByCell.set(parent, table);
        return parent;
      }
    }

    const tableId = table.id;
    const wrapperId = table.parentElement && table.parentElement.id;
    for (const id of [tableId, wrapperId].filter(Boolean)) {
      const button = document.querySelector(`.sigaa-ux-menu-control[aria-controls="${id}"]`);
      const parent = button && button.closest("td");
      if (parent && isSubmenuOwnedByCell(table, parent)) {
        menuParentByTable.set(table, parent);
        submenuTableByCell.set(parent, table);
        return parent;
      }
    }

    // Não inferir o pai pela menor distância: menus próximos podem pertencer
    // a categorias diferentes, especialmente no menu horizontal.
    return null;
  }

  /**
   * Fecha uma tabela de submenu específica e atualiza aria-expanded no botão pai.
   * @param {HTMLTableElement} table
   */
  function closeSubmenu(table) {
    if (!table) return;
    const { menuButton, isMainCell } = SigaaUX.MenuCells;
    const parent = getParentCell(table);
    if (parent && isMainCell(parent)) releaseKeyboardPin(parent);

    // Remover prioridade !important aplicada pela fixação antes de ocultar.
    table.style.removeProperty("display");
    table.style.removeProperty("visibility");
    table.style.display = "none";
    table.style.visibility = "hidden";
    const wrapper = submenuWrapper(table);
    if (wrapper && wrapper !== document.body && wrapper !== document.documentElement) {
      wrapper.style.removeProperty("display");
      wrapper.style.removeProperty("visibility");
      wrapper.style.display = "none";
      wrapper.style.visibility = "hidden";
    }
    if (parent) {
      const button = menuButton(parent);
      if (button) button.setAttribute("aria-expanded", "false");
    }
  }

  /**
   * Fecha todos os submenus abertos.
   */
  function closeAllSubmenus() {
    releaseKeyboardPin();
    document.querySelectorAll('.sigaa-ux-menu-control[aria-expanded="true"]').forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
    const mainTable = document.querySelector("#menu_form_menu_discente_discente_menu > table") ||
                      document.querySelector("#menu_form_menu_discente_discente_menu table");
    const { menuTableSelector } = SigaaUX.MenuCells;
    document.querySelectorAll(menuTableSelector).forEach((tbl) => {
      if (tbl === mainTable) return;
      // Também limpa tabelas atualmente escondidas por um wrapper. Elas podem
      // manter display:table!important de uma fixação anterior do teclado.
      tbl.style.removeProperty("display");
      tbl.style.removeProperty("visibility");
      tbl.style.display = "none";
      tbl.style.visibility = "hidden";
      const wrapper = submenuWrapper(tbl);
      if (wrapper && wrapper !== document.body && wrapper !== document.documentElement) {
        wrapper.style.removeProperty("display");
        wrapper.style.removeProperty("visibility");
        wrapper.style.display = "none";
        wrapper.style.visibility = "hidden";
      }
    });
  }

  /**
   * Abre o submenu de uma célula do menu.
   * @param {HTMLTableCellElement} cell
   * @param {boolean} requireKeyboardFocus
   * @returns {Promise<HTMLTableElement|null>}
   */
  async function openSubmenuNow(cell, requireKeyboardFocus = false) {
    const { isFolderCell, isMainCell, menuButton, visibleCellsInTable } = SigaaUX.MenuCells;
    const { prepareMenu } = SigaaUX.MenuControls;

    if (!cell || !cell.isConnected || !isFolderCell(cell)) return null;
    const button = menuButton(cell);
    const mainTable = document.querySelector("#menu_form_menu_discente_discente_menu > table") ||
                      document.querySelector("#menu_form_menu_discente_discente_menu table");
    const isMain = isMainCell(cell);
    const stillRequested = () => !requireKeyboardFocus ||
      (keyboardPinnedCells.has(cell) && document.activeElement === button);
    if (!stillRequested()) return null;

    // Fecha somente os submenus associados a outras categorias principais.
    // Não tenta adivinhar o proprietário de tabelas sem associação explícita.
    if (isMain) {
      document.querySelectorAll('.sigaa-ux-menu-control[aria-expanded="true"]').forEach((otherButton) => {
        const otherCell = otherButton.closest("td");
        if (!otherCell || otherCell === cell || !isMainCell(otherCell)) return;
        const otherTable = getSubmenuForCell(otherCell);
        if (otherTable) closeSubmenu(otherTable);
        else otherButton.setAttribute("aria-expanded", "false");
      });

      visibleMenuTables().forEach((table) => {
        if (table === mainTable) return;
        const parent = getParentCell(table);
        if (parent && isMainCell(parent) && parent !== cell) closeSubmenu(table);
      });
    }

    const existingTable = getSubmenuForCell(cell);
    if (existingTable) {
      associateSubmenu(existingTable, cell);
      forceSubmenuVisible(existingTable, cell);
      prepareMenu(existingTable);
      return existingTable;
    }

    // Captura o estado depois de fechar os irmãos. O JSCookMenu pode reutilizar
    // uma tabela já existente, por isso a identificação considera também a
    // transição de invisível para visível, não somente a criação de um novo ID.
    const before = new Set(visibleMenuTables());
    dispatchMenuHover(cell);

    const submenu = await waitForSubmenu(cell, before);
    if (!stillRequested()) return null;
    if (!submenu) {
      if (button) button.setAttribute("aria-expanded", "false");
      return null;
    }

    associateSubmenu(submenu, cell);
    forceSubmenuVisible(submenu, cell);
    prepareMenu(submenu);
    return submenu;
  }

  /**
   * Abre um submenu com exclusão mútua para proteger o estado global do JSCookMenu.
   * @param {HTMLTableCellElement} cell
   * @param {boolean} moveFocus
   * @returns {Promise<HTMLTableElement|null>}
   */
  function openSubmenu(cell, moveFocus, options = {}) {
    if (!cell || !cell.isConnected) return Promise.resolve(null);
    const requireKeyboardFocus = options.requireFocus === true;
    const button = SigaaUX.MenuCells.menuButton(cell);
    if (requireKeyboardFocus && (!keyboardPinnedCells.has(cell) || document.activeElement !== button)) {
      return Promise.resolve(null);
    }

    let opening = pendingOpenByCell.get(cell);
    if (!opening) {
      opening = enqueueSubmenuOperation(() => {
        if (requireKeyboardFocus && (!keyboardPinnedCells.has(cell) || document.activeElement !== button)) {
          return null;
        }
        return openSubmenuNow(cell, requireKeyboardFocus);
      });
      pendingOpenByCell.set(cell, opening);
      opening.then(
        () => { if (pendingOpenByCell.get(cell) === opening) pendingOpenByCell.delete(cell); },
        () => { if (pendingOpenByCell.get(cell) === opening) pendingOpenByCell.delete(cell); }
      );
    }

    // Várias fontes podem solicitar a mesma abertura (focusin, Tab, ArrowDown
    // e hover). A abertura é compartilhada, mas qualquer pedido explícito de
    // entrada ainda move o foco após a tabela estar pronta.
    return opening.then((table) => {
      if (!table) return null;
      if (requireKeyboardFocus && (!keyboardPinnedCells.has(cell) || document.activeElement !== button)) return null;
      forceSubmenuVisible(table, cell);
      if (moveFocus && document.activeElement === button) focusFirstSubmenuItem(table);
      return table;
    });
  }

  /**
   * Executa uma leitura completa de submenu sem permitir que outra abertura
   * troque a tabela entre o momento de abrir e o de coletar seus itens.
   * `prepare` pode ajustar temporariamente o container original e retornar
   * uma função de restauração.
   */
  function withSubmenu(cell, prepare, consume) {
    return enqueueSubmenuOperation(async () => {
      let restore = null;
      let submenu = null;
      try {
        if (typeof prepare === "function") restore = await prepare();
        submenu = await openSubmenuNow(cell, false);
        return typeof consume === "function" ? await consume(submenu) : submenu;
      } finally {
        if (submenu) closeSubmenu(submenu);
        if (typeof restore === "function") restore();
      }
    });
  }

  /**
   * Retorna o próximo item lógico do menu na direção dada.
   * @param {HTMLTableCellElement} cell
   * @param {number} direction 1 para próximo, -1 para anterior
   * @returns {HTMLTableCellElement|null}
   */
  function adjacentMenuCell(cell, direction) {
    const { visibleCellsInTable } = SigaaUX.MenuCells;
    const table = cell.closest("table");
    if (!table) return null;
    const items = visibleCellsInTable(table);
    const index = items.indexOf(cell);
    if (index < 0) return null;

    if (direction > 0 && index + 1 < items.length) return items[index + 1];
    if (direction < 0 && index > 0) return items[index - 1];

    if (direction < 0) {
      const parent = getParentCell(table);
      return parent || null;
    }

    const parent = getParentCell(table);
    if (parent) return adjacentMenuCell(parent, 1);
    return null;
  }

  return {
    dispatchMenuHover,
    distanceBetween,
    visibleMenuTables,
    waitForSubmenu,
    focusCell,
    getParentCell,
    closeSubmenu,
    closeAllSubmenus,
    openSubmenu,
    pinSubmenuForKeyboard,
    releaseKeyboardPin,
    getSubmenuForCell,
    withSubmenu,
    adjacentMenuCell
  };
})();
