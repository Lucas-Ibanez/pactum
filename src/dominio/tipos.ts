/** Contratos de importação conferidos com o pacote 2.0; sem projeção de domínio. */
export type Instante = string;
export type DiaCivil = string;
export type Centavos = number;
export type M3 = number;
export interface Evento {
  id: string;
  ordem: number;
  capitulo: 1 | 2 | 3 | 4 | 5;
  conhecidoEm: Instante;
  ator: string;
  acao: string;
  documentos: string[];
}
export interface Documento {
  id: string;
  titulo: string;
  emissor: string;
  disponivelEm: Instante;
  caminho: string;
  sha256: string;
  sintetico: true;
}
export interface Leitura {
  id: string;
  dia: DiaCivil;
  ponto: 'UM-01';
  volume: M3;
  unidade: 'm3';
  fonte: string;
  documento: string;
  disponivelEm: Instante;
}
export interface Lancamento {
  id: string;
  evento: string;
  registradoEm: Instante;
  ator: string;
  tipo: string;
  referenciaCentavos: Centavos;
  transacao: string | null;
  pedido: string | null;
  documento: string;
  recebidoCentavos: Centavos;
  garantiaCentavos: Centavos;
  pedidoCentavos: Centavos;
  conciliacaoCentavos: Centavos;
}
export interface Pacote {
  id: string;
  versao: string;
  fuso: 'America/New_York';
  sintetico: true;
  atores: Record<string,string>;
  monetarioCentavos: Record<string,Centavos>;
  eventos: Evento[];
  documentos: Documento[];
  leituras: Leitura[];
  lancamentos: Lancamento[];
}

/* ============================================================================
 * Contratos de domínio ampliados para o oráculo independente (somente tipos)
 * ============================================================================ */

/** Fuso civil do cenário; Fonte: dados/canonico/cenario.json (timezone) e docs/roteiro-v2.md §2. */
export type FusoOperacional = 'America/New_York';

/** Ponto único de medição de água no escopo; Fonte: dados/canonico/dados/leituras_completas.csv (meter_id) e docs/roteiro-v2.md §5.3. */
export type PontoMedicao = 'UM-01';

/** Unidade inteira de volume de água; Fonte: dados/canonico/dados/leituras_completas.csv (unit) e docs/stack-v2.md §2.3, §6.1. */
export type UnidadeVolume = 'm3';

/** Moeda nominal das contas do cenário; Fonte: dados/canonico/cenario.json (money_basis) e docs/roteiro-v2.md §2. */
export type MoedaCenario = 'USD';

/** Base monetária constante do cenário; Fonte: dados/canonico/dados/economia_tres_anos.csv (money_basis) e dados/canonico/cenario.json (money_basis). */
export type BaseMonetaria = 'constant_2026';

/** Identificadores canônicos dos atores na ordem do pacote; Fonte: dados/canonico/cenario.json (actors) e dados/canonico/dados/atores.csv. */
export type AtorId =
  | 'owner'
  | 'operator'
  | 'municipality'
  | 'foundation'
  | 'supplier'
  | 'pacto'
  | 'expert'
  | 'bank'
  | 'buyer'
  | 'viewer';

/** Identificadores canônicos das ações na ordem do pacote; Fonte: dados/canonico/cenario.json (permissions) e dados/canonico/dados/permissoes.csv. */
export type AcaoId =
  | 'open_review'
  | 'communicate_finding'
  | 'refresh_guarantee_status'
  | 'issue_alert'
  | 'publish_meter_record'
  | 'prepare_routine_finding'
  | 'submit_contestation'
  | 'issue_technical_opinion'
  | 'request_corrective_plan'
  | 'submit_corrective_plan'
  | 'acknowledge_plan_receipt'
  | 'issue_financial_notice'
  | 'prepare_draw_package'
  | 'authorize_draw'
  | 'accept_draw_documents'
  | 'confirm_settlement'
  | 'confirm_beneficiary_credit'
  | 'prepare_transition_review'
  | 'announce_asset_sale';

