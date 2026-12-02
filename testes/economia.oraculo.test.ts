import { afterEach, describe, expect, it, vi } from 'vitest';
import { calcularEconomia, economiaDoCaso } from '../src/dominio/economia';
import type {
  AnoEconomia,
  ParametrosEconomia,
  ResultadoEconomia,
} from '../src/dominio/economia';

/**
 * Oráculo independente do módulo de economia (contrato T-019 / API-ECONOMIA.md Parte A).
 *
 * Todos os valores esperados abaixo são constantes literais em centavos inteiros
 * extraídas diretamente de docs/roteiro-v2.md (§11 e §18.2) e conferidas com
 * docs/stack-v2.md (§13.1 item 11), sem reimplementar as fórmulas do motor.
 */

// Base de três anos — docs/roteiro-v2.md §11 (linhas 309, 311, 313–319, 321) e §18.2 (linha 518)
const BASE_ANOS_ESPERADOS: readonly AnoEconomia[] = [
  {
    ano: 1,
    alternativaCentavos: 25_000_000, // US$ 250 mil — roteiro §11, linha 315
    comPactumCentavos: 23_000_000, // US$ 230 mil — roteiro §11, linha 316
    diferencaCentavos: 2_000_000, // US$ 20 mil — roteiro §11, linha 317
  },
  {
    ano: 2,
    alternativaCentavos: 25_000_000, // US$ 250 mil — roteiro §11, linha 315
    comPactumCentavos: 17_000_000, // US$ 170 mil — roteiro §11, linha 316
    diferencaCentavos: 8_000_000, // US$ 80 mil — roteiro §11, linha 317
  },
  {
    ano: 3,
    alternativaCentavos: 25_000_000, // US$ 250 mil — roteiro §11, linha 315
    comPactumCentavos: 17_000_000, // US$ 170 mil — roteiro §11, linha 316
    diferencaCentavos: 8_000_000, // US$ 80 mil — roteiro §11, linha 317
  },
];

const BASE_ESPERADA = {
  totalAlternativaCentavos: 75_000_000, // US$ 750 mil — roteiro §11, linha 315; stack §13.1 item 11, linha 565
  totalComPactumCentavos: 57_000_000, // US$ 570 mil — roteiro §11, linha 316; stack §13.1 item 11, linha 565
  diferencaTotalCentavos: 18_000_000, // US$ 180 mil — roteiro §11, linha 317
  equivalenteAnualComPactumCentavos: 19_000_000, // US$ 190 mil — roteiro §11, linha 321; §18.2, linha 518
  diferencaEquivalenteAnualCentavos: 6_000_000, // US$ 60 mil — roteiro §11, linha 319; §18.2, linha 518
  percentualEquivalente: 0.24, // 24% — roteiro §11, linha 319
  economiaRecorrenteAnualCentavos: 8_000_000, // US$ 80 mil/ano — roteiro §11, linha 319
} as const;

// Tolerância exclusiva do cenário com desconto — API-ECONOMIA.md linha 70; roteiro §18.2, linha 529
const TOLERANCIA_DESCONTO10_CENTAVOS = 5;

interface ExpectativaSensibilidadeExata {
  readonly tipo: 'exato';
  readonly id: string;
  readonly fonteLinha: string;
  readonly anosEsperados: number;
  readonly equivalenteAnualComPactumCentavos: number;
  readonly alternativaAnualCentavos: number;
  readonly diferencaEquivalenteAnualCentavos: number;
}

interface ExpectativaSensibilidadeDesconto {
  readonly tipo: 'tolerancia_desconto';
  readonly id: 'desconto10';
  readonly fonteLinha: string;
  readonly anosEsperados: number;
  readonly equivalenteAnualComPactumCentavos: number;
  readonly alternativaAnualCentavos: number;
  readonly diferencaEquivalenteAnualCentavos: number;
  readonly toleranciaCentavos: number;
}

type ExpectativaSensibilidade =
  | ExpectativaSensibilidadeExata
  | ExpectativaSensibilidadeDesconto;

