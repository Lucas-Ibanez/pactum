# T-025 — portão

Candidato: commit 0e02ea7 da branch tarefa/T-025, que parte de tarefa/T-024 (28c16df, com os e2e do T-024 no commit 90dc6b7); patch do papel no run T-025-57edc30c, só nos nove arquivos da escrita.

- C1: BOOT-completo-cd1639bd-3af3-4f58-96f1-a173e321bf7b, commit 0e02ea7, **código 0**, os 14 passos verdes; typecheck, lint, Vitest 79/79, varredura, Vite, orçamento, marca; e2e **105/105 em 1,8 min** (no vermelho do T-024 foram 12 falhas de A1 e A2 e 93 aprovados); guardas 50/50.
- Os e2e do T-024 estão presentes e inalterados: `git diff 90dc6b7 0e02ea7 -- e2e/` vazio.
- C5: `git diff tarefa/T-024 0e02ea7 --stat -- src/` lista só os nove arquivos da escrita (204 inserções, 106 remoções).
- A4: `grep -rn "colunaNarrativaRegiao\|textos.evidencias.abrirDocumento" src testes e2e` sem resultados.