/** Matriz declarativa de atores habilitados por ação; Fonte: dados/canonico/cenario.json (permissions) e docs/roteiro-v2.md §8. */
export type PermissoesCenario = Record<AcaoId, readonly AtorId[]>;

/** Identificadores dos 16 eventos em ordem canônica (E13 -> E13B -> E14); Fonte: dados/canonico/eventos.json (event_id) e docs/stack-v2.md §6.1. */
export type EventoId =
  | 'E00'
  | 'E01'
  | 'E02'
  | 'E03'
  | 'E04'
  | 'E05'
  | 'E06'
  | 'E07'
  | 'E08'
  | 'E09'
  | 'E10'
  | 'E11'
  | 'E12'
  | 'E13'
  | 'E13B'
  | 'E14';

/** Identificador do lançamento financeiro antecedente a E00; Fonte: dados/canonico/dados/lancamentos_consolidados.csv (event_id) e dados/canonico/guia_de_dados.md (Financeiro). */
export type EventoAntecedenteId = 'ANT-REC350';

/** Identificadores dos 23 documentos na ordem exata do manifesto; Fonte: dados/canonico/documentos_manifesto.json (document_id). */
export type DocumentoId =
  | 'D01'
  | 'D02'
  | 'D03'
  | 'D04'
  | 'D05'
  | 'D06'
  | 'D07'
  | 'D08A'
  | 'D08F'
  | 'D09'
  | 'D10'
  | 'D11'
  | 'D12'
  | 'D13'
  | 'D14'
  | 'D15'
  | 'D16'
  | 'D22'
  | 'D17'
  | 'D18'
  | 'D19'
  | 'D20'
  | 'D21';

/** Obrigações do acordo HZ-2031-01 na ordem do resumo; Fonte: dados/canonico/dados/obrigacoes_resumo.json (F1, G1, W1, T1). */
export type ObrigacaoId = 'F1' | 'G1' | 'W1' | 'T1';

/** Cenas do roteiro na ordem declarada; Fonte: dados/canonico/cenario.json (scenes[].scene) e docs/roteiro-v2.md §4.1. */
export type CenaId = 'S0' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';

/** Chaves monetárias do cenário preservadas na ordem original; Fonte: dados/canonico/cenario.json (monetary). */
export type ChaveMonetaria =
  | 'contribution'
  | 'initial_receipt'
  | 'draw_request'
  | 'initial_guarantee'
  | 'implementation_fee'
  | 'annual_fee'
  | 'client_retained_annual'
  | 'comparison_annual'
  | 'pacto_direct_annual_hypothesis';

/** Competência mensal no formato AAAA-MM (ex.: 2035-11); Fonte: dados/canonico/dados/obrigacoes_resumo.json (W1.mes) e docs/mapeamento-dados.md. */
export type CompetenciaMensal = string;

/** Instante narrativo do evento no cenário (agora do caso, sem relógio real); Fonte: dados/canonico/eventos.json (recorded_at) e docs/stack-v2.md §6.2. */
export type InstanteEvento = Instante;

/** Instante em que o fato passa a ser conhecido no replay; Fonte: src/dominio/tipos.ts (Evento.conhecidoEm), docs/stack-v2.md §6.2 e docs/roteiro-v2.md §7. */
export type InstanteConhecimento = Instante;

/** Instante de disponibilidade de documento ou leitura para filtro temporal; Fonte: dados/canonico/documentos_manifesto.json (available_at), dados/canonico/dados/leituras_completas.csv (available_at) e docs/stack-v2.md §6.2–6.3. */
export type InstanteDisponibilidade = Instante;

/** Intervalo semiaberto de dias civis [inicioInclusivo; fimExclusivo) em America/New_York; Fonte: dados/canonico/cenario.json (alert) e docs/stack-v2.md §7.1. */
export interface IntervaloDiasCivis {
  inicioInclusivo: DiaCivil;
  fimExclusivo: DiaCivil;
}

