# T-004 + T-005 — oráculo e motor (R3 aprovado e integrado)

| Etapa | Quem (modelo comprovado) | Resultado | Evidência |
| --- | --- | --- | --- |
| Interface | orquestrador (Claude Opus 5.5) | API do motor v1; v1.1 fecha 2 lacunas apontadas pelo motor | `orquestracao/tarefas/API-MOTOR.md` |
| Oráculo | oraculo, Gemini 4 Neon (`gemini-4-neon-high`) | 475 linhas, 28 testes; vermelho só por motor ausente | run `T-004-3ea829ff…`, commit `e1f5fc2`, `T-004/vermelho.md` |
| Revisão do oráculo | revisor-claude (`claude-opus-5-5`) | APROVADO no conteúdo | `T-004/revisao-claude.md` |
| Motor, ciclo 0 | dominio, Gemini 4 Neon | implementação completa; declarou 2 lacunas procedentes; 16/28 | run `T-005-a66aaad6…` |
| Motor, ciclo 1 | dominio, Gemini 4 Neon | `financial_status` pela v1.1; 26/28 | run `T-005-601ee76d…` |
| Motor, ciclo 2 | dominio, Gemini 4 Neon | ordem de `available_documents`; **28/28** | run `T-005-774e40a6…`, commit `588b062` |
| Portão C1 | orquestrador | código 0; Vitest 33/33; guardas 40/40 | `BOOT-completo-5a813b37…` (commit 588b062) |
| Revisão | revisor-claude (`claude-opus-5-5`) | **APROVADO** | `T-005/revisao-claude.md` |
| Julgamento conjunto | juiz-gemini (`gemini-4-neon-high`) | **APROVADO**, C1–C5 atendidos, só achados menores | run `T-005-J-ac4768c9…` |
| **R3 e integração** | **Lucas** | **Aprovado e integrado em main (merge 489acf6)** | diff: `git diff main 588b062 -- src ferramentas testes` |

- **Independência:** o motor não leu expectativas, a tabela de resultados nem os testes. Os retornos entre ciclos citaram só nomes de campos, e os dois verificadores confirmaram que não há tabela por evento. O oráculo continua idêntico desde o vermelho (blob 65efbb7).
- **Ciclos:** 2 de 3 no motor e nenhum no oráculo; nenhum PRONTO FRACO.
- **Achados menores em comum (revisor e juiz), para uma tarefa futura:**
  - `partial_receipt` como valor padrão sem condição explícita;
  - deslocamento -05:00 fixo e dia civil por `slice`, sem tratar horário de verão;
  - dias úteis da cura e da recomposição derivados da própria fonte;
  - o teste de determinismo não pega relógio capturado ao carregar o módulo.
- **Gemini nesta cadeia:** cerca de 1,2 milhão de tokens, sendo 201 mil no oráculo, 601 mil no motor (3 ciclos) e 404 mil no julgamento.
