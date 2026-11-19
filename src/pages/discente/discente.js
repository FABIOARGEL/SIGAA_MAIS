/* SIGAA UX — Portal do Discente
   Orquestrador: inicializa cabeçalho, painel de usuário e navegação acadêmica.
   A lógica de menu está em src/pages/discente/menu/. */

(() => {
  "use strict";

  // ── Verificação de contexto ───────────────────────────────────────────────
  // Algumas navegações mantêm a URL do Portal do Discente enquanto o DOM
  // já exibe a Turma Virtual. Nesse caso, o módulo do portal não deve
  // revelar #painel-usuario nem aplicar seu layout sobre o Ambiente da Disciplina.
  const hasAvaStructure = Boolean(
    document.querySelector("#baseLayout") &&
    document.querySelector("#formMenu #barraEsquerda") &&
    document.querySelector("#barraDireita") &&
    document.querySelector("#conteudo #formAva") &&
    (document.querySelector("#menuTurmaVirtual") ||
      document.querySelector("#formAcoesTurma") ||
      document.querySelector("#painelDadosUsuario"))
  );
  const isAvaRoute = window.location.pathname.includes("/ava/");
  const isDiscentePortal = !isAvaRoute && !hasAvaStructure && (
    window.location.pathname.includes("/portais/discente/") ||
    window.location.pathname.includes("/verPortalDiscente.do") ||
    document.querySelector("#portal-docente") !== null
  );
  if (!isDiscentePortal) return;

  // Guarda de execução única
  if (!document.body || document.body.classList.contains("sigaa-ux-discente-active")) return;

  document.body.classList.add("sigaa-ux-discente-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // ── Viewport responsivo ───────────────────────────────────────────────────
  // A página original não declara meta viewport; sem ela, navegadores móveis
  // usam layout amplo e ignoram breakpoints.
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";

  // ── 1. Cabeçalho institucional ────────────────────────────────────────────
  // Mantém os elementos e links originais; acrescenta marca visual e semântica.
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title    = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário ──────────────────────────────────────────────────
  // Identificação do estudante e ações rápidas com ícones do namespace Icons.
  const userPanel = safeQuery("#painel-usuario");
  if (userPanel) userPanel.classList.add("sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    const name     = userInfo.querySelector(".usuario");
    const unit     = userInfo.querySelector(".unidade");
    const semester = userInfo.querySelector(".periodo-atual");
    if (name)     name.classList.add("sigaa-ux-user-name");
    if (unit)     unit.classList.add("sigaa-ux-user-unit");
    if (semester) semester.classList.add("sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");

      // Mapeamento de rótulo → chave de ícone (SigaaUX.Icons)
      const quickIcons = {
        "módulos":        "app",
        "cx. postal":     "mail",
        "abrir chamado":  "clipboard",
        "menu discente":  "graduation",
        "alterar senha":  "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (link) {
          link.classList.add("sigaa-ux-user-action-link");
          const label      = (link.textContent || "").replace(/\s+/g, " ").trim();
          const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
          if (!link.querySelector(".sigaa-ux-user-action-icon")) {
            link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
          }
          link.setAttribute("aria-label", label);
        }
      });
    }
  }

  // ── 3. Navegação acadêmica ────────────────────────────────────────────────
  // Os módulos de menu (MenuControls, MenuKeyboard, MenuObserver) estão
  // carregados antes deste arquivo; aqui apenas os ativamos.
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");

    SigaaUX.MenuControls.prepareMenu(document);
    SigaaUX.MenuKeyboard.initKeyboard();
    SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Regiões de conteúdo ────────────────────────────────────────────────
  const profile = safeQuery("#perfil-docente");
  const main    = safeQuery("#main-docente");
  const footer  = safeQuery("#rodape");
  addClass(profile, "sigaa-ux-profile-region");
  addClass(main,    "sigaa-ux-main-region");
  addClass(footer,  "sigaa-ux-discente-footer");

  // ── 5. Área principal — enriquecimento semântico das seções ─────────
  if (main && !main.classList.contains("sigaa-ux-main-enriched")) {
    main.classList.add("sigaa-ux-main-enriched");

    // Notícias / avisos
    var noticias = main.querySelector("#noticias-portal") || document.querySelector("#noticias-portal");
    if (noticias) {
      noticias.classList.add("sigaa-ux-panel", "sigaa-ux-news-panel");
      // Acessibilidade: region label + live region para screen readers
      noticias.setAttribute("role", "region");
      noticias.setAttribute("aria-label", "Últimas Notícias");
      noticias.setAttribute("aria-live", "polite");
      noticias.setAttribute("aria-atomic", "false");

      var transformNewsHeader = function() {
        var header = noticias.querySelector(".sigaa-ux-news-header");
        if (!header) {
          header = document.createElement("div");
          header.className = "sigaa-ux-news-header";
          header.setAttribute("role", "toolbar");
          header.setAttribute("aria-label", "Controles de notícias");

          var title = document.createElement("span");
          title.className = "sigaa-ux-news-title";
          title.textContent = "ÚLTIMAS NOTÍCIAS";

          var controlsWrap = document.createElement("div");
          controlsWrap.className = "sigaa-ux-news-controls-wrap";

          header.appendChild(title);
          header.appendChild(controlsWrap);
          noticias.prepend(header);
        }

        var controlsWrap = header.querySelector(".sigaa-ux-news-controls-wrap");
        if (controlsWrap && !controlsWrap.querySelector(".sigaa-ux-news-btn-group")) {
          var btnGroup = document.createElement("div");
          btnGroup.className = "sigaa-ux-news-btn-group";

          var getImg = function(pattern, fnName) {
            return document.querySelector('#controls img[src*="' + pattern + '"]') ||
                   document.querySelector('#controls img[onclick*="' + fnName + '"]') ||
                   document.querySelector('img[src*="' + pattern + '"]') ||
                   document.querySelector('img[onclick*="' + fnName + '"]');
          };

          // 1. Anterior (<)
          var btnPrev = document.createElement("button");
          btnPrev.type = "button";
          btnPrev.className = "sigaa-ux-rotator-btn sigaa-ux-news-ctrl-btn sigaa-ux-news-btn-prev";
          btnPrev.setAttribute("title", "Notícia anterior");
          btnPrev.setAttribute("aria-label", "Notícia anterior");
          btnPrev.appendChild(SigaaUX.Icons.makeSvg("chevronLeft"));
          btnPrev.addEventListener("click", function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.previousEl === "function") {
              try { window.previousEl(); return; } catch(err) {}
            }
            var img = getImg("flash_volta", "previousEl");
            if (img) img.click();
          });

          // 2. Pausar (||)
          var btnPause = document.createElement("button");
          btnPause.type = "button";
          btnPause.className = "sigaa-ux-rotator-btn sigaa-ux-news-ctrl-btn sigaa-ux-news-btn-pause";
          btnPause.setAttribute("title", "Pausar / Continuar notícias");
          btnPause.setAttribute("aria-label", "Pausar notícias");
          btnPause.appendChild(SigaaUX.Icons.makeSvg("pause"));
          btnPause.addEventListener("click", function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.pauseEl === "function") {
              try { window.pauseEl(); } catch(err) {}
            } else {
              var img = getImg("flash_pause", "pauseEl");
              if (img) img.click();
            }

            btnPause.innerHTML = "";
            if (btnPause.dataset.isPaused === "true") {
              btnPause.dataset.isPaused = "false";
              btnPause.appendChild(SigaaUX.Icons.makeSvg("pause"));
              btnPause.setAttribute("title", "Pausar notícias");
            } else {
              btnPause.dataset.isPaused = "true";
              btnPause.appendChild(SigaaUX.Icons.makeSvg("play"));
              btnPause.setAttribute("title", "Continuar notícias");
            }
          });

          // 3. Próxima (>)
          var btnNext = document.createElement("button");
          btnNext.type = "button";
          btnNext.className = "sigaa-ux-rotator-btn sigaa-ux-news-ctrl-btn sigaa-ux-news-btn-next";
          btnNext.setAttribute("title", "Próxima notícia");
          btnNext.setAttribute("aria-label", "Próxima notícia");
          btnNext.appendChild(SigaaUX.Icons.makeSvg("chevronRight"));
          btnNext.addEventListener("click", function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.nextEl === "function") {
              try { window.nextEl(); return; } catch(err) {}
            }
            var img = getImg("flash_vai", "nextEl");
            if (img) img.click();
          });

          // 4. Todas
          var btnAll = document.createElement("button");
          btnAll.type = "button";
          btnAll.className = "sigaa-ux-rotator-btn sigaa-ux-news-ctrl-btn sigaa-ux-news-btn-all";
          btnAll.setAttribute("title", "Ver todas as notícias");
          btnAll.setAttribute("aria-label", "Ver todas as notícias");
          btnAll.textContent = "Todas";
          btnAll.addEventListener("click", function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.lerTudo === "function") {
              try { window.lerTudo(); return; } catch(err) {}
            }
            var img = getImg("vermais", "lerTudo");
            if (img) img.click();
          });

          btnGroup.appendChild(btnPrev);
          btnGroup.appendChild(btnPause);
          btnGroup.appendChild(btnNext);
          btnGroup.appendChild(btnAll);

          controlsWrap.appendChild(btnGroup);
        }

        var nativeControls = document.querySelector("#controls");
        if (nativeControls) {
          nativeControls.style.setProperty("display", "none", "important");
          nativeControls.setAttribute("aria-hidden", "true");
        }
      };

      transformNewsHeader();
      setTimeout(transformNewsHeader, 50);
      setTimeout(transformNewsHeader, 150);
      setTimeout(transformNewsHeader, 300);
      setTimeout(transformNewsHeader, 600);
      setTimeout(transformNewsHeader, 1200);
      setTimeout(transformNewsHeader, 2500);

      var newsObs = new MutationObserver(transformNewsHeader);
      newsObs.observe(noticias, { childList: true, subtree: true });
      newsObs.observe(document.body, { childList: true, subtree: true });
    }

    // Turmas do semestre
    var turmas = main.querySelector("#turmas-portal");
    if (turmas) {
      turmas.classList.add("sigaa-ux-panel", "sigaa-ux-turmas-panel");
      turmas.querySelectorAll("table").forEach(function(t) { t.classList.add("sigaa-ux-table"); });
      var rotator = turmas.querySelector(".rotator") || turmas.querySelector("#atualizacoes-turma");
      if (rotator) rotator.classList.add("sigaa-ux-updates-rotator");

      // Controles do rotator de turmas: exatamente 3 botões: [ < ] [ Parar ] [ > ]
      var prevBtn = turmas.querySelector("a.rotator-prev");
      if (prevBtn) {
        prevBtn.textContent = "";
        prevBtn.setAttribute("aria-label", "Atualização anterior");
        prevBtn.setAttribute("title", "Atualização anterior");
        prevBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-prev rotator-prev";
        prevBtn.appendChild(SigaaUX.Icons.makeSvg("chevronLeft"));
      }

      var pauseBtn = turmas.querySelector("a.rotator-pause");
      if (pauseBtn) {
        pauseBtn.textContent = "Parar";
        pauseBtn.setAttribute("aria-label", "Pausar atualizações");
        pauseBtn.setAttribute("title", "Pausar atualizações");
        pauseBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-pause rotator-pause";
      }

      var continueBtn = turmas.querySelector("a.rotator-continue");
      if (continueBtn) {
        continueBtn.textContent = "Continuar";
        continueBtn.setAttribute("aria-label", "Continuar atualizações");
        continueBtn.setAttribute("title", "Continuar atualizações");
        continueBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-continue rotator-continue";
      }

      var nextBtn = turmas.querySelector("a.rotator-next");
      if (nextBtn) {
        nextBtn.textContent = "";
        nextBtn.setAttribute("aria-label", "Próxima atualização");
        nextBtn.setAttribute("title", "Próxima atualização");
        nextBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-next rotator-next";
        nextBtn.appendChild(SigaaUX.Icons.makeSvg("chevronRight"));
      }

      var verTurmasBtn = turmas.querySelector("a[href*='turmas.jsf']");
      if (verTurmasBtn && !verTurmasBtn.classList.contains("sigaa-ux-btn")) {
        verTurmasBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-btn-turmas-anteriores");
        if (!verTurmasBtn.querySelector(".sigaa-ux-btn-icon")) {
          verTurmasBtn.prepend(SigaaUX.Icons.makeIcon("history", "sigaa-ux-btn-icon"));
        }
      }
    }

    // Comunidades virtuais
    var participantes = main.querySelector("#participantes");
    if (participantes) participantes.classList.add("sigaa-ux-panel", "sigaa-ux-comunidades-panel");

    // Minhas atividades
    var avaliacao = main.querySelector("#avaliacao-portal");
    if (avaliacao) {
      avaliacao.classList.add("sigaa-ux-panel", "sigaa-ux-atividades-panel");
      avaliacao.querySelectorAll("table").forEach(function(t) { t.classList.add("sigaa-ux-table"); });
    }

    // Fórum do curso
    var forum = main.querySelector("#forum-portal");
    if (forum) {
      forum.classList.add("sigaa-ux-panel", "sigaa-ux-forum-panel");
      forum.querySelectorAll("table").forEach(function(t) { t.classList.add("sigaa-ux-table"); });

      // Botões de ação do fórum com SVG
      var novoTopico = forum.querySelector("a[id*='novoTopicoForum'], a[onclick*='novoTopicoForum']");
      if (novoTopico && !novoTopico.classList.contains("sigaa-ux-btn")) {
        novoTopico.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary", "sigaa-ux-btn-forum-novo");
        if (!novoTopico.querySelector(".sigaa-ux-btn-icon")) {
          novoTopico.prepend(SigaaUX.Icons.makeIcon("plus", "sigaa-ux-btn-icon"));
        }
      }

      var listarTopicos = forum.querySelector("a[id*='listarTopicosForum'], a[onclick*='listarTopicosForum']");
      if (listarTopicos && !listarTopicos.classList.contains("sigaa-ux-btn")) {
        listarTopicos.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-btn-forum-listar");
        if (!listarTopicos.querySelector(".sigaa-ux-btn-icon")) {
          listarTopicos.prepend(SigaaUX.Icons.makeIcon("list", "sigaa-ux-btn-icon"));
        }
      }

      var centerEl = forum.querySelector("center");
      if (centerEl) centerEl.classList.add("sigaa-ux-forum-actions");
    }

    // Cabeçalhos de seção
    main.querySelectorAll(".simple-panel h4, .sigaa-ux-panel h4").forEach(function(h) {
      h.classList.add("sigaa-ux-panel-heading");
    });
  }

  // ── 6. Barra lateral — Perfil do estudante (#perfil-docente) ──────────────
  if (profile && !profile.classList.contains("sigaa-ux-profile-enriched")) {
    profile.classList.add("sigaa-ux-profile-enriched");

    // 1. Dados Pessoais (Avatar + Links de Ação)
    var pessoal = profile.querySelector(".pessoal-docente");
    if (pessoal) {
      pessoal.classList.add("sigaa-ux-panel", "sigaa-ux-profile-card");

      var fotoImg = pessoal.querySelector(".foto img");
      if (fotoImg) {
        fotoImg.classList.add("sigaa-ux-profile-avatar");
        fotoImg.removeAttribute("style");
      }

      var profileLinks = pessoal.querySelectorAll("ul li a");
      profileLinks.forEach(function(link) {
        link.classList.add("sigaa-ux-profile-link");
        var text = (link.textContent || "").trim().toLowerCase();
        if (!link.querySelector(".sigaa-ux-profile-link-icon")) {
          var iconKey = "file";
          if (text.indexOf("mensagens") !== -1 || text.indexOf("postal") !== -1) {
            iconKey = "mail";
          } else if (text.indexOf("foto") !== -1 || text.indexOf("perfil") !== -1) {
            iconKey = "user";
          } else if (text.indexOf("dados") !== -1) {
            iconKey = "clipboard";
          }
          link.prepend(SigaaUX.Icons.makeIcon(iconKey, "sigaa-ux-profile-link-icon"));
        }
      });
    }

    // 2. Bio / Descrição acadêmica
    var infoDocente = profile.querySelector(".info-docente");
    if (infoDocente) {
      infoDocente.classList.add("sigaa-ux-panel", "sigaa-ux-profile-bio");
      var nomeSpan = infoDocente.querySelector(".nome");
      if (nomeSpan) {
        nomeSpan.classList.add("sigaa-ux-profile-name");
      }
    }

    // 3. Atalhos e Banners rápidos (#form_links)
    var formLinks = profile.querySelector("#form_links");
    if (formLinks) {
      formLinks.classList.add("sigaa-ux-panel", "sigaa-ux-quicklinks-panel");
      var agendaLinks = formLinks.querySelector("#agenda-docente");
      if (agendaLinks) {
        agendaLinks.classList.add("sigaa-ux-quicklinks-grid");
        agendaLinks.removeAttribute("style");

        // Remove nós de texto (como &nbsp;) para a grade 2x2 preencher sem vazios à direita
        Array.from(agendaLinks.childNodes).forEach(function(node) {
          if (node.nodeType === 3 && (!node.textContent || !node.textContent.trim())) {
            node.remove();
          }
        });

        agendaLinks.querySelectorAll("input[type='image'], a").forEach(function(item) {
          item.classList.add("sigaa-ux-quicklink-item");
          var img = item.querySelector("img");
          if (img) img.removeAttribute("style");
        });
      }
    }

    // 4. Links Regulamentares (Regulamento de Cursos e Calendário)
    var regLinks = profile.querySelectorAll("p a[href*='regulamento'], p a[href*='calendario'], p a[href*='proen']");
    regLinks.forEach(function(link) {
      var pParent = link.closest("p");
      if (pParent) {
        pParent.classList.add("sigaa-ux-regulatory-p");
        pParent.removeAttribute("style");
      }
      link.classList.add("sigaa-ux-regulatory-link");
      if (!link.querySelector(".sigaa-ux-regulatory-icon")) {
        var isCal = link.href.indexOf("calendario") !== -1 || link.textContent.toLowerCase().indexOf("calendário") !== -1;
        link.prepend(SigaaUX.Icons.makeIcon(isCal ? "calendar" : "fileText", "sigaa-ux-regulatory-icon"));
      }
    });

    // 5. Dados Institucionais (#agenda-docente)
    var allAgenda = profile.querySelectorAll("#agenda-docente");
    var instAgenda = null;
    allAgenda.forEach(function(ag) {
      if (!ag.closest("#form_links")) instAgenda = ag;
    });

    if (instAgenda) {
      instAgenda.classList.add("sigaa-ux-panel", "sigaa-ux-institutional-panel");

      var h4 = instAgenda.querySelector("h4");
      if (h4) {
        h4.classList.add("sigaa-ux-panel-heading");
        if (!h4.querySelector(".sigaa-ux-heading-icon")) {
          h4.prepend(SigaaUX.Icons.makeIcon("graduation", "sigaa-ux-heading-icon"));
        }
      }

      // Badge de status "ATIVO"
      instAgenda.querySelectorAll("td").forEach(function(td) {
        var text = (td.textContent || "").trim();
        if (text === "ATIVO") {
          td.innerHTML = '<span class="sigaa-ux-status-badge sigaa-ux-status-active">ATIVO</span>';
        }
      });

      // Detalhar Índices Acadêmicos
      var detalharBtn = instAgenda.querySelector("a[id*='detalharIndiceAcademico']");
      if (detalharBtn && !detalharBtn.classList.contains("sigaa-ux-btn")) {
        detalharBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-btn-detalhar");
        detalharBtn.removeAttribute("style");
        if (!detalharBtn.querySelector(".sigaa-ux-btn-icon")) {
          detalharBtn.prepend(SigaaUX.Icons.makeIcon("sparkles", "sigaa-ux-btn-icon"));
        }
      }

      // Barra de progresso de integralização
      var progBarDiv = instAgenda.querySelector("div[style*='width'][style*='silver'], div[style*='width'][style*='background']");
      if (progBarDiv) {
        progBarDiv.classList.add("sigaa-ux-progress-fill");
        var styleAttr = progBarDiv.getAttribute("style") || "";
        var pctMatch = styleAttr.match(/width:\s*([0-9.]+%?)/i);
        if (pctMatch) {
          progBarDiv.style.width = pctMatch[1];
        }
        progBarDiv.style.border = "none";
        progBarDiv.style.background = "";
        var progTrackTd = progBarDiv.closest("td");
        if (progTrackTd) {
          progTrackTd.classList.add("sigaa-ux-progress-track");
          progTrackTd.removeAttribute("style");
        }
      }
    }
  }

  // ── 6b. Data-labels nas células de turmas (para CSS table-to-card) ────────
  // Em mobile, o CSS usa `content: attr(data-label)` via ::before para mostrar
  // labels das colunas. Este JS injeta os atributos baseando-se nos headers da tabela.
  (function injectTableDataLabels() {
    var turmas = main && main.querySelector('#turmas-portal');
    if (!turmas) return;
    var tables = turmas.querySelectorAll('table');
    tables.forEach(function(table) {
      table.classList.add('sigaa-ux-table');
      var thList = Array.from(table.querySelectorAll('th'));
      var labels = [];
      if (thList.length) {
        labels = thList.map(function(th) {
          return (th.textContent || '').replace(/\s+/g, ' ').trim();
        });
      } else {
        // Rótulos canônicos padrão do SIGAA para tabelas de turmas
        labels = ['Componente Curricular', 'Turma', 'Docente', 'Horário', 'Local', 'Situação'];
      }
      var rows = table.querySelectorAll('tbody tr, tr');
      rows.forEach(function(row) {
        if (row.querySelector('th')) return;
        var cells = row.querySelectorAll('td');
        cells.forEach(function(td, index) {
          // Não aplica label na td de agrupamento (colspan)
          if (td.getAttribute('colspan')) return;
          if (index > 0 && labels[index]) {
            td.setAttribute('data-label', labels[index]);
          }
        });
      });
    });
  })();

  // ── 6c. Data-labels nas células de atividades ────────────────────────────
  (function injectAtividadesDataLabels() {
    var avaliacao = main && main.querySelector('#avaliacao-portal');
    if (!avaliacao) return;
    var tables = avaliacao.querySelectorAll('table');
    tables.forEach(function(table) {
      table.classList.add('sigaa-ux-table');
      var thList = Array.from(table.querySelectorAll('th'));
      var labels = [];
      if (thList.length) {
        labels = thList.map(function(th) {
          return (th.textContent || '').replace(/\s+/g, ' ').trim();
        });
      } else {
        labels = ['Status', 'Atividade', 'Data de Entrega', 'Prazo', 'Situação'];
      }
      var rows = table.querySelectorAll('tbody tr, tr');
      rows.forEach(function(row) {
        if (row.querySelector('th')) return;
        var cells = row.querySelectorAll('td');
        cells.forEach(function(td, index) {
          if (td.getAttribute('colspan')) return;
          if (index > 0 && labels[index]) {
            td.setAttribute('data-label', labels[index]);
          }
        });
      });
    });
  })();

  // ── 7. Inicialização da navegação mobile ──────────────────────────────
  // Inicializa o sistema de navegação mobile/tablet quando disponível.
  // O módulo MobileNav detecta internamente se deve ativar (by viewport width).
  if (window.SigaaUX && window.SigaaUX.MobileNav) {
    window.SigaaUX.MobileNav.init();
  }
})();
