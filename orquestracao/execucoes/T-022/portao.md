# T-022 — portão

Candidato da interface: run T-022-b2683596, aplicado em 08ed51b na branch tarefa/T-022 (parte de tarefa/T-021 em 64915ff). O ciclo 1 do T-021 (run T-021-639c4a80, commit 826bc63, só e2e/economia.spec.ts) entrou na tarefa/T-022 por merge em 57efa82; o diff de src/ entre 08ed51b e 57efa82 é vazio.

- Primeira rodada, BOOT-completo-23b02a3b (commit 08ed51b): código 1; e2e 87 passaram e 3 falharam, todas no teste do diálogo de sensibilidades, porque o teste procurava o h1 por getByRole com o diálogo modal aberto (página atrás do modal com aria-hidden). Defeito do teste, corrigido no ciclo 1 do T-021 (retorno-ciclo1.md).
- **C1, BOOT-completo-7dfefef6-ac5a-4113-baee-9ca49d721f6a (commit 57efa82): código 0**, os 14 passos verdes, Vitest 79/79, e2e 90/90 em 2,0 min.
