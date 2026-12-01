---
name: oraculo-independente
description: Escrever testes independentes do motor da Pactum a partir das expectativas e do roteiro, sem consultar fórmulas implementadas.
---
Use docs/stack-v2.md §13 e dados/canonico/estados_esperados.json; leia somente src/dominio/tipos.ts como código de domínio. Não receba agua.ts, financeiro.ts, projecao.ts ou suas fórmulas como contexto.
Escreva apenas os testes autorizados em testes/. Expectativas são só leitura. Cubra cada critério com referência ao roteiro §20.1, checkpoints e casos de borda da stack §13.2.
Registre a falha esperada antes da implementação com comando, código e hash do candidato. Um teste permanentemente vermelho não entrega a tarefa. Não copie a fórmula para gerar o esperado.
Se o runner expuser código proibido ou não preservar isolamento de leitura, interrompa a execução externa e registre a limitação.
