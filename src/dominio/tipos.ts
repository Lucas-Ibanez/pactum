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

/** Base monetária constante do cenário; Fonte: dados/canonico/dados/economia_tres_anos.csv (coluna money_basis; em dados/canonico/cenario.json o campo money_basis é texto livre). */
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

/** Instante narrativo do evento no cenário (agora do caso, sem relógio real), distinto em compilação por marca de tipo; Fonte: dados/canonico/eventos.json (recorded_at) e docs/stack-v2.md §6.2. Nota: nas fontes de eventos só existe o campo recorded_at, compartilhado com o instante de conhecimento (docs/mapeamento-dados.md). */
export type InstanteEvento = Instante & { readonly __tempo: 'evento' };

/** Instante em que o fato passa a ser conhecido no replay, distinto em compilação por marca de tipo; Fonte: src/dominio/tipos.ts (Evento.conhecidoEm), docs/stack-v2.md §6.2 e docs/roteiro-v2.md §7. Nota: nos eventos canônicos só existe recorded_at, mapeado para Evento.conhecidoEm (docs/mapeamento-dados.md). */
export type InstanteConhecimento = Instante & { readonly __tempo: 'conhecimento' };

/** Instante de disponibilidade de documento ou leitura para filtro temporal, distinto em compilação por marca de tipo; Fonte: dados/canonico/documentos_manifesto.json (available_at), dados/canonico/dados/leituras_completas.csv (available_at) e docs/stack-v2.md §6.2–6.3. */
export type InstanteDisponibilidade = Instante & { readonly __tempo: 'disponibilidade' };

/** Intervalo semiaberto de dias civis [inicioInclusivo; fimExclusivo) em America/New_York; Fonte: dados/canonico/cenario.json (alert) e docs/stack-v2.md §7.1. */
export interface IntervaloDiasCivis {
  inicioInclusivo: DiaCivil;
  fimExclusivo: DiaCivil;
}

/** Separação explícita das dimensões de tempo do domínio, sem relógio real; Fonte: docs/stack-v2.md §6.2, docs/roteiro-v2.md §7 e dados/canonico/guia_de_dados.md (Tempos). Nota: emissão e registro no sistema não são campos estruturados nas fontes de eventos/leituras, e eventos.json só possui recorded_at. */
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

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §6.3, §7.1 e dados/canonico/guia_de_dados.md (Leituras). */
export type MotivoAusenciaProposto = 'nao_disponivel_no_instante' | 'nao_fornecido';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §6.1, §7.1 e docs/roteiro-v2.md §6.2, §6.4. */
export type EstadoAusenteProposto = 'ausente';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §6.1, §7.1 e dados/canonico/guia_de_dados.md (Leituras). */
export type EstadoPresenteProposto = 'presente';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.1, §13.1 item 2 e docs/roteiro-v2.md §6.2, §20.1 item 2. */
export type EstadoTotalMensalCompletoProposto = 'completo';

/** Representação explícita de valor ausente, jamais equivalente a zero; Fonte: docs/stack-v2.md §6.1, §7.1 e docs/roteiro-v2.md §6.2, §6.4. */
export interface ValorAusente {
  estado: EstadoAusenteProposto;
  motivo: MotivoAusenciaProposto;
}

/** Volume de água presente em m³ inteiros com unidade explícita (distinto de ausência); Fonte: dados/canonico/dados/leituras_completas.csv e docs/stack-v2.md §2.3, §6.1. */
export interface VolumePresente {
  estado: EstadoPresenteProposto;
  valor: M3;
  unidade: UnidadeVolume;
}

/** Volume diário discriminado entre medição presente e ausência explícita (nunca imputar zero), distinto de VolumeBlocoAgua em compilação por marca de tipo; Fonte: docs/stack-v2.md §6.1, §7.1, docs/roteiro-v2.md §6.2, §20.1 item 2 e dados/canonico/guia_de_dados.md (Leituras). */
export type VolumeDiario = (VolumePresente | ValorAusente) & {
  readonly __volume: 'diario';
};

