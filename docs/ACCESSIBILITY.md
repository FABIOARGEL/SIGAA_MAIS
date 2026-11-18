# Acessibilidade

## Objetivo

Acessibilidade deve orientar descoberta, UX, implementação e validação. A meta interna do produto é buscar WCAG 2.2 nível AA para os componentes sob controle da extensão. Essa meta não equivale a certificação, auditoria formal ou declaração de conformidade do SIGAA original.

## Diretrizes

| Tema | Diretriz de implementação e validação |
|---|---|
| Teclado | Toda ação criada pela extensão deve ser operável por teclado, com ordem de foco lógica e sem armadilha involuntária. |
| Foco | Indicador visível, com contraste suficiente e sem ser encoberto por cabeçalhos, menus ou drawers. |
| Semântica | Preferir elementos nativos; usar landmarks e títulos hierárquicos sem duplicar semântica original. |
| Nomes acessíveis | Botões, ícones funcionais e campos devem ter nome compreensível. Ícones decorativos devem ser ignorados por leitores de tela. |
| Estados | `aria-expanded`, `aria-controls`, `aria-current` e estados relacionados devem refletir o comportamento real. |
| Contraste | Medir texto, texto grande, ícones e limites de componentes nas combinações efetivamente usadas. Não usar cor como único sinal. |
| Toque | Alvos devem ser confortáveis; a meta interna preferencial é 44 × 44 CSS px sempre que o layout permitir. |
| Zoom e reflow | Não bloquear zoom. Conferir reflow e navegação com zoom ampliado e largura estreita. |
| Formulários | Preservar labels, associação de erros, autocomplete, nomes e comportamento de envio do SIGAA. |
| Tabelas | Preservar cabeçalhos e associação de células; rolagem contida deve ser operável quando necessária. |
| Movimento | Respeitar `prefers-reduced-motion`; animação não deve ser necessária para entender o estado. |
| Mensagens | Mensagens importantes devem ser textuais e programaticamente associadas quando aplicável. |

## Checklist por nova página

- [ ] Fluxo principal executável apenas por teclado.
- [ ] Foco visível e não encoberto.
- [ ] Ordem de tabulação previsível.
- [ ] Botões e links têm propósito e nome acessível.
- [ ] Elementos expansíveis comunicam estado.
- [ ] Contraste medido nas combinações relevantes.
- [ ] Informação não depende apenas de cor, posição ou animação.
- [ ] Zoom do navegador não é bloqueado.
- [ ] Conteúdo reflow em larguras estreitas sem perda funcional.
- [ ] Movimento reduzido é respeitado.
- [ ] Tabelas e formulários preservam semântica.
- [ ] Leitor de tela é verificado nos fluxos de maior impacto.

## Tokens existentes a revisar

O arquivo `src/styles/tokens.css` declara textos de 10px e 12px e a cor secundária `#64736c`. Esses valores não devem ser considerados acessíveis automaticamente. Medir contraste e legibilidade no contexto real e ajustar em mudança visual isolada.

## Limites de responsabilidade

A extensão não controla integralmente o HTML, a semântica ou a acessibilidade do sistema institucional. Ao encontrar barreiras do SIGAA original, documentar a limitação e evitar afirmar que o portal completo é acessível por causa de uma melhoria localizada.
