import { cenariosEconomia } from '../gerado/economia';

export interface ParametrosEconomia {
  readonly implantacaoCentavos: number;
  readonly assinaturaAnualCentavos: number;
  readonly retidosAnualCentavos: number;
  readonly alternativaAnualCentavos: number;
  readonly anos: number;
  readonly taxaDesconto: number;
  readonly extraordinariosAnualCentavos: number;
}

export interface AnoEconomia {
  readonly ano: number;
  readonly alternativaCentavos: number;
  readonly comPactumCentavos: number;
  readonly diferencaCentavos: number;
}

export interface ResultadoEconomia {
  readonly anos: readonly AnoEconomia[];
  readonly totalAlternativaCentavos: number;
  readonly totalComPactumCentavos: number;
  readonly diferencaTotalCentavos: number;
  readonly equivalenteAnualComPactumCentavos: number;
  readonly diferencaEquivalenteAnualCentavos: number;
  readonly economiaRecorrenteAnualCentavos: number;
  readonly percentualEquivalente: number;
}

function normalizarZero(valor: number): number {
  return valor === 0 ? 0 : valor;
}

function exigirCentavosNaoNegativos(valor: number, nome: string): void {
  if (!Number.isSafeInteger(valor) || valor < 0) {
    throw new Error(`Parâmetro econômico inválido (${nome}): esperado inteiro não negativo em centavos`);
  }
}

function exigirInteiroSeguro(valor: number, nome: string): number {
  if (!Number.isSafeInteger(valor)) {
    throw new Error(`Resultado econômico fora de inteiro seguro (${nome})`);
  }
  return normalizarZero(valor);
}

function validarParametros(p: ParametrosEconomia): void {
  exigirCentavosNaoNegativos(p.implantacaoCentavos, 'implantacaoCentavos');
  exigirCentavosNaoNegativos(p.assinaturaAnualCentavos, 'assinaturaAnualCentavos');
  exigirCentavosNaoNegativos(p.retidosAnualCentavos, 'retidosAnualCentavos');
  exigirCentavosNaoNegativos(p.alternativaAnualCentavos, 'alternativaAnualCentavos');
  exigirCentavosNaoNegativos(p.extraordinariosAnualCentavos, 'extraordinariosAnualCentavos');

  if (p.alternativaAnualCentavos <= 0) {
    throw new Error('Parâmetro econômico inválido (alternativaAnualCentavos): esperado valor positivo');
  }
  if (!Number.isSafeInteger(p.anos) || p.anos <= 0) {
    throw new Error('Parâmetro econômico inválido (anos): esperado inteiro positivo');
  }
  if (!Number.isFinite(p.taxaDesconto) || p.taxaDesconto < 0 || p.taxaDesconto > 1) {
    throw new Error('Parâmetro econômico inválido (taxaDesconto): esperado número entre 0 e 1');
  }
}

/**
 * Arredonda `numerador / denominador` ao inteiro mais próximo, com meio centavo para cima,
 * usando aritmética exata com BigInt para evitar erro de ponto flutuante no caso sem desconto.
 */
function arredondarDivisaoNaoNegativa(numerador: number, denominador: number): number {
  const num = BigInt(numerador);
  const den = BigInt(denominador);
  const arredondado = Number((2n * num + den) / (2n * den));
  return exigirInteiroSeguro(arredondado, 'equivalenteAnualComPactumCentavos');
}

/**
 * Arredonda valor não negativo em centavos ao centavo inteiro mais próximo,
 * com meio centavo para cima.
 */
function arredondarCentavoMeioParaCima(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) {
    throw new Error('Valor econômico inválido para arredondamento ao centavo');
  }
  return exigirInteiroSeguro(Math.floor(valor + 0.5), 'equivalenteAnualComPactumCentavos');
}

/**
 * Calcula a conta econômica anual, totais simples, equivalente anual (com ou sem desconto),
 * economia recorrente anual e percentual equivalente em centavos inteiros.
 */
