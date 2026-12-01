import { pacote } from '../gerado/pacote';
import { parametros } from '../gerado/parametros';
import { blocoAguaPorParametros, projetarAgua } from './agua';
import { projetarFinanceiro } from './financeiro';
import { instanteDisponivelAte } from './prazos';
import type { ProjecaoCaso } from './projecao';
import type {
  EstadoTransicaoCanonico,
  Evento,
  ProcedimentoHidricoCanonico,
} from './tipos';

export type { ProjecaoCaso };

const eventosOrdenados: readonly Evento[] = Object.freeze(
  [...pacote.eventos].sort((a, b) => a.ordem - b.ordem),
);

const eventosPorId: ReadonlyMap<string, Evento> = new Map(
  eventosOrdenados.map((evento) => [evento.id, evento]),
);

/**
 * Ordem canônica dos 16 eventos (com E13B entre E13 e E14),
 * derivada do campo numérico `ordem`, nunca de ordenação lexicográfica de IDs.
 */
export const ordemEventos: readonly string[] = Object.freeze(
  eventosOrdenados.map((evento) => evento.id),
);

/**
 * Classifica um instante ISO 8601 com deslocamento no bloco hídrico vigente:
 * 'alert' se e somente se 2035-11-11T00:00:00-05:00 <= instante < 2035-11-21T00:00:00-05:00;
 * caso contrário, 'normal'.
 */
export function blocoAgua(instante: string): 'normal' | 'alert' {
  return blocoAguaPorParametros(instante, parametros.agua);
}

function derivarProcedimentoHidrico(
  eventosAte: readonly Evento[],
): ProcedimentoHidricoCanonico {
  let procedimento: ProcedimentoHidricoCanonico = 'not_communicated';

  for (const evento of eventosAte) {
    switch (evento.acao) {
      case 'communicate_finding':
        procedimento = 'communicated';
        break;
      case 'submit_contestation':
        procedimento = 'contested';
        break;
      case 'issue_technical_opinion':
        procedimento = 'technical_review_complete';
        break;
      case 'request_corrective_plan':
        procedimento = 'corrective_plan_requested';
        break;
      case 'submit_corrective_plan':
        procedimento = 'plan_submitted';
        break;
      case 'acknowledge_plan_receipt':
        procedimento = 'implementation_pending';
        break;
      default:
        break;
    }
  }

  return procedimento;
}

function derivarTransicao(eventosAte: readonly Evento[]): EstadoTransicaoCanonico {
  let transicao: EstadoTransicaoCanonico = 'not_announced';
  for (const evento of eventosAte) {
    if (evento.acao === 'announce_asset_sale') {
      transicao = 'conditions_not_attested';
    }
  }
  return transicao;
}

/**
 * Projeta de forma pura e determinística o estado do caso conhecido até o evento `ate` (inclusive).
 * Lança Error se `ate` não pertencer a `ordemEventos`.
 */
export function projetar(ate: string): ProjecaoCaso {
  const eventoAlvo = eventosPorId.get(ate);
  if (!eventoAlvo) {
    throw new Error(`Evento desconhecido: ${ate}`);
  }

  const agora = eventoAlvo.conhecidoEm;
  const eventosAte = eventosOrdenados.filter(
    (evento) =>
      evento.ordem <= eventoAlvo.ordem && instanteDisponivelAte(evento.conhecidoEm, agora),
  );

  const availableDocuments = pacote.documentos
    .filter((doc) => instanteDisponivelAte(doc.disponivelEm, agora))
    .map((doc) => doc.id)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const documentosDisponiveis = new Set(availableDocuments);

  const water = projetarAgua(pacote.leituras, agora, parametros.agua);
  const routineFindingIssued = eventosAte.some(
    (evento) => evento.acao === 'prepare_routine_finding',
  );
  const waterProcedure = derivarProcedimentoHidrico(eventosAte);
  const financeiro = projetarFinanceiro(
    pacote.lancamentos,
    eventosAte,
    documentosDisponiveis,
    agora,
    parametros.financeiro,
  );
  const transition = derivarTransicao(eventosAte);

  return {
    through_event: eventoAlvo.id,
    as_of: agora,
    available_documents: availableDocuments,
    water,
    water_procedure: waterProcedure,
    routine_finding_issued: routineFindingIssued,
    financial_status: financeiro.financial_status,
    benefit_due: financeiro.benefit_due,
    benefit_received: financeiro.benefit_received,
    benefit_open: financeiro.benefit_open,
    guarantee_remaining: financeiro.guarantee_remaining,
    draw_pending: financeiro.draw_pending,
    payment_in_reconciliation: financeiro.payment_in_reconciliation,
    financial_exposure_for_new_draw: financeiro.financial_exposure_for_new_draw,
    guarantee_control_for_new_requests: financeiro.guarantee_control_for_new_requests,
    guarantee_replenishment_due: financeiro.guarantee_replenishment_due,
    replenishment_deadline: financeiro.replenishment_deadline,
    replenishment_overdue: financeiro.replenishment_overdue,
    transition,
    debtor: parametros.continuidade.devedorNome,
    pacto_holds_community_money: parametros.financeiro.pactoCustodiaRecursos,
  };
}