/** Separação explícita das dimensões de tempo do domínio, sem relógio real; Fonte: docs/stack-v2.md §6.2, docs/roteiro-v2.md §7 e dados/canonico/guia_de_dados.md (Tempos). */
export interface DimensoesTempo {
  instanteEvento: InstanteEvento;
  conhecidoEm: InstanteConhecimento;
  disponivelEm: InstanteDisponibilidade;
  competencia: CompetenciaMensal;
  diaMedido?: DiaCivil;
  vigencia?: IntervaloDiasCivis;
}

/** Posição do cursor de replay com ordem numérica explícita e instante do evento; Fonte: docs/stack-v2.md §5.2, §6.1, §6.2 e dados/canonico/eventos.json. */
export interface CursorReplay {
  eventoId: EventoId;
  ordem: number;
  agora: InstanteEvento;
}

/** Resultado da verificação de disponibilidade antes da seleção de evidência; Fonte: docs/stack-v2.md §6.3 e docs/roteiro-v2.md §6.2, §20.1 item 2. */
export type SituacaoVisibilidade = 'disponivel' | 'indisponivel_no_instante';

/** Quantia monetária em centavos inteiros com moeda e base declaradas; Fonte: docs/stack-v2.md §2.3, §6.1 e dados/canonico/dados/economia_tres_anos.csv (money_basis). */
export interface ValorMonetario {
  centavos: Centavos;
  moeda: MoedaCenario;
  base: BaseMonetaria;
}

/** Volume de água em m³ inteiros com unidade explícita; Fonte: docs/stack-v2.md §2.3, §6.1 e dados/canonico/dados/leituras_completas.csv (volume_m3, unit). */
export interface MedidaVolume {
  valor: M3;
  unidade: UnidadeVolume;
}

/** Motivo de ausência de dado, distinguindo indisponibilidade temporal de não fornecimento; Fonte: docs/stack-v2.md §6.3, §7.1 e dados/canonico/guia_de_dados.md (Leituras). */
export type MotivoAusencia = 'nao_disponivel_no_instante' | 'nao_fornecido';

/** Representação explícita de valor ausente, jamais equivalente a zero; Fonte: docs/stack-v2.md §6.1, §7.1 e docs/roteiro-v2.md §6.2, §6.4. */
export interface ValorAusente {
  estado: 'ausente';
  motivo: MotivoAusencia;
}

/** Volume diário presente com unidade em m³ inteiros (distinto de ausência); Fonte: dados/canonico/dados/leituras_completas.csv e docs/stack-v2.md §2.3, §6.1. */
export interface VolumePresente {
  estado: 'presente';
  valor: M3;
  unidade: UnidadeVolume;
}

/** Volume diário discriminado entre medição presente e ausência explícita (nunca imputar zero); Fonte: docs/stack-v2.md §6.1, §7.1, docs/roteiro-v2.md §6.2, §20.1 item 2 e dados/canonico/guia_de_dados.md (Leituras). */
export type VolumeDiario = VolumePresente | ValorAusente;

/** Grandeza observável que separa presença de ausência explícita sem usar zero como sentinela; Fonte: docs/stack-v2.md §6.1, §7.1 e dados/canonico/guia_de_dados.md (Leituras). */
export type MedicaoObservavel<T> = { estado: 'presente'; valor: T } | ValorAusente;

/** Total mensal de água distinguindo total desconhecido (apenas soma observada) de mês completo; Fonte: docs/stack-v2.md §7.1, §13.1 item 2 e docs/roteiro-v2.md §6.2, §20.1 item 2. */
export type TotalMensalAgua =
  | {
      estado: 'desconhecido';
      observado: M3;
      unidade: UnidadeVolume;
      diasConhecidos: number;
      diasEsperados: number;
    }
  | {
      estado: 'completo';
      total: M3;
      unidade: UnidadeVolume;
      diasConhecidos: number;
      diasEsperados: number;
    };

/** Blocos de apuração hídrica mantidos separados e sem compensação; Fonte: docs/stack-v2.md §7.1 e docs/roteiro-v2.md §5.3, §6.1. */
export type BlocoAgua = 'normal' | 'alerta';

