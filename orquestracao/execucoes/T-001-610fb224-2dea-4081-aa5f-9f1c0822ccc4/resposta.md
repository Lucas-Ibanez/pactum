{
  "tarefa": "T-001",
  "papel": "dominio",
  "status": "concluido",
  "resumo": "Conferido src/dominio/tipos.ts contra dados/canonico/, docs/stack-v2.md (§6, §7 e §13), docs/roteiro-v2.md (§5–6, §9 e §20.1) e docs/mapeamento-dados.md. Mantidos intactos os 9 tipos existentes usados por src/gerado/pacote.ts e ferramentas/compilar_dados.ts, e acrescentados apenas contratos de tipo exportados (type/interface), sem runtime, sem fórmulas e sem React, cobrindo IDs canônicos preservados, quatro dimensões de tempo e filtro de disponibilidade sem relógio real, dinheiro em centavos inteiros, volume em m³ inteiros com ausência explícita distinta de zero, blocos e classificação hídrica, marcos financeiros E13/E13B com idempotência composta e pré-condições, prazos em dias civis no calendário fictício (17h) e eixos separados incluindo continuidade em E14.",
  "arquivos_alterados": [
    "src/dominio/tipos.ts"
  ],
  "contratos_adicionados": [
    "IDs canônicos preservando nomes e ordem reais: AtorId, AcaoId, PermissoesCenario, EventoId, EventoFinanceiroId, DocumentoId, CenaId, ObrigacaoId, ChaveMonetaria",
    "Dimensões de tempo e visibilidade (sem relógio real): FusoOperacional, InstanteEvento, InstanteConhecimento, InstanteDisponibilidade, InstanteEmissao, InstanteRegistroBuild, CompetenciaMensal, IntervaloDiasCivis, ReferenciaTemporalCenario, FiltroDisponibilidade",
    "Unidades e ausência explícita distinta de zero: ValorMonetarioCentavos, UnidadeVolume, PontoMedicaoId, VolumeMedidoM3, MotivoAusenciaMedicao, LeituraDiariaMedida, TotalVolumeM3",
    "Água (W1) com blocos separados e classificação: BlocoAgua, StatusAplicabilidadeRegraAgua, RegraBlocoAgua, SituacaoCoberturaAgua, CoberturaEvidenciaAgua, ClassificacaoBlocoAgua, ApuracaoBlocoAgua, ApuracaoAguaMensal",
    "Financeiro (F1/G1), idempotência composta, contas separadas e marcos E13/E13B: EscopoFinanceiro, TipoLancamentoFinanceiro, TipoMarcoGarantia, ChaveIdempotenciaFinanceira, ResultadoIdempotenciaFinanceira, MarcoFinanceiro, MarcoHonraE13, MarcoCreditoConfirmadoE13B, ContasFinanceiras, PreCondicoesPedidoGarantia",
    "Prazos em dias civis (seg–sex sem feriados, vencimento às 17h): TipoPrazoContratual, SituacaoPrazo, RegraCalendarioFicticio, PrazoContratual",
    "Eixos separados e marco E14 (continuidade): EstadoProcedimentoAgua, EstadoPlanoCorretivo, EstadoAporteFinanceiro, EstadoGarantia, EstadoTransicaoAtivo, PendenciaTransicao, MarcoVendaAnunciadaE14, EstadoContinuidade, EixosCaso"
  ],
  "evidencias": [
    "src/dominio/tipos.ts (linhas 1–60 preservadas sem alteração; linhas 62–542 somente export type/export interface com comentários citando fonte)",
    "dados/canonico/cenario.json (actors, permissions, alert, monetary, scenes, timezone, money_basis)",
    "dados/canonico/eventos.json (ordem canônica E00..E13, E13B, E14; recorded_at, actor, action, documents)",
    "dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv (23 documentos D01..D21 com D08A, D08F e D22; available_at)",
    "dados/canonico/dados/leituras_parciais.csv, leitura_tardia.csv e leituras_completas.csv (colunas record_id, date_local, meter_id=UM-01, volume_m3, unit=m3, source_id, evidence_id, available_at, synthetic)",
    "dados/canonico/dados/lancamentos_consolidados.csv (FIN-01..FIN-05, ANT-REC350, E09, E10, E13, E13B, literais reais de tipo, transaction_id SIM-TX-GAR-150 compartilhado entre D16 e D22, request_id SIM-REQ-150)",
    "dados/canonico/dados/obrigacoes_resumo.json (F1, G1, W1, T1 e calendario)",
    "dados/canonico/guia_de_dados.md e dados/canonico/acoes_e_evidencias.md (chaves within_rule, above_rule, insufficient_evidence, ausência sem zero, separação de contas e competências)",
    "docs/stack-v2.md (§6.1–6.3, §7.1–7.4, §13.1–13.2), docs/roteiro-v2.md (§5–6, §9, §10, §13, §20.1) e docs/mapeamento-dados.md"
  ],
  "criterios": {
    "C1": "pendente_orquestrador (sem terminal no workspace; executar npm run portao com o patch aplicado)",
    "C2": "atendido (campos reais e unidades em centavos inteiros, m³ inteiros e ausência explícita distinta de zero, sem fórmulas em código ou comentários)",
    "C3": "atendido (src/dominio/tipos.ts contém apenas declarações export type/export interface; zero imports, zero React, zero runtime)",
    "C4": "atendido (cada tipo novo possui comentário curto citando arquivo e seção/campo da fonte; sem uso de estados_esperados.json como molde de snapshot)",
    "C5": "atendido (apenas src/dominio/tipos.ts alterado; Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote intactos)"
  },
  "riscos": [
    "Leitura sem inicio, fim e versaoExportacao nas fontes reais: docs/stack-v2.md §6.1 esboça esses campos, mas dados/canonico/dados/leituras_completas.csv (e docs/mapeamento-dados.md linha 22) não os fornece; os campos não foram inventados.",
    "Data de emissão ausente no manifesto: dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv trazem apenas available_at, sem campo separado de emissão (mencionado como dimensão contextual em docs/stack-v2.md §6.2); Documento não foi alterado.",
    "Array efeitos ausente em eventos.json: docs/stack-v2.md §6.1 esboça Evento.efeitos, mas dados/canonico/eventos.json possui apenas event_id, recorded_at, actor, action, documents e synthetic; não foi inventado tipo Efeito.",
    "Divergência de literais de tipo financeiro e ausência de coluna escopo: dados/canonico/dados/lancamentos_consolidados.csv usa credito_inicial_confirmado, pedido_autorizado, aceite_documental_sem_pagamento, honra_com_credito_a_conciliar e credito_beneficiaria_confirmado (sem coluna escopo e com ANT-REC350), enquanto docs/stack-v2.md §6.1 rascunha pedido_autorizado, aceite_documental, honra_informada e credito_confirmado com escopo F1|G1; ambos foram preservados em tipos explícitos para evitar perda de alinhamento no oráculo.",
    "Pacote atual (mantido intacto pela regra 2) não carrega permissions, alert, scenes (de cenario.json) nem os parâmetros de obrigacoes_resumo.json (F1/G1/W1/T1); os testes do oráculo e o motor futuro precisarão receber esses parâmetros por entrada complementar ou ampliação controlada em tarefa posterior.",
    "Valores fracionários em arquivos auxiliares: dados/canonico/dados/sensibilidades.csv (linha desconto10: 194126.89 e 55873.11 USD) é representável em Centavos inteiros, mas dados/canonico/dados/inferencia_opcional.json (missing_day_conservative_low_m3: 71.6 e high: 1088.4) usa m³ fracionários fora da regra de m³ inteiros do percurso principal (docs/roteiro-v2.md §17.4); não foram criados tipos de inferência fracionária no contrato principal."
  ],
  "verificacoes_pendentes": [
    "Executar npm run portao no orquestrador para validar typecheck (tsc --noEmit), Oxlint, varredura de domínio sem React e testes existentes com o patch aplicado."
  ]
}
{
  "tarefa": "T-001",
  "papel": "dominio",
  "status": "concluido",
  "resumo": "Conferido src/dominio/tipos.ts contra dados/canonico/, docs/stack-v2.md (§6, §7 e §13), docs/roteiro-v2.md (§5–6, §9 e §20.1) e docs/mapeamento-dados.md. Mantidos intactos os 9 tipos existentes usados por src/gerado/pacote.ts e ferramentas/compilar_dados.ts, e acrescentados apenas contratos de tipo exportados (type/interface), sem runtime, sem fórmulas e sem React, cobrindo IDs canônicos preservados, quatro dimensões de tempo e filtro de disponibilidade sem relógio real, dinheiro em centavos inteiros, volume em m³ inteiros com ausência explícita distinta de zero, blocos e classificação hídrica, marcos financeiros E13/E13B com idempotência composta e pré-condições, prazos em dias civis no calendário fictício (17h) e eixos separados incluindo continuidade em E14.",
  "arquivos_alterados": [
    "src/dominio/tipos.ts"
  ],
  "contratos_adicionados": [
    "IDs canônicos preservando nomes e ordem reais: AtorId, AcaoId, PermissoesCenario, EventoId, EventoFinanceiroId, DocumentoId, CenaId, ObrigacaoId, ChaveMonetaria",
    "Dimensões de tempo e visibilidade (sem relógio real): FusoOperacional, InstanteEvento, InstanteConhecimento, InstanteDisponibilidade, InstanteEmissao, InstanteRegistroBuild, CompetenciaMensal, IntervaloDiasCivis, ReferenciaTemporalCenario, FiltroDisponibilidade",
    "Unidades e ausência explícita distinta de zero: ValorMonetarioCentavos, UnidadeVolume, PontoMedicaoId, VolumeMedidoM3, MotivoAusenciaMedicao, LeituraDiariaMedida, TotalVolumeM3",
    "Água (W1) com blocos separados e classificação: BlocoAgua, StatusAplicabilidadeRegraAgua, RegraBlocoAgua, SituacaoCoberturaAgua, CoberturaEvidenciaAgua, ClassificacaoBlocoAgua, ApuracaoBlocoAgua, ApuracaoAguaMensal",
    "Financeiro (F1/G1), idempotência composta, contas separadas e marcos E13/E13B: EscopoFinanceiro, TipoLancamentoFinanceiro, TipoMarcoGarantia, ChaveIdempotenciaFinanceira, ResultadoIdempotenciaFinanceira, MarcoFinanceiro, MarcoHonraE13, MarcoCreditoConfirmadoE13B, ContasFinanceiras, PreCondicoesPedidoGarantia",
    "Prazos em dias civis (seg–sex sem feriados, vencimento às 17h): TipoPrazoContratual, SituacaoPrazo, RegraCalendarioFicticio, PrazoContratual",
    "Eixos separados e marco E14 (continuidade): EstadoProcedimentoAgua, EstadoPlanoCorretivo, EstadoAporteFinanceiro, EstadoGarantia, EstadoTransicaoAtivo, PendenciaTransicao, MarcoVendaAnunciadaE14, EstadoContinuidade, EixosCaso"
  ],
  "evidencias": [
    "src/dominio/tipos.ts (linhas 1–60 preservadas sem alteração; linhas 62–542 somente export type/export interface com comentários citando fonte)",
    "dados/canonico/cenario.json (actors, permissions, alert, monetary, scenes, timezone, money_basis)",
    "dados/canonico/eventos.json (ordem canônica E00..E13, E13B, E14; recorded_at, actor, action, documents)",
    "dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv (23 documentos D01..D21 com D08A, D08F e D22; available_at)",
    "dados/canonico/dados/leituras_parciais.csv, leitura_tardia.csv e leituras_completas.csv (colunas record_id, date_local, meter_id=UM-01, volume_m3, unit=m3, source_id, evidence_id, available_at, synthetic)",
    "dados/canonico/dados/lancamentos_consolidados.csv (FIN-01..FIN-05, ANT-REC350, E09, E10, E13, E13B, literais reais de tipo, transaction_id SIM-TX-GAR-150 compartilhado entre D16 e D22, request_id SIM-REQ-150)",
    "dados/canonico/dados/obrigacoes_resumo.json (F1, G1, W1, T1 e calendario)",
    "dados/canonico/guia_de_dados.md e dados/canonico/acoes_e_evidencias.md (chaves within_rule, above_rule, insufficient_evidence, ausência sem zero, separação de contas e competências)",
    "docs/stack-v2.md (§6.1–6.3, §7.1–7.4, §13.1–13.2), docs/roteiro-v2.md (§5–6, §9, §10, §13, §20.1) e docs/mapeamento-dados.md"
  ],
  "criterios": {
    "C1": "pendente_orquestrador (sem terminal no workspace; executar npm run portao com o patch aplicado)",
    "C2": "atendido (campos reais e unidades em centavos inteiros, m³ inteiros e ausência explícita distinta de zero, sem fórmulas em código ou comentários)",
    "C3": "atendido (src/dominio/tipos.ts contém apenas declarações export type/export interface; zero imports, zero React, zero runtime)",
    "C4": "atendido (cada tipo novo possui comentário curto citando arquivo e seção/campo da fonte; sem uso de estados_esperados.json como molde de snapshot)",
    "C5": "atendido (apenas src/dominio/tipos.ts alterado; Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote intactos)"
  },
  "riscos": [
    "Leitura sem inicio, fim e versaoExportacao nas fontes reais: docs/stack-v2.md §6.1 esboça esses campos, mas dados/canonico/dados/leituras_completas.csv (e docs/mapeamento-dados.md linha 22) não os fornece; os campos não foram inventados.",
    "Data de emissão ausente no manifesto: dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv trazem apenas available_at, sem campo separado de emissão (mencionado como dimensão contextual em docs/stack-v2.md §6.2); Documento não foi alterado.",
    "Array efeitos ausente em eventos.json: docs/stack-v2.md §6.1 esboça Evento.efeitos, mas dados/canonico/eventos.json possui apenas event_id, recorded_at, actor, action, documents e synthetic; não foi inventado tipo Efeito.",
    "Divergência de literais de tipo financeiro e ausência de coluna escopo: dados/canonico/dados/lancamentos_consolidados.csv usa credito_inicial_confirmado, pedido_autorizado, aceite_documental_sem_pagamento, honra_com_credito_a_conciliar e credito_beneficiaria_confirmado (sem coluna escopo e com ANT-REC350), enquanto docs/stack-v2.md §6.1 rascunha pedido_autorizado, aceite_documental, honra_informada e credito_confirmado com escopo F1|G1; ambos foram preservados em tipos explícitos para evitar perda de alinhamento no oráculo.",
    "Pacote atual (mantido intacto pela regra 2) não carrega permissions, alert, scenes (de cenario.json) nem os parâmetros de obrigacoes_resumo.json (F1/G1/W1/T1); os testes do oráculo e o motor futuro precisarão receber esses parâmetros por entrada complementar ou ampliação controlada em tarefa posterior.",
    "Valores fracionários em arquivos auxiliares: dados/canonico/dados/sensibilidades.csv (linha desconto10: 194126.89 e 55873.11 USD) é representável em Centavos inteiros, mas dados/canonico/dados/inferencia_opcional.json (missing_day_conservative_low_m3: 71.6 e high: 1088.4) usa m³ fracionários fora da regra de m³ inteiros do percurso principal (docs/roteiro-v2.md §17.4); não foram criados tipos de inferência fracionária no contrato principal."
  ],
  "verificacoes_pendentes": [
    "Executar npm run portao no orquestrador para validar typecheck (tsc --noEmit), Oxlint, varredura de domínio sem React e testes existentes com o patch aplicado."
  ]
}
{
  "tarefa": "T-001",
  "papel": "dominio",
  "status": "concluido",
  "resumo": "Conferido src/dominio/tipos.ts contra dados/canonico/, docs/stack-v2.md (§6, §7 e §13), docs/roteiro-v2.md (§5–6, §9 e §20.1) e docs/mapeamento-dados.md. Mantidos intactos os 9 tipos existentes usados por src/gerado/pacote.ts e ferramentas/compilar_dados.ts, e acrescentados apenas contratos de tipo exportados (type/interface), sem runtime, sem fórmulas e sem React, cobrindo IDs canônicos preservados, quatro dimensões de tempo e filtro de disponibilidade sem relógio real, dinheiro em centavos inteiros, volume em m³ inteiros com ausência explícita distinta de zero, blocos e classificação hídrica, marcos financeiros E13/E13B com idempotência composta e pré-condições, prazos em dias civis no calendário fictício (17h) e eixos separados incluindo continuidade em E14.",
  "arquivos_alterados": [
    "src/dominio/tipos.ts"
  ],
  "contratos_adicionados": [
    "IDs canônicos preservando nomes e ordem reais: AtorId, AcaoId, PermissoesCenario, EventoId, EventoFinanceiroId, DocumentoId, CenaId, ObrigacaoId, ChaveMonetaria",
    "Dimensões de tempo e visibilidade (sem relógio real): FusoOperacional, InstanteEvento, InstanteConhecimento, InstanteDisponibilidade, InstanteEmissao, InstanteRegistroBuild, CompetenciaMensal, IntervaloDiasCivis, ReferenciaTemporalCenario, FiltroDisponibilidade",
    "Unidades e ausência explícita distinta de zero: ValorMonetarioCentavos, UnidadeVolume, PontoMedicaoId, VolumeMedidoM3, MotivoAusenciaMedicao, LeituraDiariaMedida, TotalVolumeM3",
    "Água (W1) com blocos separados e classificação: BlocoAgua, StatusAplicabilidadeRegraAgua, RegraBlocoAgua, SituacaoCoberturaAgua, CoberturaEvidenciaAgua, ClassificacaoBlocoAgua, ApuracaoBlocoAgua, ApuracaoAguaMensal",
    "Financeiro (F1/G1), idempotência composta, contas separadas e marcos E13/E13B: EscopoFinanceiro, TipoLancamentoFinanceiro, TipoMarcoGarantia, ChaveIdempotenciaFinanceira, ResultadoIdempotenciaFinanceira, MarcoFinanceiro, MarcoHonraE13, MarcoCreditoConfirmadoE13B, ContasFinanceiras, PreCondicoesPedidoGarantia",
    "Prazos em dias civis (seg–sex sem feriados, vencimento às 17h): TipoPrazoContratual, SituacaoPrazo, RegraCalendarioFicticio, PrazoContratual",
    "Eixos separados e marco E14 (continuidade): EstadoProcedimentoAgua, EstadoPlanoCorretivo, EstadoAporteFinanceiro, EstadoGarantia, EstadoTransicaoAtivo, PendenciaTransicao, MarcoVendaAnunciadaE14, EstadoContinuidade, EixosCaso"
  ],
  "evidencias": [
    "src/dominio/tipos.ts (linhas 1–60 preservadas sem alteração; linhas 62–542 somente export type/export interface com comentários citando fonte)",
    "dados/canonico/cenario.json (actors, permissions, alert, monetary, scenes, timezone, money_basis)",
    "dados/canonico/eventos.json (ordem canônica E00..E13, E13B, E14; recorded_at, actor, action, documents)",
    "dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv (23 documentos D01..D21 com D08A, D08F e D22; available_at)",
    "dados/canonico/dados/leituras_parciais.csv, leitura_tardia.csv e leituras_completas.csv (colunas record_id, date_local, meter_id=UM-01, volume_m3, unit=m3, source_id, evidence_id, available_at, synthetic)",
    "dados/canonico/dados/lancamentos_consolidados.csv (FIN-01..FIN-05, ANT-REC350, E09, E10, E13, E13B, literais reais de tipo, transaction_id SIM-TX-GAR-150 compartilhado entre D16 e D22, request_id SIM-REQ-150)",
    "dados/canonico/dados/obrigacoes_resumo.json (F1, G1, W1, T1 e calendario)",
    "dados/canonico/guia_de_dados.md e dados/canonico/acoes_e_evidencias.md (chaves within_rule, above_rule, insufficient_evidence, ausência sem zero, separação de contas e competências)",
    "docs/stack-v2.md (§6.1–6.3, §7.1–7.4, §13.1–13.2), docs/roteiro-v2.md (§5–6, §9, §10, §13, §20.1) e docs/mapeamento-dados.md"
  ],
  "criterios": {
    "C1": "pendente_orquestrador (sem terminal no workspace; executar npm run portao com o patch aplicado)",
    "C2": "atendido (campos reais e unidades em centavos inteiros, m³ inteiros e ausência explícita distinta de zero, sem fórmulas em código ou comentários)",
    "C3": "atendido (src/dominio/tipos.ts contém apenas declarações export type/export interface; zero imports, zero React, zero runtime)",
    "C4": "atendido (cada tipo novo possui comentário curto citando arquivo e seção/campo da fonte; sem uso de estados_esperados.json como molde de snapshot)",
    "C5": "atendido (apenas src/dominio/tipos.ts alterado; Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote intactos)"
  },
  "riscos": [
    "Leitura sem inicio, fim e versaoExportacao nas fontes reais: docs/stack-v2.md §6.1 esboça esses campos, mas dados/canonico/dados/leituras_completas.csv (e docs/mapeamento-dados.md linha 22) não os fornece; os campos não foram inventados.",
    "Data de emissão ausente no manifesto: dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv trazem apenas available_at, sem campo separado de emissão (mencionado como dimensão contextual em docs/stack-v2.md §6.2); Documento não foi alterado.",
    "Array efeitos ausente em eventos.json: docs/stack-v2.md §6.1 esboça Evento.efeitos, mas dados/canonico/eventos.json possui apenas event_id, recorded_at, actor, action, documents e synthetic; não foi inventado tipo Efeito.",
    "Divergência de literais de tipo financeiro e ausência de coluna escopo: dados/canonico/dados/lancamentos_consolidados.csv usa credito_inicial_confirmado, pedido_autorizado, aceite_documental_sem_pagamento, honra_com_credito_a_conciliar e credito_beneficiaria_confirmado (sem coluna escopo e com ANT-REC350), enquanto docs/stack-v2.md §6.1 rascunha pedido_autorizado, aceite_documental, honra_informada e credito_confirmado com escopo F1|G1; ambos foram preservados em tipos explícitos para evitar perda de alinhamento no oráculo.",
    "Pacote atual (mantido intacto pela regra 2) não carrega permissions, alert, scenes (de cenario.json) nem os parâmetros de obrigacoes_resumo.json (F1/G1/W1/T1); os testes do oráculo e o motor futuro precisarão receber esses parâmetros por entrada complementar ou ampliação controlada em tarefa posterior.",
    "Valores fracionários em arquivos auxiliares: dados/canonico/dados/sensibilidades.csv (linha desconto10: 194126.89 e 55873.11 USD) é representável em Centavos inteiros, mas dados/canonico/dados/inferencia_opcional.json (missing_day_conservative_low_m3: 71.6 e high: 1088.4) usa m³ fracionários fora da regra de m³ inteiros do percurso principal (docs/roteiro-v2.md §17.4); não foram criados tipos de inferência fracionária no contrato principal."
  ],
  "verificacoes_pendentes": [
    "Executar npm run portao no orquestrador para validar typecheck (tsc --noEmit), Oxlint, varredura de domínio sem React e testes existentes com o patch aplicado."
  ]
}
{
  "tarefa": "T-001",
  "papel": "dominio",
  "status": "concluido",
  "resumo": "Conferido src/dominio/tipos.ts contra dados/canonico/, docs/stack-v2.md (§6, §7 e §13), docs/roteiro-v2.md (§5–6, §9 e §20.1) e docs/mapeamento-dados.md. Mantidos intactos os 9 tipos existentes usados por src/gerado/pacote.ts e ferramentas/compilar_dados.ts, e acrescentados apenas contratos de tipo exportados (type/interface), sem runtime, sem fórmulas e sem React, cobrindo IDs canônicos preservados, quatro dimensões de tempo e filtro de disponibilidade sem relógio real, dinheiro em centavos inteiros, volume em m³ inteiros com ausência explícita distinta de zero, blocos e classificação hídrica, marcos financeiros E13/E13B com idempotência composta e pré-condições, prazos em dias civis no calendário fictício (17h) e eixos separados incluindo continuidade em E14.",
  "arquivos_alterados": [
    "src/dominio/tipos.ts"
  ],
  "contratos_adicionados": [
    "IDs canônicos preservando nomes e ordem reais: AtorId, AcaoId, PermissoesCenario, EventoId, EventoFinanceiroId, DocumentoId, CenaId, ObrigacaoId, ChaveMonetaria",
    "Dimensões de tempo e visibilidade (sem relógio real): FusoOperacional, InstanteEvento, InstanteConhecimento, InstanteDisponibilidade, InstanteEmissao, InstanteRegistroBuild, CompetenciaMensal, IntervaloDiasCivis, ReferenciaTemporalCenario, FiltroDisponibilidade",
    "Unidades e ausência explícita distinta de zero: ValorMonetarioCentavos, UnidadeVolume, PontoMedicaoId, VolumeMedidoM3, MotivoAusenciaMedicao, LeituraDiariaMedida, TotalVolumeM3",
    "Água (W1) com blocos separados e classificação: BlocoAgua, StatusAplicabilidadeRegraAgua, RegraBlocoAgua, SituacaoCoberturaAgua, CoberturaEvidenciaAgua, ClassificacaoBlocoAgua, ApuracaoBlocoAgua, ApuracaoAguaMensal",
    "Financeiro (F1/G1), idempotência composta, contas separadas e marcos E13/E13B: EscopoFinanceiro, TipoLancamentoFinanceiro, TipoMarcoGarantia, ChaveIdempotenciaFinanceira, ResultadoIdempotenciaFinanceira, MarcoFinanceiro, MarcoHonraE13, MarcoCreditoConfirmadoE13B, ContasFinanceiras, PreCondicoesPedidoGarantia",
    "Prazos em dias civis (seg–sex sem feriados, vencimento às 17h): TipoPrazoContratual, SituacaoPrazo, RegraCalendarioFicticio, PrazoContratual",
    "Eixos separados e marco E14 (continuidade): EstadoProcedimentoAgua, EstadoPlanoCorretivo, EstadoAporteFinanceiro, EstadoGarantia, EstadoTransicaoAtivo, PendenciaTransicao, MarcoVendaAnunciadaE14, EstadoContinuidade, EixosCaso"
  ],
  "evidencias": [
    "src/dominio/tipos.ts (linhas 1–60 preservadas sem alteração; linhas 62–542 somente export type/export interface com comentários citando fonte)",
    "dados/canonico/cenario.json (actors, permissions, alert, monetary, scenes, timezone, money_basis)",
    "dados/canonico/eventos.json (ordem canônica E00..E13, E13B, E14; recorded_at, actor, action, documents)",
    "dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv (23 documentos D01..D21 com D08A, D08F e D22; available_at)",
    "dados/canonico/dados/leituras_parciais.csv, leitura_tardia.csv e leituras_completas.csv (colunas record_id, date_local, meter_id=UM-01, volume_m3, unit=m3, source_id, evidence_id, available_at, synthetic)",
    "dados/canonico/dados/lancamentos_consolidados.csv (FIN-01..FIN-05, ANT-REC350, E09, E10, E13, E13B, literais reais de tipo, transaction_id SIM-TX-GAR-150 compartilhado entre D16 e D22, request_id SIM-REQ-150)",
    "dados/canonico/dados/obrigacoes_resumo.json (F1, G1, W1, T1 e calendario)",
    "dados/canonico/guia_de_dados.md e dados/canonico/acoes_e_evidencias.md (chaves within_rule, above_rule, insufficient_evidence, ausência sem zero, separação de contas e competências)",
    "docs/stack-v2.md (§6.1–6.3, §7.1–7.4, §13.1–13.2), docs/roteiro-v2.md (§5–6, §9, §10, §13, §20.1) e docs/mapeamento-dados.md"
  ],
  "criterios": {
    "C1": "pendente_orquestrador (sem terminal no workspace; executar npm run portao com o patch aplicado)",
    "C2": "atendido (campos reais e unidades em centavos inteiros, m³ inteiros e ausência explícita distinta de zero, sem fórmulas em código ou comentários)",
    "C3": "atendido (src/dominio/tipos.ts contém apenas declarações export type/export interface; zero imports, zero React, zero runtime)",
    "C4": "atendido (cada tipo novo possui comentário curto citando arquivo e seção/campo da fonte; sem uso de estados_esperados.json como molde de snapshot)",
    "C5": "atendido (apenas src/dominio/tipos.ts alterado; Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote intactos)"
  },
  "riscos": [
    "Leitura sem inicio, fim e versaoExportacao nas fontes reais: docs/stack-v2.md §6.1 esboça esses campos, mas dados/canonico/dados/leituras_completas.csv (e docs/mapeamento-dados.md linha 22) não os fornece; os campos não foram inventados.",
    "Data de emissão ausente no manifesto: dados/canonico/documentos_manifesto.json e dados/canonico/dados/documentos_indice.csv trazem apenas available_at, sem campo separado de emissão (mencionado como dimensão contextual em docs/stack-v2.md §6.2); Documento não foi alterado.",
    "Array efeitos ausente em eventos.json: docs/stack-v2.md §6.1 esboça Evento.efeitos, mas dados/canonico/eventos.json possui apenas event_id, recorded_at, actor, action, documents e synthetic; não foi inventado tipo Efeito.",
    "Divergência de literais de tipo financeiro e ausência de coluna escopo: dados/canonico/dados/lancamentos_consolidados.csv usa credito_inicial_confirmado, pedido_autorizado, aceite_documental_sem_pagamento, honra_com_credito_a_conciliar e credito_beneficiaria_confirmado (sem coluna escopo e com ANT-REC350), enquanto docs/stack-v2.md §6.1 rascunha pedido_autorizado, aceite_documental, honra_informada e credito_confirmado com escopo F1|G1; ambos foram preservados em tipos explícitos para evitar perda de alinhamento no oráculo.",
    "Pacote atual (mantido intacto pela regra 2) não carrega permissions, alert, scenes (de cenario.json) nem os parâmetros de obrigacoes_resumo.json (F1/G1/W1/T1); os testes do oráculo e o motor futuro precisarão receber esses parâmetros por entrada complementar ou ampliação controlada em tarefa posterior.",
    "Valores fracionários em arquivos auxiliares: dados/canonico/dados/sensibilidades.csv (linha desconto10: 194126.89 e 55873.11 USD) é representável em Centavos inteiros, mas dados/canonico/dados/inferencia_opcional.json (missing_day_conservative_low_m3: 71.6 e high: 1088.4) usa m³ fracionários fora da regra de m³ inteiros do percurso principal (docs/roteiro-v2.md §17.4); não foram criados tipos de inferência fracionária no contrato principal."
  ],
  "verificacoes_pendentes": [
    "Executar npm run portao no orquestrador para validar typecheck (tsc --noEmit), Oxlint, varredura de domínio sem React e testes existentes com o patch aplicado."
  ]
}

