/**
 * Oráculo independente da projeção de domínio da Pactum (T-004).
 *
 * Fontes exclusivas:
 * - orquestracao/tarefas/API-MOTOR.md (contrato público do motor v1)
 * - dados/canonico/estados_esperados.json (expectativas canônicas dos 16 eventos)
 * - docs/roteiro-v2.md §20.1 e docs/stack-v2.md §13.1 (critérios de verificação)
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { projetar, blocoAgua, ordemEventos } from '../src/dominio/projetar';
import type { ProjecaoCaso } from '../src/dominio/projetar';
import esperados from '../dados/canonico/estados_esperados.json';

interface BlocoAguaEsperadoJson {
  readonly expected_days: number;
  readonly observed_days: number;
  readonly observed_m3: number;
  readonly budget_m3: number;
  readonly interval_low_m3: number;
  readonly interval_high_m3: number;
  readonly evidence: string;
  readonly status: string;
}

interface EstadoEsperadoJson {
  readonly through_event: string;
  readonly as_of: string;
  readonly available_documents: readonly string[];
  readonly water: {
    readonly normal: BlocoAguaEsperadoJson;
    readonly alert: BlocoAguaEsperadoJson;
    readonly observed_total_m3: number;
    readonly full_month_total_m3: number | null;
  };
  readonly water_procedure: string;
  readonly routine_finding_issued: boolean;
  readonly financial_status: string;
  readonly benefit_due: number;
  readonly benefit_received: number;
  readonly benefit_open: number;
  readonly guarantee_remaining: number;
  readonly draw_pending: number;
  readonly payment_in_reconciliation: number;
  readonly financial_exposure_for_new_draw: number;
  readonly guarantee_control_for_new_requests: number;
  readonly guarantee_replenishment_due: number;
  readonly replenishment_deadline: string | null;
  readonly replenishment_overdue: boolean;
  readonly transition: string;
  readonly debtor: string;
  readonly pacto_holds_community_money: boolean;
}

interface BlocoAguaEsperadoApi {
  readonly expected_days: number;
  readonly observed_days: number;
  readonly observed_m3: number;
  readonly budget_m3: number;
  readonly interval_low_m3_x100: number;
  readonly interval_high_m3_x100: number;
  readonly evidence: string;
  readonly status: string;
}

interface ProjecaoEsperadaApi {
  readonly through_event: string;
  readonly as_of: string;
  readonly available_documents: readonly string[];
  readonly water: {
    readonly normal: BlocoAguaEsperadoApi;
    readonly alert: BlocoAguaEsperadoApi;
    readonly observed_total_m3: number;
    readonly full_month_total_m3: number | null;
  };
  readonly water_procedure: string;
  readonly routine_finding_issued: boolean;
  readonly financial_status: string;
  readonly benefit_due: number;
  readonly benefit_received: number;
  readonly benefit_open: number;
  readonly guarantee_remaining: number;
  readonly draw_pending: number;
  readonly payment_in_reconciliation: number;
  readonly financial_exposure_for_new_draw: number;
  readonly guarantee_control_for_new_requests: number;
  readonly guarantee_replenishment_due: number;
  readonly replenishment_deadline: string | null;
  readonly replenishment_overdue: boolean;
  readonly transition: string;
  readonly debtor: string;
  readonly pacto_holds_community_money: boolean;
}

type ValorFolha = string | number | boolean | null | undefined;

const estadosEsperados: readonly EstadoEsperadoJson[] = esperados;

function converterUsdParaCentavos(valorUsd: number): number {
  return valorUsd * 100;
}

function converterBlocoAgua(bloco: BlocoAguaEsperadoJson): BlocoAguaEsperadoApi {
  return {
    expected_days: bloco.expected_days,
    observed_days: bloco.observed_days,
    observed_m3: bloco.observed_m3,
    budget_m3: bloco.budget_m3,
    interval_low_m3_x100: 98 * bloco.observed_m3,
    interval_high_m3_x100: 102 * bloco.observed_m3,
    evidence: bloco.evidence,
    status: bloco.status,
  };
}

function converterEstadoEsperado(item: EstadoEsperadoJson): ProjecaoEsperadaApi {
  return {
    through_event: item.through_event,
    as_of: item.as_of,
    available_documents: [...item.available_documents],
    water: {
      normal: converterBlocoAgua(item.water.normal),
      alert: converterBlocoAgua(item.water.alert),
      observed_total_m3: item.water.observed_total_m3,
      full_month_total_m3: item.water.full_month_total_m3,
    },
    water_procedure: item.water_procedure,
    routine_finding_issued: item.routine_finding_issued,
    financial_status: item.financial_status,
    benefit_due: converterUsdParaCentavos(item.benefit_due),
    benefit_received: converterUsdParaCentavos(item.benefit_received),
    benefit_open: converterUsdParaCentavos(item.benefit_open),
    guarantee_remaining: converterUsdParaCentavos(item.guarantee_remaining),
    draw_pending: converterUsdParaCentavos(item.draw_pending),
    payment_in_reconciliation: converterUsdParaCentavos(item.payment_in_reconciliation),
    financial_exposure_for_new_draw: converterUsdParaCentavos(item.financial_exposure_for_new_draw),
    guarantee_control_for_new_requests: converterUsdParaCentavos(
      item.guarantee_control_for_new_requests,
    ),
    guarantee_replenishment_due: converterUsdParaCentavos(item.guarantee_replenishment_due),
    replenishment_deadline: item.replenishment_deadline,
    replenishment_overdue: item.replenishment_overdue,
    transition: item.transition,
    debtor: item.debtor,
    pacto_holds_community_money: item.pacto_holds_community_money,
  };
}

function obterEsperadoBruto(eventoId: string): EstadoEsperadoJson {
  const item = estadosEsperados.find((estado) => estado.through_event === eventoId);
  if (item === undefined) {
    throw new Error(`Evento não encontrado em estados_esperados.json: ${eventoId}`);
  }
  return item;
}

function obterEsperadoConvertido(eventoId: string): ProjecaoEsperadaApi {
  return converterEstadoEsperado(obterEsperadoBruto(eventoId));
}

function coletarValoresFolha(valor: unknown): ValorFolha[] {
  if (valor === null || valor === undefined) {
    return [valor];
  }
  if (typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean') {
    return [valor];
  }
  if (Array.isArray(valor)) {
    return valor.flatMap((elemento: unknown) => coletarValoresFolha(elemento));
  }
  if (typeof valor === 'object') {
    return Object.values(valor).flatMap((elemento: unknown) => coletarValoresFolha(elemento));
  }
  return [];
}

describe('Oráculo da projeção — 16 estados esperados campo a campo (API-MOTOR v1)', () => {
  it('contém exatamente 16 eventos em dados/canonico/estados_esperados.json', () => {
    expect(estadosEsperados).toHaveLength(16);
  });

  for (const item of estadosEsperados) {
    it(`reproduz ${item.through_event} (${item.as_of}) campo a campo com convenções de centavos, faixas x100 e null (roteiro §20.1 / stack §13.1)`, () => {
      // Conferência da equivalência exata entre 98/102 × observed_m3 e o arquivo de expectativas
      expect(98 * item.water.normal.observed_m3).toBe(
        Math.round(item.water.normal.interval_low_m3 * 100),
      );
      expect(102 * item.water.normal.observed_m3).toBe(
        Math.round(item.water.normal.interval_high_m3 * 100),
      );
      expect(98 * item.water.alert.observed_m3).toBe(
        Math.round(item.water.alert.interval_low_m3 * 100),
      );
      expect(102 * item.water.alert.observed_m3).toBe(
        Math.round(item.water.alert.interval_high_m3 * 100),
      );

      const esperado = converterEstadoEsperado(item);
      const projetado: ProjecaoCaso = projetar(item.through_event);

      expect(projetado).toEqual(esperado);

      // Chaves legadas em m³ decimais não devem existir nos blocos de água
      expect(projetado.water.normal).not.toHaveProperty('interval_low_m3');
      expect(projetado.water.normal).not.toHaveProperty('interval_high_m3');
      expect(projetado.water.alert).not.toHaveProperty('interval_low_m3');
      expect(projetado.water.alert).not.toHaveProperty('interval_high_m3');

      // Dinheiro e faixas de água devem ser inteiros exatos
      expect(Number.isInteger(projetado.benefit_due)).toBe(true);
      expect(Number.isInteger(projetado.benefit_received)).toBe(true);
      expect(Number.isInteger(projetado.benefit_open)).toBe(true);
      expect(Number.isInteger(projetado.guarantee_remaining)).toBe(true);
      expect(Number.isInteger(projetado.draw_pending)).toBe(true);
      expect(Number.isInteger(projetado.payment_in_reconciliation)).toBe(true);
      expect(Number.isInteger(projetado.financial_exposure_for_new_draw)).toBe(true);
      expect(Number.isInteger(projetado.guarantee_control_for_new_requests)).toBe(true);
      expect(Number.isInteger(projetado.guarantee_replenishment_due)).toBe(true);
      expect(Number.isInteger(projetado.water.normal.interval_low_m3_x100)).toBe(true);
      expect(Number.isInteger(projetado.water.normal.interval_high_m3_x100)).toBe(true);
      expect(Number.isInteger(projetado.water.alert.interval_low_m3_x100)).toBe(true);
      expect(Number.isInteger(projetado.water.alert.interval_high_m3_x100)).toBe(true);

      // Preservação estrita de null quando ausente (nunca convertido para 0 ou string vazia)
      expect(projetado.water.full_month_total_m3 === null).toBe(
        item.water.full_month_total_m3 === null,
      );
      expect(projetado.replenishment_deadline === null).toBe(
        item.replenishment_deadline === null,
      );
    });
  }
});

describe('Oráculo da projeção — ordem canônica dos eventos (API-MOTOR v1 / stack §6.1)', () => {
  it('exporta ordemEventos com exatamente os 16 ids na ordem canônica do arquivo (E13 -> E13B -> E14)', () => {
    const idsDoArquivo = estadosEsperados.map((item) => item.through_event);
    expect(ordemEventos).toHaveLength(16);
    expect(ordemEventos).toEqual(idsDoArquivo);
    expect(ordemEventos).toEqual([
      'E00',
      'E01',
      'E02',
      'E03',
      'E04',
      'E05',
      'E06',
      'E07',
      'E08',
      'E09',
      'E10',
      'E11',
      'E12',
      'E13',
      'E13B',
      'E14',
    ]);
  });
});

describe('Critérios do roteiro §20.1 e da stack §13.1', () => {
  it('Critério 2 (roteiro §20.1 item 2 / stack §13.1 #2): em E00 full_month_total_m3 é null (não 0), observed_total_m3 é 12420, observed_days somam 29 e nenhum campo contém 13000 ou 580', () => {
    const esperadoE00 = obterEsperadoConvertido('E00');
    const e00: ProjecaoCaso = projetar('E00');

    expect(e00.water.full_month_total_m3).toBeNull();
    expect(e00.water.full_month_total_m3).not.toBe(0);
    expect(e00.water.observed_total_m3).toBe(12420);
    expect(e00.water.observed_total_m3).toBe(esperadoE00.water.observed_total_m3);

    const diasObservados = e00.water.normal.observed_days + e00.water.alert.observed_days;
    expect(diasObservados).toBe(29);
    expect(e00.water.normal.observed_days).toBe(esperadoE00.water.normal.observed_days);
    expect(e00.water.alert.observed_days).toBe(esperadoE00.water.alert.observed_days);
    expect(e00.water.alert.evidence).toBe('partial');
    expect(e00.water.alert.status).toBe('insufficient_evidence');
    expect(e00.available_documents).not.toContain('D07');

    const folhas = coletarValoresFolha(e00);
    expect(folhas).not.toContain(13000);
    expect(folhas).not.toContain(580);
    const folhasTexto = folhas.filter((folha): folha is string => typeof folha === 'string');
    expect(folhasTexto.some((texto) => texto.includes('13000') || texto.includes('580'))).toBe(
      false,
    );

    const serializado = JSON.stringify(e00);
    expect(serializado).not.toContain('13000');
    expect(serializado).not.toContain('580');
  });

  it('Critério 3 (roteiro §20.1 item 3 / stack §13.1 #3): blocoAgua respeita janela [11/11 00h; 21/11 00h) em America/New_York e nas mesmas bordas em UTC', () => {
    // Bordas locais em America/New_York (-05:00 após fim do horário de verão em 04/11/2035)
    expect(blocoAgua('2035-11-10T23:59:59-05:00')).toBe('normal');
    expect(blocoAgua('2035-11-11T00:00:00-05:00')).toBe('alert');
    expect(blocoAgua('2035-11-20T23:59:59-05:00')).toBe('alert');
    expect(blocoAgua('2035-11-21T00:00:00-05:00')).toBe('normal');

    // Mesmas bordas expressas em UTC (Z)
    expect(blocoAgua('2035-11-11T04:59:59Z')).toBe('normal');
    expect(blocoAgua('2035-11-11T05:00:00Z')).toBe('alert');
    expect(blocoAgua('2035-11-21T04:59:59Z')).toBe('alert');
    expect(blocoAgua('2035-11-21T05:00:00Z')).toBe('normal');

    // Extremos do mês de novembro (início em -04:00 antes da mudança DST e fim em -05:00)
    expect(blocoAgua('2035-11-01T00:00:00-04:00')).toBe('normal');
    expect(blocoAgua('2035-11-30T23:59:59-05:00')).toBe('normal');
  });

  it('Critério 4 (roteiro §20.1 item 4 / stack §13.1 #4): em E01 routine_finding_issued é false e só passa a true em E02 com a ficha D19', () => {
    const e00: ProjecaoCaso = projetar('E00');
    const e01: ProjecaoCaso = projetar('E01');
    const e02: ProjecaoCaso = projetar('E02');

    expect(e00.routine_finding_issued).toBe(false);
    expect(e00.available_documents).not.toContain('D19');

    // Em E01 a leitura tardia completa o cálculo, mas a ficha D19 ainda não foi emitida
    expect(e01.water.full_month_total_m3).toBe(obterEsperadoConvertido('E01').water.full_month_total_m3);
    expect(e01.water.alert.status).toBe('above_rule');
    expect(e01.routine_finding_issued).toBe(false);
    expect(e01.available_documents).not.toContain('D19');

    // Em E02 a ficha D19 é emitida e routine_finding_issued passa a true
    expect(e02.routine_finding_issued).toBe(true);
    expect(e02.available_documents).toContain('D19');
  });

  it('Critério 5 (roteiro §20.1 item 5 / stack §13.1 #5): contestação em E05 preserva os blocos de água idênticos aos de E04 e altera water_procedure', () => {
    const esperadoE04 = obterEsperadoConvertido('E04');
    const esperadoE05 = obterEsperadoConvertido('E05');
    const e04: ProjecaoCaso = projetar('E04');
    const e05: ProjecaoCaso = projetar('E05');

    expect(e05.water.normal).toEqual(e04.water.normal);
    expect(e05.water.alert).toEqual(e04.water.alert);
    expect(e05.water).toEqual(e04.water);

    expect(e04.water_procedure).toBe(esperadoE04.water_procedure);
    expect(e05.water_procedure).toBe(esperadoE05.water_procedure);
    expect(e05.water_procedure).not.toBe(e04.water_procedure);
  });

  it('Critério 7 (roteiro §20.1 item 7 / stack §13.1 #7): autorização e aceite (E07–E10) não aumentam benefit_received; honra (E13) baixa garantia e abre conciliação; crédito (E13B) zera conciliação sem duplicar recebido', () => {
    const esperadoE07 = obterEsperadoConvertido('E07');
    const esperadoE08 = obterEsperadoConvertido('E08');
    const esperadoE09 = obterEsperadoConvertido('E09');
    const esperadoE10 = obterEsperadoConvertido('E10');
    const esperadoE13 = obterEsperadoConvertido('E13');
    const esperadoE13B = obterEsperadoConvertido('E13B');

    const e07: ProjecaoCaso = projetar('E07');
    const e08: ProjecaoCaso = projetar('E08');
    const e09: ProjecaoCaso = projetar('E09');
    const e10: ProjecaoCaso = projetar('E10');
    const e13: ProjecaoCaso = projetar('E13');
    const e13b: ProjecaoCaso = projetar('E13B');

    // E07–E10: benefit_received permanece inalterado durante cura, expiração, autorização e aceite
    expect(e07.benefit_received).toBe(esperadoE07.benefit_received);
    expect(e08.benefit_received).toBe(esperadoE08.benefit_received);
    expect(e09.benefit_received).toBe(esperadoE09.benefit_received);
    expect(e10.benefit_received).toBe(esperadoE10.benefit_received);
    expect(e09.benefit_received).toBe(e07.benefit_received);
    expect(e10.benefit_received).toBe(e09.benefit_received);

    // Autorização (E09) e aceite (E10) mantêm draw_pending aberto sem baixar guarantee_remaining
    expect(e09.draw_pending).toBe(esperadoE09.draw_pending);
    expect(e09.guarantee_remaining).toBe(esperadoE09.guarantee_remaining);
    expect(e10.draw_pending).toBe(esperadoE10.draw_pending);
    expect(e10.guarantee_remaining).toBe(esperadoE10.guarantee_remaining);
    expect(e10.payment_in_reconciliation).toBe(0);

    // E13 (honra pelo banco): baixa guarantee_remaining, zera draw_pending, abre payment_in_reconciliation e ainda não aumenta benefit_received
    expect(e13.benefit_received).toBe(esperadoE13.benefit_received);
    expect(e13.benefit_received).toBe(e10.benefit_received);
    expect(e13.guarantee_remaining).toBe(esperadoE13.guarantee_remaining);
    expect(e13.guarantee_remaining).toBeLessThan(e10.guarantee_remaining);
    expect(e13.draw_pending).toBe(0);
    expect(e13.payment_in_reconciliation).toBe(esperadoE13.payment_in_reconciliation);
    expect(e13.payment_in_reconciliation).toBeGreaterThan(0);

    // E13B (crédito confirmado pela Fundação): zera conciliação, soma o recebido uma única vez e não reduz a garantia novamente
    expect(e13b.payment_in_reconciliation).toBe(0);
    expect(e13b.benefit_received).toBe(esperadoE13B.benefit_received);
    expect(e13b.benefit_received).toBe(e13.benefit_received + e13.payment_in_reconciliation);
    expect(e13b.benefit_received).toBe(e13b.benefit_due);
    expect(e13b.benefit_open).toBe(0);
    expect(e13b.guarantee_remaining).toBe(esperadoE13B.guarantee_remaining);
    expect(e13b.guarantee_remaining).toBe(e13.guarantee_remaining);
  });

  it('Critério 8 (roteiro §20.1 item 8 / stack §13.1 #8): financial_exposure_for_new_draw é 0 de E09 a E13B (pedido em curso, conciliação e crédito confirmado)', () => {
    const esperadoE08 = obterEsperadoConvertido('E08');
    expect(projetar('E08').financial_exposure_for_new_draw).toBe(
      esperadoE08.financial_exposure_for_new_draw,
    );
    expect(projetar('E08').financial_exposure_for_new_draw).toBeGreaterThan(0);

    const eventosSemNovaExposicao = ['E09', 'E10', 'E11', 'E12', 'E13', 'E13B'] as const;
    for (const eventoId of eventosSemNovaExposicao) {
      const estado: ProjecaoCaso = projetar(eventoId);
      expect(estado.financial_exposure_for_new_draw).toBe(0);
    }
  });

  it('Critério 9 (roteiro §20.1 item 9 / stack §13.1 #9): recebimento do plano não encerra o achado — water.alert.status permanece above_rule de E12 a E14', () => {
    const eventosPosRecebimentoPlano = ['E12', 'E13', 'E13B', 'E14'] as const;
    for (const eventoId of eventosPosRecebimentoPlano) {
      const estado: ProjecaoCaso = projetar(eventoId);
      expect(estado.water.alert.status).toBe('above_rule');
      expect(estado.water_procedure).toBe(obterEsperadoConvertido(eventoId).water_procedure);
    }
  });

  it('Critério 10 (roteiro §20.1 item 10 / stack §13.1 #10): em E14 há replenishment_deadline no prazo (replenishment_overdue false), transition diferente de not_announced e debtor igual ao devedor antigo', () => {
    const esperadoE14 = obterEsperadoConvertido('E14');
    const e00: ProjecaoCaso = projetar('E00');
    const e12: ProjecaoCaso = projetar('E12');
    const e14: ProjecaoCaso = projetar('E14');

    // Antes da honra (E00 e E12), ausência de prazo é null
    expect(e00.replenishment_deadline).toBeNull();
    expect(e12.replenishment_deadline).toBeNull();

    // Em E14 (17/12), prazo de recomposição até 21/12 está ativo e no prazo
    expect(e14.replenishment_deadline).not.toBeNull();
    expect(e14.replenishment_deadline).toBe(esperadoE14.replenishment_deadline);
    expect(e14.replenishment_overdue).toBe(false);
    expect(e14.guarantee_replenishment_due).toBe(esperadoE14.guarantee_replenishment_due);

    // Transição anunciada com condições pendentes, mantendo o devedor original
    expect(e14.transition).not.toBe('not_announced');
    expect(e14.transition).toBe(esperadoE14.transition);
    expect(e14.debtor).toBe(e00.debtor);
    expect(e14.debtor).toBe(esperadoE14.debtor);
  });
});

describe('Determinismo sem relógio real e erros de entrada (API-MOTOR v1 / stack §6.2)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('determinismo: projetar("E14") devolve o mesmo resultado em chamadas repetidas e sob diferentes relógios falsos', () => {
    const primeiraChamada: ProjecaoCaso = projetar('E14');
    const segundaChamada: ProjecaoCaso = projetar('E14');
    expect(primeiraChamada).toEqual(segundaChamada);

    vi.useFakeTimers();

    vi.setSystemTime(new Date('2026-11-30T12:00:00Z'));
    const noPresente: ProjecaoCaso = projetar('E14');

    // Data posterior ao prazo de recomposição (2035-12-21T17:00:00-05:00):
    // o motor deve usar o instante do evento E14, nunca o relógio da máquina.
    vi.setSystemTime(new Date('2035-12-25T12:00:00Z'));
    const aposPrazoNoRelogioReal: ProjecaoCaso = projetar('E14');

    vi.setSystemTime(new Date('2040-01-01T00:00:00Z'));
    const noFuturoDistante: ProjecaoCaso = projetar('E14');

    expect(noPresente).toEqual(primeiraChamada);
    expect(aposPrazoNoRelogioReal).toEqual(primeiraChamada);
    expect(noFuturoDistante).toEqual(primeiraChamada);
    expect(aposPrazoNoRelogioReal.replenishment_overdue).toBe(false);
  });

  it('lança Error para identificador de evento desconhecido', () => {
    expect(() => projetar('E99')).toThrow(Error);
    expect(() => projetar('')).toThrow(Error);
    expect(() => projetar('E13A')).toThrow(Error);
    expect(() => projetar('e00')).toThrow(Error);
  });
});
