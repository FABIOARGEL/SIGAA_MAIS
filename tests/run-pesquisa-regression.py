#!/usr/bin/env python3
"""Executa regressões desktop e mobile da página de busca de Projetos de Pesquisa."""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "pesquisa-buscar-projetos-regression.html"
VIEW_FIXTURE = ROOT / "tests" / "pesquisa-visualizar-projeto-regression.html"
PLANOS_FIXTURE = ROOT / "tests" / "pesquisa-planos-list-regression.html"

CSS_FILES = [
    "src/styles/tokens.css",
    "src/styles/base.css",
    "src/styles/accessibility.css",
    "src/pages/pesquisa/buscar-projetos.css",
    "src/pages/pesquisa/visualizar-projeto.css",
]

JS_FILES = [
    "src/shared/viewport.js",
    "src/shared/dom.js",
    "src/shared/icons.js",
    "src/pages/pesquisa/buscar-projetos.js",
]


def load_fixture(page, fixture_path=FIXTURE):
    html = fixture_path.read_text(encoding="utf-8")
    page.set_content(html)
    for rel in CSS_FILES:
        page.add_style_tag(path=str(ROOT / rel))
    for rel in JS_FILES:
        page.add_script_tag(path=str(ROOT / rel))


def assert_layout(page, width):
    toggle = page.locator(".sigaa-ux-filters-toggle")
    assert toggle.count() == 1, f"[{width}px] botão toggle de filtros não encontrado"
    assert toggle.get_attribute("aria-expanded") == "false", (
        f"[{width}px] filtros deveriam iniciar recolhidos quando há resultados"
    )
    toggle.click()
    assert toggle.get_attribute("aria-expanded") == "true", (
        f"[{width}px] clique no toggle deveria expandir filtros"
    )

    metrics = page.evaluate(
        """() => {
            const doc = document.documentElement;
            const body = document.body;
            const form = document.querySelector('form[name="projetoPesquisaForm"]');
            const select = document.querySelector('select[name="obj.linhaPesquisa.grupoPesquisa.id"]');
            const inputDocente = document.querySelector('#paramAjaxDocente');
            const buscarBtn = document.querySelector('input[value="Buscar"]');
            const listagem = document.querySelector('#conteudo table.listagem');
            const listagemDisplay = getComputedStyle(listagem).display;
            const viewActions = document.querySelectorAll('.sigaa-ux-view-action svg').length;
            const titleLinks = document.querySelectorAll('.sigaa-ux-title-link').length;
            const captionBgImage = getComputedStyle(listagem.querySelector('caption')).backgroundImage;
            const h2FontVariant = getComputedStyle(document.querySelector('#conteudo > h2')).fontVariant;
            const firstViewAction = document.querySelector('.sigaa-ux-view-action');
            const viewActionRight = firstViewAction.getBoundingClientRect().right;
            const listagemRight = listagem.getBoundingClientRect().right;
            return {
                active: body.classList.contains('sigaa-ux-pesquisa-active'),
                innerWidth: window.innerWidth,
                scrollWidth: doc.scrollWidth,
                formWidth: form.getBoundingClientRect().width,
                selectWidth: select.getBoundingClientRect().width,
                inputDocenteWidth: inputDocente.getBoundingClientRect().width,
                buscarWidth: buscarBtn.getBoundingClientRect().width,
                listagemWidth: listagem.getBoundingClientRect().width,
                listagemDisplay,
                captionBgImage,
                h2FontVariant,
                viewActionRight,
                listagemRight,
                viewActions,
                titleLinks,
                hasBrandCopy: !!document.querySelector('#info-sistema .sigaa-ux-brand-copy'),
                actionIcons: document.querySelectorAll('.sigaa-ux-user-action-icon').length,
            };
        }"""
    )
    assert metrics["active"], f"[{width}px] body.sigaa-ux-pesquisa-active não aplicado"
    assert metrics["hasBrandCopy"], f"[{width}px] cabeçalho institucional não enriquecido"
    assert metrics["actionIcons"] == 5, f"[{width}px] esperado 5 ícones no menu-usuario, obtido {metrics['actionIcons']}"
    assert metrics["listagemDisplay"] == "table", f"[{width}px] tabela deve permanecer display:table (obtido {metrics['listagemDisplay']})"
    assert metrics["captionBgImage"] == "none", f"[{width}px] caption ainda tem background-image legado: {metrics['captionBgImage']}"
    assert metrics["h2FontVariant"] == "normal", f"[{width}px] h2 ainda tem font-variant: {metrics['h2FontVariant']}"
    assert metrics["viewActionRight"] <= metrics["listagemRight"] + 1, (
        f"[{width}px] botão lupa cortado na borda direita: {metrics['viewActionRight']} > {metrics['listagemRight']}"
    )
    assert metrics["viewActions"] == 3, f"[{width}px] esperado 3 ícones SVG na lupa, obtido {metrics['viewActions']}"
    assert metrics["titleLinks"] == 3, f"[{width}px] esperado 3 links nos títulos, obtido {metrics['titleLinks']}"
    assert metrics["scrollWidth"] <= metrics["innerWidth"], (
        f"[{width}px] overflow horizontal detectado: scrollWidth={metrics['scrollWidth']} > innerWidth={metrics['innerWidth']}"
    )
    assert metrics["listagemWidth"] <= metrics["innerWidth"] + 1, (
        f"[{width}px] tabela de resultados ultrapassou viewport: {metrics['listagemWidth']} > {metrics['innerWidth']}"
    )
    assert metrics["selectWidth"] <= metrics["formWidth"] + 1, (
        f"[{width}px] select ultrapassou o formulário: {metrics['selectWidth']} > {metrics['formWidth']}"
    )
    assert metrics["inputDocenteWidth"] <= metrics["formWidth"] + 1, (
        f"[{width}px] input docente ultrapassou o formulário: {metrics['inputDocenteWidth']} > {metrics['formWidth']}"
    )
    if width <= 768:
        assert metrics["buscarWidth"] >= metrics["formWidth"] - 40, (
            f"[{width}px] botão Buscar deveria ocupar largura total no mobile: {metrics['buscarWidth']} vs {metrics['formWidth']}"
        )


