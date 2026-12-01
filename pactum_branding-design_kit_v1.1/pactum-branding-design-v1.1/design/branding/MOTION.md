# Movimento e fluidez

## Intenção

Movimento explica relações entre foco, detalhe, seleção e etapa da história. A navegação deve parecer contínua e responsiva. Não é necessário animar todo o painel para criar essa percepção.

## Implementação

CSS e Web Animations API são suficientes para a base do MVP e estão demonstradas em `examples/motion.mjs`. Isso mantém a arquitetura anterior, que dispensava uma biblioteca de animação. O pedido atual por fluidez é atendido sem impor dependência.

Se o projeto já usa Motion ou um caso de layout justificar sua adoção, mapear os mesmos tempos e a preferência por redução de movimento para a API da versão instalada, conferida na documentação oficial. Não instalar Motion e Framer Motion em paralelo. O kit não inclui imports ou versões de uma biblioteca não instalada.

## Presets

| Situação | Duração | Comportamento |
|---|---:|---|
| Hover / pressão | 120 ms | Cor e borda; sem salto do layout |
| Troca de seleção / aba | 180 ms | Conteúdo e indicador discretos |
| Abertura de detalhe | 220 ms | Deslocamento de até 12 px + opacidade |
| Entrada de bloco após interação | 180 ms | Deslocamento de 8 px + opacidade |
| Mudança de página | Até 280 ms | Orientação preservada; conteúdo não espera a animação |
| Foco de teclado | Imediato | Contorno visível desde o primeiro frame |
| Atualização de valor | Imediata | Valor final do estado, sem interpolação numérica |

Easing de entrada: `cubic-bezier(0.22, 1, 0.36, 1)`. Saída: `cubic-bezier(0.4, 0, 1, 1)`. Preferir transform e opacity; evitar animar largura, altura ou posição de muitos elementos a cada frame. Transições de cor podem ser curtas.

O primeiro render deve ser útil; sem introdução de marca que atrase a tarefa. Conteúdo que não mudou mantém posição e não reaparece em sequência.

## Cenário e integridade

- Ao avançar a história, mostrar o novo evento e os valores correspondentes diretamente.
- Não percorrer números entre US$ 350 mil e US$ 500 mil: os intermediários não são fatos do caso.
- Honra e confirmação da beneficiária são marcos distintos; animação não antecipa o crédito.
- Não usar cor de sucesso, confete, pulso ou animação para declarar conformidade global.
- Campus sem tráfego, partículas, água correndo ou loop decorativo. Selecionar um ponto pode deslocar um contorno ou realce discreto.
- Carregamento local curto não exige shimmer. Ausência de documento é um estado de conteúdo, não um spinner infinito.

## Redução de movimento

Com `prefers-reduced-motion: reduce`, remover deslocamento, escala, entradas animadas e rolagem suave. A mudança de estado e o foco continuam explícitos por texto e estrutura.

`styles/pactum.css` cobre transições CSS no escopo `.pactum-ui`. O helper JavaScript consulta a preferência, não anima quando ela está ativa e cancela a animação se ela mudar durante a execução. Em React, devolver a função de limpeza no efeito. Nunca usar `animationend` como única forma de remover um bloqueio ou efetivar uma ação.

## Exemplo

```js
import { enterPactum } from './motion.mjs';
// Depois de tornar o detalhe visível, sem aguardar para aplicar o estado:
const cleanup = enterPactum(detailElement, { panel: true });
// No unmount, navegação ou substituição:
cleanup();
```

Desempenho deve ser medido no produto real. O kit fornece presets, não uma promessa de taxa de quadros ou tempo de carregamento.
