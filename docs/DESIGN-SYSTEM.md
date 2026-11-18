# Design System — SIGAA MAIS

## 1. Objetivo

Manter uma linguagem visual consistente entre páginas sem impor o mesmo layout a contextos diferentes. O Design System orienta componentes e estados; cada página deve adaptar a composição às tarefas e à densidade de informação do SIGAA.

## 2. Princípios

1. Conteúdo e tarefa antes da decoração.
2. Mobile First sem simplesmente ampliar a tela mobile para desktop.
3. Consistência de tipografia, espaçamento, estados e interação.
4. Acessibilidade desde a especificação.
5. Preservação do DOM e do comportamento original sempre que possível.
6. Reutilização baseada em padrões reais, não em abstrações prematuras.
7. Separação entre identidade do produto e personalizações institucionais.

## 3. Tokens existentes

Fonte: `src/styles/tokens.css`. Os valores abaixo descrevem o código recebido; não são uma certificação de contraste nem uma recomendação de tamanho mínimo.

### Cores neutras

| Token | Valor | Uso atual |
|---|---|---|
| `--sigaa-ux-ink` | `#1e2d28` | Texto principal |
| `--sigaa-ux-muted` | `#64736c` | Texto secundário |
| `--sigaa-ux-line` | `#e0e8e3` | Bordas e divisores |
| `--sigaa-ux-canvas` | `#f4f6f5` | Fundo geral |
| `--sigaa-ux-surface` | `#ffffff` | Superfície |
| `--sigaa-ux-surface-soft` | `#f7f9f8` | Superfície secundária |

### Cores de marca atualmente usadas

| Token | Valor |
|---|---|
| `--sigaa-ux-brand-950` | `#182e28` |
| `--sigaa-ux-brand-900` | `#1f3d35` |
| `--sigaa-ux-brand-700` | `#2e6b5a` |
| `--sigaa-ux-brand-500` | `#3d8b72` |
| `--sigaa-ux-brand-200` | `#c5ddd5` |
| `--sigaa-ux-brand-100` | `#e8f3ef` |
| `--sigaa-ux-brand-50` | `#f2f8f5` |

A paleta atual possui caráter verde associado à instalação de referência. Sua neutralização ou separação em tema institucional deve ser feita em entrega visual isolada, com comparação e validação, não apenas por renomear tokens.

### Estados semânticos

| Token | Valor |
|---|---|
| `--sigaa-ux-success` | `#2a7a52` |
| `--sigaa-ux-warning-text` | `#9a6c00` |
| `--sigaa-ux-warning-bg` | `#fdf8e8` |
| `--sigaa-ux-warning-line` | `#e8d08a` |
| `--sigaa-ux-error` | `#c0392b` |
| `--sigaa-ux-info` | `#1a5e8a` |

### Tipografia, espaçamento e forma

| Categoria | Valores atuais |
|---|---|
| Família | `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` |
| Tamanhos declarados | 10, 12, 13, 14 e 17 px |
| Espaçamento | 4, 8, 12, 16, 24 e 32 px |
| Raios | 6, 10, 14 e 20 px |
| Transição | `.15s ease` |
| Foco | `0 0 0 3px rgba(61, 139, 114, .30)`; cor `#3d8b72` |

Os tamanhos de texto de 10px e 12px merecem revisão de legibilidade. Não adicionar texto pequeno para acomodar informação; preferir hierarquia, quebra de linha e ajuste do layout.

## 4. Organização dos estilos

- `src/styles/tokens.css`: declara variáveis; não deve receber regras de componentes.
- `src/styles/base.css`: estilos gerais compartilhados.
- `src/styles/accessibility.css`: estados e melhorias transversais.
- `src/pages/<pagina>/*.css`: layout e componentes exclusivos da página.

Todo CSS novo deve ser escopado por página, componente ou estado controlado pela extensão. Evitar seletores globais que possam alterar páginas do SIGAA não cobertas.

## 5. Regras de componentes

### Botões e controles

- Usar elementos nativos apropriados (`button`, `a`, `input`).
- Todo controle precisa ter ação e nome acessível.
- Estado visual, `aria-expanded`, `aria-controls`, `disabled` e foco devem refletir o estado real.
- Áreas de toque devem ser confortáveis; meta interna de 44 CSS px quando o espaço permitir.

### Menus e drawer

- Manter hierarquia e destinos originais.
- Suportar teclado, Escape e retorno do foco.
- Impedir que o foco se perca atrás de um drawer aberto.
- Não esconder a única forma de alcançar uma ação.

### Cards e seções recolhíveis

- Usar quando houver agrupamento informacional real.
- O cabeçalho deve indicar a ação e o estado.
- O conteúdo oculto visualmente deve continuar coerente com o estado acessível.
- Não remover nós originais necessários ao SIGAA.

### Tabelas

- Preservar cabeçalhos e relações entre dados.
- Não converter automaticamente tabelas comparativas em cards.
- Em mobile, escolher entre reflow, rolagem contida ou prioridade de colunas com justificativa; nunca cortar informação silenciosamente.

### Formulários

- Não alterar `name`, `action`, `method`, tipo de campo, valores, autocomplete ou sequência de envio sem requisito e revisão específicos.
- Labels e mensagens devem estar associados semanticamente.

## 6. Responsividade

A página deve ser avaliada, no mínimo, nas larguras de 320, 360, 390, 430, 600, 768, 1024 e 1280 CSS px. Essa lista é uma matriz de teste, não uma ordem para criar um media query em cada largura.

- **Smartphone:** leitura em coluna, controle touch, conteúdo sem corte e navegação alcançável.
- **Tablet:** aproveitar largura sem comprimir elementos ou simplesmente esticar o layout mobile.
- **Desktop:** preservar densidade e navegação nativas sem regressões.

Não utilizar `zoom` ou `transform: scale()` como correção geral de responsividade. Não ocultar conteúdo apenas para eliminar overflow.

## 7. Acessibilidade

Seguir [ACCESSIBILITY.md](ACCESSIBILITY.md). Contraste deve ser medido para combinações reais de texto/fundo. Cor não pode ser o único indicador de estado. Respeitar zoom, foco visível, teclado e `prefers-reduced-motion`.

## 8. Evolução de tokens e temas

A evolução desejada é separar tokens fundamentais do produto e variáveis de tema institucional. Essa separação ainda não está implementada. A migração exige:

1. inventariar usos atuais;
2. classificar tokens neutros, semânticos e institucionais;
3. definir fallback neutro;
4. validar Login e Discente lado a lado;
5. medir contraste e regressão;
6. atualizar exemplos e documentação.

Não mudar identidade visual de todas as páginas no mesmo commit de uma funcionalidade.

## 9. Critérios para adicionar um componente compartilhado

Antes de criar um componente compartilhado, confirme que:

- existe pelo menos um padrão repetido ou necessidade transversal clara;
- o contrato e os estados são conhecidos;
- ele não depende de um seletor ou rótulo institucional;
- atende teclado, foco e leitores de tela;
- a implementação específica não ficaria mais simples e segura;
- possui documentação de uso e cenário de teste.
