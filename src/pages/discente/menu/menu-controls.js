/* SIGAA UX — Menu Controls
   Criação e enriquecimento dos botões de navegação do menu. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MenuControls = (() => {
  "use strict";

  /** Contador para IDs únicos de submenus. */
  let submenuId = 0;

  /**
   * Normaliza um rótulo de texto para comparação (remove acentos, lowercase).
   * @param {string} value
   * @returns {string}
   */
  function normalizedMenuLabel(value) {
    return (value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  /**
   * Retorna a chave de ícone para um rótulo/imagem de menu.
   * Usa SigaaUX.Icons.paths para confirmar a existência das chaves.
   * @param {string} label
   * @param {string} [imageSource=""]
   * @returns {string}
   */
  function menuIconFor(label, imageSource = "") {
    const text = normalizedMenuLabel(label);
    const src = (imageSource || "").toLowerCase();
    if (/^ensino\b/.test(text)) return "book";
    if (/^pesquisa\b/.test(text)) return "research";
    if (/^extensao\b/.test(text)) return "sparkles";
    if (/^monitoria\b/.test(text)) return "monitor";
    if (/^acoes associadas\b/.test(text)) return "network";
    if (/^biblioteca\b/.test(text)) return "library";
    if (/^bolsas\b/.test(text)) return "shield";
    if (/^estagio\b/.test(text)) return "briefcase";
    if (/^relacoes internacionais\b/.test(text)) return "globe";
    if (/^outros\b/.test(text)) return "more";
    if (src.includes("ensino_menu")) return "book";
    if (src.includes("pesquisa_menu")) return "research";
    if (src.includes("extensao_menu")) return "sparkles";
    if (src.includes("monitoria_menu")) return "monitor";
    if (src.includes("associado_menu")) return "network";
    if (src.includes("biblioteca_menu")) return "library";
    if (src.includes("bolsas.png")) return "shield";
    if (src.includes("estagio_menu")) return "briefcase";
    if (src.includes("mobilidade.png")) return "globe";
    if (src.includes("outros.png")) return "more";
    if (/ensino|nota|historico|matricula|trancamento|turma|calendario|ferias/.test(text)) return "calendar";
    if (/pesquis|consultar|buscar|busca|resultado|indice/.test(text)) return "research";
    if (/extensao|atividade|campo|acao/.test(text)) return "sparkles";
    if (/monitoria|monitor/.test(text)) return "monitor";
    if (/projeto|plano de trabalho|producao|trabalho/.test(text)) return "book";
    if (/biblioteca|acervo|livro|emprestimo|reserva|normalizacao/.test(text)) return "library";
    if (/bolsa|auxilio|financeiro|pagamento/.test(text)) return "wallet";
    if (/estagio/.test(text)) return "briefcase";
    if (/mobilidade|internacional/.test(text)) return "globe";
    if (/declaracao|documento|diploma|atestado|comprovante|certificado|termo/.test(text)) return "fileCheck";
    if (/relatorio|avaliacao|indices/.test(text)) return "chart";
    if (/inscricao|solicitacao|solicitar|acompanhar|procedimento/.test(text)) return "clipboard";
    if (/usuario|discente|aluno|docente|membro|pessoal/.test(text)) return "user";
    if (/mensagem|email|contato|comunicacao/.test(text)) return "mail";
    if (/comunidade|forum|ambiente virtual/.test(text)) return "network";
    if (/medico|odontologico|psicologia|saude|atendimento/.test(text)) return "heart";
    if (/presenca|entrevista|prazo|horario/.test(text)) return "clock";
    if (/curso|colagio|graduacao|universidade/.test(text)) return "graduation";
    if (/outros|mais opcoes/.test(text)) return "more";
    return "file";
  }

  /**
   * Cria e injeta o botão `.sigaa-ux-menu-control` em uma célula de menu.
   * Idempotente: atualiza estados se já existe ou cria novo botão.
   * @param {HTMLTableCellElement} cell
   */
  function prepareMenuControl(cell) {
    const { isFolderCell, isMainCell, menuButton } = SigaaUX.MenuCells;
    const { makeSvg } = SigaaUX.Icons;

    const existingButton = cell.querySelector(":scope > .sigaa-ux-menu-control");
    if (existingButton) {
      cell.classList.remove("sigaa-ux-menu-cell-folder", "sigaa-ux-menu-cell-item");
      const folder = isFolderCell(cell);
      const isMain = isMainCell(cell);
      if (!folder || isMain) {
        existingButton.removeAttribute("aria-haspopup");
        existingButton.removeAttribute("aria-expanded");
        const caret = existingButton.querySelector(".sigaa-ux-menu-caret");
        if (caret) caret.remove();
        cell.classList.add("sigaa-ux-menu-cell-item");
      } else {
        cell.classList.add("sigaa-ux-menu-cell-folder");
      }
      return;
    }

    const label = (cell.textContent || "").replace(/\s+/g, " ").trim();
    if (!label) return;

    const row = cell.closest("tr");
    const leftCell = cell.previousElementSibling && /Left/i.test(cell.previousElementSibling.className || "")
      ? cell.previousElementSibling
      : (row ? row.querySelector('td[class*="Left"]') : null);
    const rightCell = row ? row.querySelector('td[class*="Right"], td[class*="Arrow"]') : null;
    const sourceImage = cell.querySelector("img") || (leftCell && leftCell.querySelector("img"));
    const key = menuIconFor(label, sourceImage && sourceImage.getAttribute("src"));
    const folder = isFolderCell(cell);
    const isMain = isMainCell(cell);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "sigaa-ux-menu-control";
    button.setAttribute("aria-label", label);
    button.tabIndex = 0;

    const iconWrap = document.createElement("span");
    iconWrap.className = "sigaa-ux-menu-icon-wrap";
    iconWrap.appendChild(makeSvg(key, "sigaa-ux-menu-svg-icon"));

    const text = document.createElement("span");
    text.className = "sigaa-ux-menu-label";
    text.textContent = label;

    button.append(iconWrap, text);
    if (folder) {
      button.setAttribute("aria-haspopup", "true");
      button.setAttribute("aria-expanded", "false");
      if (!isMain) {
        button.appendChild(makeSvg("chevron", "sigaa-ux-menu-caret"));
      }
      cell.classList.add("sigaa-ux-menu-cell-folder");
    } else {
      cell.classList.add("sigaa-ux-menu-cell-item");
    }

    // Remove imagens antigas para dar lugar ao SVG vetorial
    if (leftCell) leftCell.querySelectorAll("img").forEach((image) => image.remove());
    if (rightCell) rightCell.querySelectorAll("img").forEach((image) => image.remove());
    cell.replaceChildren(button);
    cell.classList.add("sigaa-ux-menu-cell-ready");

    button.addEventListener("click", (event) => {
      if (!isFolderCell(cell)) return; // Folhas deixam o click borbulhar até o handler JSF original.
      event.preventDefault();
      if (button.getAttribute("aria-expanded") === "true") {
        const submenu = SigaaUX.MenuHover.getSubmenuForCell(cell);
        if (submenu) SigaaUX.MenuHover.closeSubmenu(submenu);
        else button.setAttribute("aria-expanded", "false");
        return;
      }
      SigaaUX.MenuHover.openSubmenu(cell, event.detail === 0);
    });

    // Hover de ponteiro abre pelo resolvedor serializado. A abertura associada
    // ao foco por Tab é coordenada pelo módulo MenuKeyboard.
    button.addEventListener("mouseenter", () => {
      SigaaUX.MenuHover.openSubmenu(cell, false);
    });
  }

  /**
   * Aplica `prepareMenuControl` em todas as células de menu dentro do escopo.
   * Remove imagens de células auxiliares (Left/Right/Arrow) e adiciona aria-label nas tabelas.
   * @param {Element|Document} [scope=document]
   */
  function prepareMenu(scope = document) {
    const { menuCells, menuTableSelector } = SigaaUX.MenuCells;
    menuCells(scope).forEach(prepareMenuControl);
    (scope === document ? document : scope).querySelectorAll(
      'td[class*="Left"], td[class*="Right"], td[class*="Arrow"], span[class*="Left"], span[class*="Right"]'
    ).forEach((cell) => cell.querySelectorAll("img").forEach((image) => image.remove()));

    (scope === document ? document : scope).querySelectorAll(menuTableSelector).forEach((table) => {
      table.setAttribute("aria-label", "Opções da navegação acadêmica");
    });
  }

  return {
    submenuIdRef: () => ++submenuId,
    normalizedMenuLabel,
    menuIconFor,
    prepareMenuControl,
    prepareMenu
  };
})();
