#!/usr/bin/env python3
"""Executa regressões de navegação mobile e teclado com Chromium/Playwright."""
from pathlib import Path
import os
import re
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "menu-navigation-regression.html"
EXPECTED = {
    "Ensino": "Consultar Minhas Notas",
    "Pesquisa": "Consultar Projetos",
    "Extensão": "Consultar Ações",
    "Monitoria": "Consultar Projetos de Monitoria",
    "Ações Associadas": "Meus Planos de Trabalho",
    "Biblioteca": "Cadastrar para Utilizar os Serviços da Biblioteca",
    "Bolsas": "Cadastro Único",
    "Estágio": "Mural de Vagas",
    "Relações Internacionais": "Mobilidade",
    "Outros": "Ambientes Virtuais",
}
MODULES = [
    "src/shared/dom.js",
    "src/shared/icons.js",
    "src/pages/discente/menu/menu-cells.js",
    "src/pages/discente/menu/menu-controls.js",
    "src/pages/discente/menu/menu-hover.js",
    "src/pages/discente/menu/menu-keyboard.js",
]


def load_fixture(page, extra_modules=()):
    html = FIXTURE.read_text(encoding="utf-8")
    html = re.sub(r'<script src="[^"]+"></script>', "", html)
    page.set_content(html)
    for relative_path in [*MODULES, *extra_modules]:
        page.add_script_tag(path=str(ROOT / relative_path))
    page.evaluate("SigaaUX.MenuControls.prepareMenu(document); SigaaUX.MenuKeyboard.initKeyboard();")


def wait_for_open(page, label, expected):
    page.wait_for_function(
        "([label]) => document.querySelector(`#main-menu td[data-category=\"${label}\"] > .sigaa-ux-menu-control`)?.getAttribute('aria-expanded') === 'true'",
        arg=[label], timeout=7000,
    )
    page.wait_for_function(
        "([expected]) => document.querySelector('#cmSubMenuShared .ThemeOfficeMenu')?.textContent.includes(expected)",
        arg=[expected], timeout=7000,
    )
    page.wait_for_function(
        "() => { const w=document.querySelector('#cmSubMenuShared'); const t=w?.querySelector('table'); return !!w && !!t && getComputedStyle(w).display !== 'none' && getComputedStyle(w).visibility !== 'hidden' && getComputedStyle(t).display !== 'none' && getComputedStyle(t).visibility !== 'hidden'; }",
        timeout=7000,
    )


def assert_stays_open(page, label, expected):
    wait_for_open(page, label, expected)
    # Emula o fechamento tardio do JSCookMenu ao perder hover/foco.
    page.evaluate("window.__simulateLegacySubmenuClose()")
    page.wait_for_function(
        "() => { const w=document.querySelector('#cmSubMenuShared'); const t=w?.querySelector('table'); return !!w && !!t && getComputedStyle(w).display !== 'none' && getComputedStyle(w).visibility !== 'hidden' && getComputedStyle(t).display !== 'none' && getComputedStyle(t).visibility !== 'hidden'; }",
        timeout=3000,
    )
    page.wait_for_timeout(100)
    page.evaluate("window.__simulateLegacySubmenuClose()")
    page.wait_for_function(
        "() => getComputedStyle(document.querySelector('#cmSubMenuShared')).display !== 'none' && getComputedStyle(document.querySelector('#cmSubMenuShared table')).display !== 'none'",
        timeout=3000,
    )


