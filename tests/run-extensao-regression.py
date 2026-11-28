#!/usr/bin/env python3
"""Executa regressões desktop e mobile da página Consultar Ações de Extensão."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "extensao-consultar-acoes-regression.html"

CSS_FILES = [
    "src/styles/tokens.css",
    "src/styles/base.css",
    "src/styles/accessibility.css",
    "src/pages/extensao/consultar-acoes.css",
]

JS_FILES = [
    "src/shared/viewport.js",
    "src/shared/dom.js",
    "src/shared/icons.js",
    "src/pages/discente/discente.js",
    "src/pages/pesquisa/buscar-projetos.js",
    "src/pages/extensao/consultar-acoes.js",
]


def load_fixture(page):
    html = FIXTURE.read_text(encoding="utf-8")
    page.set_content(html)
    for rel in CSS_FILES:
        page.add_style_tag(path=str(ROOT / rel))
    for rel in JS_FILES:
        page.add_script_tag(path=str(ROOT / rel))


def assert_layout(page, width):
    metrics = page.evaluate(
        """() => {
            const doc = document.documentElement;
            const body = document.body;
            const form = document.querySelector('#formBuscaAtividade');
            const buscarBtn = document.querySelector('input[value="Buscar"]');
            const dateCell = document.querySelector('td.sigaa-ux-date-range-cell');
            const inlineCell = document.querySelector('td.sigaa-ux-inline-field-cell');
            const dateCellDisplay = dateCell ? getComputedStyle(dateCell).display : '';
            const inlineCellDisplay = inlineCell ? getComputedStyle(inlineCell).display : '';
            const calendarSvgs = document.querySelectorAll('.sigaa-ux-calendar-trigger svg').length;
            const helpSvgs = document.querySelectorAll('.sigaa-ux-help-trigger svg').length;
            const legendSvgs = document.querySelectorAll('.infoAltRem .sigaa-ux-legend-icon svg').length;
            const actionSvgs = document.querySelectorAll('table.listagem .sigaa-ux-view-action svg').length;
            const titleLinks = document.querySelectorAll('table.listagem td.sigaa-ux-col-title .sigaa-ux-title-link').length;
            const filtersToggle = document.querySelector('.sigaa-ux-filters-toggle');
            return {
                extensaoActive: body.classList.contains('sigaa-ux-extensao-active'),
                discenteActive: body.classList.contains('sigaa-ux-discente-active'),
                pesquisaActive: body.classList.contains('sigaa-ux-pesquisa-active'),
                innerWidth: window.innerWidth,
                scrollWidth: doc.scrollWidth,
                formWidth: form.getBoundingClientRect().width,
                buscarWidth: buscarBtn.getBoundingClientRect().width,
                dateCellDisplay,
                inlineCellDisplay,
                calendarSvgs,
                helpSvgs,
                legendSvgs,
                actionSvgs,
                titleLinks,
                hasFiltersToggle: Boolean(filtersToggle),
                filtersCollapsed: form.classList.contains('sigaa-ux-filters-collapsed'),
            };
        }"""
    )

    assert metrics["extensaoActive"], f"[{width}px] sigaa-ux-extensao-active não aplicada"
    assert not metrics["discenteActive"], f"[{width}px] discente.js não deveria ativar"
    assert not metrics["pesquisaActive"], f"[{width}px] buscar-projetos.js não deveria ativar"
    assert metrics["dateCellDisplay"] == "flex", f"[{width}px] dateCell deveria ser flex, veio {metrics['dateCellDisplay']}"
    assert metrics["inlineCellDisplay"] == "flex", f"[{width}px] inlineCell deveria ser flex, veio {metrics['inlineCellDisplay']}"
    assert metrics["calendarSvgs"] == 2, f"[{width}px] esperado 2 SVGs de calendário, veio {metrics['calendarSvgs']}"
    assert metrics["helpSvgs"] == 2, f"[{width}px] esperado 2 SVGs de ajuda, veio {metrics['helpSvgs']}"
    assert metrics["legendSvgs"] == 2, f"[{width}px] esperado 2 SVGs na legenda, veio {metrics['legendSvgs']}"
    assert metrics["actionSvgs"] == 4, f"[{width}px] esperado 4 SVGs de ação na listagem, veio {metrics['actionSvgs']}"
    assert metrics["titleLinks"] == 2, f"[{width}px] esperado 2 links de título na listagem, veio {metrics['titleLinks']}"
    assert metrics["hasFiltersToggle"] and metrics["filtersCollapsed"], f"[{width}px] filtros deveriam iniciar recolhidos quando há resultados"
    assert metrics["scrollWidth"] <= metrics["innerWidth"], (
        f"[{width}px] overflow horizontal: scrollWidth={metrics['scrollWidth']} > innerWidth={metrics['innerWidth']}"
    )

    # Expande filtros para testar interação do formulário e botão Buscar
    page.locator(".sigaa-ux-filters-toggle").click()
    assert not page.locator("#formBuscaAtividade").evaluate(
        "el => el.classList.contains('sigaa-ux-filters-collapsed')"
    ), f"[{width}px] clique no toggle deveria expandir os filtros"
    buscar_width = page.locator('input[value="Buscar"]').evaluate("el => el.getBoundingClientRect().width")
    assert buscar_width >= 120, f"[{width}px] botão Buscar estreito demais: {buscar_width}"

    # Testa auto-marcação de checkbox ao digitar título e ao selecionar edital != 0
    titulo_input = page.locator("#formBuscaAtividade\\:buscaTitulo")
    titulo_cb = page.locator("#formBuscaAtividade\\:selectBuscaTitulo")
    assert not titulo_cb.is_checked()
    titulo_input.fill("Robótica")
    assert titulo_cb.is_checked(), f"[{width}px] checkbox de título deveria marcar automaticamente"

    edital_select = page.locator("#formBuscaAtividade\\:buscaEdital")
    edital_cb = page.locator("#formBuscaAtividade\\:selectBuscaEdital")
    edital_select.select_option("0")
    assert not edital_cb.is_checked(), f"[{width}px] opção 0 não deveria marcar checkbox"
    edital_select.select_option("12")
    assert edital_cb.is_checked(), f"[{width}px] seleção de edital deveria marcar checkbox"


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width, height in [(1280, 900), (375, 812)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            load_fixture(page)
            assert_layout(page, width)
            page.close()
        browser.close()
    print("OK: extensao-consultar-acoes regression passed (1280px & 375px)")


if __name__ == "__main__":
    main()
