/* SIGAA UX — Portal do Discente · Seções principais
   Enriquecimento semântico de notícias, turmas, comunidades, atividades e fórum. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.DiscenteSections = (() => {
  "use strict";

  function enrichMainSections(main) {
    if (!main || main.classList.contains("sigaa-ux-main-enriched")) return;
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

        document.querySelectorAll(".ydlg .ydlg-close").forEach(function(closeBtn) {
          if (!closeBtn.querySelector(".sigaa-ux-ydlg-close-icon")) {
            closeBtn.textContent = "";
            closeBtn.setAttribute("aria-label", "Fechar notícia");
            closeBtn.setAttribute("title", "Fechar");
            closeBtn.appendChild(SigaaUX.Icons.makeIcon("close", "sigaa-ux-ydlg-close-icon"));
          }
        });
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
        pauseBtn.textContent = "";
        pauseBtn.setAttribute("aria-label", "Pausar atualizações");
        pauseBtn.setAttribute("title", "Pausar atualizações");
        pauseBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-pause rotator-pause";
        pauseBtn.appendChild(SigaaUX.Icons.makeSvg("pause"));
      }

      var continueBtn = turmas.querySelector("a.rotator-continue");
      if (continueBtn) {
        continueBtn.textContent = "";
        continueBtn.setAttribute("aria-label", "Continuar atualizações");
        continueBtn.setAttribute("title", "Continuar atualizações");
        continueBtn.className = "sigaa-ux-rotator-btn sigaa-ux-rotator-continue rotator-continue";
        continueBtn.appendChild(SigaaUX.Icons.makeSvg("play"));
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
      avaliacao.querySelectorAll("tbody td").forEach(function(td) {
        if (!td.children.length && !td.textContent.replace(/\u00a0/g, "").trim()) {
          td.classList.add("sigaa-ux-cell-empty");
        }
      });
      avaliacao.querySelectorAll('img[src*="prova_semana"]').forEach(function(img) {
        var icon = SigaaUX.Icons.makeIcon("clock", "sigaa-ux-activity-icon");
        icon.setAttribute("title", img.getAttribute("title") || "Atividade na semana");
        icon.setAttribute("aria-label", img.getAttribute("title") || "Atividade na semana");
        img.replaceWith(icon);
      });
    }

    // Fórum do curso
    var forum = main.querySelector("#forum-portal");
    if (forum) {
      forum.classList.add("sigaa-ux-panel", "sigaa-ux-forum-panel");
      forum.querySelectorAll("table").forEach(function(t) { t.classList.add("sigaa-ux-table"); });
      forum.querySelectorAll('img[src*="flag_"]').forEach(function(img) {
        var isFollowed = (img.getAttribute("src") || "").includes("green");
        var icon = SigaaUX.Icons.makeIcon("flag", isFollowed ? "sigaa-ux-forum-flag-icon is-followed" : "sigaa-ux-forum-flag-icon");
        var label = img.getAttribute("title") || (isFollowed ? "Tópico seguido" : "Tópico não seguido");
        icon.setAttribute("title", label);
        icon.setAttribute("aria-label", label);
        img.replaceWith(icon);
      });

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

  return { enrichMainSections };
})();
