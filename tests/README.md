# Testes do SIGAA MAIS

## Fixture de regressão do menu

A regressão automatizada é executada por `run-menu-navigation-regression.py`, usando Playwright e Chromium. Instale as dependências com `python -m pip install playwright` e `python -m playwright install chromium`; depois execute `python tests/run-menu-navigation-regression.py`. O runner pode usar `CHROMIUM_PATH` ou encontrar `chromium`/`chromium-browser` no PATH. A fixture carrega os módulos reais de `src/` e simula a tabela de submenu reutilizada e o fechamento tardio do JSCookMenu.

A execução verifica:

- carregamento dos itens corretos nas dez categorias do drawer;
- troca rápida entre “Outros” e “Relações Internacionais”;
- Tab revelando visualmente o submenu da categoria que recebeu foco, sem mover o foco para dentro dele;
- submenu permanecendo aberto quando o JSCookMenu tenta fechá-lo após o foco mudar;
- ArrowDown imediato entrando no submenu da categoria focada e posicionando o foco na primeira opção;
- Tab/Shift+Tab percorrendo itens, Escape retornando ao item pai e avanço após “Outros”;
- mouse/hover permanecendo funcional após a navegação por teclado;
- viewport mobile (320, 390 e 768 px) e desktop (1024, 1280 e 1648 px).
- Escape retornando ao item pai e Tab saindo corretamente depois da última categoria.

A fixture não reproduz toda a página do SIGAA nem substitui a validação em uma sessão real. Ela isola e cobre a regressão de associação/foco sem dados pessoais ou dependências externas.

## Fixture de regressão da busca de projetos de pesquisa

A regressão desktop e mobile da rota `buscarProjetos.do` é executada por `run-pesquisa-regression.py` sobre a fixture anonimizada `pesquisa-buscar-projetos-regression.html`, verificando ausência de overflow horizontal (320 a 1440 px), responsividade de selects/inputs largos, botões full-width no mobile e auto-marcação acessível de filtros.

## Regras para novas fixtures

1. Use HTML observado, reduzido ao necessário e anonimizado.
2. Não inclua contas, nomes, matrículas, notas, mensagens, cookies, tokens ou dados de sessão.
3. Registre os cenários e a instalação de origem sem preservar identificadores pessoais.
4. Atualize este arquivo caso adicione novos cenários.
5. Não use mocks para afirmar compatibilidade com uma página real sem validação no ambiente correspondente.
