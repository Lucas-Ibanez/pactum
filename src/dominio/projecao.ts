import type {
  Centavos,
  EstadoTransicaoCanonico,
  Instante,
  M3,
  ProcedimentoHidricoCanonico,
} from './tipos';

export type EvidenciaBlocoAgua = 'partial' | 'complete_for_synthetic_test';

export type StatusBlocoAguaProjecao =
  | 'within_rule'
  | 'above_rule'
  | 'insufficient_evidence'
  | 'inconclusive';

export type StatusFinanceiroProjecao =
  | 'partial_receipt'
  | 'cure_period'
  | 'cure_expired_balance_open'
  | 'draw_authorized_not_received'
  | 'bank_documents_accepted_not_received'
  | 'bank_honored_credit_pending'
  | 'benefit_received';

export interface BlocoAguaProjecao {
  expected_days: number;
  observed_days: number;
  observed_m3: M3;
  budget_m3: M3;
  interval_low_m3_x100: number;
  interval_high_m3_x100: number;
  evidence: EvidenciaBlocoAgua;
  status: StatusBlocoAguaProjecao;
}

export interface AguaProjecao {
  normal: BlocoAguaProjecao;
  alert: BlocoAguaProjecao;
  observed_total_m3: M3;
  full_month_total_m3: M3 | null;
}

/**
 * Estado consolidado projetado até um evento canônico (API do motor v1).
 *
 * Convenções obrigatórias (orquestracao/tarefas/API-MOTOR.md):
 * 1. Dinheiro em centavos inteiros (USD × 100).
 * 2. Faixas de água em centésimos de m³ inteiros (98×V e 102×V).
 * 3. Ausência explícita representada por null, nunca 0.
 */
export interface ProjecaoCaso {
  through_event: string;
  as_of: Instante;
  available_documents: string[];
  water: AguaProjecao;
  water_procedure: ProcedimentoHidricoCanonico;
  routine_finding_issued: boolean;
  financial_status: StatusFinanceiroProjecao;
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
  transition: EstadoTransicaoCanonico;
  debtor: string;
  pacto_holds_community_money: false;
}
