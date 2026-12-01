# T-004 — vermelho documentado

- **Candidato:** `testes/projecao.oraculo.test.ts` (475 linhas), run `T-004-3ea829ff-0c12-4d84-ae05-67e242074c47`.
- **Oráculo:** `gemini-4-neon-high` no init e nos hooks; nenhuma ferramenta negada; `src/dominio/projetar.ts` ausente do workspace, como esperado.
- **Data:** 2026-12-01, antes de existir qualquer implementação do motor.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| `tsc --noEmit` | código 1; os únicos erros são 2× `TS2307: Cannot find module '../src/dominio/projetar'` | falha exclusiva por motor ausente |
| `vitest run testes/projecao.oraculo.test.ts` | código 1; `Cannot find module '../src/dominio/projetar'`; nenhum teste executado | falha na importação do motor ausente |
| `oxlint testes` | código 0, sem avisos | o arquivo do oráculo está limpo |

**Cobertura declarada:**

- 16 estados campo a campo, com dinheiro ×100, faixas em centésimos de m³ e `null`;
- ordem canônica dos eventos;
- critérios 2, 3, 4, 5, 7, 8, 9 e 10 do roteiro §20.1;
- bordas de `blocoAgua`, inclusive em UTC;
- determinismo com relógio falso;
- id inválido.

O portão completo fica verde só junto com o motor T-005, na branch `tarefa/T-005`, que parte desta.