// Dez sensibilidades na ordem canônica — docs/roteiro-v2.md §18.2 (linhas 516–529) e stack §13.1 item 11 (linha 565)
const SENSIBILIDADES_ESPERADAS: readonly ExpectativaSensibilidade[] = [
  {
    tipo: 'exato',
    id: 'base',
    fonteLinha: 'roteiro §18.2, linha 518',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 19_000_000, // 190,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 6_000_000, // +60,0 mil
  },
  {
    tipo: 'exato',
    id: 'alternativa190',
    fonteLinha: 'roteiro §18.2, linha 519; §11, linha 321',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 19_000_000, // 190,0 mil
    alternativaAnualCentavos: 19_000_000, // 190 mil
    diferencaEquivalenteAnualCentavos: 0, // 0 (empate)
  },
  {
    tipo: 'exato',
    id: 'alternativa130',
    fonteLinha: 'roteiro §18.2, linha 520; §11, linha 321',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 19_000_000, // 190,0 mil
    alternativaAnualCentavos: 13_000_000, // 130 mil
    diferencaEquivalenteAnualCentavos: -6_000_000, // −60,0 mil
  },
  {
    tipo: 'exato',
    id: 'retidos80',
    fonteLinha: 'roteiro §18.2, linha 521',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 22_000_000, // 220,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 3_000_000, // +30,0 mil
  },
  {
    tipo: 'exato',
    id: 'implantacao120',
    fonteLinha: 'roteiro §18.2, linha 522',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 21_000_000, // 210,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 4_000_000, // +40,0 mil
  },
  {
    tipo: 'exato',
    id: 'dois_anos',
    fonteLinha: 'roteiro §18.2, linha 523',
    anosEsperados: 2,
    equivalenteAnualComPactumCentavos: 20_000_000, // 200,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 5_000_000, // +50,0 mil
  },
  {
    tipo: 'tolerancia_desconto',
    id: 'desconto10',
    fonteLinha: 'roteiro §18.2, linhas 524 e 529; stack §13.1 item 11, linha 565',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 19_412_690, // 194,1269 mil (tabela: 194,1 mil)
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 5_587_310, // espelho de 25.000.000 − 19.412.690 (tabela: +55,9 mil)
    toleranciaCentavos: TOLERANCIA_DESCONTO10_CENTAVOS,
  },
  {
    tipo: 'exato',
    id: 'extra30',
    fonteLinha: 'roteiro §18.2, linha 525',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 22_000_000, // 220,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 3_000_000, // +30,0 mil
  },
  {
    tipo: 'exato',
    id: 'preco150_retidos70',
    fonteLinha: 'roteiro §18.2, linha 526',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 24_000_000, // 240,0 mil
    alternativaAnualCentavos: 25_000_000, // 250 mil
    diferencaEquivalenteAnualCentavos: 1_000_000, // +10,0 mil
  },
  {
    tipo: 'exato',
    id: 'conjunto_desfavoravel',
    fonteLinha: 'roteiro §18.2, linha 527',
    anosEsperados: 3,
    equivalenteAnualComPactumCentavos: 24_000_000, // 240,0 mil
    alternativaAnualCentavos: 22_000_000, // 220 mil
    diferencaEquivalenteAnualCentavos: -2_000_000, // −20,0 mil
  },
];

const IDS_SENSIBILIDADES_ESPERADOS: readonly string[] = [
  'base',
  'alternativa190',
  'alternativa130',
  'retidos80',
  'implantacao120',
  'dois_anos',
  'desconto10',
  'extra30',
  'preco150_retidos70',
  'conjunto_desfavoravel',
];

// Parâmetros declarados no roteiro para testes diretos de calcularEconomia
// docs/roteiro-v2.md §11 (linhas 309 e 311) e §18.2 (linhas 518, 523, 524, 525 e 529)
const PARAMETROS_BASE: ParametrosEconomia = Object.freeze({
  implantacaoCentavos: 6_000_000, // US$ 60 mil — roteiro §11, linha 311
  assinaturaAnualCentavos: 12_000_000, // US$ 120 mil/ano — roteiro §11, linha 311
  retidosAnualCentavos: 5_000_000, // US$ 50 mil/ano — roteiro §11, linhas 304 e 311
  alternativaAnualCentavos: 25_000_000, // US$ 250 mil/ano — roteiro §11, linha 309
  anos: 3, // 3 anos — roteiro §11, linha 313; §18.2, linha 518
  taxaDesconto: 0, // sem desconto — roteiro §11, linha 319
  extraordinariosAnualCentavos: 0, // sem extraordinários na base — roteiro §11, linha 311
});

