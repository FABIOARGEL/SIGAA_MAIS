# Segurança e privacidade

## Princípio

O SIGAA MAIS deve melhorar a apresentação sem ampliar desnecessariamente o acesso a dados, credenciais, sessões ou operações acadêmicas. A proteção do usuário tem prioridade sobre conveniência de implementação.

## Regras obrigatórias

1. Nunca capturar, registrar, transmitir ou armazenar senha, matrícula, cookie, token ou conteúdo de autenticação.
2. Não persistir dados pessoais ou acadêmicos sem necessidade demonstrada, análise de risco e decisão documentada.
3. Não adicionar telemetria, analytics, scripts remotos ou chamadas de rede sem revisão explícita.
4. Não utilizar `eval`, `new Function`, código remoto ou dependências não revisadas.
5. Declarar somente hosts e permissões estritamente necessários.
6. Preservar formulários e submissões originais; não interceptar credenciais.
7. Não contornar controles de acesso, permissões ou mecanismos institucionais.
8. Evitar logs com nomes, matrículas, e-mails, notas, mensagens ou URLs com tokens.
9. Anonimizar capturas, HTML, fixtures e relatos antes de publicar.
10. Revisar mudanças no manifesto, login, formulários, armazenamento e rede com atenção especial.

## Dados de teste e colaboração

Issues, Pull Requests, commits, screenshots e fixtures não devem conter:

- nomes ou identificadores de estudantes/servidores;
- matrículas, e-mails, telefones ou endereços;
- notas, frequência, histórico, mensagens ou documentos acadêmicos;
- credenciais, cookies, tokens ou URLs temporárias autenticadas.

Não solicite credenciais reais para reproduzir um bug. Reproduções devem usar uma conta de teste autorizada ou fixture sanitizada.

## Revisão por mudança

Antes de integrar uma mudança que toque autenticação, formulários, requisições, armazenamento, hosts ou permissões, verificar:

- quais dados podem ser lidos ou alterados;
- se existe requisição externa nova;
- se algum dado vai para log, storage ou issue;
- se o manifesto ganhou escopo adicional;
- se o fluxo original permanece sob ação explícita do usuário;
- se a documentação de privacidade precisa ser atualizada.

## Limitações da auditoria atual

A inspeção estática deste pacote não substitui uma revisão de segurança completa, testes de penetração ou análise de comportamento em tempo de execução. Não há evidência suficiente para declarar certificação ou garantia de segurança.

## Reporte de vulnerabilidades

Não publique detalhes exploráveis de uma vulnerabilidade em issue pública. Use o mecanismo privado de reporte de vulnerabilidades do GitHub quando estiver habilitado no repositório ou o canal privado de contato que os mantenedores publicarem. Esse canal ainda precisa ser configurado antes da divulgação pública do projeto.
