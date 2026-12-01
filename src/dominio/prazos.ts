import type { CompetenciaMensal, DiaCivil, Instante } from './tipos';

const RE_DIA_CIVIL = /^(\d{4})-(\d{2})-(\d{2})$/;
const RE_COMPETENCIA = /^(\d{4})-(\d{2})$/;
const RE_INSTANTE_COM_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const TABELA_SAKAMOTO = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4] as const;

export function anoBissexto(ano: number): boolean {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

export function diasNoMes(ano: number, mes: number): number {
  switch (mes) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return anoBissexto(ano) ? 29 : 28;
    default:
      throw new Error(`Mês civil inválido: ${mes}`);
  }
}

function parseDiaCivil(dia: DiaCivil): { ano: number; mes: number; dia: number } {
  const match = RE_DIA_CIVIL.exec(dia);
  if (!match || !match[1] || !match[2] || !match[3]) {
    throw new Error(`Dia civil inválido: ${dia}`);
  }
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const diaNum = Number(match[3]);
  if (mes < 1 || mes > 12 || diaNum < 1 || diaNum > diasNoMes(ano, mes)) {
    throw new Error(`Dia civil fora do calendário: ${dia}`);
  }
  return { ano, mes, dia: diaNum };
}

function formatarDiaCivil(ano: number, mes: number, dia: number): DiaCivil {
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function parseInstanteMs(instante: Instante): number {
  if (!RE_INSTANTE_COM_OFFSET.test(instante)) {
    throw new Error(`Instante ISO 8601 com deslocamento inválido: ${instante}`);
  }
  const ms = Date.parse(instante);
  if (Number.isNaN(ms)) {
    throw new Error(`Instante ISO 8601 não interpretável: ${instante}`);
  }
  return ms;
}

export function instanteDisponivelAte(disponivelEm: Instante, agora: Instante): boolean {
  return parseInstanteMs(disponivelEm) <= parseInstanteMs(agora);
}

export function extrairDiaCivilLocal(instante: Instante): DiaCivil {
  parseInstanteMs(instante);
  const prefixo = instante.slice(0, 10);
  parseDiaCivil(prefixo);
  return prefixo;
}

export function diasDoMes(competencia: CompetenciaMensal): DiaCivil[] {
  const match = RE_COMPETENCIA.exec(competencia);
  if (!match || !match[1] || !match[2]) {
    throw new Error(`Competência mensal inválida: ${competencia}`);
  }
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const total = diasNoMes(ano, mes);
  const dias: DiaCivil[] = [];
  for (let d = 1; d <= total; d++) {
    dias.push(formatarDiaCivil(ano, mes, d));
  }
  return dias;
}

/**
 * Dia da semana civil no calendário gregoriano (0 = domingo ... 6 = sábado),
 * calculado por aritmética inteira sem usar relógio do ambiente.
 */
export function diaDaSemanaCivil(dia: DiaCivil): number {
  const { ano, mes, dia: d } = parseDiaCivil(dia);
  const y = mes < 3 ? ano - 1 : ano;
  const ajusteMes = TABELA_SAKAMOTO[mes - 1];
  if (ajusteMes === undefined) {
    throw new Error(`Mês fora da tabela: ${mes}`);
  }
  return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + ajusteMes + d) % 7;
}

export function diaUtilFicticio(dia: DiaCivil): boolean {
  const dow = diaDaSemanaCivil(dia);
  return dow >= 1 && dow <= 5;
}

/**
 * Soma N dias úteis do calendário fictício (segunda a sexta, sem feriados),
 * iniciando a contagem no dia útil seguinte ao dia civil inicial (docs/stack-v2.md §7.3).
 */
export function somarDiasUteis(inicioDiaCivil: DiaCivil, diasUteis: number): DiaCivil {
  if (!Number.isInteger(diasUteis) || diasUteis < 0) {
    throw new Error(`Quantidade de dias úteis inválida: ${diasUteis}`);
  }
  let { ano, mes, dia } = parseDiaCivil(inicioDiaCivil);
  let restantes = diasUteis;
  while (restantes > 0) {
    const limiteMes = diasNoMes(ano, mes);
    if (dia < limiteMes) {
      dia += 1;
    } else if (mes < 12) {
      mes += 1;
      dia = 1;
    } else {
      ano += 1;
      mes = 1;
      dia = 1;
    }
    if (diaUtilFicticio(formatarDiaCivil(ano, mes, dia))) {
      restantes -= 1;
    }
  }
  return formatarDiaCivil(ano, mes, dia);
}

export function comporPrazoLocal(
  dia: DiaCivil,
  horaLimiteLocal: '17:00:00',
  offset: string,
): Instante {
  parseDiaCivil(dia);
  const instante = `${dia}T${horaLimiteLocal}${offset}`;
  parseInstanteMs(instante);
  return instante;
}

export function calcularPrazoDiasUteis(
  inicioInstante: Instante,
  diasUteis: number,
  horaLimiteLocal: '17:00:00',
  offset: string,
): Instante {
  const diaInicio = extrairDiaCivilLocal(inicioInstante);
  const diaVencimento = somarDiasUteis(diaInicio, diasUteis);
  return comporPrazoLocal(diaVencimento, horaLimiteLocal, offset);
}

/**
 * Avalia se um prazo está vencido no instante do evento do cenário.
 * Vencimento às 17h locais é inclusivo: apenas instantes estritamente posteriores configuram atraso.
 */
export function prazoVencido(agora: Instante, vencimento: Instante | null): boolean {
  if (vencimento === null) {
    return false;
  }
  return parseInstanteMs(agora) > parseInstanteMs(vencimento);
}
