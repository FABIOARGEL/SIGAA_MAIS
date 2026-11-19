#!/usr/bin/env python3
"""Teste de integração com Chromium para o módulo Ambiente da Disciplina.

A fixture é sintética e anonimizada. Não substitui uma validação autenticada na UFOPA.
A porta de entrada da rota é verificada separadamente; no browser harness, a
condição é adaptada para a fixture porque o ambiente bloqueia navegação file/http.
"""
from __future__ import annotations

from pathlib import Path
import os
import shutil
import sys

try:
    from playwright.sync_api import sync_playwright
except ImportError as exc:  # pragma: no cover - mensagem de ambiente
    raise SystemExit("Instale Playwright: python -m pip install playwright") from exc

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "ava-regression.html"


def main() -> int:
    if not FIXTURE.is_file():
        raise SystemExit(f"Fixture não encontrada: {FIXTURE}")

    ava_source = (ROOT / "src/pages/ava/ava.js").read_text(encoding="utf-8")
    discente_source = (ROOT / "src/pages/discente/discente.js").read_text(encoding="utf-8")
    manifest = __import__("json").loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    ava_blocks = [block for block in manifest["content_scripts"] if "src/pages/ava/ava.js" in block.get("js", [])]
    assert ava_blocks, "Módulo AVA não está declarado no Manifest V3"
    ava_matches = set().union(*(set(block.get("matches", [])) for block in ava_blocks))
    assert "https://sigaa.ufopa.edu.br/sigaa/ava/PerfilUsuarioAva/form.jsf*" in ava_matches, "PerfilUsuarioAva deve carregar o módulo AVA"
    assert any(block.get("all_frames") is True for block in ava_blocks), "Rota AVA deve alcançar frames correspondentes"
    portal_blocks = [block for block in manifest["content_scripts"] if "src/pages/discente/discente.js" in block.get("js", [])]
    assert any("src/pages/ava/ava.js" in block.get("js", []) and "src/pages/ava/ava.css" in block.get("css", []) for block in portal_blocks), "Portal não carrega suporte estrutural ao AVA"
    assert "isAvaContext()" in ava_source and '"/ava/"' in ava_source, "AVA deve reconhecer a rota específica e a estrutura DOM"
    assert "isAvaRoute" in discente_source and "!isAvaRoute" in discente_source, "Portal deve evitar ativação sobre a rota AVA"

    errors: list[str] = []
    chromium_path = os.environ.get("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("chromium-browser")
    with sync_playwright() as playwright:
        launch_options = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
        if chromium_path:
            launch_options["executable_path"] = chromium_path
        try:
            browser = playwright.chromium.launch(**launch_options)
        except Exception as exc:
            raise SystemExit(
                "Não foi possível iniciar Chromium. Instale o navegador do Playwright "
                "ou defina CHROMIUM_PATH. Detalhe: " + str(exc)
            ) from exc
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        html = FIXTURE.read_text(encoding="utf-8")
        page.set_content(html)
        # O runner não navega para hosts externos: simula apenas o pathname da
        # navegação do portal para exercitar o conflito de identificadores.
        page.evaluate("window.__sigaaTestPath = '/sigaa/portais/discente/discente.jsf'")

        # Carrega os estilos e módulos da fixture como seriam aplicados na rota
        # do Portal, onde o SIGAA pode manter a URL enquanto mostra a Turma Virtual.
        for relative in [
            "src/styles/tokens.css",
            "src/styles/base.css",
            "src/styles/accessibility.css",
            "src/pages/discente/discente.css",
            "src/pages/ava/ava.css",
        ]:
            page.add_style_tag(content=(ROOT / relative).read_text(encoding="utf-8"))
        for relative in [
            "src/shared/dom.js",
            "src/shared/icons.js",
        ]:
            page.add_script_tag(content=(ROOT / relative).read_text(encoding="utf-8"))
        # O decorador do Portal é executado primeiro, mas deve se abster ao
        # encontrar o DOM completo do Ambiente da Disciplina.
        portal_test_source = discente_source.replace("window.location.pathname", "window.__sigaaTestPath")
        page.add_script_tag(content=portal_test_source)
        mobile_nav_source = (ROOT / "src/pages/discente/mobile-nav.js").read_text(encoding="utf-8")
        page.add_script_tag(content=mobile_nav_source)
        page.evaluate("""() => {
          document.body.classList.add('sigaa-ux-discente-active');
          const system = document.querySelector('#info-sistema');
          const oldBrand = document.createElement('div');
          oldBrand.className = 'sigaa-ux-brand-copy';
          const title = system.querySelector('h1');
          const subtitle = system.querySelector('h3');
          oldBrand.append(title, subtitle);
          system.prepend(oldBrand);
          const oldMark = document.createElement('span');
          oldMark.className = 'sigaa-ux-brand-mark';
          system.prepend(oldMark);
          document.querySelector('#painel-usuario').classList.add('sigaa-ux-user-panel');
        }""")
        page.add_script_tag(content=ava_source)

        page.wait_for_function("document.body.classList.contains('sigaa-ux-ava-active')")
        assert page.evaluate("window.__sigaaTestPath") == "/sigaa/portais/discente/discente.jsf"
        assert not page.locator("body").evaluate("e => e.classList.contains('sigaa-ux-discente-active')"), "O decorador do Portal contaminou a Turma Virtual"
        assert page.locator("#info-sistema .sigaa-ux-brand-copy").count() == 0, "A marca antiga do Portal não foi retirada"
        assert page.locator("#info-sistema .sigaa-ux-brand-mark").count() == 0, "O ícone antigo do Portal não foi retirado"
        assert page.locator("#info-sistema .sigaa-ux-ava-brand-copy").count() == 1, "A marca do Ambiente da Disciplina não foi aplicada"
        assert page.locator("#painel-usuario").evaluate("e => getComputedStyle(e).display === 'none'")
        assert page.locator(".sigaa-ux-mobile-header").count() == 0, "Cabeçalho mobile do Portal não deve aparecer sobre a Turma Virtual"
        assert page.locator("#sigaa-ux-ava-toolbar").count() == 1
        assert page.locator("#sigaa-ux-ava-backdrop").count() == 1
        assert page.locator("#barraEsquerda .sigaa-ux-ava-drawer-close").count() == 1
        assert page.locator("#barraDireita .sigaa-ux-ava-drawer-close").count() == 1
        assert page.locator(".sigaa-ux-ava-file-icon").count() >= 4, "PDF, tarefa e ícones de e-mail devem usar SVG"
        assert page.locator("#ajax-indicator img[src*='indicator.gif']").count() == 1, "O indicador GIF de AJAX deve ser preservado"
        assert page.locator("#conteudo img[src*='.png']").count() == 0, "Ícones PNG de materiais devem ser substituídos"
        assert page.locator(".rich-stglpanel-marker img").count() == 0
        assert page.locator("#toggleDireita img").count() == 0
        assert page.locator("#close-fixture").count() == 1
        assert page.locator("#close-fixture").evaluate("e => e.parentElement.classList.contains('sigaa-ux-ava-close-svg-wrap')")
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-ui-icon-svg").count() == 5, "Atalhos da Turma Virtual devem usar SVG"
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-ui-icon").count() == 5
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-action-button").count() == 5, "Os botões dos atalhos devem receber o padrão visual do projeto"
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-action-button").first.evaluate("e => e.getBoundingClientRect().height") >= 34, "Atalhos devem ter alvo de toque ampliado"
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-ui-icon-svg").first.evaluate("e => getComputedStyle(e).width") == "16px"
        assert page.locator("#formAcoesTurma .botaoPortalDiscente").count() == 1, "O nó original do ícone deve ser preservado"
        page.locator("#formAcoesTurma\\:botaoPortalDiscente").click()
        assert page.evaluate("window.__homeIconAction") == 1, "O handler original do atalho deve ser preservado"
        assert page.locator("#info-sistema .sigaa-ux-ava-brand-copy").count() == 1
        assert page.locator("#formAva .sigaa-ux-ava-topic").count() == 1
        assert page.locator("#barraDireita .sigaa-ux-ava-side-panel").count() == 2
        page.locator("#close-fixture").evaluate("e => e.click()")
        assert page.evaluate("window.__closeAction") == 1, "A troca visual do PNG não pode remover o handler original"

        # Mobile: uma única coluna, menu em gaveta e painel direito como accordions no fluxo.
        assert page.locator("#sigaa-ux-ava-toolbar").is_visible()
        assert page.locator('[data-ava-kind="menu"]').is_visible()
        assert not page.locator('[data-ava-kind="aside"]').is_visible(), "O mobile deve usar somente o hambúrguer no cabeçalho"
        page.wait_for_function("getComputedStyle(document.querySelector('#formMenu')).visibility === 'hidden'")
        assert not page.locator("#formMenu").evaluate("e => getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().right > 0")
        assert page.locator("#barraDireita").is_visible(), "Painéis complementares devem aparecer em fluxo vertical"
        assert page.locator("#barraDireita").evaluate("e => getComputedStyle(e).position === 'relative'")
        assert page.locator("#barraDireita .rich-stglpanel-body").nth(1).evaluate("e => getComputedStyle(e).display === 'none'"), "Painéis laterais devem iniciar recolhidos no mobile"
        assert page.locator("#ultimaNoticia").evaluate("e => e.classList.contains('sigaa-ux-ava-news-collapsed')")
        assert page.locator("#ultimaNoticia .conteudoNoticia").evaluate("e => getComputedStyle(e).display === 'none'")
        assert page.locator(".sigaa-ux-ava-topic").first.evaluate("e => e.classList.contains('sigaa-ux-ava-topic-collapsed')")
        assert page.locator(".sigaa-ux-ava-topic-content").first.evaluate("e => getComputedStyle(e).display === 'none'")

        # Accordion da notícia pode ser aberto e fechado por clique.
        news_heading = page.locator("#ultimaNoticia .sigaa-ux-ava-news-toggle")
        news_heading.click()
        assert page.locator("#ultimaNoticia .conteudoNoticia").evaluate("e => getComputedStyle(e).display !== 'none'")
        assert news_heading.get_attribute("aria-expanded") == "true"
        news_heading.click()
        assert news_heading.get_attribute("aria-expanded") == "false"

        # Os tópicos também funcionam por teclado sem substituir o conteúdo acadêmico.
        topic_heading = page.locator(".sigaa-ux-ava-topic-title").first
        assert topic_heading.get_attribute("role") == "button"
        topic_heading.focus()
        page.keyboard.press("Enter")
        assert page.locator(".sigaa-ux-ava-topic-content").first.evaluate("e => getComputedStyle(e).display !== 'none'")
        assert topic_heading.get_attribute("aria-expanded") == "true"
        page.keyboard.press("Space")
        assert page.locator(".sigaa-ux-ava-topic-content").first.evaluate("e => getComputedStyle(e).display === 'none'")
        assert topic_heading.get_attribute("aria-expanded") == "false"

        menu_toggle = page.locator('[data-ava-toggle="sigaa-ux-ava-menu-open"]')
        menu_toggle.click()
        page.wait_for_function("getComputedStyle(document.querySelector('#formMenu')).visibility === 'visible'")
        assert page.locator("#formMenu").is_visible()
        assert menu_toggle.get_attribute("aria-expanded") == "true"
        page.wait_for_function("document.activeElement === document.querySelector('#barraEsquerda .sigaa-ux-ava-drawer-close')")
        assert page.locator("#barraEsquerda .sigaa-ux-ava-drawer-close").evaluate("e => document.activeElement === e")
        assert page.locator("#sigaa-ux-ava-backdrop").is_visible()
        assert page.locator("#formMenu").evaluate("e => getComputedStyle(e).position === 'fixed'")

        # A busca deve localizar tanto itens quanto suas categorias.
        search = page.locator("#barraEsquerda .sigaa-ux-ava-drawer-search-input")
        search.fill("Arquivos")
        page.wait_for_function(
            "document.querySelector('#barraEsquerda .rich-panelbar-interior').hidden === true && "
            "document.querySelector('#barraEsquerda .rich-panelbar-interior:nth-of-type(2)')"
            ".querySelector('.rich-panelbar-content a').hidden === false"
        )
        assert page.locator("#barraEsquerda .rich-panelbar-interior").first.is_hidden()
        assert not page.locator("#barraEsquerda .rich-panelbar-interior").nth(1).is_hidden()
        search.fill("Materiais")
        page.wait_for_function(
            "document.querySelector('#barraEsquerda .rich-panelbar-interior:nth-of-type(2)')"
            ".querySelector('.rich-panelbar-content a').hidden === false"
        )
        search.fill("")
        page.wait_for_function(
            "document.querySelector('#barraEsquerda .rich-panelbar-interior').hidden === false"
        )

        # Enter dispara o click legado do cabeçalho RichFaces (fixture simula o widget).
        page.locator("#barraEsquerda .rich-panelbar-header").first.focus()
        page.keyboard.press("Enter")
        page.wait_for_function("document.querySelector('#barraEsquerda .rich-panelbar-content-exterior').style.display === 'block'")
        page.wait_for_timeout(40)
        assert page.locator("#barraEsquerda .rich-panelbar-header").first.get_attribute("aria-expanded") == "true"

        # Escape fecha a gaveta e devolve o foco ao acionador.
        page.keyboard.press("Escape")
        page.wait_for_function("getComputedStyle(document.querySelector('#formMenu')).visibility === 'hidden'")
        assert not page.locator("#formMenu").evaluate("e => getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().right > 0")
        assert page.evaluate("document.activeElement === document.querySelector('[data-ava-toggle=\"sigaa-ux-ava-menu-open\"]')")
        assert page.locator("#barraDireita").is_visible(), "Escape não deve remover os painéis inline"

        # Os accordions existentes do SimpleTogglePanel também respondem ao teclado.
        side_heading = page.locator("#barraDireita .rich-stglpanel-header").first
        assert side_heading.get_attribute("role") == "button"
        side_heading.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(40)
        assert page.locator("#barraDireita .rich-stglpanel-body").first.evaluate("e => e.style.display === 'block'")
        assert side_heading.get_attribute("aria-expanded") == "true"
        page.keyboard.press("Space")
        page.wait_for_timeout(40)
        assert page.locator("#barraDireita .rich-stglpanel-body").first.evaluate("e => e.style.display === 'none'")
        assert side_heading.get_attribute("aria-expanded") == "false"

        # O click nativo original do botão de turma e do link do menu continua executando.
        page.locator("#formAcoesTurma\\:botaoTrocarTurma").click()
        assert page.evaluate("window.__courseAction") == 1
        menu_toggle.click()
        page.locator("#barraEsquerda .rich-panelbar-content a").first.click()
        assert page.evaluate("window.__menuAction") == 1

        # Verifica a preservação do contrato de submissão dos formulários.
        assert page.locator("#formAva").get_attribute("action") == "/sigaa/ava/index.jsf"
        assert page.locator("#formAva").get_attribute("method") == "post"
        assert page.locator("#formMenu").get_attribute("action") == "/sigaa/ava/index.jsf"
        assert page.locator("#formMenu").get_attribute("method") == "post"

        # DOM incluído por uma resposta AJAX posterior também recebe os estilos/semântica.
        page.locator("#formAva").evaluate(
            "form => { const topic=document.createElement('div'); topic.className='topico-aula'; "
            "topic.innerHTML='<div class=\\\"titulo\\\">Tópico dinâmico</div>' + "
            "'<div class=\"conteudotopico\">Atualizado por AJAX<div class=\"item\"><img src=\"/sigaa/img/porta_arquivos/icones/pdf.png\" alt=\"PDF\"></div></div>'; form.appendChild(topic); }"
        )
        page.wait_for_function("document.querySelector('#formAva > .topico-aula:last-child').classList.contains('sigaa-ux-ava-topic')")
        assert page.locator("#formAva > .topico-aula:last-child .titulo").get_attribute("role") == "button"
        assert page.locator("#formAva > .topico-aula:last-child").evaluate("e => e.classList.contains('sigaa-ux-ava-topic-collapsed')"), "Tópicos incluídos por AJAX precisam receber o acordeão mobile"
        assert page.locator("#formAva > .topico-aula:last-child .sigaa-ux-ava-file-icon").count() == 1, "Ícones incluídos por AJAX também devem virar SVG"

        # Nenhum overflow horizontal em larguras de smartphone/tablet.
        for width in [320, 360, 390, 430, 600, 768, 980]:
            page.set_viewport_size({"width": width, "height": 844})
            page.wait_for_timeout(30)
            overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            assert overflow <= 1, f"Overflow horizontal em {width}px: {overflow}px"
            assert page.locator("#sigaa-ux-ava-toolbar").is_visible()
            assert page.locator("#barraDireita").is_visible()
            assert page.locator("#barraDireita").evaluate("e => getComputedStyle(e).position === 'relative'")
            assert page.locator(".ui-layout-resizer").evaluate("e => getComputedStyle(e).display === 'none'")
            assert page.locator("#conteudo").evaluate("e => getComputedStyle(e).position === 'relative'")

        # Desktop: grid em três áreas; os atalhos de recolher colunas não aparecem.
        page.set_viewport_size({"width": 1440, "height": 900})
        page.wait_for_timeout(50)
        assert page.locator('[data-ava-kind="menu"]').evaluate("e => getComputedStyle(e).display === 'none'")
        assert page.locator('[data-ava-kind="aside"]').evaluate("e => getComputedStyle(e).display === 'none'")
        assert page.locator("#formMenu").is_visible()
        assert page.locator("#barraDireita").is_visible()
        assert page.locator("#baseLayout").evaluate("e => getComputedStyle(e).display === 'grid'")
        grid_columns = page.locator("#baseLayout").evaluate("e => getComputedStyle(e).gridTemplateColumns.split(' ').length")
        assert grid_columns == 3, f"Desktop deve conter três colunas, recebeu {grid_columns}"

        # Cabeçalho segue o padrão visual do Portal do Discente.
        assert page.locator("#info-sistema .sigaa-ux-ava-brand-mark").evaluate("e => getComputedStyle(e).width") == "42px"
        assert page.locator("#info-sistema h1").evaluate("e => getComputedStyle(e).fontSize") == "17px"
        assert page.locator("#info-sistema h3").evaluate("e => getComputedStyle(e).display !== 'none'")
        assert page.locator("#cabecalho > div:not(#info-sistema)").evaluate("e => e.getBoundingClientRect().height") >= 80
        assert page.locator("#menuTurmaVirtual .sigaa-ux-ava-action-button").first.evaluate("e => e.getBoundingClientRect().height") >= 34

        # A faixa legada com a seta foi removida, incluindo o espaço da tabela.
        assert page.locator("#toggleDireita").evaluate("e => getComputedStyle(e).display === 'none'")
        assert page.locator("#barraDireita > table:first-of-type").evaluate("e => getComputedStyle(e).display === 'none'")

        # O contorno externo do menu foi removido sem apagar as bordas internas.
        assert page.locator("#formMenu").evaluate(
            "e => getComputedStyle(e).borderTopWidth === '0px' && "
            "getComputedStyle(e).outlineWidth === '0px' && "
            "getComputedStyle(e).boxShadow === 'none'"
        )
        assert page.locator("#barraEsquerda .rich-panelbar-interior").first.evaluate(
            "e => getComputedStyle(e).borderTopWidth === '1px'"
        )

        browser.close()

    if errors:
        print("Erros do navegador:")
        for error in errors:
            print(f" - {error}")
        return 1

    print("PASSOU: identificação por DOM, grid desktop em três áreas, accordions mobile, menu off-canvas,")
    print("        painéis laterais em fluxo vertical, overlay, SVGs, teclado, formulários e DOM dinâmico.")
    print("Limite: fixture sintética; a sessão autenticada real da UFOPA não foi exercitada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