const PARAMETROS_DOIS_ANOS: ParametrosEconomia = Object.freeze({
  ...PARAMETROS_BASE,
  anos: 2, // Horizonte 2 anos — roteiro §18.2, linha 523
});

const PARAMETROS_EXTRA_30: ParametrosEconomia = Object.freeze({
  ...PARAMETROS_BASE,
  extraordinariosAnualCentavos: 3_000_000, // Extraordinários 30 mil/ano — roteiro §18.2, linha 525
});

const PARAMETROS_DESCONTO_10: ParametrosEconomia = Object.freeze({
  ...PARAMETROS_BASE,
  taxaDesconto: 0.1, // Desconto 10% a.a. — roteiro §18.2, linhas 524 e 529
});

function exigirDefinido<T>(valor: T | undefined, mensagem: string): T {
  if (valor === undefined) {
    throw new Error(mensagem);
  }
  return valor;
}

function verificarCentavoInteiroValido(valor: number, rotulo: string): void {
  expect(Number.isNaN(valor), `${rotulo} não pode ser NaN`).toBe(false);
  expect(Number.isFinite(valor), `${rotulo} deve ser finito`).toBe(true);
  expect(Number.isInteger(valor), `${rotulo} deve ser centavo inteiro`).toBe(true);
}

function verificarInvariantesEstruturais(
  resultado: ResultadoEconomia,
  anosEsperados: number,
  rotulo: string,
): void {
  expect(resultado.anos, `${rotulo}: quantidade de anos`).toHaveLength(anosEsperados);

  let somaAlternativa = 0;
  let somaComPactum = 0;
  let somaDiferenca = 0;

  for (let indice = 0; indice < resultado.anos.length; indice += 1) {
    const item = exigirDefinido(resultado.anos[indice], `${rotulo}: ano ausente na posição ${indice}`);

    expect(item.ano, `${rotulo}: numeração 1..anos`).toBe(indice + 1);
    verificarCentavoInteiroValido(item.alternativaCentavos, `${rotulo}.anos[${indice}].alternativaCentavos`);
    verificarCentavoInteiroValido(item.comPactumCentavos, `${rotulo}.anos[${indice}].comPactumCentavos`);
    verificarCentavoInteiroValido(item.diferencaCentavos, `${rotulo}.anos[${indice}].diferencaCentavos`);

    somaAlternativa += item.alternativaCentavos;
    somaComPactum += item.comPactumCentavos;
    somaDiferenca += item.diferencaCentavos;
  }

  verificarCentavoInteiroValido(resultado.totalAlternativaCentavos, `${rotulo}.totalAlternativaCentavos`);
  verificarCentavoInteiroValido(resultado.totalComPactumCentavos, `${rotulo}.totalComPactumCentavos`);
  verificarCentavoInteiroValido(resultado.diferencaTotalCentavos, `${rotulo}.diferencaTotalCentavos`);
  verificarCentavoInteiroValido(
    resultado.equivalenteAnualComPactumCentavos,
    `${rotulo}.equivalenteAnualComPactumCentavos`,
  );
  verificarCentavoInteiroValido(
    resultado.diferencaEquivalenteAnualCentavos,
    `${rotulo}.diferencaEquivalenteAnualCentavos`,
  );
  verificarCentavoInteiroValido(
    resultado.economiaRecorrenteAnualCentavos,
    `${rotulo}.economiaRecorrenteAnualCentavos`,
  );

  expect(Number.isNaN(resultado.percentualEquivalente), `${rotulo}.percentualEquivalente sem NaN`).toBe(false);
  expect(Number.isFinite(resultado.percentualEquivalente), `${rotulo}.percentualEquivalente finito`).toBe(true);

  expect(resultado.totalAlternativaCentavos, `${rotulo}: total alternativa = soma dos anos`).toBe(
    somaAlternativa,
  );
  expect(resultado.totalComPactumCentavos, `${rotulo}: total com Pactum = soma dos anos`).toBe(
    somaComPactum,
  );
  expect(resultado.diferencaTotalCentavos, `${rotulo}: diferença total = soma dos anos`).toBe(
    somaDiferenca,
  );
}