def test_mobile(browser):
    for width in (320, 390, 768):
        page = browser.new_page(viewport={"width": width, "height": 900})
        load_fixture(page, ["src/pages/discente/mobile-nav.js"])
        page.locator(".sigaa-ux-mobile-menu-toggle").wait_for(state="visible", timeout=7000)
        page.locator(".sigaa-ux-mobile-menu-toggle").click()

        # Alternância rápida das duas últimas categorias, causa da regressão original.
        page.locator('.sigaa-ux-drawer-category-wrapper[data-category-label="Outros"] button').click()
        page.locator('.sigaa-ux-drawer-category-wrapper[data-category-label="Relações Internacionais"] button').click()
        for label, expected in EXPECTED.items():
            button = page.locator(
                f'.sigaa-ux-drawer-category-wrapper[data-category-label="{label}"] .sigaa-ux-drawer-category'
            )
            button.click()
            page.wait_for_function(
                "([label, expected]) => { const w=[...document.querySelectorAll('.sigaa-ux-drawer-category-wrapper')].find(x=>x.dataset.categoryLabel===label); return !!w && w.querySelector('.sigaa-ux-drawer-submenu')?.textContent.includes(expected); }",
                arg=[label, expected], timeout=7000,
            )
        print(f"PASS mobile {width}px: dez categorias e alternância Outros/Relações Internacionais.")
        page.close()


def test_keyboard(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 900})
    load_fixture(page)
    before = page.locator("#before-menu")
    before.focus()
    page.keyboard.press("Tab")

    for index, (label, expected) in enumerate(EXPECTED.items()):
        page.wait_for_function(
            "([label]) => document.activeElement?.getAttribute('aria-label') === label",
            arg=[label], timeout=7000,
        )
        assert_stays_open(page, label, expected)

        # A seta deve entrar no submenu atual sem provocar fechamento.
        page.keyboard.press("ArrowDown")
        page.wait_for_function(
            "([expected]) => document.activeElement?.getAttribute('aria-label') === expected",
            arg=[expected], timeout=7000,
        )
        page.wait_for_timeout(100)
        page.evaluate("window.__simulateLegacySubmenuClose()")
        page.wait_for_function(
            "() => getComputedStyle(document.querySelector('#cmSubMenuShared')).display !== 'none' && getComputedStyle(document.querySelector('#cmSubMenuShared table')).display !== 'none'",
            timeout=3000,
        )
        assert page.evaluate("document.activeElement?.getAttribute('aria-label')") == expected

        # Tab dentro do submenu percorre a segunda opção; Shift+Tab retorna.
        page.keyboard.press("Tab")
        page.wait_for_function(
            "([label]) => document.activeElement?.getAttribute('aria-label') === `Mais opções de ${label}`",
            arg=[label], timeout=7000,
        )
        page.keyboard.press("Shift+Tab")
        page.wait_for_function(
            "([expected]) => document.activeElement?.getAttribute('aria-label') === expected",
            arg=[expected], timeout=7000,
        )

        page.keyboard.press("Escape")
        page.wait_for_function(
            "([label]) => document.activeElement?.getAttribute('aria-label') === label",
            arg=[label], timeout=7000,
        )
        page.wait_for_function(
            "([label]) => document.querySelector(`#main-menu td[data-category=\"${label}\"] > .sigaa-ux-menu-control`)?.getAttribute('aria-expanded') === 'false'",
            arg=[label], timeout=7000,
        )

        if index < len(EXPECTED) - 1:
            page.keyboard.press("Tab")

    page.keyboard.press("Tab")
    page.wait_for_function("document.activeElement?.id === 'after-menu'", timeout=7000)

    # Shift+Tab no primeiro item deve sair para o elemento anterior ao menu.
    page.locator('#main-menu td[data-category="Ensino"] > .sigaa-ux-menu-control').focus()
    page.keyboard.press("Shift+Tab")
    page.wait_for_function("document.activeElement?.id === 'before-menu'", timeout=7000)

    print(f"PASS teclado {width}px: Tab abre e mantém cada submenu; ArrowDown entra; Tab/Shift+Tab percorrem; Escape fecha; Outros sai corretamente.")
    page.close()




