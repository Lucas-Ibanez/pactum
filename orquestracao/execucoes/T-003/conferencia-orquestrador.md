# T-003 — conferência do orquestrador após a revisão

Pedido do revisor-claude (T-003-R-7d633e0f, achado menor 3): provar que os testes do oráculo T-004 não mudaram.

- `git diff --name-only main..fc113a1`, fora de `orquestracao/`: só `src/dominio/tipos.ts`.
- `git diff --name-only main..fc113a1 -- testes e2e`: nenhum arquivo.
- Blob de `testes/projecao.oraculo.test.ts`: `65efbb708cacbc79ce49f2d609efcefb50ab275e` na `main` e em `fc113a1`, o mesmo registrado no contrato T-004 (`apiVersao`).
- O "Vitest 33/33 em 2 arquivos" do portão reúne `testes/projecao.oraculo.test.ts` e `testes/pacote.test.ts`. O texto "28 testes" do T-003.md vem do registro da cadeia T-004/T-005 e conta só os casos do oráculo.

Achados menores 1 e 2 do revisor (nota de `recorded_at` nos marcos E13/E13B e convenção de uso da marca `__volume`): não bloqueiam e ficam registrados para quando o motor passar a usar esses tipos. O achado 3, sobre o JSON repetido na resposta do agy, é conhecido: o parser aceita só o primeiro objeto, e a guarda correspondente passou.
