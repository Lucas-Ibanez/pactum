# T-011 — vermelho documentado

- **Candidato:** `e2e/cena.spec.ts` (novo) e acabamento em `e2e/replay.spec.ts`, run `T-011-d1983e43-3a47-4653-a53b-f131c582e5f5`.
- **Usabilidade:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; raiz intacta; cerca de 265 mil tokens.
- **Data:** 2026-12-01, antes da interface T-010.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| Portão completo (`BOOT-completo-7768e38a`) | código 1 | tudo passa até o passo e2e (typecheck, lint, Vitest 68/68, varredura, vite, orçamento, marca) |
| e2e | 51 falhas e 24 aprovados, 0 instáveis | falham os 12 testes de `cena.spec.ts` (×3 viewports) e os 5 testes de `replay.spec.ts` que usam o ajudante `conferirCartoesDoEstado`, agora com os grupos "Período normal" e "Janela de alerta" e o `aria-valuenow` da barra; passam o bootstrap e os outros 6 testes do replay |

A mudança em `replay.spec.ts` fica só no ajudante: as verificações de cada bloco de água passaram do texto do cartão inteiro para o grupo nomeado, e a barra ganhou a conferência de `aria-valuenow` e `aria-valuetext`. Nenhuma verificação foi removida ou afrouxada.
