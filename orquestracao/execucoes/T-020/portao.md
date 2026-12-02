# T-020 — portão C1 sobre o candidato

Candidato: commit 1f19ff9 da branch tarefa/T-020 (parte de tarefa/T-019 em 319b71c). Patch do papel: run T-020-672b1ca9 (`ferramentas/compilar_dados.ts`, `src/dominio/economia.ts`). O orquestrador rodou o compilador revisado com o Node fixado, gravou `src/gerado/economia.ts` e o registro das duas entradas novas em `src/gerado/manifesto-build.json`, e revisou a baseline (revisao-baseline.json). `compilar_dados.ts --verificar` passa.

## Resultado final

- BOOT-completo-2b9568f9-553c-4460-8e1e-0d1291e850b5: **código 0**, os 14 passos verdes (integridade, skills, agentes, tokens, dados, typecheck, lint, test, varredura, vite, orcamento, marca, e2e, guardas).
- Vitest 79/79, com o oráculo `testes/economia.oraculo.test.ts` do T-019 presente e inalterado, agora verde.
- e2e 78/78 em 2,4 min.

## Rodadas anteriores no mesmo commit (registradas)

- BOOT-completo-c512fd04: código 1, uma falha intermitente em `e2e/evidencias.spec.ts:925-931` no chromium-1920 (contenção de foco conferida de forma síncrona logo após Tab). Repetido isolado 8 vezes: 7 passaram, 1 falhou; a captura da falha mostra o foco dentro do diálogo. É fragilidade do teste do T-017 (escalada E2E-FOCO), não do T-020, que não toca a interface.
- BOOT-completo-108d7c0f: código 1, três estouros do limite de 90 s por teste com a máquina carregada (suíte em 5,9 min).
- BOOT-completo-56effd91 e 9aea541b: rodadas sobrepostas depois de interrupção de sessão (códigos 1 e 0); descartadas como evidência por terem rodado ao mesmo tempo.