/** Boletim operacional que define o intervalo de alerta de W1; Fonte: dados/canonico/cenario.json (alert), docs/stack-v2.md §7.1 e docs/roteiro-v2.md §5.3, §13. */
export interface BoletimAlerta {
  inicioInclusivo: DiaCivil;
  fimExclusivo: DiaCivil;
  documentoFonte: DocumentoId;
  base: 'express_synthetic_contract';
  comprovado: boolean;
}

/** Parâmetros contratuais declarativos da obrigação de água W1 (sem fórmulas); Fonte: dados/canonico/dados/obrigacoes_resumo.json (W1) e docs/roteiro-v2.md §5.3, §6.4. */
export interface RegraAgua {
  obrigacao: 'W1';
  ponto: PontoMedicao;
  competencia: CompetenciaMensal;
  unidade: UnidadeVolume;
  orcamentoDiarioNormal: M3;
  orcamentoDiarioAlerta: M3;
  alerta: BoletimAlerta;
  envelopePercentualPontos: number;
}

/** Eixo independente de cobertura da evidência hídrica; Fonte: docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §6.4. */
export type EstadoCoberturaEvidencia = 'completa' | 'parcial' | 'ausente';

/** Contagem de dias esperados, conhecidos e ausentes em um período ou bloco; Fonte: docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §6.2, §6.4. */
export interface CoberturaEvidencia {
  estado: EstadoCoberturaEvidencia;
  diasEsperados: number;
  diasConhecidos: number;
  diasAusentes: readonly DiaCivil[];
}

/** Leitura diária após filtro por disponibilidade no instante do evento; Fonte: docs/stack-v2.md §6.1, §6.3, §7.1 e dados/canonico/dados/leituras_completas.csv. */
export interface LeituraDiariaFiltrada {
  dia: DiaCivil;
  ponto: PontoMedicao;
  bloco: BlocoAgua;
  volume: VolumeDiario;
  leituraId: string | null;
  documento: DocumentoId | null;
  disponivelEm: InstanteDisponibilidade | null;
}

/** Códigos canônicos de classificação hídrica presentes nos dados do cenário; Fonte: dados/canonico/guia_de_dados.md (Estados que não significam encerramento) e dados/canonico/dados/eventos_consolidados.csv (water_alert_status). */
export type StatusAguaCanonico = 'within_rule' | 'above_rule' | 'insufficient_evidence';

/** Classificação completa do bloco de água incluindo achado limitado, inconclusivo e aplicabilidade pendente; Fonte: docs/stack-v2.md §7.1, §13.2 e docs/roteiro-v2.md §6.4, §13. */
export type ClassificacaoBlocoAgua =
  | StatusAguaCanonico
  | 'above_rule_limited'
  | 'inconclusive'
  | 'applicability_pending';

/** Termos inteiros da comparação de faixa ±2% por multiplicação cruzada sem divisão prematura; Fonte: docs/stack-v2.md §2.3, §7.1 e docs/roteiro-v2.md §6.4. */
export interface ComparacaoFaixaInteira {
  escalaBase: 100;
  fatorInferior: number;
  fatorSuperior: number;
  volumeEscaladoInferior: number;
  volumeEscaladoSuperior: number;
  orcamentoEscalado: number;
}

/** Resultado delimitado de um bloco hídrico (normal ou alerta), com cobertura e classificação separadas; Fonte: docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §5.3, §6.1, §6.4. */
export interface ApuracaoBlocoAgua {
  bloco: BlocoAgua;
  unidade: UnidadeVolume;
  cobertura: CoberturaEvidencia;
  volumeObservado: M3;
  volumeCompleto: VolumeDiario;
  orcamento: M3;
  excessoNominal: MedicaoObservavel<M3>;
  comparacaoFaixa: ComparacaoFaixaInteira;
  classificacao: ClassificacaoBlocoAgua;
}

/** Estado técnico projetado de W1, separando cálculo da emissão da ficha D19; Fonte: docs/stack-v2.md §7.1, §7.4, §13.1 item 4 e docs/roteiro-v2.md §6.2, §20.1 itens 2–4. */
export interface EstadoAgua {
  obrigacao: 'W1';
  ponto: PontoMedicao;
  competencia: CompetenciaMensal;
  coberturaMensal: CoberturaEvidencia;
  totalMensal: TotalMensalAgua;
  blocoNormal: ApuracaoBlocoAgua;
  blocoAlerta: ApuracaoBlocoAgua;
  fichaEmitida: boolean;
  documentoFicha: DocumentoId | null;
}

