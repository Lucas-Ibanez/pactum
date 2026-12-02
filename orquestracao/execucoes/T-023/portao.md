# T-023 — portão e repetição

Candidato: commit 7804757 da branch tarefa/T-023 (parte da main 786bd71); patch do papel no run T-023-106a3e94, só em e2e/evidencias.spec.ts.

- C1: BOOT-completo-2ea2b3e3-f651-45a0-bf35-4a9e32ef48e9, commit 7804757, **código 0**, os 14 passos verdes, e2e 78/78 em 2,4 min.
- C2: `playwright test e2e/evidencias.spec.ts -g "fechamento por botão e Escape" --project=chromium-1920 --repeat-each=20`, rodado pelo orquestrador sobre o candidato: **20 passed (46,1 s)**. Antes da correção, a mesma repetição com 8 rodadas teve 1 falha (diagnostico.md).