/** Volume total de um bloco hídrico (normal ou alerta) discriminado entre volume completo presente e ausência explícita (nunca imputar zero), distinto de VolumeDiario em compilação por marca de tipo; Fonte: docs/stack-v2.md §6.1, §7.1 e docs/roteiro-v2.md §5.3, §6.1, §6.4. */
export type VolumeBlocoAgua = (VolumePresente | ValorAusente) & {
  readonly __volume: 'bloco';
};

/** Grandeza observável que separa presença de ausência explícita sem usar zero como sentinela; Fonte: docs/stack-v2.md §6.1, §7.1 e dados/canonico/guia_de_dados.md (Leituras). */
export type MedicaoObservavel<T> =
  | { estado: EstadoPresenteProposto; valor: T }
  | ValorAusente;

/** Total mensal de água distinguindo total desconhecido (apenas soma observada; discriminador 'desconhecido' em docs/stack-v2.md §13.1 item 2) de mês completo (EstadoTotalMensalCompletoProposto); Fonte: docs/stack-v2.md §7.1, §13.1 item 2 e docs/roteiro-v2.md §6.2, §20.1 item 2. */
export type TotalMensalAgua =
  | {
      estado: 'desconhecido';
      observado: M3;
      unidade: UnidadeVolume;
      diasConhecidos: number;
      diasEsperados: number;
    }
  | {
      estado: EstadoTotalMensalCompletoProposto;
      total: M3;
      unidade: UnidadeVolume;
      diasConhecidos: number;
      diasEsperados: number;
    };

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.1, docs/roteiro-v2.md §5.3, §6.1 e dados/canonico/dados/obrigacoes_resumo.json (W1). */
export type BlocoAguaProposto = 'normal' | 'alerta';

/** Base contratual canônica do boletim de alerta no cenário adotado; Fonte: dados/canonico/cenario.json (alert.basis). */
export type BaseBoletimAlertaCanonica = 'express_synthetic_contract';

/** Boletim operacional que define o intervalo de alerta de W1, não restringindo base a um único literal quando comprovado for false; Fonte: dados/canonico/cenario.json (alert), docs/stack-v2.md §7.1 e docs/roteiro-v2.md §5.3, §13. */
export type BoletimAlerta =
  | {
      inicioInclusivo: DiaCivil;
      fimExclusivo: DiaCivil;
      documentoFonte: DocumentoId;
      base: BaseBoletimAlertaCanonica;
      comprovado: true;
    }
  | {
      inicioInclusivo: DiaCivil;
      fimExclusivo: DiaCivil;
      documentoFonte: DocumentoId | null;
      base: string | null;
      comprovado: false;
    };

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

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §6.4. */
export type EstadoCoberturaEvidenciaProposto = 'completa' | 'parcial' | 'ausente';

/** Contagem de dias esperados, conhecidos e ausentes em um período ou bloco; Fonte: docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §6.2, §6.4. */
export interface CoberturaEvidencia {
  estado: EstadoCoberturaEvidenciaProposto;
  diasEsperados: number;
  diasConhecidos: number;
  diasAusentes: readonly DiaCivil[];
}

/** Leitura diária após filtro por disponibilidade no instante do evento; Fonte: docs/stack-v2.md §6.1, §6.3, §7.1 e dados/canonico/dados/leituras_completas.csv. */
export interface LeituraDiariaFiltrada {
  dia: DiaCivil;
  ponto: PontoMedicao;
  bloco: BlocoAguaProposto;
  volume: VolumeDiario;
  leituraId: string | null;
  documento: DocumentoId | null;
  disponivelEm: InstanteDisponibilidade | null;
}

/** Códigos canônicos de classificação hídrica presentes nos dados do cenário; Fonte: dados/canonico/guia_de_dados.md (Estados que não significam encerramento) e dados/canonico/dados/eventos_consolidados.csv (water_alert_status). */
export type StatusAguaCanonico = 'within_rule' | 'above_rule' | 'insufficient_evidence';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.1, §13.2 e docs/roteiro-v2.md §6.4, §13 (acima — achado limitado, inconclusivo e aplicabilidade pendente). */
export type ClassificacaoBlocoAguaProposta =
  | 'above_rule_limited'
  | 'inconclusive'
  | 'applicability_pending';

