---
name: motion-system
description: Sistema de movimento do MVP Pactum (durações e easing por token, CSS e Web Animations API, redução de movimento, integridade do cenário). Use sempre que uma tarefa envolver animação, transição, hover, foco, troca de etapa ou abertura de painel e diálogo.
---

# Movimento no MVP

> Importada da landing (pactum.ai, skill `motion-system`, commit d26420a) e adaptada ao MVP pela ARQ-07. A landing usa a biblioteca `motion`; o MVP não a tem e não a instala (stack fixada; dependência nova só por decisão do Lucas). Aqui o movimento é CSS e Web Animations API, conforme `design/branding/MOTION.md`, que prevalece sobre esta skill.

## Tokens (em `src/estilos/tokens.css`, gerado: consumir, nunca redefinir)

| Token | Valor | Uso |
|---|---|---|
| `--p-duration-fast` | 120 ms | hover e pressão: cor e borda, sem salto de layout |
| `--p-duration-standard` | 180 ms | troca de seleção ou aba; entrada de bloco após interação (8 px + opacidade) |
| `--p-duration-panel` | 220 ms | abertura de detalhe, visor ou diálogo (até 12 px + opacidade) |
| `--p-duration-page` | 280 ms (teto) | troca de etapa; o conteúdo não espera a animação |
| `--p-ease-standard` | cubic-bezier(0.22, 1, 0.36, 1) | entrada |
| `--p-ease-exit` | cubic-bezier(0.4, 0, 1, 1) | saída |

Foco de teclado e atualização de valor: imediatos.

## Regras

1. Animar apenas `transform` e `opacity`; cor e borda podem ter transição curta. Nunca `width`, `height`, `top`, `left` ou `filter` pesado.
2. Sem scroll-jacking, rolagem suave sequestrada, seções presas ou paralaxe.
3. O primeiro render é útil: sem introdução de marca, sem conteúdo esperando animação, sem cascata de entrada no que não mudou. Conteúdo que não mudou mantém a posição.
4. Integridade do cenário: ao avançar a história, mostrar o novo evento e os valores diretamente. **Nunca interpolar números** (de US$ 350 mil a US$ 500 mil não há intermediários: não são fatos do caso). Honra e confirmação da beneficiária são marcos distintos; a animação não antecipa o crédito. Sem confete, pulso, cor de sucesso ou animação declarando conformidade global.
5. Cena do campus: sem tráfego, partículas, água correndo ou loop decorativo. Seleção pode deslocar um contorno ou realce discreto.
6. Carregamento local curto não ganha shimmer; ausência de documento é estado de conteúdo, não spinner infinito.
7. Nada pisca; nenhum loop chamativo.
8. `animationend` ou `transitionend` nunca é a única forma de liberar um bloqueio ou efetivar uma ação.

## Redução de movimento

Com `prefers-reduced-motion: reduce`: sem deslocamento, escala, entradas animadas ou rolagem suave; o estado final aparece de imediato e a mudança continua explícita por texto e estrutura. O bloco `@media (prefers-reduced-motion: reduce)` no fim de `src/estilos/app.css` é o ponto central: estenda-o, não o contorne. Em JavaScript (WAAPI), consulte `matchMedia('(prefers-reduced-motion: reduce)')`, não anime quando ativo, cancele se a preferência mudar e devolva a limpeza no efeito React. Referência: `design/branding/examples/motion.mjs` (copie o padrão; não importe do kit).

## Checklist

- [ ] Durações e easing só por `var(--p-duration-*)` e `var(--p-ease-*)`.
- [ ] Conferido com redução de movimento: tudo visível, nada preso em `opacity: 0`.
- [ ] Nenhum número animado; nenhuma antecipação de evento futuro.
- [ ] e2e de movimento reduzido verdes no portão.
