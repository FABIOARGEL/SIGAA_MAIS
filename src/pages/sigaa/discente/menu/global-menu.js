/* SIGAA MAIS — Menu Acadêmico Global (Subpáginas do Discente)
   Garante o mesmo menu horizontal (com submenus e busca no cabeçalho) em todas
   as subpáginas do Portal do Discente, exceto impressão/relatórios, AVA, Login,
   SIPAC e SIGAdmin. */

(() => {
  "use strict";

  const EXCLUDED_PATHS = [
    "/verTelaLogin.do",
    "/logar.do",
    "/mobile/touch/login.jsf",
    "/verMenuPrincipal.do",
    "/ava/",
    "/relatorioNotas",
    "/indiceAcademico",
    "/atestadoMatricula",
    "/comprovante_solicitacoes"
  ];

  const EXCLUDED_BODY_CLASSES = [
    "sigaa-ux-ava-active",
    "sigaa-ux-relatorio-notas-active",
    "sigaa-ux-relatorio-indices-active",
    "sigaa-ux-atestado-matricula-active",
    "sigaa-ux-comprovante-solicitacoes-active"
  ];

  function shouldSkip() {
    if (window.location.hostname !== "sigaa.ufopa.edu.br") return true;
    if (document.querySelector("#portal-docente") && !document.body?.classList.contains("sigaa-ux-discente-active")) return true;
    if (!document.body || !document.body.classList.contains("sigaa-ux-active")) return true;
    if (document.body.dataset.sigaaUxGlobalMenuReady === "1") return true;
    if (EXCLUDED_BODY_CLASSES.some((cls) => document.body.classList.contains(cls))) return true;
    if (EXCLUDED_PATHS.some((part) => window.location.pathname.includes(part))) return true;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return true;
    if (document.querySelector("#baseLayout #formAva, #menuTurmaVirtual, #formAcoesTurma")) return true;
    if (!document.querySelector("#cabecalho") || !document.querySelector("#info-sistema") || !document.querySelector("#painel-usuario")) {
      return true;
    }
    return false;
  }

  function makeSvg(key, className) {
    if (window.SigaaUX && SigaaUX.Icons && typeof SigaaUX.Icons.makeSvg === "function") {
      return SigaaUX.Icons.makeSvg(key, className);
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);
    return svg;
  }

  function iconKeyFor(label, imageSource) {
    if (window.SigaaUX && SigaaUX.MenuControls && typeof SigaaUX.MenuControls.menuIconFor === "function") {
      return SigaaUX.MenuControls.menuIconFor(label, imageSource);
    }
    return "file";
  }

  function adjustSubmenuEdge(submenuEl) {
    if (!submenuEl) return;
    submenuEl.classList.remove("is-align-right");
    if (submenuEl.classList.contains("sigaa-ux-global-submenu--nested")) {
      const parentLi = submenuEl.parentElement;
      const anchor = parentLi && parentLi.querySelector(":scope > button");
      if (anchor) {
        const anchorRect = anchor.getBoundingClientRect();
        submenuEl.style.setProperty("position", "fixed", "important");
        submenuEl.style.setProperty("right", "auto", "important");
        submenuEl.style.setProperty("top", `${Math.max(8, anchorRect.top - 7)}px`, "important");
        submenuEl.style.setProperty("left", `${anchorRect.right + 4}px`, "important");
        const rect = submenuEl.getBoundingClientRect();
        if (rect.right > window.innerWidth - 12) {
          submenuEl.classList.add("is-align-right");
          submenuEl.style.setProperty(
            "left",
            `${Math.max(8, anchorRect.left - rect.width - 4)}px`,
            "important"
          );
        }
        if (rect.bottom > window.innerHeight - 12) {
          submenuEl.style.setProperty(
            "top",
            `${Math.max(8, window.innerHeight - rect.height - 12)}px`,
            "important"
          );
        }
        return;
      }
    }
    const parentAlignedRight = Boolean(
      submenuEl.parentElement &&
      submenuEl.parentElement.closest(".sigaa-ux-global-submenu.is-align-right")
    );
    const rect = submenuEl.getBoundingClientRect();
    if (parentAlignedRight || rect.right > window.innerWidth - 12) {
      submenuEl.classList.add("is-align-right");
    }
  }

  function buildSubmenu(nodes, MenuSearch, level, closeAll) {
    const ul = document.createElement("ul");
    ul.className = level === 1 ? "sigaa-ux-global-submenu" : "sigaa-ux-global-submenu sigaa-ux-global-submenu--nested";
    ul.setAttribute("role", "menu");

    nodes.forEach((node) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-global-submenu-item";
      li.setAttribute("role", "none");

      const hasChildren = Array.isArray(node.children) && node.children.length > 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-menu-control sigaa-ux-global-submenu-btn";
      btn.setAttribute("role", "menuitem");

      const icon = makeSvg(iconKeyFor(node.label, node.iconSrc || ""), "sigaa-ux-menu-icon");
      const text = document.createElement("span");
      text.className = "sigaa-ux-menu-label";
      text.textContent = node.label;
      btn.append(icon, text);

      if (hasChildren) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");
        btn.appendChild(makeSvg("chevronRight", "sigaa-ux-menu-caret"));

        const nested = buildSubmenu(node.children, MenuSearch, level + 1, closeAll);
        li.append(btn, nested);

        let closeTimer = null;
        const openNested = () => {
          window.clearTimeout(closeTimer);
          ul.querySelectorAll(":scope > .sigaa-ux-global-submenu-item.is-open").forEach((other) => {
            if (other !== li) {
              other.classList.remove("is-open");
              other.querySelector(":scope > button")?.setAttribute("aria-expanded", "false");
            }
          });
          li.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          adjustSubmenuEdge(nested);
        };
        const closeNested = () => {
          closeTimer = window.setTimeout(() => {
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }, 120);
        };

        li.addEventListener("mouseenter", openNested);
        li.addEventListener("mouseleave", closeNested);
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          if (li.classList.contains("is-open")) {
            if (node.action) {
              closeAll();
              MenuSearch.triggerAction(node.action, node.formName);
            } else {
              li.classList.remove("is-open");
              btn.setAttribute("aria-expanded", "false");
            }
          } else {
            openNested();
          }
        });
      } else {
        btn.addEventListener("click", () => {
          closeAll();
          if (node.action) {
            MenuSearch.triggerAction(node.action, node.formName);
          }
        });
        li.appendChild(btn);
      }

      ul.appendChild(li);
    });

    return ul;
  }

  function focusWithoutScroll(element) {
    if (!element) return false;
    try {
      element.focus({ preventScroll: true });
    } catch (_) {
      element.focus();
    }
    return document.activeElement === element;
  }

  function moveFocusOutsideMenu(menuDropdown, button, direction) {
    if (!menuDropdown) {
      if (button) button.blur();
      return;
    }
    const selector = [
      "a[href]",
      "button:not([disabled])",
      'input:not([disabled]):not([type="hidden"])',
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])'
    ].join(",");

    const candidates = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (el.closest("#menu-dropdown")) return false;
      return window.SigaaUX && SigaaUX.DOM && typeof SigaaUX.DOM.isVisible === "function"
        ? SigaaUX.DOM.isVisible(el)
        : el.offsetParent !== null;
    });

    if (direction === "next") {
      const nextEl = candidates.find(
        (el) => (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
      );
      if (nextEl) focusWithoutScroll(nextEl);
      else if (button) button.blur();
      return;
    }

    const prevCandidates = candidates.filter(
      (el) => (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) !== 0
    );
    if (prevCandidates.length) focusWithoutScroll(prevCandidates[prevCandidates.length - 1]);
    else if (button) button.blur();
  }

  function renderGlobalMenu(headerEl, MenuSearch, existingNav = null) {
    const tree = MenuSearch.getTree();
    if (!Array.isArray(tree) || tree.length === 0) return null;

    const nav = existingNav || document.createElement("nav");
    if (!existingNav) {
      nav.id = "menu-dropdown";
    } else {
      const legacyWrapper = nav.querySelector(":scope > .wrapper");
      if (legacyWrapper) legacyWrapper.hidden = true;
      nav.querySelector(":scope > .sigaa-ux-global-menu-bar")?.remove();
    }
    nav.classList.add("sigaa-ux-academic-nav", "sigaa-ux-global-menu");
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "Navegação acadêmica");

    const bar = document.createElement("ul");
    bar.className = "sigaa-ux-global-menu-bar";
    bar.setAttribute("role", "menubar");

    let keyboardMode = false;
    let suppressNextMainFocus = null;
    let suppressNextSubFocus = null;

    const closeAll = () => {
      bar.querySelectorAll(".is-open").forEach((item) => {
        item.classList.remove("is-open");
        item.querySelector(":scope > button")?.setAttribute("aria-expanded", "false");
      });
    };

    const openCategory = (li, moveFocus = false) => {
      const btn = li.querySelector(":scope > .sigaa-ux-global-menu-btn");
      const submenu = li.querySelector(":scope > .sigaa-ux-global-submenu");
      if (!btn || !submenu) return;
      closeAll();
      li.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      adjustSubmenuEdge(submenu);
      if (moveFocus) {
        const firstSubBtn = submenu.querySelector(":scope > .sigaa-ux-global-submenu-item > .sigaa-ux-global-submenu-btn");
        if (firstSubBtn) focusWithoutScroll(firstSubBtn);
      }
    };

    const openNested = (li, moveFocus = false) => {
      const parentUl = li.parentElement;
      const btn = li.querySelector(":scope > .sigaa-ux-global-submenu-btn");
      const nested = li.querySelector(":scope > .sigaa-ux-global-submenu--nested");
      if (!btn || !nested) return;
      if (parentUl) {
        parentUl.querySelectorAll(":scope > .sigaa-ux-global-submenu-item.is-open").forEach((other) => {
          if (other !== li) {
            other.classList.remove("is-open");
            other.querySelector(":scope > button")?.setAttribute("aria-expanded", "false");
          }
        });
      }
      li.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      adjustSubmenuEdge(nested);
      if (moveFocus) {
        const firstBtn = nested.querySelector(":scope > .sigaa-ux-global-submenu-item > .sigaa-ux-global-submenu-btn");
        if (firstBtn) focusWithoutScroll(firstBtn);
      }
    };

    tree.forEach((category) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-global-menu-item";
      li.setAttribute("role", "none");

      const hasChildren = Array.isArray(category.children) && category.children.length > 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-menu-control sigaa-ux-global-menu-btn";
      btn.setAttribute("role", "menuitem");

      const icon = makeSvg(iconKeyFor(category.label, category.iconSrc || ""), "sigaa-ux-menu-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-menu-label";
      label.textContent = category.label;
      btn.append(icon, label);

      if (hasChildren) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");

        const submenu = buildSubmenu(category.children, MenuSearch, 1, closeAll);
        li.append(btn, submenu);

        let closeTimer = null;
        const open = () => {
          window.clearTimeout(closeTimer);
          suppressNextMainFocus = null;
          openCategory(li, false);
        };
        const scheduleClose = () => {
          closeTimer = window.setTimeout(() => {
            if (keyboardMode) return;
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }, 140);
        };

        li.addEventListener("mouseenter", open);
        li.addEventListener("mouseleave", scheduleClose);
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          if (li.classList.contains("is-open")) {
            closeAll();
          } else {
            open();
          }
        });
      } else {
        btn.addEventListener("click", () => {
          closeAll();
          if (category.action) {
            MenuSearch.triggerAction(category.action, category.formName);
          }
        });
        li.appendChild(btn);
      }

      bar.appendChild(li);
    });

    const releaseKeyboardForPointer = () => {
      keyboardMode = false;
      suppressNextMainFocus = null;
      suppressNextSubFocus = null;
    };
    document.addEventListener("pointerdown", releaseKeyboardForPointer, true);
    document.addEventListener("pointermove", releaseKeyboardForPointer, { capture: true, passive: true });
    window.addEventListener("blur", () => {
      if (keyboardMode) closeAll();
    });

    document.addEventListener("focusin", (event) => {
      if (!keyboardMode) return;
      const btn = event.target && event.target.closest ? event.target.closest("#menu-dropdown.sigaa-ux-global-menu .sigaa-ux-menu-control") : null;
      if (!btn) {
        closeAll();
        return;
      }

      if (btn.classList.contains("sigaa-ux-global-menu-btn")) {
        const li = btn.closest(".sigaa-ux-global-menu-item");
        if (suppressNextMainFocus === btn) {
          suppressNextMainFocus = null;
          return;
        }
        if (li && li.querySelector(":scope > .sigaa-ux-global-submenu")) {
          openCategory(li, false);
        } else {
          closeAll();
        }
        return;
      }

      const rootItem = btn.closest(".sigaa-ux-global-menu-item");
      if (rootItem && !rootItem.classList.contains("is-open")) {
        openCategory(rootItem, false);
      }
      const subItem = btn.closest(".sigaa-ux-global-submenu-item");
      let parentSubItem = subItem?.parentElement?.closest(".sigaa-ux-global-submenu-item");
      while (parentSubItem) {
        parentSubItem.classList.add("is-open");
        parentSubItem.querySelector(":scope > button")?.setAttribute("aria-expanded", "true");
        parentSubItem = parentSubItem.parentElement?.closest(".sigaa-ux-global-submenu-item");
      }

      if (subItem) {
        const parentUl = subItem.parentElement;
        if (parentUl) {
          parentUl.querySelectorAll(":scope > .sigaa-ux-global-submenu-item.is-open").forEach((other) => {
            if (other !== subItem) {
              other.classList.remove("is-open");
              other.querySelector(":scope > button")?.setAttribute("aria-expanded", "false");
            }
          });
        }
        if (suppressNextSubFocus === btn) {
          suppressNextSubFocus = null;
          return;
        }
        if (subItem.querySelector(":scope > .sigaa-ux-global-submenu--nested")) {
          openNested(subItem, false);
        }
      }
    }, true);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") keyboardMode = true;
      const btn = event.target && event.target.closest ? event.target.closest("#menu-dropdown.sigaa-ux-global-menu .sigaa-ux-menu-control") : null;
      if (!btn) return;

      keyboardMode = true;
      const isMain = btn.classList.contains("sigaa-ux-global-menu-btn");
      const mainButtons = Array.from(bar.querySelectorAll(":scope > .sigaa-ux-global-menu-item > .sigaa-ux-global-menu-btn"));

      if (isMain) {
        const li = btn.closest(".sigaa-ux-global-menu-item");
        const hasSubmenu = Boolean(li && li.querySelector(":scope > .sigaa-ux-global-submenu"));
        const index = mainButtons.indexOf(btn);

        if (event.key === "Tab") {
          event.preventDefault();
          if (!event.shiftKey) {
            if (index >= 0 && index < mainButtons.length - 1) {
              focusWithoutScroll(mainButtons[index + 1]);
            } else {
              closeAll();
              moveFocusOutsideMenu(nav, btn, "next");
            }
          } else if (index > 0) {
            focusWithoutScroll(mainButtons[index - 1]);
          } else {
            closeAll();
            moveFocusOutsideMenu(nav, btn, "prev");
          }
          return;
        }

        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          if (hasSubmenu) openCategory(li, true);
          else btn.click();
          return;
        }

        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          if (hasSubmenu) {
            event.preventDefault();
            openCategory(li, true);
          }
          return;
        }

        if (event.key === "ArrowUp") {
          if (hasSubmenu) {
            event.preventDefault();
            openCategory(li, false);
          }
          return;
        }

        if (event.key === "Escape") {
          event.preventDefault();
          closeAll();
          btn.blur();
        }
        return;
      }

      const currentUl = btn.closest("ul");
      const siblings = currentUl
        ? Array.from(currentUl.querySelectorAll(":scope > .sigaa-ux-global-submenu-item > .sigaa-ux-global-submenu-btn"))
        : [];
      const index = siblings.indexOf(btn);
      const subLi = btn.closest(".sigaa-ux-global-submenu-item");
      const hasNested = Boolean(subLi && subLi.querySelector(":scope > .sigaa-ux-global-submenu--nested"));

      if (event.key === "Tab") {
        event.preventDefault();
        if (!event.shiftKey) {
          if (index >= 0 && index < siblings.length - 1) {
            focusWithoutScroll(siblings[index + 1]);
            return;
          }
          const rootItem = btn.closest(".sigaa-ux-global-menu-item");
          const rootBtn = rootItem?.querySelector(":scope > .sigaa-ux-global-menu-btn");
          const rootIndex = rootBtn ? mainButtons.indexOf(rootBtn) : -1;
          if (rootIndex >= 0 && rootIndex < mainButtons.length - 1) {
            focusWithoutScroll(mainButtons[rootIndex + 1]);
          } else {
            closeAll();
            moveFocusOutsideMenu(nav, btn, "next");
          }
          return;
        }

        if (index > 0) {
          focusWithoutScroll(siblings[index - 1]);
          return;
        }
        const parentLi = currentUl ? currentUl.parentElement?.closest("li") : null;
        const parentBtn = parentLi?.querySelector(":scope > button");
        if (parentBtn) focusWithoutScroll(parentBtn);
        return;
      }

      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        if (hasNested) openNested(subLi, true);
        else btn.click();
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!siblings.length) return;
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (Math.max(index, 0) + offset + siblings.length) % siblings.length;
        focusWithoutScroll(siblings[nextIndex]);
        return;
      }

      if (event.key === "ArrowRight") {
        if (hasNested) {
          event.preventDefault();
          openNested(subLi, true);
        }
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "Escape") {
        event.preventDefault();
        const parentLi = currentUl ? currentUl.parentElement?.closest("li") : null;
        const parentBtn = parentLi?.querySelector(":scope > button");
        if (parentLi && parentBtn) {
          parentLi.classList.remove("is-open");
          parentBtn.setAttribute("aria-expanded", "false");
          if (parentLi.classList.contains("sigaa-ux-global-menu-item")) {
            suppressNextMainFocus = parentBtn;
          } else {
            suppressNextSubFocus = parentBtn;
          }
          focusWithoutScroll(parentBtn);
        } else {
          closeAll();
          btn.blur();
        }
        return;
      }

      if (event.key === "Home" || event.key === "End") {
        if (siblings.length) {
          event.preventDefault();
          focusWithoutScroll(event.key === "Home" ? siblings[0] : siblings[siblings.length - 1]);
        }
      }
    }, true);

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) closeAll();
    });

    nav.appendChild(bar);
    if (headerEl && nav.parentElement !== headerEl) {
      headerEl.appendChild(nav);
    }
    return nav;
  }

  function initGlobalMenu() {
    if (shouldSkip()) return;
    document.body.dataset.sigaaUxGlobalMenuReady = "1";

    const headerEl = document.querySelector("#cabecalho");
    const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
    if (!headerEl || !MenuSearch) return;

    let menuDropdown = document.querySelector("#menu-dropdown");
    if (menuDropdown) {
      const tree = MenuSearch.getTree();
      if (Array.isArray(tree) && tree.length > 0) {
        menuDropdown = renderGlobalMenu(headerEl, MenuSearch, menuDropdown);
      } else {
        if (menuDropdown.parentElement !== headerEl) {
          headerEl.appendChild(menuDropdown);
        }
        menuDropdown.classList.add("sigaa-ux-academic-nav");
        menuDropdown.setAttribute("role", "navigation");
        menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
        if (window.SigaaUX.MenuControls && !menuDropdown.querySelector(".sigaa-ux-menu-control")) {
          SigaaUX.MenuControls.prepareMenu(document);
          if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
          if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
        }
      }
    } else {
      menuDropdown = renderGlobalMenu(headerEl, MenuSearch);
    }

    if (menuDropdown && typeof MenuSearch.initDesktopSearch === "function") {
      MenuSearch.initDesktopSearch(menuDropdown);
    }

    if (
      menuDropdown &&
      window.SigaaUX &&
      window.SigaaUX.MobileNav &&
      typeof window.SigaaUX.MobileNav.init === "function" &&
      document.body.dataset.sigaaUxMobileNavReady !== "1"
    ) {
      window.SigaaUX.MobileNav.init();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalMenu, { once: true });
  } else {
    initGlobalMenu();
  }
})();