/** Composição da classificação de bloco hídrico separando a parte canônica (StatusAguaCanonico) da parte proposta (ClassificacaoBlocoAguaProposta); Fonte: dados/canonico/guia_de_dados.md, docs/stack-v2.md §7.1, §13.2 e docs/roteiro-v2.md §6.4, §13. */
export type ClassificacaoBlocoAgua = StatusAguaCanonico | ClassificacaoBlocoAguaProposta;

/** Resultado delimitado de um bloco hídrico (normal ou alerta), com cobertura e classificação separadas e sem fórmulas; Fonte: docs/stack-v2.md §7.1, §7.4 e docs/roteiro-v2.md §5.3, §6.1, §6.4. */
export interface ApuracaoBlocoAgua {
  bloco: BlocoAguaProposto;
  unidade: UnidadeVolume;
  cobertura: CoberturaEvidencia;
  volumeObservado: M3;
  volumeCompleto: VolumeBlocoAgua;
  orcamento: M3;
  excessoNominal: MedicaoObservavel<M3>;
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

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.2; uso previsto nos testes de docs/stack-v2.md §13.2 (grupo Idempotência: marco repetido, mesma referência com outro tipo e conteúdo divergente que abre pendência) e §13.1 item 8. */
export type ResultadoIdempotenciaProposto =
  | 'aplicado'
  | 'duplicado_mesmo_conteudo'
  | 'divergencia_abre_pendencia';

/** Marco financeiro normalizado em centavos inteiros com referência e chave composta; Fonte: docs/stack-v2.md §6.1, §7.2 e dados/canonico/dados/lancamentos_consolidados.csv. Nota: lancamentos_consolidados.csv só possui recorded_at; disponivelEm corresponde à disponibilidade do documento associado no manifesto. */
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

/** Marco E13 — honra da garantia informada pelo banco (baixa garantia e abre conciliação, sem crédito confirmado); Fonte: dados/canonico/eventos.json (E13, recorded_at), dados/canonico/dados/lancamentos_consolidados.csv (FIN-04, recorded_at), dados/canonico/acoes_e_evidencias.md (E13) e docs/stack-v2.md §7.2. Nota: nas fontes só existe recorded_at, mapeado para conhecidoEm (docs/mapeamento-dados.md). */
export interface MarcoHonraGarantiaE13 {
  eventoId: 'E13';
  ator: 'bank';
  acao: 'confirm_settlement';
  tipo: 'honra_com_credito_a_conciliar';
  documento: 'D16';
  pedidoId: string;
  transacaoId: string;
  valorCentavos: Centavos;
  conhecidoEm: InstanteConhecimento;
}

/** Marco E13B — confirmação de crédito pela beneficiária Fundação (encerra conciliação sem baixar garantia novamente); Fonte: dados/canonico/eventos.json (E13B, recorded_at), dados/canonico/dados/lancamentos_consolidados.csv (FIN-05, recorded_at), dados/canonico/acoes_e_evidencias.md (E13B) e docs/stack-v2.md §7.2. Nota: nas fontes só existe recorded_at, mapeado para conhecidoEm (docs/mapeamento-dados.md). */
export interface MarcoCreditoConfirmadoE13B {
  eventoId: 'E13B';
  ator: 'foundation';
  acao: 'confirm_beneficiary_credit';
  tipo: 'credito_beneficiaria_confirmado';
  documento: 'D22';
  pedidoId: string;
  transacaoId: string;
  valorCentavos: Centavos;
  conhecidoEm: InstanteConhecimento;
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

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.2, §13.2 e docs/roteiro-v2.md §9, §13. */
export type SituacaoDocumentalPedidoProposta =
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
  situacaoPedido: SituacaoDocumentalPedidoProposta;
  pendenciasConciliacao: readonly string[];
}

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.3 e dados/canonico/dados/obrigacoes_resumo.json (calendario). */
export type RegraCalendarioFicticioProposta = 'segunda_a_sexta_sem_feriados';

/** código proposto; não consta das fontes; conceito em docs/roteiro-v2.md §5.1 e dados/canonico/dados/obrigacoes_resumo.json (F1.vencimento). */
export type TipoPrazoDataFixaProposto = 'vencimento_aporte';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.3, docs/roteiro-v2.md §5.2, §7 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1, calendario). */
export type TipoPrazoDiasUteisProposto =
  | 'cura_financeira'
  | 'entrega_plano_corretivo'
  | 'recomposicao_garantia';

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.3, docs/roteiro-v2.md §5.1–5.2, §7 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1). */
export type TipoPrazoProposto = TipoPrazoDataFixaProposto | TipoPrazoDiasUteisProposto;

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.3, §13.1 item 10 e docs/roteiro-v2.md §5.2, §9, §20.1 item 10. */
export type SituacaoPrazoProposta =
  | 'nao_iniciado'
  | 'no_prazo'
  | 'vencido'
  | 'cumprido_no_prazo'
  | 'encerrado_sem_cumprimento';