function verificarSensibilidade(
  obtido: { readonly id: string; readonly resultado: ResultadoEconomia },
  esperado: ExpectativaSensibilidade,
  indice: number,
): void {
  expect(obtido.id, `posição ${indice} (${esperado.fonteLinha})`).toBe(esperado.id);

  const { resultado } = obtido;
  verificarInvariantesEstruturais(resultado, esperado.anosEsperados, obtido.id);

  for (const ano of resultado.anos) {
    expect(
      ano.alternativaCentavos,
      `${obtido.id} ano ${ano.ano} alternativa anual (${esperado.fonteLinha})`,
    ).toBe(esperado.alternativaAnualCentavos);
  }

  if (esperado.tipo === 'exato') {
    expect(
      resultado.equivalenteAnualComPactumCentavos,
      `${obtido.id} equivalente anual (${esperado.fonteLinha})`,
    ).toBe(esperado.equivalenteAnualComPactumCentavos);
    expect(
      resultado.diferencaEquivalenteAnualCentavos,
      `${obtido.id} diferença equivalente (${esperado.fonteLinha})`,
    ).toBe(esperado.diferencaEquivalenteAnualCentavos);
    return;
  }

  expect(
    Math.abs(
      resultado.equivalenteAnualComPactumCentavos - esperado.equivalenteAnualComPactumCentavos,
    ),
    `${obtido.id} equivalente anual dentro de ±${esperado.toleranciaCentavos} centavos (${esperado.fonteLinha})`,
  ).toBeLessThanOrEqual(esperado.toleranciaCentavos);

  expect(
    Math.abs(
      resultado.diferencaEquivalenteAnualCentavos - esperado.diferencaEquivalenteAnualCentavos,
    ),
    `${obtido.id} diferença equivalente dentro de ±${esperado.toleranciaCentavos} centavos (${esperado.fonteLinha})`,
  ).toBeLessThanOrEqual(esperado.toleranciaCentavos);

  // Espelho em centavos com a alternativa anual fixa de US$ 250 mil
  expect(
    resultado.equivalenteAnualComPactumCentavos + resultado.diferencaEquivalenteAnualCentavos,
    `${obtido.id} espelho equivalente + diferença = alternativa anual`,
  ).toBe(esperado.alternativaAnualCentavos);
}

describe('Oráculo da economia — cenário base (roteiro §11, §18.2 e stack §13.1 item 11)', () => {
  it('economiaDoCaso().base reproduz anos 1 a 3, totais 570 vs 750 mil, equivalente, 24% e recorrente em centavos (roteiro §11 L313–319; stack §13.1 item 11)', () => {
    const { base } = economiaDoCaso();

    verificarInvariantesEstruturais(base, 3, 'economiaDoCaso().base');

    expect(base.anos).toEqual(BASE_ANOS_ESPERADOS);
    expect(base.totalComPactumCentavos).toBe(BASE_ESPERADA.totalComPactumCentavos);
    expect(base.totalAlternativaCentavos).toBe(BASE_ESPERADA.totalAlternativaCentavos);
    expect(base.diferencaTotalCentavos).toBe(BASE_ESPERADA.diferencaTotalCentavos);
    expect(base.equivalenteAnualComPactumCentavos).toBe(
      BASE_ESPERADA.equivalenteAnualComPactumCentavos,
    );
    expect(base.diferencaEquivalenteAnualCentavos).toBe(
      BASE_ESPERADA.diferencaEquivalenteAnualCentavos,
    );
    expect(base.percentualEquivalente).toBeCloseTo(BASE_ESPERADA.percentualEquivalente, 12);
    expect(base.economiaRecorrenteAnualCentavos).toBe(
      BASE_ESPERADA.economiaRecorrenteAnualCentavos,
    );
  });
});