/** Escopos das contas financeiras do acordo; Fonte: docs/stack-v2.md §6.1 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1). */
export type EscopoFinanceiro = 'F1' | 'G1';

/** Tipos literais dos lançamentos financeiros na ordem exata do CSV canônico; Fonte: dados/canonico/dados/lancamentos_consolidados.csv (tipo). */
export type TipoLancamentoFinanceiro =
  | 'credito_inicial_confirmado'
  | 'pedido_autorizado'
  | 'aceite_documental_sem_pagamento'
  | 'honra_com_credito_a_conciliar'
  | 'credito_beneficiaria_confirmado';

/** Chave composta de idempotência (escopo:referencia:tipo) para não deduplicar honra e crédito; Fonte: docs/stack-v2.md §2.3, §6.1, §7.2 e dados/canonico/dados/lancamentos_consolidados.csv. */
export type ChaveIdempotenciaFinanceira =
  `${EscopoFinanceiro}:${string}:${TipoLancamentoFinanceiro}`;

/** Resultado de verificação de idempotência ao processar marco financeiro; Fonte: docs/stack-v2.md §7.2, §13.2. */
export type ResultadoIdempotencia =
  | 'aplicado'
  | 'duplicado_mesmo_conteudo'
  | 'divergencia_abre_pendencia';

/** Marco financeiro normalizado em centavos inteiros com referência e chave composta; Fonte: docs/stack-v2.md §6.1, §7.2 e dados/canonico/dados/lancamentos_consolidados.csv. */
export interface MarcoFinanceiro {
  id: string;
  eventoId: EventoId | EventoAntecedenteId;
  escopo: EscopoFinanceiro;
  tipo: TipoLancamentoFinanceiro;
  referencia: string;
  pedidoId: string | null;
  transacaoId: string | null;
  valorReferenciaCentavos: Centavos;
  ator: AtorId;
  documento: DocumentoId;
  disponivelEm: InstanteDisponibilidade;
  chaveIdempotencia: ChaveIdempotenciaFinanceira;
}

/** Marco E13 — honra da garantia informada pelo banco (baixa garantia e abre conciliação, sem crédito confirmado); Fonte: dados/canonico/eventos.json (E13), dados/canonico/dados/lancamentos_consolidados.csv (FIN-04), dados/canonico/acoes_e_evidencias.md (E13) e docs/stack-v2.md §7.2. */
export interface MarcoHonraGarantiaE13 {
  eventoId: 'E13';
  ator: 'bank';
  acao: 'confirm_settlement';
  tipo: 'honra_com_credito_a_conciliar';
  documento: 'D16';
  pedidoId: string;
  transacaoId: string;
  valorCentavos: Centavos;
  conhecidoEm: InstanteEvento;
}

/** Marco E13B — confirmação de crédito pela beneficiária Fundação (encerra conciliação sem baixar garantia novamente); Fonte: dados/canonico/eventos.json (E13B), dados/canonico/dados/lancamentos_consolidados.csv (FIN-05), dados/canonico/acoes_e_evidencias.md (E13B) e docs/stack-v2.md §7.2. */
export interface MarcoCreditoConfirmadoE13B {
  eventoId: 'E13B';
  ator: 'foundation';
  acao: 'confirm_beneficiary_credit';
  tipo: 'credito_beneficiaria_confirmado';
  documento: 'D22';
  pedidoId: string;
  transacaoId: string;
  valorCentavos: Centavos;
  conhecidoEm: InstanteEvento;
}

/** Pré-condições cumulativas exigidas além da exposição positiva para autorizar pedido de garantia; Fonte: docs/stack-v2.md §2.3, §7.2 e docs/roteiro-v2.md §5.2, §8. */
export interface PreCondicoesPedidoGarantia {
  exposicaoPositiva: boolean;
  curaEncerrada: boolean;
  mandatoTitularConfirmado: boolean;
  instrumentoVigente: boolean;
  saldoAtualizadoConfirmado: boolean;
  documentosBaseDisponiveis: boolean;
}

