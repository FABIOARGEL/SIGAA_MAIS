(function () {
  "use strict";

  const results = document.getElementById("test-results");
  const expectedItems = window.__sigaaMenuFixtureItems;
  const categories = Object.keys(expectedItems);

  function waitFor(predicate, description, timeout = 4000) {
    return new Promise((resolve, reject) => {
      const startedAt = performance.now();
      const check = () => {
        if (predicate()) return resolve();
        if (performance.now() - startedAt > timeout) {
          return reject(new Error(`Tempo esgotado: ${description}`));
        }
        requestAnimationFrame(check);
      };
      check();
    });
  }

  function categoryButton(label) {
    const wrapper = Array.from(document.querySelectorAll(".sigaa-ux-drawer-category-wrapper"))
      .find((element) => element.dataset.categoryLabel === label);
    return wrapper && wrapper.querySelector(".sigaa-ux-drawer-category");
  }

  function categorySubmenuText(label) {
    const wrapper = Array.from(document.querySelectorAll(".sigaa-ux-drawer-category-wrapper"))
      .find((element) => element.dataset.categoryLabel === label);
    const submenu = wrapper && wrapper.querySelector(".sigaa-ux-drawer-submenu");
    return submenu ? submenu.textContent : "";
  }

  async function testMobileCategories() {
    window.SigaaUX.MobileNav.openDrawer(document.querySelector(".sigaa-ux-mobile-menu-toggle"));

    categoryButton("Outros").click();
    categoryButton("Relações Internacionais").click();
    await waitFor(
      () => categorySubmenuText("Outros").includes(expectedItems.Outros) &&
        categorySubmenuText("Relações Internacionais").includes(expectedItems["Relações Internacionais"]),
      "troca rápida entre Outros e Relações Internacionais"
    );

    for (const label of categories) {
      categoryButton(label).click();
      await waitFor(
        () => categorySubmenuText(label).includes(expectedItems[label]),
        `submenu mobile de ${label}`
      );
      if (!categorySubmenuText(label).includes(expectedItems[label])) {
        throw new Error(`${label} recebeu opções de outra categoria`);
      }
    }
  }

  async function runMobileRegression() {
    try {
      window.SigaaUX.MenuControls.prepareMenu(document);
      window.SigaaUX.MenuKeyboard.initKeyboard();
      await waitFor(() => categoryButton("Outros"), "drawer mobile inicializar");
      await testMobileCategories();
      results.dataset.mobileStatus = "pass";
      results.textContent = "PASSOU: categorias mobile e alternância rápida entre Outros/Relações Internacionais.";
    } catch (error) {
      results.dataset.mobileStatus = "fail";
      results.textContent = `FALHOU no mobile: ${error.message || String(error)}`;
      console.error(error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runMobileRegression, { once: true });
  } else {
    runMobileRegression();
  }
})();