describe('Oráculo da economia — dez sensibilidades (roteiro §18.2, §11 e stack §13.1 item 11)', () => {
  it('economiaDoCaso().sensibilidades entrega exatamente os dez ids na ordem canônica (roteiro §18.2 L518–527; stack §13.1 item 11)', () => {
    const { base, sensibilidades } = economiaDoCaso();

    expect(sensibilidades).toHaveLength(10);
    expect(sensibilidades.map((s) => s.id)).toEqual(IDS_SENSIBILIDADES_ESPERADOS);

    const primeiro = exigirDefinido(sensibilidades[0], 'sensibilidades[0] ausente');
    expect(primeiro.id).toBe('base');
    expect(primeiro.resultado).toEqual(base);
  });

  it('confere equivalente anual, alternativa anual e diferença equivalente de cada linha de §18.2 em centavos, com tolerância ±5 centavos somente em desconto10 (roteiro §18.2 L516–529; stack §13.1 item 11)', () => {
    const { sensibilidades } = economiaDoCaso();

    expect(sensibilidades).toHaveLength(SENSIBILIDADES_ESPERADAS.length);

    for (let indice = 0; indice < SENSIBILIDADES_ESPERADAS.length; indice += 1) {
      const esperado = exigirDefinido(
        SENSIBILIDADES_ESPERADAS[indice],
        `expectativa ausente na posição ${indice}`,
      );
      const obtido = exigirDefinido(
        sensibilidades[indice],
        `sensibilidade ausente na posição ${indice}`,
      );
      verificarSensibilidade(obtido, esperado, indice);
    }
  });

  it('expõe diferença negativa em conjunto_desfavoravel (−2.000.000) e alternativa130 (−6.000.000) e zero em alternativa190 (roteiro §11 L321 e §18.2 L519, L520, L527)', () => {
    const { sensibilidades } = economiaDoCaso();
    const porId = new Map<string, ResultadoEconomia>(
      sensibilidades.map((item): [string, ResultadoEconomia] => [item.id, item.resultado]),
    );

    const conjunto = exigirDefinido(
      porId.get('conjunto_desfavoravel'),
      'sensibilidade conjunto_desfavoravel ausente',
    );
    const alt130 = exigirDefinido(
      porId.get('alternativa130'),
      'sensibilidade alternativa130 ausente',
    );
    const alt190 = exigirDefinido(
      porId.get('alternativa190'),
      'sensibilidade alternativa190 ausente',
    );

    expect(conjunto.diferencaEquivalenteAnualCentavos).toBe(-2_000_000);
    expect(conjunto.diferencaEquivalenteAnualCentavos).toBeLessThan(0);

    expect(alt130.diferencaEquivalenteAnualCentavos).toBe(-6_000_000);
    expect(alt130.diferencaEquivalenteAnualCentavos).toBeLessThan(0);

    expect(alt190.diferencaEquivalenteAnualCentavos).toBe(0);
  });
});

