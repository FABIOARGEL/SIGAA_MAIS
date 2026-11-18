# Roadmap por maturidade

O roadmap organiza a evolução do produto por capacidades e qualidade. **Não define uma fila fixa de páginas**: a escolha de cada página depende de impacto para os usuários, evidência, acesso para teste, risco e contribuições da comunidade.

Não há datas prometidas. Uma etapa avança por critérios verificáveis, não por calendário.

## Etapas de maturidade

| Etapa | Objetivo | Resultado esperado |
|---|---|---|
| 1. Fundação | Consolidar arquitetura documentada, padrões, governança e processo de contribuição | Base compreensível e revisável |
| 2. Baseline | Validar as experiências já existentes e estabelecer regressão | Evidências de Login, Portal do Discente e Ambiente da Disciplina, com fixtures e limitações registradas |
| 3. Padronização UX/UI | Consolidar tokens, acessibilidade, responsividade e componentes compartilhados | Design System validado por uso real |
| 4. Expansão modular | Permitir que qualquer nova página seja descoberta, especificada, implementada e testada isoladamente | Cobertura progressiva de páginas por entregas independentes |
| 5. Compatibilidade institucional | Separar diferenças observadas por adapters e validar outras instalações | Matriz de compatibilidade baseada em evidências |
| 6. Qualidade e manutenção | Ampliar testes, regressão, revisão de segurança e preparação de releases | Processo de release repetível |
| 7. Comunidade e distribuição | Facilitar issues, PRs, governança, documentação e distribuição | Contribuições sustentáveis e transparência de suporte |

## Priorização de novas entregas

Cada proposta deve ser avaliada considerando:

- impacto e frequência da tarefa para os usuários;
- gravidade do problema observado;
- número de pessoas/perfis afetados;
- disponibilidade de acesso legítimo para descobrir e testar;
- complexidade, risco e esforço estimado;
- dependências técnicas;
- reutilização potencial em outras páginas ou instalações;
- possibilidade de entregar e revisar o escopo de forma independente.

A prioridade deve ser explicada na issue. Não escolher uma página apenas porque aparece primeiro no menu ou porque parece simples de estilizar.

## Critérios para avançar

- A fundação está pronta quando colaboradores conseguem instalar, entender e seguir os padrões.
- O baseline está pronto quando os fluxos cobertos possuem evidência real e regressão repetível.
- A padronização está pronta quando tokens e componentes foram testados em páginas diferentes sem regressão.
- A expansão está pronta quando novas entregas seguem o padrão de página e são independentes.
- A compatibilidade está pronta apenas para cada instalação, rota e perfil testado.
- A distribuição está pronta quando versão, changelog, licença, privacidade e pacote são revisados.

## Riscos transversais

- Mudanças no DOM, JSF, menus ou scripts do SIGAA.
- Falta de acesso de teste a determinados perfis ou instalações.
- Ausência de fixtures e automação.
- Acoplamento institucional nos tokens e no código existente.
- Refatoração prematura sem baseline.
- Falta de licença ou canal privado de reporte de segurança.
