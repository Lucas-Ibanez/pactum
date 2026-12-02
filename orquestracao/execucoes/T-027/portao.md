# T-027 — portão

Candidato: commit cc35f5c da branch tarefa/T-027 (parte da main 5b945d2); patch do papel no run T-027-552458b5, só em ferramentas/varredura.ts.

- Rodada 1: BOOT-completo-d9c73b19-037d-4ea3-80b5-b3022441cca7, commit cc35f5c, **código 1**. Passos até marca verdes (varredura verde); e2e 89/90: o teste `e2e/economia.spec.ts:1195` (controles da etapa 7) no chromium-1920 falhou em `page.goto` com `net::ERR_NETWORK_CHANGED`, antes de carregar a página — evento de rede da máquina, sem relação com ferramentas/varredura.ts, que não entra no bundle. O passo guardas não rodou.
- Rodada 2 (repetição única): BOOT-completo-638040ad-1465-4cc1-a97c-dafdb2fd7faa, mesmo commit cc35f5c, **código 0**, os 14 passos verdes; Vitest 79/79, varredura OK, e2e 90/90 em 2,8 min, guardas 50/50.
- C2/C3: prova do orquestrador em prova.md (5/5 casos; importar não executa a varredura; CLI com código 0).
- C4: `git diff main cc35f5c --stat -- ferramentas/ testes/ e2e/ src/` mostra só ferramentas/varredura.ts.