def assert_filter_interaction(page):
    page.fill('input[name="titulo"]', "Amazônia")
    titulo_checked = page.is_checked("#titulo")
    titulo_active = page.evaluate(
        "document.querySelector('#titulo').closest('tr').classList.contains('sigaa-ux-filter-active')"
    )
    assert titulo_checked and titulo_active, "Digitar em Título deveria marcar #titulo e ativar .sigaa-ux-filter-active"

    page.select_option('select[name="centro.id"]', "25")
    centro_checked = page.is_checked("#centro")
    assert centro_checked, "Selecionar Centro/Unidade deveria marcar #centro"


def assert_view_layout(page, width):
    metrics = page.evaluate(
        """() => {
            const doc = document.documentElement;
            const body = document.body;
            const h3 = document.querySelector('#conteudo h3.tituloTabela');
            const cronoWrap = document.querySelector('.sigaa-ux-cronograma-scroll');
            const planViewSvg = document.querySelectorAll('.sigaa-ux-planos-table .sigaa-ux-view-action svg').length;
            const planTitleLinks = document.querySelectorAll('.sigaa-ux-planos-table .sigaa-ux-title-link').length;
            return {
                viewActive: body.classList.contains('sigaa-ux-pesquisa-view-active'),
                innerWidth: window.innerWidth,
                scrollWidth: doc.scrollWidth,
                h3BgImage: getComputedStyle(h3).backgroundImage,
                h3FontVariant: getComputedStyle(h3).fontVariant,
                cronoWrapWidth: cronoWrap.getBoundingClientRect().width,
                planViewSvg,
                planTitleLinks,
            };
        }"""
    )
    assert metrics["viewActive"], f"[{width}px] body.sigaa-ux-pesquisa-view-active não aplicado"
    assert metrics["scrollWidth"] <= metrics["innerWidth"], (
        f"[{width}px view] overflow horizontal detectado: scrollWidth={metrics['scrollWidth']} > innerWidth={metrics['innerWidth']}"
    )
    assert metrics["h3BgImage"] == "none", f"[{width}px view] h3.tituloTabela com background-image: {metrics['h3BgImage']}"
    assert metrics["h3FontVariant"] == "normal", f"[{width}px view] h3.tituloTabela com font-variant: {metrics['h3FontVariant']}"
    assert metrics["cronoWrapWidth"] <= metrics["innerWidth"] + 1, (
        f"[{width}px view] cronograma container ultrapassou viewport: {metrics['cronoWrapWidth']} > {metrics['innerWidth']}"
    )
    assert metrics["planViewSvg"] == 1, f"[{width}px view] esperado 1 lupa SVG no plano, obtido {metrics['planViewSvg']}"
    assert metrics["planTitleLinks"] == 1, f"[{width}px view] esperado 1 link no título do plano, obtido {metrics['planTitleLinks']}"


