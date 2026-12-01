# T-019 — vermelho documentado

- **Candidato:** `testes/economia.oraculo.test.ts` (596 linhas), run `T-019-c87ba73b-85ed-4f30-aa2c-5cc8297c72d7`.
- **Oráculo:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; raiz intacta; cerca de 172 mil tokens; 6 minutos; `src/dominio/economia.ts` ausente do workspace, como esperado.
- **Data:** 2026-12-01, antes de existir o motor.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| `tsc --noEmit` | código 1; 2× `TS2307` (módulo `../src/dominio/economia` ausente) e 3× `TS7006` em callbacks sobre o retorno do módulo | os TS7006 vêm do tipo `any` do módulo ausente |
| `tsc --noEmit` com declaração temporária só de tipos da API-ECONOMIA (`src/dominio/economia.d.ts`, apagada logo depois e nunca versionada) | código 0 | o oráculo é tipado corretamente contra a API |
| `vitest run testes/economia.oraculo.test.ts` | 1 arquivo falhou na importação; nenhum teste executado | falha exclusiva por motor ausente |
| `oxlint testes/economia.oraculo.test.ts` | código 0, sem avisos | arquivo limpo |

O portão completo fica verde só junto com o motor T-020, numa branch que parte desta.
