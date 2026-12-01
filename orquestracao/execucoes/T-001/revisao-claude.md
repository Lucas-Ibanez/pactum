# Revisão T-001 — revisor-claude

- **Papel:** revisor-claude, subagente nativo do painel, somente leitura.
- **Modelo:** `claude-opus-5-5`, lido da transcrição pelo hook SubagentStop (orquestracao/log.jsonl, 2026-12-01T01:54:15Z). Esforço configurado: high.
- **Candidato:** commit `4c4f583` (branch tarefa/T-001), run do executor `T-001-4a1ecbff-3f7c-47d2-bd56-56139d481da9`.

## Nota do orquestrador (fatos verificados, não parecer)

- O workspace do executor **não continha** `dados/canonico/estados_esperados.json`: o contrato T-001 o excluiu da leitura, e isso foi conferido na cópia `.cache/agy-execucoes/T-001-4a1ecbff…/workspace`. Uma semelhança de forma com esse arquivo só pode ter vindo de docs/roteiro-v2.md, docs/stack-v2.md ou dos CSV de dados/canonico/dados/. O achado 4 continua válido como questão de projeto: tipos que antecipam o formato de saída de `projetar()`.
- O achado 1 foi tratado: o portão foi executado de novo com HEAD em `4c4f583`, e a nova evidência substitui a anterior no anexo do julgamento.

## Parecer (íntegra devolvida pelo subagente)

**Veredito sugerido: PRONTO FRACO.** O ponto ambíguo está em C2/C4: o contrato não diz se um conceito descrito em prosa nos docs pode receber um código literal criado pelo executor. Os ids canônicos e a separação entre ausência e zero estão corretos. Mas há literais criados sem registro de risco, um tipo que codifica o método de cálculo e um snapshot isomorfo a `estados_esperados.json`. Além disso, a prova de C1 não está ligada ao candidato.

Modelo pedido e observado: gemini-4-neon-high. O esforço não está comprovado (`esforcoObservado: "nao_exposto_pela_CLI"`, resultado.json:15).

| Critério | Situação | Evidência |
|---|---|---|
| C1 (contexto) | Sem prova vinculada | BOOT-completo-a9e1….json:9 registra `commit` 22ef33e, que é a baseline, e não 4c4f583. O registro não traz hash do patch nem de tipos.ts. |
| C2 | Parcial | Centavos, M3 e ausência estão corretos (L240–256, L259–273). Mas L332–339 descreve a fórmula, e vários literais não vêm de nenhuma fonte. |
| C3 | Atendido | L62–579 só tem `export type`/`interface`. Não há import, função, const, enum nem React. |
| C4 | Parcial | Todos os tipos novos têm comentário de fonte. Alguns comentários atribuem literais a fontes que não os contêm (L78, L325–329). A separação temporal é só nominal (L189/L192). |
| C5 | Atendido | As linhas 1–60 estão intactas; o diff toca um único arquivo; `raizIntacta`/`baseIntacta` true. |

### Achados

1. **Bloqueante para integração (C1): prova do portão sem vínculo.** A evidência aponta o commit 22ef33ec, não o candidato.
2. **Importante (C2): o tipo que codifica a fórmula.** `ComparacaoFaixaInteira` (tipos.ts:332–339) fixa `escalaBase: 100`, fatores e "volumeEscalado*". Isso reproduz o teste `98×V vs 100×orçamento` de stack-v2.md:293–301 e fere a independência do oráculo (stack-v2.md:585). Deve ser removido.
3. **Importante (C4/regra 4): literais que não estão nos dados e não foram registrados como risco.**
   - `above_rule_limited`, `inconclusive` e `applicability_pending` (L327–329).
   - `MotivoAusencia 'nao_fornecido'` (L237).
   - `SituacaoDocumentalPedido` (L441–447), `SituacaoPrazo` (L475–480), `SituacaoPlanoCorretivo` (L513–517), `ConsequenciaHidricaPermitida` (L531–536), `TipoPrazo` (L468–472) e `RegraCalendarioFicticio` (L465).
   - Esses literais deveriam estar marcados como "código proposto" ou listados nos riscos.
4. **Importante (estados esperados como molde):**
   - `EstadoFinanceiro` (L450–462) tem 9 contas na mesma ordem das chaves de estados_esperados.json:42–50.
   - `ApuracaoBlocoAgua`, `TotalMensalAgua` e `EstadoAgua.fichaEmitida` espelham o mesmo arquivo.
   - `EstadoCasoProjetado` (L569–579) antecipa o formato de saída de `projetar()`.
   - Ver a nota do orquestrador acima.
5. **Importante (tempo):** `InstanteEvento` e `InstanteConhecimento` são o mesmo campo `recorded_at`, então a distinção é só nominal. Emissão e registro no sistema ficaram de fora, o que o executor registrou como risco.
6. **Menor:** L78 atribui `'constant_2026'` a cenario.json `money_basis`, que é texto livre; o literal só aparece em economia_tres_anos.csv:2.
7. **Menor:** `ApuracaoBlocoAgua.volumeCompleto: VolumeDiario` (L347) é o total do bloco, não um volume diário.
8. **Menor:** as fontes estão em USD inteiros (`valor_referencia_usd`), e a conversão para centavos não está documentada.

### Conferidos sem divergência

- **Ids e literais:** `AtorId`, `AcaoId` (ordem de cenario.json), `EventoId`, `DocumentoId` (ordem do manifesto), `ChaveMonetaria`, `CenaId`, `TipoLancamentoFinanceiro`, `ProcedimentoHidricoCanonico` e `EstadoTransicaoCanonico`, além de `ANT-REC350`.
- **Ids `pacto`:** preservados.
- **Ausência não é zero:** respeitado.
- **Riscos do executor:** pertinentes, mas omitem o achado 3.