describe('Oráculo da economia — calcularEconomia com parâmetros explícitos (roteiro §11, §18.2 e stack §13.1 item 11)', () => {
  it('devolve anos 1..anos, totais iguais à soma dos anos e valores da base em centavos inteiros sem NaN (roteiro §11 L309–319)', () => {
    const resultado = calcularEconomia(PARAMETROS_BASE);

    verificarInvariantesEstruturais(resultado, 3, 'calcularEconomia(base)');

    expect(resultado.anos).toEqual(BASE_ANOS_ESPERADOS);
    expect(resultado.totalComPactumCentavos).toBe(BASE_ESPERADA.totalComPactumCentavos);
    expect(resultado.totalAlternativaCentavos).toBe(BASE_ESPERADA.totalAlternativaCentavos);
    expect(resultado.diferencaTotalCentavos).toBe(BASE_ESPERADA.diferencaTotalCentavos);
    expect(resultado.equivalenteAnualComPactumCentavos).toBe(
      BASE_ESPERADA.equivalenteAnualComPactumCentavos,
    );
    expect(resultado.diferencaEquivalenteAnualCentavos).toBe(
      BASE_ESPERADA.diferencaEquivalenteAnualCentavos,
    );
    expect(resultado.percentualEquivalente).toBeCloseTo(BASE_ESPERADA.percentualEquivalente, 12);
    expect(resultado.economiaRecorrenteAnualCentavos).toBe(
      BASE_ESPERADA.economiaRecorrenteAnualCentavos,
    );
  });

  it('com anos = 2 devolve exatamente dois anos (1 e 2) e reproduz o horizonte de dois anos (roteiro §18.2 L523; §11 L315–317)', () => {
    const resultado = calcularEconomia(PARAMETROS_DOIS_ANOS);

    verificarInvariantesEstruturais(resultado, 2, 'calcularEconomia(dois_anos)');

    const anosEsperadosDoisAnos: readonly AnoEconomia[] = [
      {
        ano: 1,
        alternativaCentavos: 25_000_000, // US$ 250 mil — roteiro §11, linha 315
        comPactumCentavos: 23_000_000, // US$ 230 mil — roteiro §11, linha 316
        diferencaCentavos: 2_000_000, // US$ 20 mil — roteiro §11, linha 317
      },
      {
        ano: 2,
        alternativaCentavos: 25_000_000, // US$ 250 mil — roteiro §11, linha 315
        comPactumCentavos: 17_000_000, // US$ 170 mil — roteiro §11, linha 316
        diferencaCentavos: 8_000_000, // US$ 80 mil — roteiro §11, linha 317
      },
    ];

    expect(resultado.anos).toEqual(anosEsperadosDoisAnos);
    expect(resultado.totalAlternativaCentavos).toBe(50_000_000);
    expect(resultado.totalComPactumCentavos).toBe(40_000_000);
    expect(resultado.diferencaTotalCentavos).toBe(10_000_000);
    expect(resultado.equivalenteAnualComPactumCentavos).toBe(20_000_000); // 200,0 mil — roteiro §18.2, linha 523
    expect(resultado.diferencaEquivalenteAnualCentavos).toBe(5_000_000); // +50,0 mil — roteiro §18.2, linha 523
    expect(resultado.economiaRecorrenteAnualCentavos).toBe(8_000_000); // US$ 80 mil/ano — roteiro §11, linha 319
  });

  it('soma extraordinários ao custo recorrente com Pactum em todos os anos e reduz a economia recorrente (roteiro §18.2 L525; API-ECONOMIA.md)', () => {
    const base = calcularEconomia(PARAMETROS_BASE);
    const comExtra = calcularEconomia(PARAMETROS_EXTRA_30);

    verificarInvariantesEstruturais(comExtra, 3, 'calcularEconomia(extra30)');

    // Cada ano com Pactum aumenta em 3.000.000 centavos (US$ 30 mil) face à base
    const anosEsperadosExtra30: readonly AnoEconomia[] = [
      {
        ano: 1,
        alternativaCentavos: 25_000_000,
        comPactumCentavos: 26_000_000, // 230 mil + 30 mil
        diferencaCentavos: -1_000_000, // 250 mil − 260 mil
      },
      {
        ano: 2,
        alternativaCentavos: 25_000_000,
        comPactumCentavos: 20_000_000, // 170 mil + 30 mil
        diferencaCentavos: 5_000_000, // 250 mil − 200 mil
      },
      {
        ano: 3,
        alternativaCentavos: 25_000_000,
        comPactumCentavos: 20_000_000, // 170 mil + 30 mil
        diferencaCentavos: 5_000_000, // 250 mil − 200 mil
      },
    ];

    expect(comExtra.anos).toEqual(anosEsperadosExtra30);
    expect(comExtra.totalAlternativaCentavos).toBe(75_000_000);
    expect(comExtra.totalComPactumCentavos).toBe(66_000_000);
    expect(comExtra.diferencaTotalCentavos).toBe(9_000_000);
    expect(comExtra.equivalenteAnualComPactumCentavos).toBe(22_000_000); // 220,0 mil — roteiro §18.2, linha 525
    expect(comExtra.diferencaEquivalenteAnualCentavos).toBe(3_000_000); // +30,0 mil — roteiro §18.2, linha 525
    expect(comExtra.economiaRecorrenteAnualCentavos).toBe(5_000_000); // 80 mil − 30 mil
    expect(base.economiaRecorrenteAnualCentavos - comExtra.economiaRecorrenteAnualCentavos).toBe(
      3_000_000,
    );
  });

  it('com taxaDesconto = 0.1 preserva totais simples sem desconto e respeita 19.412.690 ± 5 centavos no equivalente (roteiro §18.2 L524 e L529; stack §13.1 item 11)', () => {
    const resultado = calcularEconomia(PARAMETROS_DESCONTO_10);

    verificarInvariantesEstruturais(resultado, 3, 'calcularEconomia(desconto10)');

    expect(resultado.anos).toEqual(BASE_ANOS_ESPERADOS);
    expect(resultado.totalComPactumCentavos).toBe(BASE_ESPERADA.totalComPactumCentavos);
    expect(resultado.totalAlternativaCentavos).toBe(BASE_ESPERADA.totalAlternativaCentavos);
    expect(resultado.diferencaTotalCentavos).toBe(BASE_ESPERADA.diferencaTotalCentavos);
    expect(
      Math.abs(resultado.equivalenteAnualComPactumCentavos - 19_412_690),
    ).toBeLessThanOrEqual(TOLERANCIA_DESCONTO10_CENTAVOS);
    expect(
      Math.abs(resultado.diferencaEquivalenteAnualCentavos - 5_587_310),
    ).toBeLessThanOrEqual(TOLERANCIA_DESCONTO10_CENTAVOS);
  });
});

