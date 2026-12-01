# Revisão T-001, ciclo 2 — revisor-claude

- **Papel:** revisor-claude, subagente nativo, somente leitura.
- **Registro do SubagentStop:** "papel":"revisor-claude","agentId":"a3e01dde4afdc9264","modelosObservados":["claude-opus-5-5"]
- **Candidato:** commit `cea1735`; tipos.ts com sha256 61514e49…; run do executor `T-001-92274547`; portão `BOOT-completo-50bd782b` (commit cea1735, código 0, 14/14 passos).

**Veredito sugerido: APROVADO**, com 4 achados menores que não bloqueiam.

| Item | Situação | Evidência |
|---|---|---|
| (a) fórmula / achado 2 | Resolvido | ComparacaoFaixaInteira e comparacaoFaixa removidos; ApuracaoBlocoAgua em L348–357 |
| (b) literais sem fonte / achado 3 | Resolvido, com ressalva (M2) | Tipos `*Proposto/*Proposta` com comentário padrão; ClassificacaoBlocoAgua separada em canônica e proposta (L336/339/345); todos listados nos riscos |
| (c) tempo nominal / achado 5 | Resolvido | Marcas de tipo em L189/192/195; nota sobre recorded_at |
| (d) molde / achado 4 | Parcial | EstadoCasoProjetado removido; EstadoFinanceiro e EstadoAgua.fichaEmitida continuam, fora do pedido (d) |
| (e) volume, BaseMonetaria, DefinicaoPrazo, BoletimAlerta | Resolvidos | L256/353, L78, L488–514, L285–299 |
| Achado 1 (vínculo do portão) | Resolvido | portão no commit cea1735 |
| Achado 8 | Encerrado | docs/mapeamento-dados.md:8 |

**Literais canônicos conferidos por amostragem, todos existentes:** constant_2026, express_synthetic_contract, ordem de AtorId, AcaoId, ChaveMonetaria e CenaId, os 7 valores de water_procedure, os 2 de transition, above_rule, insufficient_evidence, within_rule, TipoLancamentoFinanceiro, ANT-REC350, UM-01, m3 e os marcos E13, E13B e E14.

**Critérios:** C1 atendido (portão vinculado; o registro não traz o hash de tipos.ts). C2, C3, C4 e C5 atendidos.

**Achados menores:**

1. **M1:** os marcos E13, E13B e E14 tipam `conhecidoEm: InstanteEvento` (L419, L432, L575), enquanto `DimensoesTempo.conhecidoEm` é `InstanteConhecimento` (L206).
2. **M2:** os discriminadores 'presente', 'ausente' e 'completo' ficaram sem sufixo Proposto (L241, 247, 259, 271), embora estejam comentados e nos riscos.
3. **M3:** VolumeBlocoAgua e VolumeDiario têm a mesma estrutura; e `TipoPrazoProposto` não amarra a variante de DefinicaoPrazo (L489/L502).
4. **M4:** ConsequenciaHidricaPermitidaProposta (L552), L221 e L388 ficaram sem uso.

Não há runtime, fórmula, ausência tratada como zero, alteração dos tipos originais nem regressão nos ids. Sugestão do revisor: registrar M1–M4 para uma tarefa futura. R3 e integração cabem ao Lucas.
