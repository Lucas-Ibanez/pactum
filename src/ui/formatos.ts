import { idiomaAtual } from '../textos/idioma';

export const FUSO_CENARIO = 'America/New_York';

const formatadorInstanteEn = new Intl.DateTimeFormat('en-US', {
  timeZone: FUSO_CENARIO,
  month: 'short', day: 'numeric', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hour12: true,
});
const formatadorNumeroEn = new Intl.NumberFormat('en-US');
const formatadorDinheiroEn = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
});
const formatadorDiferencaDinheiroEn = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const formatadorPercentualFracaoEn = new Intl.NumberFormat('en-US', {
  style: 'percent', maximumFractionDigits: 1,
});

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

const formatadorDiferencaDinheiro = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const formatadorPercentualFracao = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1,
});

/**
 * Formata um instante ISO 8601 no fuso America/New_York:
 * `DD/MM/AAAA, HHh` quando minutos são 00; caso contrário `DD/MM/AAAA, HHhMM`.
 */
export function formatarInstante(instante: string): string {
  if (idiomaAtual() === 'en') return formatadorInstanteEn.format(new Date(instante));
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
  return `${(idiomaAtual() === 'en' ? formatadorNumeroEn : formatadorNumero).format(m3)} m³`;
}

/** Formata valor monetário em centavos inteiros como USD compacto pt-BR. */
export function formatarDinheiro(centavos: number): string {
  const valor = centavos === 0 ? 0 : centavos / 100;
  return (idiomaAtual() === 'en' ? formatadorDinheiroEn : formatadorDinheiro).format(valor);
}

/** Formata diferença monetária em centavos inteiros como USD compacto pt-BR com sinal exceto zero. */
export function formatarDiferencaDinheiro(centavos: number): string {
  const valor = centavos === 0 ? 0 : centavos / 100;
  return (idiomaAtual() === 'en' ? formatadorDiferencaDinheiroEn : formatadorDiferencaDinheiro).format(valor);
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

/** Formata proporção (ex.: 0,24) como percentual pt-BR (ex.: "24%"). */
export function formatarPercentualFracao(fracao: number): string {
  const valor = fracao === 0 ? 0 : fracao;
  return (idiomaAtual() === 'en' ? formatadorPercentualFracaoEn : formatadorPercentualFracao).format(valor);
}
