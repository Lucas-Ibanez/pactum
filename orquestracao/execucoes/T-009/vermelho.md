# T-009 — vermelho documentado

- **Candidato:** `e2e/bootstrap.spec.ts` (reescrito, 160 linhas) e `e2e/replay.spec.ts` (novo, 943 linhas), run `T-009-b8111d42-ce11-471f-bd29-3e5f8bfe5bcc`.
- **Usabilidade:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; nenhuma ferramenta negada; raiz intacta. Uso: cerca de 500 mil tokens.
- **Data:** 2026-12-01, antes de existir a interface T-008.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| Portão completo (`BOOT-completo-8869628f`) | código 1 | integridade, skills, agentes, tokens, dados, typecheck, lint, Vitest 68/68, varredura, vite, orçamento e marca passam; só o passo e2e falha |
| e2e | 39 falhas (13 testes × 3 viewports), 0 passando, 0 instáveis | todas são falhas de asserção (`toHaveText`, `toBeVisible`) porque a tela ainda é o shell do bootstrap; nenhum erro de compilação ou de execução |

Riscos declarados pelo autor: a leitura de `dados/canonico/estados_esperados.json` supõe o Playwright rodando na raiz (premissa já usada pelo portão); a região viva é procurada por `[role="status"][aria-live="polite"]`, como o contrato define.

O portão completo fica verde só junto com a interface T-008, na branch `tarefa/T-008`, que parte desta.
