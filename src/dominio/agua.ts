import { diasDoMes, instanteDisponivelAte, parseInstanteMs } from './prazos';
import type {
  AguaProjecao,
  BlocoAguaProjecao,
  EvidenciaBlocoAgua,
  StatusBlocoAguaProjecao,
} from './projecao';
import type { DiaCivil, Instante, Leitura, M3, ParametrosAgua } from './tipos';

export function blocoAguaPorParametros(
  instante: Instante,
  params: ParametrosAgua,
): 'normal' | 'alert' {
  const ms = parseInstanteMs(instante);
  const inicioMs = parseInstanteMs(params.alertaInicioInstante);
  const fimMs = parseInstanteMs(params.alertaFimInstante);
  return ms >= inicioMs && ms < fimMs ? 'alert' : 'normal';
}

export function blocoDiaCivil(dia: DiaCivil, params: ParametrosAgua): 'normal' | 'alert' {
  return dia >= params.alertaInicioInclusivo && dia < params.alertaFimExclusivo
    ? 'alert'
    : 'normal';
}

/**
 * Filtra primeiro por disponibilidade até o instante do evento (docs/stack-v2.md §6.3)
 * e somente depois seleciona, por dia civil, a versão de leitura mais recente conhecida.
 */
export function selecionarLeiturasConhecidas(
  leituras: readonly Leitura[],
  agora: Instante,
  params: ParametrosAgua,
): Map<DiaCivil, Leitura> {
  const conhecidas = leituras.filter(
    (l) =>
      l.ponto === params.ponto &&
      l.unidade === params.unidade &&
      instanteDisponivelAte(l.disponivelEm, agora),
  );

  const porDia = new Map<DiaCivil, Leitura>();
  for (const leitura of conhecidas) {
    const anterior = porDia.get(leitura.dia);
    if (
      !anterior ||
      parseInstanteMs(leitura.disponivelEm) >= parseInstanteMs(anterior.disponivelEm)
    ) {
      porDia.set(leitura.dia, leitura);
    }
  }
  return porDia;
}

/**
 * Classifica um bloco hídrico pelas desigualdades inteiras exatas de docs/stack-v2.md §7.1,
 * sem divisão e sem arredondamento:
 * - Acima da regra: 98 × V > 100 × orçamento (vale inclusive com cobertura parcial)
 * - Evidência insuficiente: cobertura parcial sem prova de excesso
 * - Dentro da regra: cobertura completa e 102 × V ≤ 100 × orçamento
 * - Inconclusivo: cobertura completa com faixa cruzando o orçamento
 */
export function classificarBlocoAgua(
  observedM3: M3,
  budgetM3: M3,
  coberturaCompleta: boolean,
  faixaInferiorPct = 98,
  faixaSuperiorPct = 102,
): StatusBlocoAguaProjecao {
  const limiteInferiorX100 = faixaInferiorPct * observedM3;
  const limiteSuperiorX100 = faixaSuperiorPct * observedM3;
  const orcamentoX100 = 100 * budgetM3;

  if (limiteInferiorX100 > orcamentoX100) {
    return 'above_rule';
  }
  if (!coberturaCompleta) {
    return 'insufficient_evidence';
  }
  if (limiteSuperiorX100 <= orcamentoX100) {
    return 'within_rule';
  }
  return 'inconclusive';
}

function apurarBloco(
  diasEsperados: readonly DiaCivil[],
  porDia: ReadonlyMap<DiaCivil, Leitura>,
  orcamentoDiarioM3: M3,
  faixaInferiorPct: number,
  faixaSuperiorPct: number,
): BlocoAguaProjecao {
  let observedDays = 0;
  let observedM3 = 0;

  for (const dia of diasEsperados) {
    const leitura = porDia.get(dia);
    if (leitura !== undefined) {
      observedDays += 1;
      observedM3 += leitura.volume;
    }
  }

  const expectedDays = diasEsperados.length;
  const budgetM3 = expectedDays * orcamentoDiarioM3;
  const coberturaCompleta = observedDays === expectedDays;
  const evidence: EvidenciaBlocoAgua = coberturaCompleta
    ? 'complete_for_synthetic_test'
    : 'partial';

  return {
    expected_days: expectedDays,
    observed_days: observedDays,
    observed_m3: observedM3,
    budget_m3: budgetM3,
    interval_low_m3_x100: faixaInferiorPct * observedM3,
    interval_high_m3_x100: faixaSuperiorPct * observedM3,
    evidence,
    status: classificarBlocoAgua(
      observedM3,
      budgetM3,
      coberturaCompleta,
      faixaInferiorPct,
      faixaSuperiorPct,
    ),
  };
}

/**
 * Projeta os blocos normal e alerta de forma independente (nunca compensados entre si).
 * Ausência de leitura de um dia mantém full_month_total_m3 como null (nunca 0).
 */
export function projetarAgua(
  leituras: readonly Leitura[],
  agora: Instante,
  params: ParametrosAgua,
): AguaProjecao {
  const todosDias = diasDoMes(params.competencia);
  const diasNormal: DiaCivil[] = [];
  const diasAlert: DiaCivil[] = [];

  for (const dia of todosDias) {
    if (blocoDiaCivil(dia, params) === 'alert') {
      diasAlert.push(dia);
    } else {
      diasNormal.push(dia);
    }
  }

  const porDia = selecionarLeiturasConhecidas(leituras, agora, params);
  const normal = apurarBloco(
    diasNormal,
    porDia,
    params.orcamentoDiarioNormalM3,
    params.faixaInferiorPct,
    params.faixaSuperiorPct,
  );
  const alert = apurarBloco(
    diasAlert,
    porDia,
    params.orcamentoDiarioAlertaM3,
    params.faixaInferiorPct,
    params.faixaSuperiorPct,
  );

  const observedTotalM3 = normal.observed_m3 + alert.observed_m3;
  const mesCompleto =
    normal.observed_days === normal.expected_days &&
    alert.observed_days === alert.expected_days;

  return {
    normal,
    alert,
    observed_total_m3: observedTotalM3,
    full_month_total_m3: mesCompleto ? observedTotalM3 : null,
  };
}
