# Vertical Slicing — Entregas independentes

## 1. Objetivo

Vertical slice é uma entrega pequena que atravessa descoberta, requisito, UX, implementação, teste e documentação e resolve um problema perceptível do usuário. A slice pode ser uma página, um componente transversal ou uma melhoria de navegação; não precisa corresponder a uma página inteira.

## 2. O que uma slice contém

- contexto de instalação, perfil e rota;
- problema observado e evidência;
- comportamento original a preservar;
- critérios de aceite;
- projeto de UX/UI nos dispositivos relevantes;
- implementação isolada;
- cenários de teste e regressão;
- documentação e registro de limitações.

## 3. Modelo de descrição

| Campo | Descrição |
|---|---|
| ID / título | Identificador e resumo curto |
| Instalação / perfil | Contexto real de uso |
| Página / rota | URL observada, sem parâmetros sensíveis |
| Problema | Dificuldade concreta e evidência |
| Escopo | Mudanças incluídas |
| Fora de escopo | O que não será tocado |
| Preservação | Links, formulários, eventos e regras originais |
| Critérios de aceite | Resultados observáveis |
| Dependências | Código, DOM, acesso e outras entregas |
| Testes | Navegadores, viewports e cenários |
| Evidências | Capturas e fixtures anonimizadas |
| Status | Investigação, pronta, desenvolvimento, validação ou concluída |

## 4. Decomposição sugerida

1. Descoberta: confirmar rota, DOM, fluxo e problema.
2. Especificação: registrar requisitos e limites.
3. UX/UI: desenhar hierarquia, estados e comportamento responsivo.
4. Integração: mapear links, formulários, eventos e dependências.
5. Implementação: manter o módulo e os estilos escopados.
6. Validação: testar a jornada e regressão.
7. Fechamento: atualizar documentação e changelog.

## 5. Quando não iniciar implementação

Não iniciar código de interface quando a rota não foi identificada, a página não foi observada, o perfil necessário não está disponível, as ações originais são desconhecidas ou o caminho de validação não existe. Nesse caso, a slice é de descoberta.

## 6. Independência e tamanho

Uma slice deve ser pequena o suficiente para uma revisão objetiva, mas completa o suficiente para não deixar controles sem ação ou documentação sem evidência. Dividir quando houver objetivos não relacionados ou áreas com risco/regressão muito diferentes.

## 7. Relação com o processo geral

- [PAGE-DEVELOPMENT-STANDARD.md](PAGE-DEVELOPMENT-STANDARD.md) define o processo universal para uma página.
- [REQUIREMENTS.md](REQUIREMENTS.md) mantém os requisitos rastreáveis.
- [PAGE-COVERAGE.md](PAGE-COVERAGE.md) registra descoberta e suporte.
- [DEVELOPMENT-WORKFLOW.md](DEVELOPMENT-WORKFLOW.md) define o fluxo de Git e revisão.
