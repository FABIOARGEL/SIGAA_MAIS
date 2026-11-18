# Workflow de desenvolvimento

## 1. Ambiente

O pacote atual é uma extensão Manifest V3 baseada em JavaScript e CSS. Não possui dependências externas, `package.json`, bundler ou compilação identificados.

Ferramentas úteis:

- Chrome ou Edge para carregar a extensão em modo desenvolvedor;
- Git para controle de versão;
- Node.js apenas para verificações sintáticas JavaScript disponíveis no ambiente;
- editor com suporte a JavaScript, CSS, JSON e Markdown.

## 2. Preparação local

1. Clone o repositório.
2. Localize `manifest.json` na raiz.
3. Abra `chrome://extensions` ou `edge://extensions`.
4. Ative o modo desenvolvedor e carregue a pasta sem compactação.
5. Acesse uma rota configurada no manifesto.
6. Recarregue a página após alterar scripts ou estilos.
7. Use DevTools para inspecionar console, DOM, estilos e rede.

Não é necessário instalar bibliotecas apenas para carregar a extensão atual.

## 3. Fluxo de trabalho

1. **Entender:** leia `README.md`, `CURRENT-STATE.md` e documentos da área afetada.
2. **Investigar:** inspecione manifesto, código, referências e DOM real.
3. **Planejar:** defina escopo, fora de escopo, riscos e critérios de aceite.
4. **Isolar:** crie branch curta para uma mudança lógica.
5. **Implementar:** mantenha o diff focado; evite refatorações laterais.
6. **Verificar:** execute checagens estáticas e testes aplicáveis.
7. **Documentar:** atualize cobertura, estado, requisitos, ADR e changelog quando necessário.
8. **Revisar:** confira o diff, dados sensíveis, permissões e regressões.
9. **Integrar:** envie Pull Request pequeno e aguarde revisão.

## 4. Escopo de uma entrega

Prefira uma entrega independente e de ponta a ponta. Uma mudança pode incluir código, estilo, teste e documentação relacionados; não deve misturar correções não relacionadas apenas para reduzir o número de commits.

O desenvolvimento de qualquer página deve seguir [PAGE-DEVELOPMENT-STANDARD.md](PAGE-DEVELOPMENT-STANDARD.md). A organização de entregas está em [VERTICAL-SLICING.md](VERTICAL-SLICING.md).

## 5. Manifest V3

- O manifesto controla hosts, rotas, arquivos e ordem de carregamento.
- Verifique todos os caminhos declarados depois de mover ou renomear arquivos.
- Não ampliar `matches`, `permissions` ou `host_permissions` como conveniência.
- Preservar `run_at` e a ordem dos scripts, a menos que a mudança justifique e teste outra estratégia.
- Não criar service worker, popup ou options page sem requisito real.

## 6. Convenções de código

### JavaScript

- Respeitar o namespace `window.SigaaUX` até uma migração formal.
- Usar nomes descritivos e escopo local.
- Tratar seletores ausentes como possibilidade normal.
- Garantir idempotência em inicializações que podem ser repetidas.
- Evitar listeners/observers sem encerramento ou necessidade clara.
- Não ler, registrar ou transmitir credenciais.
- Não acessar variáveis da página presumindo que o contexto isolado as compartilhe.

### CSS

- Usar tokens existentes quando adequados.
- Escopar regras por página, componente e estado.
- Evitar `!important` indiscriminado e seletores globais frágeis.
- Não esconder conteúdo para mascarar problemas de largura.
- Testar conteúdo longo, tabelas, estados vazios e zoom.

### Arquivos

- Manter módulos próximos à responsabilidade.
- Não adicionar arquivos de backup, versões numeradas ou duplicatas.
- Atualizar o manifesto quando um arquivo ativo for movido.
- Não introduzir dependências sem justificativa documentada.

## 7. Verificações locais

Execute a validação estática do projeto (Node.js):

```bash
node scripts/validate-project.mjs
```

O script valida o JSON do manifesto, os caminhos JS/CSS declarados, a sintaxe dos scripts JavaScript e os links locais dos documentos Markdown. Não usa dependências externas. A checagem não substitui teste funcional no navegador.

Consulte [TESTING.md](TESTING.md) para a matriz de regressão e para distinguir verificações estáticas de testes reais.

## 8. Revisão antes de abrir Pull Request

- [ ] Escopo corresponde à issue.
- [ ] Manifesto e caminhos continuam coerentes.
- [ ] Nenhum arquivo ativo foi removido sem rastrear referências.
- [ ] Nenhum dado sensível ou segredo foi adicionado.
- [ ] Sem permissões, hosts ou dependências não justificadas.
- [ ] Testes e limitações estão descritos.
- [ ] Documentação relevante está atualizada.
- [ ] O diff não contém mudanças não relacionadas.
