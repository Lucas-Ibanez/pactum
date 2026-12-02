# T-030 — vermelho documentado

Candidato: commit f9f0f98 da branch tarefa/T-030 (execução T-030-a71163a2), sobre a main c728b9d. Portão BOOT-completo-ad72a86e-8401-458d-92f1-2ef7948a3eed, código 1, só no passo e2e: 139 passaram e 5 falharam. Vitest 79/79.

| Teste | 1280 × 720 | 1440 × 900 | 1920 × 1080 | Motivo |
| --- | --- | --- | --- | --- |
| Aceitação 4 (e2e/aceitacao.spec.ts:1287) | falha | falha | falha | E00: "Ficha técnica: ainda não emitida" deve aparecer antes de "Período normal" (posição 280, esperado menor que 13): a linha ainda está no fim do resumo (posição v2.4) |
| FICHA-01 (e2e/aceitacao.spec.ts:2172) | falha | falha | passa | E00: a linha não cabe na área visível do ancestral rolável (ancestral encontrado e linha dentro da janela; difere uma chave do objeto esperado) |

Os cinco são os motivos esperados pelo contrato: a interface ainda segue o v2.4. Em 1920 × 1080 a linha já cabe, como na medição do R3 da ACEITACAO-01. Nenhum outro teste falhou.
