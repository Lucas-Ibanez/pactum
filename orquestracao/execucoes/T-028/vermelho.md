# T-028 — vermelho documentado

Candidato: commit 4aa29d0 da branch tarefa/T-028 (parte da main 8e09ae0); `e2e/aceitacao.spec.ts` novo, do run T-028-72be0d5f (ciclo 0) com a Aceitação 9 refeita no run T-028-e5d112f9 (ciclo 1). Nenhum outro arquivo de e2e mudou.

## Ciclo 0

Portão BOOT-completo-ce157b84-958e-4456-ab80-0ae7c0e62a76 (commit 0cf3819): código 1, e2e 6 falhas e 135 aprovados em 2,0 min. Aceitação 4 nos três projetos (vermelho esperado) e Aceitação 9 nos três projetos, por erro do contrato: o ACEITACAO-01 pedia o cartão de água de E11 a E14, que a API-JORNADA aprovada não mostra. Contrato corrigido no commit 0cf3819; retorno em retorno-ciclo1.md.

## Ciclo 1

Portão BOOT-completo-2de3f11a-cdb1-4bbb-966a-7b29732a4120 (commit 4aa29d0): **código 1**, passos até marca verdes; e2e **3 falhas e 138 aprovados**; guardas não rodou por causa do e2e.

| Teste | Projetos | Mensagem | Situação |
| --- | --- | --- | --- |
| e2e/aceitacao.spec.ts:978 — Aceitação 4 | 1280, 1440, 1920 | `E00: cartão "Água da rede" deve exibir "Ficha técnica: ainda não emitida"` | Vermelho esperado (opção A); verde só com a interface T-029 |

As Aceitações 1 a 3 e 5 a 12 passam nos três projetos contra a interface atual.

**Tempo:** o e2e levou 5,4 min nesta rodada, contra 2,0 min no ciclo 0 com o mesmo arquivo de aceitação (diferença só na Aceitação 9). A lentidão foi geral: testes antigos e sem relação com a mudança também ficaram duas a três vezes mais lentos (por exemplo, o de movimento reduzido do bootstrap levou 31,6 s). Os mais longos do arquivo novo são as Aceitações 6 (42–54 s) e 12 (23–30 s), que percorrem a jornada inteira por contrato. O tempo será conferido de novo no portão da T-029.
