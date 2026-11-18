# Releases e versionamento

## Fonte da versão

A versão executável da extensão é a propriedade `version` de `manifest.json`. Nesta cópia, ela é `0.0.4`.

Alterações apenas documentais não exigem aumento da versão do manifesto. Uma release deve representar um pacote funcional revisado.

## Convenção proposta

Adotar versionamento semântico como política do produto, respeitando também o formato aceito pelo Manifest V3:

- **PATCH:** correções compatíveis;
- **MINOR:** novas capacidades compatíveis;
- **MAJOR:** mudança incompatível de comportamento, configuração ou contrato público.

Enquanto o produto estiver pré-1.0, o mantenedor deve definir a política de incrementos antes de automatizar releases. Não antecipar números.

## Processo de release

1. Definir o escopo e revisar os requisitos relacionados.
2. Revisar `CURRENT-STATE.md`, `PAGE-COVERAGE.md` e compatibilidade.
3. Executar os testes aplicáveis e registrar o que não pôde ser testado.
4. Revisar segurança, privacidade, hosts e permissões.
5. Atualizar `CHANGELOG.md`.
6. Atualizar `manifest.json` somente quando a extensão funcional realmente receber uma nova versão.
7. Validar manifesto e todos os caminhos referenciados.
8. Instalar a extensão a partir de uma pasta limpa e testar o pacote.
9. Verificar o ZIP para garantir que não contém segredos, arquivos temporários ou fixtures sensíveis.
10. Criar tag Git anotada somente quando o histórico e a revisão estiverem disponíveis.

## Distribuição

A publicação em loja ou distribuição ampla é etapa futura. Antes dela, definir licença, política de privacidade, canal privado de vulnerabilidades e escopo exato de compatibilidade.
