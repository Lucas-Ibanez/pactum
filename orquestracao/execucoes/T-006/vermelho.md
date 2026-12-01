# T-006 — vermelho documentado

- **Candidato:** `testes/replay.oraculo.test.ts` (709 linhas), run `T-006-c7a8b9ea-7bc6-4676-8823-66f05b602acc`, patch sha256 `674152601e130bf958fbd01923931d83751373f57235559f062fc4f48d21deed`.
- **Oráculo:** `gemini-4-neon-high` no init e nos hooks; esforço pedido high, não exposto pela CLI; 13 invocações, nenhuma ferramenta negada; raiz e base intactas; `src/replay/navegacao.ts` ausente do workspace, como esperado. Uso: 177.036 tokens.
- **Data:** 2026-12-01, antes de existir qualquer implementação do replay.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| `tsc --noEmit` | código 1; 2× `TS2307: Cannot find module '../src/replay/navegacao'` e 3× `TS7006` em `c` (L95, L99, L299) | os TS7006 são callbacks sobre `capitulos`, que vira `any` sem o módulo |
| `tsc --noEmit` com uma declaração temporária só de tipos, copiada da API-REPLAY v1 (`src/replay/navegacao.d.ts`, apagada logo depois e nunca versionada) | código 0 | o oráculo é tipado corretamente contra a API; a falha vem só do módulo ausente |
| `vitest run testes/replay.oraculo.test.ts` | 1 arquivo falhou; nenhum teste executado; falha na importação de `../src/replay/navegacao` | falha exclusiva por implementação ausente |
| `oxlint testes/replay.oraculo.test.ts` | código 0, sem avisos | o arquivo do oráculo está limpo |

**Cobertura declarada pelo oráculo:**

- constantes, capítulos e `capituloDe`;
- todas as ações de navegação, com limites E00/E14, entradas inválidas (inclusive `NaN` e `Infinity` em `saltarCapitulo`) e preservação de foco;
- projeções iguais a `projetar(id)` por seis caminhos para os 16 eventos (stack §13.2, grupo Replay);
- volta de E14 a E00 sem revelar o futuro (roteiro §20.1 item 2);
- imutabilidade com `Object.freeze`;
- URL: ida e volta 16 × 5, formato exato, avisos, precedência e parâmetros repetidos (stack §8.2 e §13.2, grupo URL);
- teclado e modificadores;
- determinismo com relógio falso.

O portão completo fica verde só junto com a implementação T-007, numa branch que parte desta.