export function calcularEconomia(p: ParametrosEconomia): ResultadoEconomia {
  validarParametros(p);

  const recorrenteAnualCentavos = exigirInteiroSeguro(
    p.assinaturaAnualCentavos + p.retidosAnualCentavos + p.extraordinariosAnualCentavos,
    'recorrenteAnualCentavos',
  );

  const anos: AnoEconomia[] = [];
  let totalAlternativaCentavos = 0;
  let totalComPactumCentavos = 0;

  for (let ano = 1; ano <= p.anos; ano += 1) {
    const alternativaCentavos = p.alternativaAnualCentavos;
    const comPactumCentavos = exigirInteiroSeguro(
      recorrenteAnualCentavos + (ano === 1 ? p.implantacaoCentavos : 0),
      `comPactumCentavos(ano ${ano})`,
    );
    const diferencaCentavos = exigirInteiroSeguro(
      alternativaCentavos - comPactumCentavos,
      `diferencaCentavos(ano ${ano})`,
    );

    anos.push({
      ano,
      alternativaCentavos,
      comPactumCentavos,
      diferencaCentavos,
    });

    totalAlternativaCentavos = exigirInteiroSeguro(
      totalAlternativaCentavos + alternativaCentavos,
      'totalAlternativaCentavos',
    );
    totalComPactumCentavos = exigirInteiroSeguro(
      totalComPactumCentavos + comPactumCentavos,
      'totalComPactumCentavos',
    );
  }

  const diferencaTotalCentavos = exigirInteiroSeguro(
    totalAlternativaCentavos - totalComPactumCentavos,
    'diferencaTotalCentavos',
  );

  let equivalenteAnualComPactumCentavos: number;
  if (p.taxaDesconto === 0) {
    equivalenteAnualComPactumCentavos = arredondarDivisaoNaoNegativa(
      totalComPactumCentavos,
      p.anos,
    );
  } else {
    let fatorAnuidade = 0;
    const base = 1 + p.taxaDesconto;
    for (let t = 1; t <= p.anos; t += 1) {
      fatorAnuidade += base ** -t;
    }
    equivalenteAnualComPactumCentavos = arredondarCentavoMeioParaCima(
      recorrenteAnualCentavos + p.implantacaoCentavos / fatorAnuidade,
    );
  }

  const diferencaEquivalenteAnualCentavos = exigirInteiroSeguro(
    p.alternativaAnualCentavos - equivalenteAnualComPactumCentavos,
    'diferencaEquivalenteAnualCentavos',
  );
  const economiaRecorrenteAnualCentavos = exigirInteiroSeguro(
    p.alternativaAnualCentavos - recorrenteAnualCentavos,
    'economiaRecorrenteAnualCentavos',
  );
  const percentualEquivalente = normalizarZero(
    diferencaEquivalenteAnualCentavos / p.alternativaAnualCentavos,
  );

  return {
    anos,
    totalAlternativaCentavos,
    totalComPactumCentavos,
    diferencaTotalCentavos,
    equivalenteAnualComPactumCentavos,
    diferencaEquivalenteAnualCentavos,
    economiaRecorrenteAnualCentavos,
    percentualEquivalente,
  };
}

/**
 * Calcula a economia do cenário base e todas as sensibilidades na ordem de `cenariosEconomia`.
 */
export function economiaDoCaso(): {
  readonly base: ResultadoEconomia;
  readonly sensibilidades: readonly { readonly id: string; readonly resultado: ResultadoEconomia }[];
} {
  const sensibilidades = cenariosEconomia.map((cenario) => ({
    id: cenario.id,
    resultado: calcularEconomia(cenario.parametros),
  }));

  const cenarioBase = sensibilidades.find((item) => item.id === 'base');
  if (cenarioBase === undefined) {
    throw new Error('Cenário base ausente em cenariosEconomia');
  }

  return {
    base: cenarioBase.resultado,
    sensibilidades,
  };
}