/** Estado documental do expediente de acionamento da garantia, incluindo recusa bancária; Fonte: docs/stack-v2.md §7.2, §13.2 e docs/roteiro-v2.md §9, §13. */
export type SituacaoDocumentalPedido =
  | 'sem_pedido'
  | 'autorizado_aguardando_exame'
  | 'aceito_sem_pagamento'
  | 'recusado'
  | 'honrado_em_conciliacao'
  | 'credito_confirmado';

/** Contas financeiras separadas em centavos inteiros (sem projeção de saldo único); Fonte: docs/stack-v2.md §7.2, docs/roteiro-v2.md §9 e dados/canonico/guia_de_dados.md (Financeiro). */
export interface EstadoFinanceiro {
  devidoCentavos: Centavos;
  recebidoConfirmadoCentavos: Centavos;
  saldoSemCreditoConfirmadoCentavos: Centavos;
  pedidoEmCursoCentavos: Centavos;
  emConciliacaoCentavos: Centavos;
  coberturaGarantiaCentavos: Centavos;
  controleInternoInstrumentoCentavos: Centavos;
  exposicaoNovoPedidoCentavos: Centavos;
  recomposicaoNecessariaCentavos: Centavos;
  situacaoPedido: SituacaoDocumentalPedido;
  pendenciasConciliacao: readonly string[];
}

/** Regra de calendário fictício do acordo (segunda a sexta, sem feriados nos intervalos usados); Fonte: docs/stack-v2.md §7.3 e dados/canonico/dados/obrigacoes_resumo.json (calendario). */
export type RegraCalendarioFicticio = 'segunda_a_sexta_sem_feriados';

/** Prazos contratuais com vencimento às 17h em America/New_York; Fonte: docs/stack-v2.md §7.3, docs/roteiro-v2.md §5.1–5.2, §7 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1). */
export type TipoPrazo =
  | 'vencimento_aporte'
  | 'cura_financeira'
  | 'entrega_plano_corretivo'
  | 'recomposicao_garantia';

/** Situação de um prazo avaliado contra o instante do evento (início do dia não é atraso); Fonte: docs/stack-v2.md §7.3, §13.1 item 10 e docs/roteiro-v2.md §5.2, §9, §20.1 item 10. */
export type SituacaoPrazo =
  | 'nao_iniciado'
  | 'no_prazo'
  | 'vencido'
  | 'cumprido_no_prazo'
  | 'encerrado_sem_cumprimento';

/** Definição declarativa de prazo em dias úteis civis vencendo às 17h locais; Fonte: docs/stack-v2.md §7.3 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1, calendario). */
export interface DefinicaoPrazo {
  tipo: TipoPrazo;
  obrigacao: ObrigacaoId;
  calendario: RegraCalendarioFicticio;
  fuso: FusoOperacional;
  inicioContagemDiaCivil: DiaCivil;
  diasUteis: number;
  venceEmDiaCivil: DiaCivil;
  horaLimiteLocal: '17:00:00';
  venceEm: Instante;
}

/** Avaliação de prazo ancorada no instante do evento do cenário, sem relógio real; Fonte: docs/stack-v2.md §6.2, §7.3. */
export interface AvaliacaoPrazo {
  definicao: DefinicaoPrazo;
  avaliadoEm: InstanteEvento;
  situacao: SituacaoPrazo;
}

/** Eixo de procedimento hídrico preservando os literais canônicos na ordem do cenário; Fonte: dados/canonico/dados/eventos_consolidados.csv (water_procedure) e docs/stack-v2.md §7.4. */
export type ProcedimentoHidricoCanonico =
  | 'not_communicated'
  | 'communicated'
  | 'contested'
  | 'technical_review_complete'
  | 'corrective_plan_requested'
  | 'plan_submitted'
  | 'implementation_pending';

