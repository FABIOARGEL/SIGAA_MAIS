# Contribuindo com o SIGAA MAIS

Obrigado por considerar uma contribuição. O projeto busca ser compreensível e revisável por pessoas com diferentes níveis de experiência. Uma boa contribuição é pequena, explica o problema, preserva o funcionamento original do SIGAA e registra o que foi realmente testado.

## Antes de começar

Leia:

1. [Visão do produto](docs/PRODUCT.md) e [estado atual](docs/CURRENT-STATE.md);
2. [arquitetura](docs/ARCHITECTURE.md);
3. [padrão de desenvolvimento de páginas](docs/PAGE-DEVELOPMENT-STANDARD.md);
4. [workflow](docs/DEVELOPMENT-WORKFLOW.md) e [convenções Git](docs/GIT-CONVENTIONS.md);
5. [segurança e privacidade](docs/SECURITY-PRIVACY.md).

## Tipos de contribuição

- correções de bugs;
- melhorias de UX/UI e responsividade;
- acessibilidade;
- documentação;
- testes e fixtures anonimizadas;
- investigação de novas páginas ou instalações;
- melhorias de arquitetura com motivação e evidência.

## Fluxo recomendado

1. Verifique se já existe issue relacionada.
2. Descreva o problema, instalação, perfil e página afetada.
3. Apresente evidências sanitizadas quando a mudança depender do DOM ou aparência.
4. Defina escopo, fora de escopo e critérios de aceite.
5. Crie uma branch curta com nome conforme `docs/GIT-CONVENTIONS.md`.
6. Faça uma mudança lógica por vez.
7. Execute as verificações possíveis e informe as não executadas.
8. Atualize documentação, cobertura e changelog quando aplicável.
9. Abra um Pull Request usando o template do repositório.

## Contribuindo com uma página

Siga integralmente o [Padrão universal de desenvolvimento de páginas](docs/PAGE-DEVELOPMENT-STANDARD.md). Uma proposta pode começar apenas com descoberta e evidências; não é necessário implementar uma página para contribuir.

## Qualidade esperada

- Não alterar regras acadêmicas ou dados do SIGAA.
- Não capturar credenciais ou dados pessoais.
- Não adicionar hosts, permissões, armazenamento ou requisições sem justificativa.
- Preservar links, formulários, eventos e navegação originais.
- Manter código e estilos isolados, legíveis e idempotentes.
- Usar tokens e considerar acessibilidade e responsividade.
- Documentar testes reais e limitações.
- Evitar mudanças não relacionadas ao objetivo do PR.

## Dados e evidências

Nunca envie senha, matrícula, nome, e-mail, cookie, token, nota, frequência, histórico, mensagem ou URL com sessão em issue, commit, Pull Request, captura ou fixture. Não peça credenciais reais para reproduzir problemas. Use uma conta de teste autorizada ou dados fictícios e anonimizados.

## Revisão

Mudanças em manifesto, hosts, permissões, autenticação, formulários, armazenamento, requisições ou eventos nativos exigem revisão adicional. O mantenedor pode solicitar redução do escopo, evidências adicionais ou testes de regressão antes da integração.

## Licença

Ainda não existe um arquivo `LICENSE` neste repositório. Até que o mantenedor defina e adicione uma licença, não presuma permissão de redistribuir ou relicenciar contribuições. A decisão de licença é uma pendência de governança.
