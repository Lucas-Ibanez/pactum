---
name: regras-do-dominio
description: Conferir contratos e implementar regras de água, financeiro e prazos da Pactum quando a tarefa autorizar domínio.
---
Leia docs/stack-v2.md §6–7 e docs/roteiro-v2.md §5–6 e §9. A fonte é dados/canonico/; src/gerado/ é derivado.
Dinheiro usa centavos inteiros; volume usa m³ inteiros com unidade. Não imputar ausência. Compare faixa por multiplicação cruzada e mantenha os blocos normal/alerta separados.
Pedido, aceite, honra e crédito são marcos diferentes. Idempotência usa escopo:referência:tipo; mesma referência com outro tipo pode ser legítima. Exposição não autoriza pedido sem as pré-condições.
Prazos são dias civis do calendário fictício, vencendo às 17h. Não use o relógio real como agora. Preserve eixos técnico, procedimento, plano e continuidade separados.
Antes do motor, exija o registro vermelho do oráculo independente. Não modifique expectativas, testes do oráculo ou fontes para fazer o portão passar.