describe('Oráculo da economia — determinismo e pureza (roteiro §11, §18.2 e stack §13.1 item 11)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('duas chamadas iguais produzem resultados idênticos sem mutar a entrada', () => {
    const casoA = economiaDoCaso();
    const casoB = economiaDoCaso();
    expect(casoA).toEqual(casoB);

    const entradaCongelada: ParametrosEconomia = Object.freeze({ ...PARAMETROS_BASE });
    const calcA = calcularEconomia(entradaCongelada);
    const calcB = calcularEconomia(entradaCongelada);
    expect(calcA).toEqual(calcB);
    expect(entradaCongelada).toEqual(PARAMETROS_BASE);
  });

  it('permanece idêntico sob relógio falso em datas diferentes (vi.useFakeTimers e vi.setSystemTime)', () => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));
    const caso2026 = economiaDoCaso();
    const calc2026 = calcularEconomia(PARAMETROS_BASE);

    vi.setSystemTime(new Date('2035-12-17T09:00:00-05:00'));
    const caso2035 = economiaDoCaso();
    const calc2035 = calcularEconomia(PARAMETROS_BASE);

    vi.setSystemTime(new Date('2045-12-31T23:59:59Z'));
    const caso2045 = economiaDoCaso();
    const calc2045 = calcularEconomia(PARAMETROS_BASE);

    expect(caso2035).toEqual(caso2026);
    expect(caso2045).toEqual(caso2026);
    expect(calc2035).toEqual(calc2026);
    expect(calc2045).toEqual(calc2026);
  });
});

describe('Oráculo da economia — independência da conta de quem paga (roteiro §11, §18.1, §18.2 e stack §13.1 item 11)', () => {
  it('não depende de estados_esperados nem de cursor ou estado do replay', () => {
    // Interface autônoma: economiaDoCaso não recebe replay/cursor; calcularEconomia recebe só parâmetros econômicos
    expect(economiaDoCaso.length).toBe(0);
    expect(calcularEconomia.length).toBe(1);

    const saidaCaso = economiaDoCaso();
    const chavesCaso = Object.keys(saidaCaso).sort();
    expect(chavesCaso).toEqual(['base', 'sensibilidades']);

    const chavesProibidasReplay = [
      'evento',
      'eventoId',
      'ordem',
      'cursor',
      'estadosEsperados',
      'agua',
      'financeiro',
      'garantia',
      'garantiaCentavos',
      'recebidoCentavos',
      'aporte',
    ];

    const todosResultados: readonly ResultadoEconomia[] = [
      saidaCaso.base,
      ...saidaCaso.sensibilidades.map((item) => item.resultado),
      calcularEconomia(PARAMETROS_BASE),
    ];

    for (const resultado of todosResultados) {
      const chavesResultado = Object.keys(resultado);
      for (const chaveProibida of chavesProibidasReplay) {
        expect(chavesResultado).not.toContain(chaveProibida);
      }
    }
  });
});
