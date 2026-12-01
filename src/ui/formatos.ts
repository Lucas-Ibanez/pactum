export const FUSO_CENARIO = 'America/New_York';

const formatadorPartesInstante = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO_CENARIO,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const formatadorNumero = new Intl.NumberFormat('pt-BR');

const formatadorDinheiro = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/**
 * Formata um instante ISO 8601 no fuso America/New_York:
 * `DD/MM/AAAA, HHh` quando minutos são 00; caso contrário `DD/MM/AAAA, HHhMM`.
 */
export function formatarInstante(instante: string): string {
  const partes = formatadorPartesInstante.formatToParts(new Date(instante));
  let dia = '';
  let mes = '';
  let ano = '';
  let hora = '';
  let minuto = '';

  for (const parte of partes) {
    switch (parte.type) {
      case 'day':
        dia = parte.value;
        break;
      case 'month':
        mes = parte.value;
        break;
      case 'year':
        ano = parte.value;
        break;
      case 'hour':
        hora = parte.value === '24' ? '00' : parte.value;
        break;
      case 'minute':
        minuto = parte.value;
        break;
      default:
        break;
    }
  }

  return minuto === '00'
    ? `${dia}/${mes}/${ano}, ${hora}h`
    : `${dia}/${mes}/${ano}, ${hora}h${minuto}`;
}

/** Formata volume em m³ inteiros com separador pt-BR. */
export function formatarVolume(m3: number): string {
  return `${formatadorNumero.format(m3)} m³`;
}

/** Formata valor monetário em centavos inteiros como USD compacto pt-BR. */
export function formatarDinheiro(centavos: number): string {
  return formatadorDinheiro.format(centavos / 100);
}

/** Calcula o percentual inteiro recebido para exibição (formatação, sem regra de negócio). */
export function calcularPercentualRecebido(
  recebidoCentavos: number,
  devidoCentavos: number,
): number {
  if (devidoCentavos <= 0) {
    return 0;
  }
  return Math.round((recebidoCentavos * 100) / devidoCentavos);
}

/** Formata percentual inteiro com sufixo %. */
export function formatarPercentual(percentual: number): string {
  return `${percentual}%`;
}
