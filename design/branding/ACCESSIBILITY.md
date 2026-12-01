# Acessibilidade

Metas de implementação com referência às WCAG 2.2. O kit não é uma certificação de conformidade.

## Leitura e contraste

- Texto comum com pelo menos 4,5:1; texto grande com pelo menos 3:1 nos critérios aplicáveis.
- Sinais visuais necessários para identificar controles/estados com contraste adequado de pelo menos 3:1. Bordas decorativas do kit não são bordas funcionais.
- Nenhuma conclusão depende apenas de cor, posição, movimento ou hover.
- Layout útil a 320 CSS px, com zoom e preferências de tamanho preservadas.
- IDs em 12 px ficam restritos a metadados secundários; ações e prazos essenciais permanecem maiores.

## Teclado e foco

- Usar elementos nativos e primitivos acessíveis do projeto.
- Links navegam; botões executam ações locais. Não usar `div` clicável.
- Foco sempre visível e não encoberto por cabeçalho ou overlay.
- Ordem de tabulação acompanha a leitura; evitar `tabindex` positivo.
- Diálogos modais têm título, foco inicial pertinente, contenção de foco, Escape e retorno ao acionador.
- Painéis não modais não prendem o foco. Abertura de um detalhe precisa orientar quem usa leitor de tela sem obrigar anúncio de toda a página.
- Campus tem botões e equivalente em lista; não exige arrastar ou girar para encontrar o conteúdo.

## Alvos e dispositivos de toque

Meta do kit: alvos de toque de 44 × 44 CSS px. O mínimo AA da WCAG 2.2 para alvos de ponteiro é 24 × 24 CSS px, com as exceções e alternativas de espaçamento descritas no critério. A meta mais confortável do kit não deve ser confundida com o texto normativo.

## Semântica

- Uma H1 por página e hierarquia de headings coerente.
- Região principal e navegação rotuladas; link para pular ao conteúdo quando a estrutura se repetir.
- Tabelas com caption e associação de cabeçalhos; nomes acessíveis para unidades e valores.
- Campos com label persistente, erros específicos e associações por `aria-describedby`.
- `aria-live="polite"` para alteração relevante de etapa ou resultado, sem anunciar hover, frames ou números intermediários.
- Imagens da marca com alt adequado ao contexto; ícones decorativos escondidos de tecnologias assistivas.
- Estado selecionado comunicado por `aria-current`, `aria-selected` ou `aria-pressed` conforme o padrão utilizado, sem intercambiá-los indiscriminadamente.

## Movimento

Respeitar `prefers-reduced-motion` para CSS e JavaScript. Nenhuma ação ou conteúdo depende de completar uma animação. Sem loops de informação, piscadas ou movimento contínuo para chamar atenção.

## Verificação no frontend

Testar percurso inteiro com teclado, retorno de foco e leitura em tela estreita. Uma ferramenta automatizada como axe pode ajudar, mas não avalia sozinha entendimento, pertinência do alt ou a verdade dos estados. O relatório do kit documenta apenas verificações sobre seus próprios recursos e sua galeria.
