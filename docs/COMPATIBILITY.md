# Compatibilidade

## 1. Estado atual

A instalação configurada no manifesto desta cópia é a UFOPA, no domínio `sigaa.ufopa.edu.br`, com padrões de URL para Login, Portal inicial do Discente e Ambiente da Disciplina. Nenhuma outra instalação está configurada ou validada.

| Contexto | Situação |
|---|---|
| Chrome com Manifest V3 | Alvo declarado; teste real de instalação nesta auditoria não executado |
| Edge com Manifest V3 | Alvo declarado; teste real de instalação nesta auditoria não executado |
| Outros navegadores | Não testados |
| UFOPA | Host/rotas configurados; fixture do Ambiente da Disciplina executada; validação em sessão real pendente |
| Outra instituição | Não configurada nem validada |

## 2. O que precisa ser compatível

Compatibilidade deve ser registrada por combinação de:

- instalação e domínio;
- perfil de usuário;
- rota e página;
- versão/variante observada do SIGAA, quando identificável;
- estrutura DOM e seletores;
- fluxos e eventos originais;
- navegador e versão;
- viewport e estados testados.

Um resultado positivo em uma página não comprova compatibilidade com o portal inteiro.

## 3. Estratégia de adapters

A proposta é encapsular particularidades por instalação, mantendo o código comum independente de domínio e rótulos institucionais. O adapter poderá descrever hosts, rotas, seletores, textos, tema e capacidades observadas.

Essa camada ainda não foi implementada. Não criar adapter genérico com base apenas na instalação de referência; primeiro consolidar contratos e evidências suficientes.

## 4. Processo para avaliar outra instalação

1. Obter acesso autorizado ao ambiente e perfil que será analisado.
2. Identificar domínio, rotas, versão/variante e páginas relevantes.
3. Inspecionar DOM, links, formulários, eventos e elementos dinâmicos.
4. Produzir capturas/fixtures anonimizadas.
5. Comparar com a instalação de referência e registrar diferenças.
6. Definir explicitamente `matches` e permissões mínimas necessárias.
7. Implementar o adapter apenas para os comportamentos observados.
8. Testar cada rota, fluxo e viewport, incluindo regressão na instalação já suportada.
9. Atualizar a matriz, a cobertura e o estado atual.
10. Declarar suporte somente ao conjunto efetivamente validado.

## 5. Regras de segurança e compatibilidade

- Não usar curingas amplos de domínio como substituto de descoberta.
- Não assumir que rotas, IDs, classes, labels ou menus sejam universais.
- Não ampliar `permissions` ou `host_permissions` sem justificativa documentada.
- Não ativar módulos em perfis sem acesso legítimo para validação.
- Não afirmar compatibilidade com uma instituição por semelhança visual apenas.

## 6. Evidências e manutenção

Para cada instalação suportada, manter um registro em `PAGE-COVERAGE.md` e, quando houver mudanças significativas, um documento em `docs/pages/`. Registrar navegador, versão, rota, perfil, data, viewports, cenários e limitações sem armazenar dados pessoais.
