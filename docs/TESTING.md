# Estratégia de testes

## 1. Estado atual

Não há testes unitários nem `package.json` nesta cópia. `scripts/validate-project.mjs` é um verificador estático sem dependências para o manifesto, caminhos, sintaxe JavaScript e links locais da documentação. A regressão do menu possui fixture HTML e runner Playwright em `tests/run-menu-navigation-regression.py`. O runner carrega os módulos reais, simula a reutilização de uma tabela de submenu e a tentativa de fechamento tardio do JSCookMenu, e percorre as categorias com Chromium. Essa validação cobre o menu isolado, mas não substitui a execução em uma sessão autenticada real do SIGAA. A Turma Virtual possui fixture própria em `tests/ava-regression.html` e runner em `tests/run-ava-regression.py`.

## 2. Camadas de validação

Execute `node scripts/validate-project.mjs` antes de abrir um Pull Request. O script é uma checagem estática simples, não um runner de testes.

| Camada | Objetivo | Situação |
|---|---|---|
| Sintaxe | Detectar erros de parsing em JS | Verificada pelo script estático com Node.js |
| Manifesto | Validar JSON e caminhos declarados | Verificada pelo script estático |
| Unitário | Testar funções puras isoladas | Planejado |
| Integração | Testar módulos com DOM simulado/fixtures | Playwright/Chromium: regressão do menu do Discente, grid de três áreas desktop e coluna mobile com accordions; limitada às fixtures, mais prévia local do HTML observado sem scripts remotos |
| Funcional | Validar fluxos do SIGAA no navegador | Manual; sessão real pendente |
| Visual/responsivo | Comparar layouts e breakpoints | Manual; não há baseline visual versionado |
| Acessibilidade | Teclado, foco, semântica, contraste e leitor de tela | Manual; automação futura possível |
| Regressão | Verificar Login, Portal do Discente e Ambiente da Disciplina após mudanças transversais | Manual; regressão automatizada parcial nas fixtures |

## 3. Execução da regressão do menu

