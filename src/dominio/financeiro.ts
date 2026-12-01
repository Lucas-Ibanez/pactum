import { calcularPrazoDiasUteis, instanteDisponivelAte, prazoVencido } from './prazos';
import type {
  Centavos,
  EscopoFinanceiro,
  Evento,
  Instante,
  Lancamento,
  ParametrosFinanceiro,
} from './tipos';

export interface ResultadoFinanceiroProjecao {
  financial_status: string;
  benefit_due: Centavos;
  benefit_received: Centavos;
  benefit_open: Centavos;
  guarantee_remaining: Centavos;
  draw_pending: Centavos;
  payment_in_reconciliation: Centavos;
  financial_exposure_for_new_draw: Centavos;
  guarantee_control_for_new_requests: Centavos;
  guarantee_replenishment_due: Centavos;
  replenishment_deadline: Instante | null;
  replenishment_overdue: boolean;
  pendenciasConciliacao: readonly string[];
}

export function escopoLancamento(tipo: string): EscopoFinanceiro {
  if (tipo === 'credito_inicial_confirmado' || tipo === 'credito_beneficiaria_confirmado') {
    return 'F1';
  }
  return 'G1';
}

/**
 * Chave composta de idempotência `escopo:referencia:tipo` (docs/stack-v2.md §2.3, §6.1, §7.2).
 * Impede dupla contagem do mesmo marco sem deduplicar honra (D16) e crédito confirmado (D22),
 * que compartilham a mesma referência de transferência mas possuem escopo e tipo distintos.
 */
export function chaveIdempotenciaLancamento(lancamento: Lancamento): string {
  const escopo = escopoLancamento(lancamento.tipo);
  const referencia = lancamento.transacao ?? lancamento.pedido ?? lancamento.id;
  return `${escopo}:${referencia}:${lancamento.tipo}`;
}

function mesmoConteudoLancamento(a: Lancamento, b: Lancamento): boolean {
  return (
    a.referenciaCentavos === b.referenciaCentavos &&
    a.recebidoCentavos === b.recebidoCentavos &&
    a.garantiaCentavos === b.garantiaCentavos &&
    a.pedidoCentavos === b.pedidoCentavos &&
    a.conciliacaoCentavos === b.conciliacaoCentavos &&
    a.documento === b.documento &&
    a.transacao === b.transacao &&
    a.pedido === b.pedido
  );
}

export function consolidarLancamentosDisponiveis(
  lancamentos: readonly Lancamento[],
  documentosDisponiveis: ReadonlySet<string>,
  agora: Instante,
): { aplicados: Lancamento[]; pendenciasConciliacao: string[] } {
  const aplicados: Lancamento[] = [];
  const porChave = new Map<string, Lancamento>();
  const pendenciasConciliacao: string[] = [];

  for (const lancamento of lancamentos) {
    if (
      !instanteDisponivelAte(lancamento.registradoEm, agora) ||
      !documentosDisponiveis.has(lancamento.documento)
    ) {
      continue;
    }

    const chave = chaveIdempotenciaLancamento(lancamento);
    const existente = porChave.get(chave);
    if (!existente) {
      porChave.set(chave, lancamento);
      aplicados.push(lancamento);
    } else if (!mesmoConteudoLancamento(existente, lancamento)) {
      pendenciasConciliacao.push(
        `Divergência de conteúdo na chave financeira ${chave} (${existente.id} vs ${lancamento.id})`,
      );
    }
  }

  return { aplicados, pendenciasConciliacao };
}

