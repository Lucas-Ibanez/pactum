# T-001 — cadeia completa (R3 aprovado e integrado)

| Etapa | Quem (modelo comprovado) | Resultado | Evidência |
| --- | --- | --- | --- |
| Implementação, ciclo 0 | dominio, Gemini 4 Neon (`gemini-4-neon-high`, init e hooks) | Rejeitado pelo adaptador: relatório fora do formato; diff estava dentro do contrato | `orquestracao/execucoes/T-001-610fb224…/resultado.json` |
| Implementação, ciclo 1 | dominio, Gemini 4 Neon | Concluído, só `src/dominio/tipos.ts` | run `T-001-4a1ecbff…`, commit `4c4f583` |
| Portão C1 | orquestrador (Claude Opus 5.5, painel) | Código 0, 47/47, commit `4c4f583` | `BOOT-completo-8fdfe7da…` |
| Revisão | revisor-claude (`claude-opus-5-5`, SubagentStop) | PRONTO FRACO | `T-001/revisao-claude.md` |
| Julgamento | juiz-gemini (`gemini-4-neon-high`) | PRONTO_FRACO | run `T-001-J-4b9c951f…` |
| Implementação, ciclo 2 (correção) | dominio, Gemini 4 Neon, com os pareceres como anexos | Concluído, correções (a)–(e) | run `T-001-92274547…`, commit `cea1735` |
| Portão C1 | orquestrador | Código 0, 47/47, commit `cea1735` | `BOOT-completo-50bd782b…` |
| Revisão | revisor-claude (`claude-opus-5-5`) | **APROVADO**, 4 achados menores | `T-001/revisao-claude-ciclo2.md` |
| Julgamento | juiz-gemini (`gemini-4-neon-high`) | **APROVADO**, C1–C5 atendidos, achados menores | run `T-001-J2-4e41fec7…` |
| **Aprovação R3 e integração** | **Lucas** | **Aprovado e integrado em main (merge c162761)** | diff exato: `git diff 22ef33e cea1735 -- src/dominio/tipos.ts` |

- **Ciclos de correção usados:** 2 de 3. **PRONTO FRACO usados:** 1 de 1. **Replanejamentos:** 0.
- **Esforço:** é o pedido (high); a CLI agy não o expõe.
- **Achados menores M1–M4** (revisor e juiz concordam), sugeridos para uma tarefa futura:
  - marca de tempo de `conhecidoEm` nos marcos;
  - discriminadores `presente`, `ausente` e `completo` sem sufixo Proposto;
  - `VolumeBlocoAgua` e `VolumeDiario` estruturalmente iguais;
  - tipos propostos sem uso.