/** Definição declarativa de prazo por data civil fixa vencendo às 17h locais (vencimento do aporte F1); Fonte: dados/canonico/dados/obrigacoes_resumo.json (F1.vencimento) e docs/roteiro-v2.md §5.1. */
export interface DefinicaoPrazoDataFixa {
  tipo: TipoPrazoDataFixaProposto;
  obrigacao: ObrigacaoId;
  fuso: FusoOperacional;
  venceEmDiaCivil: DiaCivil;
  horaLimiteLocal: '17:00:00';
  venceEm: Instante;
  calendario?: never;
  inicioContagemDiaCivil?: never;
  diasUteis?: never;
}

/** Definição declarativa de prazo por contagem em dias úteis civis vencendo às 17h locais (cura, plano corretivo e recomposição); Fonte: docs/stack-v2.md §7.3 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1, calendario). */
export interface DefinicaoPrazoDiasUteis {
  tipo: TipoPrazoDiasUteisProposto;
  obrigacao: ObrigacaoId;
  calendario: RegraCalendarioFicticioProposta;
  fuso: FusoOperacional;
  inicioContagemDiaCivil: DiaCivil;
  diasUteis: number;
  venceEmDiaCivil: DiaCivil;
  horaLimiteLocal: '17:00:00';
  venceEm: Instante;
}

/** Definição declarativa de prazo contratual, aceitando prazo por data fixa (vencimento do aporte F1) além de contagem em dias úteis; Fonte: docs/stack-v2.md §7.3, docs/roteiro-v2.md §5.1–5.2 e dados/canonico/dados/obrigacoes_resumo.json (F1, G1, calendario). */
export type DefinicaoPrazo = DefinicaoPrazoDataFixa | DefinicaoPrazoDiasUteis;