def assert_planos_layout(page, width):
    metrics = page.evaluate(
        """() => {
            const doc = document.documentElement;
            const listagem = document.querySelector('#conteudo table.listagem');
            return {
                active: document.body.classList.contains('sigaa-ux-pesquisa-active'),
                innerWidth: window.innerWidth,
                scrollWidth: doc.scrollWidth,
                captionBgImage: getComputedStyle(listagem.querySelector('caption')).backgroundImage,
                legendSvg: document.querySelectorAll('.sigaa-ux-legend-icon svg').length,
                viewSvg: document.querySelectorAll('.sigaa-ux-view-action svg').length,
                h2FontVariant: getComputedStyle(document.querySelector('#conteudo > h2')).fontVariant,
            };
        }"""
    )
    assert metrics["active"], f"[{width}px planos] body.sigaa-ux-pesquisa-active não aplicado"
    assert metrics["scrollWidth"] <= metrics["innerWidth"], (
        f"[{width}px planos] overflow horizontal detectado: {metrics['scrollWidth']} > {metrics['innerWidth']}"
    )
    assert metrics["captionBgImage"] == "none", f"[{width}px planos] caption com background-image legado"
    assert metrics["legendSvg"] == 1, f"[{width}px planos] esperado 1 lupa SVG na legenda"
    assert metrics["viewSvg"] == 1, f"[{width}px planos] esperado 1 lupa SVG na tabela"
    assert metrics["h2FontVariant"] == "normal", f"[{width}px planos] h2 com font-variant: {metrics['h2FontVariant']}"


def find_chromium():
    return (
        os.environ.get("CHROMIUM_PATH")
        or shutil.which("chromium")
        or shutil.which("chromium-browser")
        or shutil.which("chrome")
    )


def main():
    with sync_playwright() as p:
        executable = find_chromium()
        launch_args = {"headless": True}
        if executable:
            launch_args["executable_path"] = executable
        browser = p.chromium.launch(**launch_args)

        try:
            for width in (320, 390, 768, 1024, 1280, 1440):
                page = browser.new_page(viewport={"width": width, "height": 900})
                load_fixture(page)
                assert_layout(page, width)
                if width in (390, 1280):
                    assert_filter_interaction(page)
                print(f"PASS {width}px: busca sem overflow horizontal e controles responsivos ok.")
                page.close()

            for width in (320, 390, 768, 1024, 1280, 1440):
                page = browser.new_page(viewport={"width": width, "height": 900})
                load_fixture(page, VIEW_FIXTURE)
                assert_view_layout(page, width)
                print(f"PASS {width}px: visualização de projeto sem overflow horizontal e responsiva ok.")
                page.close()

            for width in (320, 390, 768, 1024, 1280, 1440):
                page = browser.new_page(viewport={"width": width, "height": 900})
                load_fixture(page, PLANOS_FIXTURE)
                assert_planos_layout(page, width)
                print(f"PASS {width}px: meus planos de trabalho sem overflow horizontal ok.")
                page.close()
        finally:
            browser.close()


if __name__ == "__main__":
    main()