Instale Python, Playwright e Chromium. Em um ambiente com Playwright disponível:

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/run-menu-navigation-regression.py
```

O runner também usa `chromium`/`chromium-browser` disponível no PATH ou o caminho informado em `CHROMIUM_PATH`. Ele testa o drawer em 320, 390 e 768 CSS px; a navegação por teclado em 1024, 1280 e 1648 CSS px; e a interação por mouse. A sequência inclui Tab até cada categoria, espera do submenu, simulação de ocultação tardia do JSCookMenu, ArrowDown imediato, percurso com Tab/Shift+Tab, Escape, avanço após “Outros” e alternância por hover. A fixture simula uma tabela JSCookMenu compartilhada e uma rotina legada de fechamento; não representa a página completa nem comprova a integração em uma sessão real do SIGAA.

## 4. Teste do Ambiente da Disciplina

Com Playwright e Chromium disponíveis, execute:

```bash
python tests/run-ava-regression.py
```

O runner exercita o módulo com uma fixture sintética: Turma Virtual sob o pathname do Portal do Discente, exclusão dos decoradores do Portal, ativação por estrutura DOM, gavetas mobile, overlay, botões de fechar, Escape/retorno de foco, painéis RichFaces simulados por teclado, handlers originais preservados, contrato básico de formulários, reaplicação após DOM dinâmico e larguras entre 320 e 980 CSS px. Também simula os elementos de resizer do jQuery UI para verificar que não aparecem no mobile, cria uma região central absoluta para exercitar a composição do conteúdo e confirma que os atalhos de recolher colunas não aparecem no desktop. Verifica ainda os SVGs de navegação, materiais, painéis e atalhos do cabeçalho.

A navegação externa é simulada porque o ambiente de teste bloqueia acesso HTTP. A fixture não executa o backend JSF nem o motor jQuery UI Layout real; a geometria do grid é verificada na camada de apresentação. Uma prévia complementar usa o HTML real fornecido, mas remove scripts remotos do SIGAA. Portanto, AJAX real, sessão autenticada, modais, uploads, impressão e comportamento em produção continuam pendentes.

## 5. Baseline mínimo das páginas existentes

### Login

- A tela continua carregando em todas as rotas declaradas.
- Campos, labels, autocomplete e foco permanecem corretos.
- Envio do formulário mantém o destino e comportamento originais.
- Links auxiliares continuam levando ao destino original.
- Estados de erro e retorno não ficam ocultos ou ilegíveis.

### Portal do Discente

- Menu desktop abre e fecha conforme o SIGAA original.
- Navegação por Tab, setas, Enter e Escape funciona nos controles cobertos.
- Submenus e itens acionam os destinos originais.
- Drawer mobile abre e fecha por acionador, overlay e Escape.
- O foco entra e retorna de forma previsível.
- Notícias/atualizações expandem e recolhem sem perder controles originais.
- Tabela de turmas mantém cabeçalhos e conteúdo.
- Tablet e desktop não sofrem regressões decorrentes de regras mobile.

### Ambiente da Disciplina

- Cabeçalho e contexto da turma permanecem legíveis.
- Menu RichFaces e painéis SimpleTogglePanel expandem por mouse e teclado.
- Escape fecha os painéis mobile e devolve o foco ao acionador.
- Tópicos, materiais, notícias e controles acadêmicos originais permanecem acessíveis.
- Formulários conservam `action`, `method`, campos JSF e handlers originais.
- Conteúdo acrescentado por AJAX recebe a decoração sem duplicar listeners.
- Desktop apresenta três áreas: menu, conteúdo e painel acadêmico.
- Mobile apresenta uma coluna; apenas o menu é off-canvas e o painel acadêmico permanece no fluxo vertical.
- Última notícia, tópicos e painéis acadêmicos expandem/recolhem sem substituir ações originais.
- A sessão real ainda precisa validar os fluxos acadêmicos, jQuery UI Layout, JSF/AJAX, modais, uploads e impressão.

## 6. Matriz de viewport

Executar ao menos nas larguras: 320, 360, 375, 390, 430, 600, 768, 1024 e 1280 CSS px. Registrar altura quando um comportamento depender dela. A matriz não exige criar um breakpoint para cada largura.

## 7. Checklist transversal

1. Carregar a extensão sem erro de manifesto.
2. Inspecionar console antes e depois da interação.
3. Verificar links, formulários e eventos originais.
4. Testar mouse e teclado.
5. Verificar foco visível e ordem de foco.
6. Testar zoom do navegador e conteúdo longo.
7. Testar `prefers-reduced-motion`.
8. Medir contraste das combinações relevantes.
9. Verificar se observers/listeners não duplicam elementos após DOM dinâmico.
10. Inspecionar Network e confirmar que a mudança não introduziu requisições desnecessárias.
11. Repetir os fluxos relevantes em páginas existentes para identificar regressões.

## 8. Fixtures e dados de teste

As fixtures devem:

- usar HTML observado e anonimizado;
- remover nomes, matrículas, e-mails, notas, mensagens, identificadores e tokens;
- manter somente a estrutura necessária ao cenário;
- registrar instalação, rota genérica, data e elementos dependentes;
- nunca reproduzir cookies, sessões ou credenciais reais.

Não criar fixtures artificiais que sejam apresentadas como cópias fiéis de uma página real.

## 9. Ferramentas futuras

Playwright pode ser avaliado para testes de navegador/ extensão; axe-core pode apoiar verificações automatizadas de acessibilidade; um runner unitário deve ser escolhido quando existirem funções puras e fixtures que justifiquem a dependência. Nenhuma ferramenta está instalada ou configurada nesta cópia.

## 10. Registro de resultado

Todo registro de teste deve indicar:

- commit ou versão testada;
- instalação, host e rota;
- perfil de acesso utilizado (sem identificar a pessoa);
- navegador e versão;
- viewport e zoom;
- cenário e passos;
- resultado esperado e observado;
- evidência anonimizada;
- limitações e falhas conhecidas.

“Código escrito” e “verificação sintática” não equivalem a “funcionalidade validada”.


### Correção de identificação do Ambiente da Disciplina

O módulo AVA é testado por estrutura DOM, inclusive quando a página está sob a URL do Portal do Discente. O teste deve confirmar que o decorador do Portal não ativa `sigaa-ux-discente-active` quando existe a estrutura `#baseLayout`, `#formMenu #barraEsquerda`, `#barraDireita`, `#conteudo #formAva` e `#menuTurmaVirtual`; em seguida, deve confirmar a ativação de `sigaa-ux-ava-active`. A entrada `/sigaa/ava/index.jsf` permanece habilitada em frames correspondentes.
