# T-029 — portão

Candidato: commit b2e49cc da branch tarefa/T-029, que parte de tarefa/T-028 (803ef38, com os e2e de aceitação no commit 216bbbd); patch do papel no run T-029-97b69c0b, só em src/ui/CartoesAssunto.tsx e src/textos/pt-BR.ts (src/estilos/app.css, permitido, não mudou).

- C1: BOOT-completo-11935d62-8203-4025-bdbb-2c459974a497, commit b2e49cc, **código 0**, os 14 passos verdes; Vitest 79/79; e2e **141/141 em 2,9 min**, com as 12 Aceitações verdes nos três projetos (no vermelho do T-028, ciclo 3, só a Aceitação 4 falhava); guardas 50/50.
- Os e2e do T-028 estão presentes e inalterados: `git diff 216bbbd b2e49cc -- e2e/` vazio.
- C5: `git diff tarefa/T-028 b2e49cc --stat -- src/` lista só src/ui/CartoesAssunto.tsx (+5) e src/textos/pt-BR.ts (+2).
