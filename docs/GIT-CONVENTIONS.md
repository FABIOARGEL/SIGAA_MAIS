# Convenções Git e versionamento

## 1. Princípios

- Commits pequenos, atômicos e com intenção clara.
- Uma alteração lógica por commit.
- Não misturar funcionalidade, refatoração e documentação sem necessidade.
- Não reescrever histórico compartilhado sem acordo dos mantenedores.
- Nunca criar commits ou tags fictícios para representar trabalho não realizado.

## 2. Branches

| Padrão | Uso |
|---|---|
| `main` | Linha estável e releases |
| `feat/<assunto>` | Nova capacidade ou melhoria |
| `fix/<assunto>` | Correção de comportamento |
| `refactor/<assunto>` | Reorganização interna sem mudança intencional de comportamento |
| `docs/<assunto>` | Documentação |
| `test/<assunto>` | Testes e fixtures seguras |
| `chore/<assunto>` | Manutenção e configuração |

A branch `develop` é opcional. Só deve existir se o volume de colaboradores e o processo de integração justificarem uma camada permanente adicional. Para contribuições pequenas, branch curta baseada em `main` e Pull Request costuma ser suficiente.

## 3. Conventional Commits

Formato:

```text
<tipo>(<escopo opcional>): <descrição no imperativo>
```

Tipos recomendados:

- `feat`: funcionalidade ou capacidade nova;
- `fix`: correção;
- `docs`: documentação;
- `refactor`: reorganização sem alteração intencional de comportamento;
- `style`: formatação ou estilos sem mudança funcional;
- `test`: testes;
- `chore`: manutenção, tooling ou configuração.

Exemplos:

```text
docs: establish page development standard
feat(login): improve form feedback
fix(student-menu): restore keyboard navigation
refactor(shared): isolate DOM helpers
test(student): add anonymized menu fixture
chore: normalize editor settings
```

Evite mensagens vagas como `update`, `fix bugs`, `final` ou `changes`.

## 4. Pull Requests

- Um PR deve resolver um problema ou entregar uma capacidade coesa.
- Descrever problema, solução, arquivos afetados e impactos.
- Incluir evidências visuais antes/depois quando houver mudança de interface e quando for seguro.
- Informar navegador, rota, viewport e cenários testados.
- Registrar o que não foi possível testar.
- Solicitar revisão específica para manifesto, login, formulários, armazenamento, rede e permissões.

## 5. Tags e releases

- Usar tags anotadas no formato `vX.Y.Z` quando houver release real.
- A versão executável da extensão é a propriedade `version` de `manifest.json`.
- O `CHANGELOG.md` registra alterações relevantes e limitações.
- Não aumentar a versão do manifesto apenas por reorganização documental.
- Não criar tag antes da revisão, das verificações e da preparação do pacote.

## 6. Histórico existente

O ZIP de referência não contém diretório `.git`. Portanto, esta fundação não cria commits, branches, tags nem atribui autoria retroativa. O mantenedor deverá inicializar ou conectar o repositório Git preservando o histórico que existir fora deste pacote.
