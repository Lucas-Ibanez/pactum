# T-008 — retorno do orquestrador sobre o ciclo 1

Candidato: commit 97bc739 (run `T-008-05fa7c84-d897-463f-a223-77fe3d489e7f`).

- **Portão completo** (`BOOT-completo-32e37a78`): integridade, skills, agentes, tokens, dados, typecheck, lint e Vitest 68/68 passam. Código 1 no passo `varredura`, com uma única mensagem: `Fonte fora da camada gerada: estilos/app.css`.
- **Causa:** `ferramentas/varredura.ts` usa `/font-family\s*:\s*(?!var\(--p-font-)/`. Com um espaço depois dos dois-pontos, o `\s*` recua e o lookahead passa, então `font-family: var(--p-font-sans);` (linhas 5 e 328 de `src/estilos/app.css`) é acusado por engano. O CSS anterior escrevia `font-family:var(--p-font-sans)`, sem espaço.
- **Passos restantes rodados à parte no mesmo candidato:** vite build ok; orçamento 106.053 bytes gzip (meta 200 KB); marca ok; guardas 50/50. Os e2e passaram 39/39 no ciclo 0, e o ciclo 1 só mudou uma anotação de tipo.

Correção pedida: escrever as duas declarações como `font-family:var(--p-font-sans);` e `font-family:var(--p-font-mono);`, sem espaço depois dos dois-pontos. O falso positivo do scanner fica registrado para uma tarefa de plataforma (regex `/font-family\s*:(?!\s*var\(--p-font-)/`).
