# Requisitos — SIGAA MAIS

Este documento reúne visão de produto, requisitos rastreáveis e regras de integração em uma única fonte oficial. Os estados refletem a evidência da cópia auditada, não promessas de roadmap.

## 1. Escopo do produto

O SIGAA MAIS moderniza a camada de apresentação do SIGAA. Não altera regras acadêmicas, permissões, dados, operações de negócio ou mecanismos de autenticação. A instalação UFOPA é a referência atual; suporte a outras instituições depende de validação.

## 2. Prioridade e estado

**Prioridade:** P0 = integridade essencial; P1 = consolidação das áreas existentes; P2 = evolução importante; P3 = evolução dependente de descoberta.

**Estado:** Código = implementação identificada; Código/Validação = existe código, mas falta validação; Planejado = não implementado; Investigar = falta evidência; Regra = condição obrigatória para qualquer entrega.

## 3. Requisitos funcionais

| ID | Requisito | Prioridade | Estado | Evidência / critério de aceite |
|---|---|---:|---|---|
| RF-001 | A extensão deve carregar somente nos hosts e caminhos declarados. | P0 | Código | Conferir `manifest.json` e testar fora das rotas autorizadas. |
| RF-002 | A tela de Login suportada deve receber melhorias de apresentação. | P1 | Código/Validação | Testar campos, envio, links e mensagens na instalação real. |
| RF-003 | O Portal inicial do Discente suportado deve receber melhorias de apresentação. | P1 | Código/Validação | Testar com sessão legítima de discente. |
| RF-004 | As páginas cobertas devem adaptar-se a mobile, tablet e desktop. | P1 | Código/Validação | Validar matriz de viewports e ausência de overflow não intencional. |
| RF-005 | A navegação mobile deve permitir abrir e fechar o drawer. | P1 | Código/Validação | Testar acionador, overlay, Escape, foco e retorno ao acionador. |
| RF-006 | As categorias disponíveis devem expor submenus sem substituir destinos originais. | P1 | Código/Validação | Testar os destinos reais do menu original. |
| RF-007 | A navegação de teclado do menu deve permanecer utilizável. | P1 | Código/Validação | Testar Tab, setas, Enter e Escape. |
| RF-008 | Notícias e atualizações podem ser recolhidas e expandidas sem eliminar o conteúdo original. | P1 | Código/Validação | Verificar estado, conteúdo, ARIA e controles. |
| RF-009 | Controles originais de atualização devem continuar operando. | P1 | Código/Validação | Validar controles `previousEl`, `pauseEl`, `nextEl`, `lerTudo` ou equivalentes reais. |
| RF-010 | A tabela de turmas deve preservar dados, cabeçalhos e relação entre colunas. | P1 | Código/Validação | Verificar componente curricular, local e horário com conteúdo realista. |
| RF-011 | Links, formulários, atributos `name`, `action`, `method` e eventos originais devem ser preservados. | P0 | Regra | Regressão funcional em cada alteração que toque esses elementos. |
| RF-012 | A extensão deverá identificar o contexto e ativar somente o módulo correspondente. | P1 | Planejado | Criar detector central depois do baseline de regressão. |
| RF-013 | A configuração institucional deverá ser isolada em adapters. | P2 | Planejado | Adapter reproduz a configuração atual antes de adicionar outra instalação. |
| RF-014 | Novas páginas poderão ser desenvolvidas como módulos independentes. | P2 | Investigar | Página, rota, DOM e fluxo descobertos antes da implementação. |
| RF-015 | O produto poderá acomodar experiências de outros perfis do SIGAA. | P3 | Investigar | Acesso legítimo, inventário e critérios específicos por perfil. |
| RF-016 | Uma nova instalação só poderá ser habilitada após análise de compatibilidade. | P2 | Planejado | Checklist de [COMPATIBILITY.md](COMPATIBILITY.md) concluído. |
| RF-017 | Diagnósticos de layout devem evitar exposição de dados pessoais. | P2 | Código/Validação | Revisar a saída de `SigaaUX.MobileWidth.report()` antes do uso público. |

## 4. Requisitos não funcionais