def test_keyboard_races(browser):
    # ArrowDown imediato enquanto a abertura assíncrona disparada por Tab ainda está pendente.
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    load_fixture(page)
    page.locator("#before-menu").focus()
    page.keyboard.press("Tab")
    page.keyboard.press("ArrowDown")
    expected = EXPECTED["Ensino"]
    page.wait_for_function(
        "([expected]) => document.activeElement?.getAttribute('aria-label') === expected",
        arg=[expected], timeout=7000,
    )
    page.wait_for_timeout(120)
    page.wait_for_function(
        "() => getComputedStyle(document.querySelector('#cmSubMenuShared')).display !== 'none' && getComputedStyle(document.querySelector('#cmSubMenuShared table')).display !== 'none'",
        timeout=3000,
    )
    page.close()

    # Navegação rápida por todas as categorias não pode deixar uma operação antiga reabrir o submenu anterior.
    page = browser.new_page(viewport={"width": 1648, "height": 900})
    load_fixture(page)
    page.locator("#before-menu").focus()
    page.keyboard.press("Tab")
    for _ in range(len(EXPECTED) - 1):
        page.keyboard.press("Tab")
    last_label = list(EXPECTED)[-1]
    last_expected = EXPECTED[last_label]
    page.wait_for_function(
        "([label]) => document.activeElement?.getAttribute('aria-label') === label",
        arg=[last_label], timeout=7000,
    )
    assert_stays_open(page, last_label, last_expected)
    for label in list(EXPECTED)[:-1]:
        expanded = page.locator(f'#main-menu td[data-category="{label}"] > .sigaa-ux-menu-control').get_attribute("aria-expanded")
        assert expanded != "true", f"submenu antigo permaneceu aberto: {label}"
    page.keyboard.press("Tab")
    page.wait_for_function("document.activeElement?.id === 'after-menu'", timeout=7000)
    page.wait_for_timeout(100)
    assert page.locator('#main-menu td[data-category="Outros"] > .sigaa-ux-menu-control').get_attribute("aria-expanded") == "false"
    print("PASS corridas: ArrowDown imediato e sequência rápida de Tab sem reabrir submenus antigos.")
    page.close()

def test_pointer(browser):
    page = browser.new_page(viewport={"width": 1648, "height": 900})
    load_fixture(page)
    page.locator("#before-menu").focus()
    page.keyboard.press("Tab")
    wait_for_open(page, "Ensino", EXPECTED["Ensino"])

    for label, expected in (("Outros", EXPECTED["Outros"]), ("Relações Internacionais", EXPECTED["Relações Internacionais"])):
        button = page.locator(f'#main-menu td[data-category="{label}"] > .sigaa-ux-menu-control')
        bounds = button.bounding_box()
        assert bounds, f"não foi possível localizar a categoria {label}"
        page.mouse.move(bounds["x"] + bounds["width"] / 2, bounds["y"] + bounds["height"] / 2)
        page.wait_for_function(
            "([label]) => document.querySelector(`#main-menu td[data-category=\"${label}\"] > .sigaa-ux-menu-control`)?.getAttribute('aria-expanded') === 'true'",
            arg=[label], timeout=7000,
        )
        page.wait_for_function(
            "([expected]) => document.querySelector('#cmSubMenuShared .ThemeOfficeMenu')?.textContent.includes(expected)",
            arg=[expected], timeout=7000,
        )
        page.wait_for_function(
            "() => getComputedStyle(document.querySelector('#cmSubMenuShared')).display !== 'none' && getComputedStyle(document.querySelector('#cmSubMenuShared table')).display !== 'none'",
            timeout=7000,
        )

    print("PASS mouse: hover em Outros e Relações Internacionais mantém o próprio submenu.")
    page.close()

def main():
    with sync_playwright() as playwright:
        launch_options = {
            "headless": True,
            "args": ["--no-sandbox", "--disable-dev-shm-usage"],
        }
        chromium_path = os.environ.get("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("chromium-browser")
        if chromium_path:
            launch_options["executable_path"] = chromium_path
        browser = playwright.chromium.launch(**launch_options)
        test_mobile(browser)
        for width in (1024, 1280, 1648):
            test_keyboard(browser, width)
        test_keyboard_races(browser)
        test_pointer(browser)
        browser.close()


if __name__ == "__main__":
    main()
