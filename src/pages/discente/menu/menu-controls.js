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

    // 1. Categorias principais (barra superior)
    if (/^ensino\b/.test(text)) return "graduation";
    if (/^pesquisa\b/.test(text)) return "flask";
    if (/^extensao\b/.test(text)) return "users";
    if (/^monitoria\b/.test(text)) return "bookOpen";
    if (/^acoes associadas\b/.test(text)) return "layers";
    if (/^biblioteca\b/.test(text)) return "books";
    if (/^bolsas\b/.test(text)) return "award";
    if (/^estagio\b/.test(text)) return "briefcase";
    if (/^relacoes internacionais\b/.test(text)) return "globe";
    if (/^outros\b/.test(text)) return "app";
    if (src.includes("ensino_menu")) return "graduation";
    if (src.includes("pesquisa_menu")) return "flask";
    if (src.includes("extensao_menu")) return "users";
    if (src.includes("monitoria_menu")) return "bookOpen";
    if (src.includes("associado_menu")) return "layers";
    if (src.includes("biblioteca_menu")) return "books";
    if (src.includes("bolsas.png")) return "award";
    if (src.includes("estagio_menu")) return "briefcase";
    if (src.includes("mobilidade.png")) return "globe";
    if (src.includes("outros.png")) return "app";

    // 2. Itens específicos (submenus e sub-submenus — evita repetições entre irmãos)
    if (/senha.*celular|acesso por celular/.test(text)) return "smartphone";
    if (/alterar senha|criar senha|senha/.test(text)) return "key";
    if (/validar e-?mail|e-?mail/.test(text)) return "mailOpen";
    if (/mensagem|caixa postal|cx\. postal|contato|comunicacao/.test(text)) return "mail";
    if (/avisar ausencia|ausencia/.test(text)) return "bell";
    if (/ouvidoria/.test(text)) return "megaphone";
    if (/necessidades educacionais|acessibilidade/.test(text)) return "accessibility";
    if (/psicologia/.test(text)) return "brain";
    if (/medico|odontologico|saude/.test(text)) return "stethoscope";
    if (/atendimento/.test(text)) return "heart";
    if (/coordenacao de curso|repositorio institucional|unidade/.test(text)) return "building";
    if (/ambientes virtuais/.test(text)) return "monitor";
    if (/comunidade virtual/.test(text)) return "network";
    if (/producoes intelectuais/.test(text)) return "lightbulb";
    if (/assinatura|sipac|termos de autorizacao/.test(text)) return "fileSignature";
    if (/carga horaria|indices|relatorio/.test(text)) return "chart";

    // Biblioteca & Empréstimos
    if (/cadastrar para utilizar|cadastro unico/.test(text)) return "userPlus";
    if (/pesquisar artigo/.test(text)) return "fileText";
    if (/pesquisar|consultar|buscar|busca/.test(text)) return "research";
    if (/renovar|renovacao/.test(text)) return "refresh";
    if (/entre bibliotecas/.test(text)) return "send";
    if (/historico/.test(text)) return "history";
    if (/emprestimo/.test(text)) return "swap";
    if (/disseminacao seletiva/.test(text)) return "bell";
    if (/perfil de interesse|reserva/.test(text)) return "bookmark";
    if (/quitacao|verificar minha situacao/.test(text)) return "fileCheck";
    if (/politica/.test(text)) return "shield";
    if (/vinculo/.test(text)) return "link";
    if (/informacoes ao usuario/.test(text)) return "info";
    if (/normalizacao|catalogacao/.test(text)) return "stamp";
    if (/orientacao|ajuda/.test(text)) return "helpCircle";
    if (/servicos ao usuario/.test(text)) return "settings";
    if (/compras de livro|compra/.test(text)) return "shoppingBag";

    // Bolsas, SAE & Estágio
    if (/desbloqueio.*ru|restaurante/.test(text)) return "utensils";
    if (/nao acumulo|declaracao|atestado|comprovante/.test(text)) return "fileCheck";
    if (/bolsa auxilio|auxilio financeiro|pagamento/.test(text)) return "wallet";
    if (/certificado|diploma/.test(text)) return "award";
    if (/convenio/.test(text)) return "fileSignature";
    if (/oferta/.test(text)) return "briefcase";

    // Ensino & Matrícula
    if (/trancamento/.test(text)) return "calendarX";
    if (/ferias/.test(text)) return "sun";
    if (/reposicao/.test(text)) return "refresh";
    if (/notas|boletim|avaliacao/.test(text)) return "clipboardCheck";
    if (/plano de matricula|realizar matricula|matricula/.test(text)) return "plus";
    if (/turmas analisadas|listar|lista/.test(text)) return "list";
    if (/estruturas curriculares/.test(text)) return "layers";
    if (/componentes curriculares/.test(text)) return "book";
    if (/calendario|agendamento/.test(text)) return "calendar";
    if (/ensino individual|dados pessoais|dados do discente|discente|usuario/.test(text)) return "idCard";
    if (/atividades autonomas|atividade/.test(text)) return "sparkles";

    // Mobilidade, Cursos/Eventos, Planos & Projetos
    if (/edital/.test(text)) return "megaphone";
    if (/mobilidade|internacional/.test(text)) return "compass";
    if (/curso|evento|inscricao/.test(text)) return "ticket";
    if (/plano de trabalho|solicitacao|solicitar|acompanhar/.test(text)) return "clipboard";
    if (/participo|membro/.test(text)) return "users";
    if (/projeto|turma/.test(text)) return "folder";
    if (/biblioteca|acervo|livro/.test(text)) return "library";
    if (/monitoria|monitor/.test(text)) return "monitor";
    if (/prazo|horario/.test(text)) return "clock";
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
