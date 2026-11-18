# Regras para desenvolvimento assistido por IA

Este documento define como ferramentas de IA devem analisar, planejar, implementar e revisar mudanças no SIGAA MAIS. A IA é uma ferramenta de apoio; o repositório, o DOM observado e os testes continuam sendo a fonte da verdade.

## 1. Antes de alterar código

A ferramenta deve:

1. Ler o `README.md` e os documentos relevantes em `docs/`.
2. Inspecionar `manifest.json`, identificando hosts, rotas, scripts, estilos e ordem de carregamento.
3. Localizar todos os arquivos relacionados e suas referências.
4. Inspecionar o código atual antes de propor substituições.
5. Identificar o comportamento original que deve ser preservado.
6. Verificar se a tarefa afeta outras páginas, breakpoints ou componentes compartilhados.
7. Definir arquivos autorizados, riscos, critérios de aceite e testes.

Não presumir a existência de seletor, página, rota, endpoint, variável ou funcionalidade que não tenha sido observada.

## 2. Regras de produto e arquitetura

- Tratar SIGAA MAIS como produto independente, multi-institucional em evolução.
- Tratar UFOPA como instalação de referência atual, não como limite do produto.
- Não afirmar que Core, Adapters ou outras camadas propostas já estão implementadas.
- Não reorganizar arquivos sem rastrear manifesto, imports, referências e ordem dos scripts.
- Não adicionar frameworks, dependências ou build sem justificativa.
- Não ampliar hosts e permissões por conveniência.
- Manter mudanças pequenas e reversíveis.

## 3. Regras de integração

Sem requisito explícito e revisão específica, é proibido:

- alterar regras acadêmicas, dados ou permissões;
- mudar `action`, `method`, `name`, valor ou destino de formulários;
- capturar ou registrar credenciais;
- interceptar requisições ou eventos originais desnecessariamente;
- substituir links do SIGAA por rotas inventadas;
- contornar mecanismos de acesso;
- criar requisições externas, telemetria ou armazenamento sem justificativa;
- executar código remoto, `eval` ou dependências não revisadas.

## 4. Regras de UX/UI

- Considerar a tarefa real e o contexto da página.
- Não aplicar o mesmo layout em páginas com estruturas diferentes.
- Não esconder conteúdo importante para mascarar overflow.
- Não usar `zoom` ou `transform: scale()` como solução genérica.
- Não converter tabelas em cards sem avaliar perda de comparação e semântica.
- Todo controle criado precisa executar uma ação real.
- Respeitar tokens, hierarquia, teclado, foco, zoom e movimento reduzido.

## 5. Regras de código

### JavaScript

- Respeitar `window.SigaaUX` até decisão formal de migração.
- Inicialização idempotente.
- Tratar ausência de elementos como possível.
- Definir ciclo de vida para observers e listeners.
- Respeitar a ordem do `manifest.json`.
- Não presumir compartilhamento de variáveis globais entre o contexto da página e o content script.

### CSS

- Escopar seletores à página/componente/estado.
- Reutilizar tokens adequados.
- Evitar `!important` indiscriminado e regras globais frágeis.
- Verificar conflitos com CSS original.
- Testar strings longas, tabelas e conteúdo realista.

## 6. Regras para documentação

Ao concluir uma alteração, atualizar apenas os documentos afetados, mas não deixar estado contraditório:

- cobertura de páginas;
- estado atual;
- requisitos;
- compatibilidade;
- ficha em `docs/pages/`;
- ADR, se houver decisão arquitetural;
- changelog.

Não declarar validação, compatibilidade, acessibilidade ou cobertura sem evidência.

## 7. Modelo reutilizável de prompt

```text
# Tarefa: [nome curto]

## Contexto
Produto: SIGAA MAIS
Instalação: [host observado]
Perfil/página: [perfil e rota observada]
Estado atual: [com base em código e documentação]

## Problema observado
[Descrever evidência, comportamento e impacto.]

## Resultado esperado
[Descrever comportamento observável e objetivo de UX/UI.]

## Escopo permitido
[Arquivos e áreas que podem ser alterados.]

## Fora de escopo
[O que não deve ser modificado.]

## Restrições
[Comportamentos originais, segurança, Manifest V3, acessibilidade.]

## Critérios de aceite
- [ ] ...

## Testes
[Viewports, estados, navegador, interação e regressão.]

## Entrega
[Listar arquivos, justificativa, verificações executadas e limitações.]
```

## 8. Relatório obrigatório da IA

A resposta final deve separar:

- **Alterado:** mudanças realizadas.
- **Verificado:** comandos e testes realmente executados, com resultado.
- **Não verificado:** depende de navegador, sessão, instituição ou perfil não acessível.
- **Pendente:** decisão ou trabalho futuro.

Não usar expressões como “100% funcional”, “compatível com todo SIGAA” ou “WCAG conforme” sem evidência suficiente.
