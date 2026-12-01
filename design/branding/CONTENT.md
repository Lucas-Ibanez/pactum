# Contrato de conteúdo do frontend

## Regra de autoridade

O frontend apresenta o motor de domínio. Este kit não acrescenta obrigações, atores, poderes, eventos ou documentos. Todos os exemplos do campus são sintéticos.

Os documentos de roteiro consolidado v2, tese v4 e arquitetura v2 foram consultados para preservar o escopo. Suas versões completas continuam no projeto. Aqui estão apenas os pontos necessários para evitar erros de interface.

## Estado inicial E00

| Campo | Apresentação |
|---|---|
| Empreendimento | Campus Horizonte, fictício |
| Referência regional | Lancaster County, Pensilvânia |
| Período apurado | Novembro de 2035 |
| Posição inicial | 03/12/2035, 09h, America/New_York |
| Água | Evidência insuficiente |
| Cobertura | 29 de 30 dias |
| Volume observado | 12.420 m³ |
| Total completo do mês | Desconhecido no estado inicial |
| Aporte confirmado | US$ 350 mil de US$ 500 mil |
| Recebimento | 70% |
| Saldo devido | US$ 150 mil |
| Garantia inicial | US$ 500 mil; detalhe separado do recebimento |
| Base monetária | USD constantes de 2026 |

Em E00, não revelar o registro tardio de 580 m³, o total posterior de 13.000 m³ nem o futuro crédito bancário. A regra vale também para tooltips, alt, resumos de IA e elementos ocultos ainda expostos ao leitor de tela.

## Semântica temporal e financeira

- Instante do cenário é diferente de período medido, emissão, disponibilidade e registro.
- Formatar instantes em `America/New_York` e em PT-BR; dias civis de medição não devem ser convertidos inadvertidamente pelo fuso.
- Valor observado parcial não é estimativa do mês completo e não vira zero por lacuna.
- Pedido e aceite não alteram recebimento confirmado.
- Na honra, há montante em conciliação; o crédito é um marco posterior da mesma transação.
- Redução da garantia não representa nova receita nem pagamento duplicado.
- Plano recebido não demonstra eficácia; venda anunciada não encerra assunção e acessos pendentes.
- O aporte continua devido durante a revisão hídrica.

## Conteúdo demonstrativo incluído

`examples/ui-fixture.json` tem apenas dados de apresentação do estado inicial. Seu campo `fixtureOnly` é verdadeiro. É um auxílio para a galeria; não contém a sequência canônica nem os documentos reais do caso e não pode ser transformado em produção silenciosamente.

Os componentes que exibem resultado, prazo ou competência devem receber esses valores de um adaptador do domínio. Texto do design system não autoriza pagamento, notificação ou decisão.

## Ausência e falha

Não substituir dado ausente por texto otimista. Explicar a lacuna, a conclusão limitada e o próximo ato aplicável. Se a aplicação ainda não recebeu o documento canônico, manter a referência identificada como indisponível em vez de gerar um extrato fictício.