function derivarStatusFinanceiro(
  eventosAte: readonly Evento[],
  contas: {
    benefitOpen: Centavos;
    drawPending: Centavos;
    paymentInReconciliation: Centavos;
    replenishmentDue: Centavos;
  },
): string {
  const acoes = new Set(eventosAte.map((e) => e.acao));

  if (contas.benefitOpen === 0 && contas.paymentInReconciliation === 0) {
    return contas.replenishmentDue > 0
      ? 'benefit_received_replenishment_pending'
      : 'benefit_received';
  }
  if (contas.paymentInReconciliation > 0) {
    return 'settled_pending_credit_confirmation';
  }
  if (contas.drawPending > 0) {
    return acoes.has('accept_draw_documents') ? 'draw_documents_accepted' : 'draw_authorized';
  }
  if (acoes.has('refresh_guarantee_status')) {
    return 'guarantee_refreshed_ready_for_draw';
  }
  if (acoes.has('issue_financial_notice')) {
    return 'cure_notice_issued';
  }
  return 'partial_receipt';
}

/**
 * Projeta todas as contas financeiras separadas em centavos inteiros (docs/stack-v2.md §7.2;
 * docs/roteiro-v2.md §9), sem dupla contagem e com exposição descontando pedido e conciliação.
 */
export function projetarFinanceiro(
  lancamentos: readonly Lancamento[],
  eventosAte: readonly Evento[],
  documentosDisponiveis: ReadonlySet<string>,
  agora: Instante,
  params: ParametrosFinanceiro,
): ResultadoFinanceiroProjecao {
  const { aplicados, pendenciasConciliacao } = consolidarLancamentosDisponiveis(
    lancamentos,
    documentosDisponiveis,
    agora,
  );

  let recebidoConfirmado = 0;
  let deltaGarantia = 0;
  let pedidoEmCurso = 0;
  let emConciliacao = 0;
  let honraMaisRecente: Lancamento | null = null;

  for (const lancamento of aplicados) {
    recebidoConfirmado += lancamento.recebidoCentavos;
    deltaGarantia += lancamento.garantiaCentavos;
    pedidoEmCurso += lancamento.pedidoCentavos;
    emConciliacao += lancamento.conciliacaoCentavos;
    if (lancamento.tipo === 'honra_com_credito_a_conciliar') {
      honraMaisRecente = lancamento;
    }
  }

  const benefitDue = params.devidoCentavos;
  const benefitReceived = Math.max(0, recebidoConfirmado);
  const benefitOpen = Math.max(0, benefitDue - benefitReceived);
  const guaranteeRemaining = Math.max(0, params.garantiaInicialCentavos + deltaGarantia);
  const drawPending = Math.max(0, pedidoEmCurso);
  const paymentInReconciliation = Math.max(0, emConciliacao);
  const financialExposureForNewDraw = Math.max(
    0,
    benefitDue - benefitReceived - drawPending - paymentInReconciliation,
  );
  const guaranteeControlForNewRequests = Math.max(0, guaranteeRemaining - drawPending);
  const guaranteeReplenishmentDue = Math.max(
    0,
    params.garantiaInicialCentavos - guaranteeRemaining,
  );

  const replenishmentDeadline: Instante | null =
    guaranteeReplenishmentDue > 0 && honraMaisRecente !== null
      ? calcularPrazoDiasUteis(
          honraMaisRecente.registradoEm,
          params.recomposicaoDiasUteis,
          params.horaLimiteLocal,
          params.offsetPadraoInverno,
        )
      : null;

  const replenishmentOverdue = prazoVencido(agora, replenishmentDeadline);

  const financialStatus = derivarStatusFinanceiro(eventosAte, {
    benefitOpen,
    drawPending,
    paymentInReconciliation,
    replenishmentDue: guaranteeReplenishmentDue,
  });

  return {
    financial_status: financialStatus,
    benefit_due: benefitDue,
    benefit_received: benefitReceived,
    benefit_open: benefitOpen,
    guarantee_remaining: guaranteeRemaining,
    draw_pending: drawPending,
    payment_in_reconciliation: paymentInReconciliation,
    financial_exposure_for_new_draw: financialExposureForNewDraw,
    guarantee_control_for_new_requests: guaranteeControlForNewRequests,
    guarantee_replenishment_due: guaranteeReplenishmentDue,
    replenishment_deadline: replenishmentDeadline,
    replenishment_overdue: replenishmentOverdue,
    pendenciasConciliacao,
  };
}
