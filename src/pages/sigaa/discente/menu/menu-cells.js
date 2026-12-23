/* SIGAA UX — Menu Cells
   Identificação e consulta de células do JSCookMenu. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuCells = (() => {
  "use strict";

  /** Seletor CSS para células válidas de menu. */
  const menuCellSelector = [
    'td[class*="ThemeOfficeMainItem"]:not([class*="Left"]):not([class*="Right"]):not([class*="Arrow"]):not([class*="Split"])',
    'td[class*="ThemeOfficeMainFolder"]:not([class*="Left"]):not([class*="Right"]):not([class*="Arrow"]):not([class*="Split"])',
    'td[class*="ThemeOfficeMenuItemText"]',
    'td[class*="ThemeOfficeMenuFolderText"]',
    'td[class*="ThemeOfficeMenuItem"]',
    'td[class*="ThemeOfficeMenuFolder"]',
    'td.sigaa-ux-menu-cell-ready'
  ].join(",");

  /** Seletor CSS para tabelas de menu e submenu. */
  const menuTableSelector = [
    'table[class*="ThemeOfficeMenu"]',
    'table[class*="ThemeOfficeSubMenu"]',
    'table[id^="cmSubMenu"]',
    'div[id^="cmSubMenu"] table',
    '#menu_form_menu_discente_discente_menu table'
  ].join(",");

  /**
   * WeakMap que associa cada tabela de submenu à sua célula-pai.
   * Exportado para uso por MenuHover e MenuKeyboard.
   */
  const menuParentByTable = new WeakMap();

  /**
   * Rótulos canônicos conhecidos de itens de submenu que realmente possuem subpastas
   * no menu acadêmico do SIGAA (normalizados: sem acentos e em minúsculas).
   * Itens fora deste conjunto não exibem chevron '>'.
   */
  const KNOWN_SUBMENU_FOLDERS = new Set([
    // Ensino
    "avaliacao institucional",
    "matricula on-line",
    "solicitacoes de turma de ferias",
    "trancamento de matricula",
    "trancamento de curso",
    "reposicao de avaliacao",
    "producoes academicas",
    "consultas gerais",
    // Pesquisa
    "projeto de pesquisa",
    "plano de trabalho",
    "relatorios de iniciacao cientifica",
    "relatorios parciais",
    "relatorios finais",
    "congresso de iniciacao cientifica",
    // Monitoria
    "meus certificados",
    // Biblioteca
    "emprestimos",
    "disseminacao seletiva da informacao",
    "informacoes ao usuario",
    "reservas de materiais",
    "servicos ao usuario",
    "servicos diretos",
    "servicos agendados",
    "compras de livro",
    // Bolsas
    "cadastro unico",
    "declaracao de bolsista",
    "solicitacao de bolsas",
    // Relações Internacionais
    "mobilidade",
    "editais de mobilidade",
    // Outros
    "ambientes virtuais",
    "comunidades virtuais",
    "coordenacao de curso",
    "necessidades educacionais especificas",
    "producoes intelectuais",
    "psicologia",
    "atendimento medico/odontologico"
  ]);

  /** Varredura dinâmica adicional de scripts caso haja novos submenus declarados */
  try {
    const re = /\[\s*(?:null|'[^']*'|"[^"]*")\s*,\s*['"]([^'"]+)['"]\s*,\s*null\s*,\s*['"][^'"]*['"]\s*,\s*null\s*,\s*\[/g;
    document.querySelectorAll("script").forEach((s) => {
      const text = s.textContent || "";
      if (!text.includes("menu_form_menu_discente_discente_menu")) return;
      let m;
      while ((m = re.exec(text)) !== null) {
        const clean = m[1].replace(/&#\d+;/g, (ent) => String.fromCharCode(parseInt(ent.slice(2, -1), 10)));
        const norm = clean.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        KNOWN_SUBMENU_FOLDERS.add(norm);
      }
    });
  } catch (_) {}

  /**
   * Retorna todas as TDs válidas de menu dentro do escopo dado.
   * @param {Element|Document} [scope=document]
   * @returns {HTMLTableCellElement[]}
   */
  function menuCells(scope = document) {
    const allTds = Array.from(scope.querySelectorAll("td"));
    return allTds.filter((td) => {
      const cls = td.className || "";
      if (/Left|Right|Arrow|Split/i.test(cls)) return false;
      const isMenu = Boolean(
        td.closest("#menu_form_menu_discente_discente_menu") ||
        td.closest('table[class*="ThemeOffice"]') ||
        td.closest('div[id^="cmSubMenu"]') ||
        td.closest('table[id^="cmSubMenu"]') ||
        td.closest("#menu-dropdown")
      );
      if (!isMenu) return false;
      const txt = (td.textContent || "").trim();
      return txt.length > 0;
    });
  }

  /**
   * Detecta se uma célula é uma pasta (tem submenu).
   * @param {HTMLTableCellElement} cell
   * @returns {boolean}
   */
  function isFolderCell(cell) {
    if (!cell) return false;
    // Barra principal sempre é pasta (abre o primeiro nível de submenu)
    if (isMainCell(cell)) return true;

    // Normaliza rótulo de texto da célula
    const rawLabel = (cell.textContent || "").trim();
    const norm = rawLabel
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    // 1. Verificação contra conjunto canônico de opções que possuem submenus
    if (KNOWN_SUBMENU_FOLDERS.has(norm)) return true;

    // 2. Se a linha contiver imagem nativa explícita de seta de expansão (arrow.gif/png)
    const row = cell.closest("tr");
    if (row) {
      const arrowImg = row.querySelector('img[src*="arrow" i], img[alt*="arrow" i]');
      if (arrowImg) return true;
    }

    // Por padrão, qualquer item em submenu sem subopções filhas é folha (sem '>')
    return false;
  }

  /**
   * Detecta se uma célula pertence à barra principal.
   * @param {HTMLTableCellElement} cell
   * @returns {boolean}
   */
  function isMainCell(cell) {
    if (!cell) return false;
    if (/Main/i.test(cell.className || "")) return true;
    const mainTable = document.querySelector("#menu_form_menu_discente_discente_menu > table");
    if (mainTable && cell.closest("table") === mainTable) return true;
    return false;
  }

  /**
   * Retorna células visíveis dentro de uma tabela, preparando o menu se necessário.
   * Chama prepareMenu do MenuControls para o escopo da tabela.
   * @param {HTMLTableElement} table
   * @returns {HTMLTableCellElement[]}
   */
  function visibleCellsInTable(table) {
    if (!table) return [];
    if (window.SigaaUX && window.SigaaUX.MenuControls) {
      window.SigaaUX.MenuControls.prepareMenu(table);
    }
    return Array.from(table.querySelectorAll("td")).filter((td) => {
      return td.closest("table") === table &&
             Boolean(td.querySelector(":scope > .sigaa-ux-menu-control")) &&
             SigaaUX.DOM.isVisible(td);
    });
  }

  /**
   * Retorna células da barra principal do menu.
   * @returns {HTMLTableCellElement[]}
   */
  function mainBarCells() {
    const mainTable = document.querySelector("#menu_form_menu_discente_discente_menu > table");
    if (mainTable) {
      return Array.from(mainTable.querySelectorAll("td")).filter((td) => {
        const cls = td.className || "";
        if (/Left|Right|Arrow|Split/i.test(cls)) return false;
        return Boolean(td.querySelector(":scope > .sigaa-ux-menu-control")) && SigaaUX.DOM.isVisible(td);
      });
    }
    const mainContainer = document.querySelector("#menu_form_menu_discente_discente_menu");
    if (!mainContainer) return [];
    return Array.from(mainContainer.querySelectorAll("td[class*='Main']")).filter((td) => {
      const cls = td.className || "";
      if (/Left|Right|Arrow|Split/i.test(cls)) return false;
      return Boolean(td.querySelector(":scope > .sigaa-ux-menu-control")) && SigaaUX.DOM.isVisible(td);
    });
  }

  /**
   * Retorna o botão `.sigaa-ux-menu-control` dentro da célula.
   * @param {HTMLTableCellElement} cell
   * @returns {HTMLButtonElement|null}
   */
  function menuButton(cell) {
    return cell && cell.querySelector(":scope > .sigaa-ux-menu-control");
  }

  return {
    menuCellSelector,
    menuTableSelector,
    menuParentByTable,
    menuCells,
    isFolderCell,
    isMainCell,
    visibleCellsInTable,
    mainBarCells,
    menuButton
  };
})();
