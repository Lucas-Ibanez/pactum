# Revisão T-005 (motor) e T-004 (oráculo) — revisor-claude

- **Registro do SubagentStop:** "papel":"revisor-claude","agentId":"a1d5768f613b6e949","modelosObservados":["claude-opus-5-5"]
- **Candidato:** commit 588b062; portão BOOT-completo-5a813b37 com código 0 e Vitest 33/33.

**Veredito sugerido: APROVADO.** Só há achados baixos e um médio de processo; nenhum bloqueia.

| Critério | Situação | Prova |
|---|---|---|
| C1 | Atendido | portão com código 0; Vitest com 5 testes de pacote e 28 do oráculo |
| C2 | Atendido | API em projetar.ts:13,27,36,87; projecao.ts:26-74; faixas 98×V e 102×V em agua.ts:116-117; null em agua.ts:175 e financeiro.ts:205-213; ordem v1.1 em projetar.ts:102 |
| C3 | Atendido | sem switch por id de evento nem constantes de resultado; src/dominio não cita estados_esperados; parametros.ts vem só de cenario.json, obrigacoes_resumo.json e eventos.json |
| C4 | Atendido | sem Date.now, new Date(), React, node: ou any; água só com multiplicação inteira (agua.ts:70-83) |
| C5 | Atendido | o ciclo 2 alterou só projetar.ts; src/gerado mudou pelo compilador; tipos.ts só recebeu acréscimos |
| T-004 continua válido | Sim | o oráculo tem o blob 65efbb7 tanto no patch do T-004 quanto no diff completo, ou seja, não mudou |

**Achados**

1. **Médio, de processo:** os retornos repassaram ao implementador quais campos falhavam no oráculo, sem valores. A correção virou regra na v1.1. A API pede atualizar os dois contratos quando a interface muda; o T-004.json foi anotado.
2. **Baixo:** `partial_receipt` é o valor padrão em financeiro.ts:115-153, sem condição explícita.
3. **Baixo:** o deslocamento -05:00 é fixo e o dia civil sai de slice(0,10) (financeiro.ts:111,211; prazos.ts:67-72); isso não serve para horário de verão.
4. **Baixo, informativo:** os dias úteis da cura e da recomposição são derivados da própria fonte (compilar_dados.ts:175-176), então o recálculo do motor não confere a §7.3 de forma independente; `parametros.curaTermina` não é usado.
5. **Informativo:** compilar_dados.ts lê estados_esperados só para validar no build. Isso é anterior ao T-005 e não chega ao runtime.
6. **Informativo:** a passagem de ação para literal de procedimento e de transição é efeito por ação, não tabela por evento.