| ID | Categoria | Requisito | Prioridade | Critério verificável |
|---|---|---|---:|---|
| RNF-001 | Plataforma | Compatibilidade com Chrome/Edge Manifest V3. | P0 | Instalação limpa sem erro de manifesto. |
| RNF-002 | Segurança | Não coletar, registrar ou transmitir credenciais. | P0 | Revisão de código, APIs e aba Network. |
| RNF-003 | Integridade | Não alterar regras acadêmicas nem dados do SIGAA. | P0 | Alterações restritas à apresentação e semântica não destrutiva. |
| RNF-004 | Privacidade | Não armazenar dados pessoais sem justificativa e documentação explícitas. | P0 | Revisar storage, logs, telemetria e permissões por mudança. |
| RNF-005 | Privilégios | Declarar somente hosts e permissões necessários. | P0 | Toda ampliação possui justificativa, revisão e teste. |
| RNF-006 | Responsividade | Reflow em telas estreitas sem perda de conteúdo ou overflow não intencional. | P1 | Testar larguras de 320 a 1280 CSS px. |
| RNF-007 | Regressão | Melhorias mobile não podem degradar desktop. | P1 | Comparar cenários equivalentes antes/depois. |
| RNF-008 | Acessibilidade | Componentes novos devem seguir a meta de projeto WCAG 2.2 nível AA. | P1 | Checklist e testes; meta não significa certificação. |
| RNF-009 | Manutenibilidade | Responsabilidades e dependências devem ser explícitas. | P1 | Revisão de estrutura, nomes e acoplamento. |
| RNF-010 | Robustez | Inicialização idempotente e tolerante a elementos opcionais ausentes. | P1 | Reexecução não duplica elementos ou listeners. |
| RNF-011 | Desempenho | Evitar observers, listeners e processamento sem necessidade. | P1 | Revisão de ciclo de vida e profiling quando aplicável. |
| RNF-012 | Compatibilidade | Suporte deve ser declarado por instalação, rota e contexto. | P1 | Matriz de compatibilidade atualizada com evidências. |
| RNF-013 | Testabilidade | Cada entrega deve ter cenário e resultado de validação registrados. | P1 | Evidência manual ou automatizada, limitações e ambiente. |
| RNF-014 | Distribuição | O pacote não pode conter segredos ou arquivos não necessários à extensão. | P1 | Inspeção do ZIP e instalação limpa. |

## 5. Regras de integração com o SIGAA

| ID | Regra |
|---|---|
| RI-001 | O DOM do SIGAA é externo e pode mudar; seletores são dependências sujeitas a revisão. |
| RI-002 | Rotas e seletores de uma instalação não são presumidos universais. |
| RI-003 | Controles auxiliares devem acionar elementos originais quando houver ação nativa correspondente. |
| RI-004 | Recolher conteúdo visualmente não significa remover dados ou alterar estado acadêmico. |
| RI-005 | A ordem dos content scripts no manifesto deve refletir as dependências reais. |
| RI-006 | CSS deve ser escopado e evitar efeitos em páginas não suportadas. |
| RI-007 | Capturas, HTML, logs e fixtures devem ser anonimizados antes de entrar no repositório. |
| RI-008 | Nenhuma alteração de formulário, autenticação, requisição ou operação de negócio sem requisito explícito e revisão específica. |

## 6. Critérios transversais de aceite

Uma entrega só pode ser marcada como concluída quando:

1. A página, a instalação e o perfil foram identificados com evidência.
2. O problema e os comportamentos originais a preservar foram documentados.
3. Os critérios de aceite são observáveis.
4. A implementação está isolada e não introduz permissões ou dependências sem justificativa.
5. A validação aplicável em desktop, tablet, mobile, teclado e estados relevantes foi executada ou suas limitações foram registradas.
6. Não há erros relevantes introduzidos no console.
7. A documentação, cobertura e changelog foram atualizados.
8. O status declarado corresponde ao que realmente foi testado.

## 7. Rastreabilidade

- [Estado atual](CURRENT-STATE.md)
- [Cobertura de páginas](PAGE-COVERAGE.md)
- [Arquitetura](ARCHITECTURE.md)
- [Padrão de desenvolvimento de páginas](PAGE-DEVELOPMENT-STANDARD.md)
- [Testes](TESTING.md)