/** Eixo documental do plano corretivo, separado do achado técnico; Fonte: docs/stack-v2.md §7.4 e docs/roteiro-v2.md §7, §10, §20.1 item 9. */
export type SituacaoPlanoCorretivo =
  | 'nao_solicitado'
  | 'solicitado'
  | 'apresentado'
  | 'recebido_em_acompanhamento';

/** Eixo de eficácia do plano corretivo (entrega não comprova remediação); Fonte: docs/roteiro-v2.md §10, §20.1 item 9 e dados/canonico/dados/obrigacoes_resumo.json (W1.plano). */
export type EficaciaPlanoCorretivo = 'nao_examinada' | 'pendente_proxima_evidencia';

/** Estado consolidado do eixo de plano corretivo; Fonte: docs/stack-v2.md §7.4 e dados/canonico/dados/obrigacoes_resumo.json (W1.plano). */
export interface EstadoPlanoCorretivo {
  situacao: SituacaoPlanoCorretivo;
  eficacia: EficaciaPlanoCorretivo;
  prazoEntrega: AvaliacaoPrazo | null;
  proximaEvidenciaPrevista: DiaCivil | null;
}

/** Consequências hídricas permitidas no cenário, excluindo multa, dano causal ou fechamento; Fonte: docs/stack-v2.md §7.4, §13.1 item 6 e docs/roteiro-v2.md §5.3, §20.1 item 6. */
export type ConsequenciaHidricaPermitida =
  | 'nenhuma_antes_da_comunicacao'
  | 'comunicacao_e_direito_de_contestacao'
  | 'revisao_tecnica_em_curso'
  | 'encaminhamento_contratual_para_plano'
  | 'acompanhamento_de_plano_sem_sancao_automatica';

/** Códigos canônicos do eixo de transição/continuidade; Fonte: dados/canonico/dados/eventos_consolidados.csv (transition) e docs/stack-v2.md §7.4. */
export type EstadoTransicaoCanonico = 'not_announced' | 'conditions_not_attested';

/** Pendências contratuais abertas na venda anunciada; Fonte: dados/canonico/acoes_e_evidencias.md (E14) e docs/roteiro-v2.md §4.1 (S5), §10. */
export type PendenciaContinuidade =
  | 'assuncao_contratual'
  | 'consentimentos'
  | 'acessos_operacionais'
  | 'recomposicao_garantia';

/** Marco E14 — anúncio de intenção de venda sem transferência automática da dívida; Fonte: dados/canonico/eventos.json (E14), dados/canonico/acoes_e_evidencias.md (E14) e dados/canonico/dados/obrigacoes_resumo.json (T1). */
export interface MarcoVendaAnunciadaE14 {
  eventoId: 'E14';
  ator: 'owner';
  acao: 'announce_asset_sale';
  documento: 'D17';
  conhecidoEm: InstanteEvento;
  compradorPretendido: 'buyer';
}

/** Eixo de continuidade mantendo devedor vigente separado da pretendente cadastrada; Fonte: dados/canonico/dados/obrigacoes_resumo.json (T1), docs/stack-v2.md §7.4 e docs/roteiro-v2.md §10, §20.1 item 10. */
export interface EstadoContinuidade {
  obrigacao: 'T1';
  situacao: EstadoTransicaoCanonico;
  devedorVigente: AtorId;
  compradorPretendido: AtorId | null;
  assuncaoConcluida: boolean;
  pendencias: readonly PendenciaContinuidade[];
}

/** Projeção composta do caso com eixos separados (sem status global único); Fonte: docs/stack-v2.md §5.2, §6.2–6.3, §7.1–7.4 e docs/roteiro-v2.md §10, §20.1. */
export interface EstadoCasoProjetado {
  cursor: CursorReplay;
  documentosDisponiveis: readonly DocumentoId[];
  agua: EstadoAgua;
  procedimentoHidrico: ProcedimentoHidricoCanonico;
  planoCorretivo: EstadoPlanoCorretivo;
  consequenciaHidrica: ConsequenciaHidricaPermitida;
  financeiro: EstadoFinanceiro;
  prazos: readonly AvaliacaoPrazo[];
  continuidade: EstadoContinuidade;
}