/** Avaliação de prazo ancorada no instante do evento do cenário, sem relógio real; Fonte: docs/stack-v2.md §6.2, §7.3. */
export interface AvaliacaoPrazo {
  definicao: DefinicaoPrazo;
  avaliadoEm: InstanteEvento;
  situacao: SituacaoPrazoProposta;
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

/** código proposto; não consta das fontes; conceito em docs/stack-v2.md §7.4 e docs/roteiro-v2.md §7, §10, §20.1 item 9. */
export type SituacaoPlanoCorretivoProposta =
  | 'nao_solicitado'
  | 'solicitado'
  | 'apresentado'
  | 'recebido_em_acompanhamento';

/** código proposto; não consta das fontes; conceito em docs/roteiro-v2.md §10, §20.1 item 9 e dados/canonico/dados/obrigacoes_resumo.json (W1.plano). */
export type EficaciaPlanoCorretivoProposta = 'nao_examinada' | 'pendente_proxima_evidencia';

/** Estado consolidado do eixo de plano corretivo; Fonte: docs/stack-v2.md §7.4 e dados/canonico/dados/obrigacoes_resumo.json (W1.plano). */
export interface EstadoPlanoCorretivo {
  situacao: SituacaoPlanoCorretivoProposta;
  eficacia: EficaciaPlanoCorretivoProposta;
  prazoEntrega: AvaliacaoPrazo | null;
  proximaEvidenciaPrevista: DiaCivil | null;
}

/** Códigos canônicos do eixo de transição/continuidade; Fonte: dados/canonico/dados/eventos_consolidados.csv (transition) e docs/stack-v2.md §7.4. */
export type EstadoTransicaoCanonico = 'not_announced' | 'conditions_not_attested';

/** código proposto; não consta das fontes; conceito em dados/canonico/acoes_e_evidencias.md (E14) e docs/roteiro-v2.md §4.1 (S5), §10. */
export type PendenciaContinuidadeProposta =
  | 'assuncao_contratual'
  | 'consentimentos'
  | 'acessos_operacionais'
  | 'recomposicao_garantia';

/** Marco E14 — anúncio de intenção de venda sem transferência automática da dívida; Fonte: dados/canonico/eventos.json (E14, recorded_at), dados/canonico/acoes_e_evidencias.md (E14) e dados/canonico/dados/obrigacoes_resumo.json (T1). Nota: nas fontes só existe recorded_at, mapeado para conhecidoEm (docs/mapeamento-dados.md). */
export interface MarcoVendaAnunciadaE14 {
  eventoId: 'E14';
  ator: 'owner';
  acao: 'announce_asset_sale';
  documento: 'D17';
  conhecidoEm: InstanteConhecimento;
  compradorPretendido: 'buyer';
}

/** Eixo de continuidade mantendo devedor vigente separado da pretendente cadastrada; Fonte: dados/canonico/dados/obrigacoes_resumo.json (T1), docs/stack-v2.md §7.4 e docs/roteiro-v2.md §10, §20.1 item 10. */
export interface EstadoContinuidade {
  obrigacao: 'T1';
  situacao: EstadoTransicaoCanonico;
  devedorVigente: AtorId;
  compradorPretendido: AtorId | null;
  assuncaoConcluida: boolean;
  pendencias: readonly PendenciaContinuidadeProposta[];
}

/* ============================================================================
 * Parâmetros estruturados do cenário derivados das fontes canônicas no build
 * ============================================================================ */

/** Parâmetros contratuais de W1 derivados de cenario.json e obrigacoes_resumo.json. */
export interface ParametrosAgua {
  competencia: CompetenciaMensal;
  ponto: PontoMedicao;
  unidade: UnidadeVolume;
  alertaInicioInclusivo: DiaCivil;
  alertaFimExclusivo: DiaCivil;
  alertaInicioInstante: Instante;
  alertaFimInstante: Instante;
  alertaDocumentoFonte: string;
  alertaBase: string;
  orcamentoDiarioNormalM3: M3;
  orcamentoDiarioAlertaM3: M3;
  faixaInferiorPct: number;
  faixaSuperiorPct: number;
}

/** Parâmetros financeiros e de prazos de F1/G1 derivados de cenario.json e obrigacoes_resumo.json. */
export interface ParametrosFinanceiro {
  devidoCentavos: Centavos;
  garantiaInicialCentavos: Centavos;
  vencimentoAporte: Instante;
  curaDiasUteis: number;
  curaTermina: Instante;
  recomposicaoDiasUteis: number;
  horaLimiteLocal: '17:00:00';
  offsetPadraoInverno: '-05:00';
  instrumentoGarantia: string;
  garantiaValidadeAte: DiaCivil;
  pactoCustodiaRecursos: false;
}

/** Parâmetros de continuidade T1 derivados de cenario.json e obrigacoes_resumo.json. */
export interface ParametrosContinuidade {
  devedorAtorId: AtorId;
  devedorNome: string;
  compradorPretendidoAtorId: AtorId;
}

/** Conjunto consolidado de parâmetros do cenário compilado em src/gerado/parametros.ts. */
export interface ParametrosCenario {
  fuso: FusoOperacional;
  agua: ParametrosAgua;
  financeiro: ParametrosFinanceiro;
  continuidade: ParametrosContinuidade;
}
