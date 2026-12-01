import { afterEach, describe, expect, it, vi } from 'vitest';
import { ordemEventos, projetar } from '../src/dominio/projetar';
import type { ProjecaoCaso } from '../src/dominio/projetar';
import {
  acaoDaTecla,
  capituloDe,
  capitulos,
  escreverUrl,
  estadoInicial,
  focos,
  lerUrl,
  projecaoDoCursor,
  reduzirNavegacao,
  versaoCenario,
} from '../src/replay/navegacao';
import type {
  AcaoNavegacao,
  AvisoUrl,
  Capitulo,
  EstadoNavegacao,
  Foco,
  LeituraUrl,
  TeclaPressionada,
} from '../src/replay/navegacao';

const FOCOS_ESPERADOS: readonly Foco[] = ['agua', 'aporte', 'garantia', 'transicao'];
const FOCOS_COM_NULO: readonly (Foco | null)[] = [null, ...FOCOS_ESPERADOS];

const CAPITULOS_ESPERADOS: readonly {
  readonly numero: Capitulo;
  readonly eventos: readonly string[];
}[] = [
  { numero: 1, eventos: ['E00'] },
  { numero: 2, eventos: ['E01', 'E02', 'E03', 'E04'] },
  { numero: 3, eventos: ['E05', 'E06', 'E07'] },
  { numero: 4, eventos: ['E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E13B'] },
  { numero: 5, eventos: ['E14'] },
];

function aplicarAcoes(
  inicial: EstadoNavegacao,
  acoes: readonly AcaoNavegacao[],
): EstadoNavegacao {
  let atual: EstadoNavegacao = inicial;
  for (const acao of acoes) {
    atual = reduzirNavegacao(atual, acao);
  }
  return atual;
}

function coletarValoresPrimitivos(
  valor: unknown,
): readonly (string | number | boolean | null)[] {
  if (valor === null) {
    return [null];
  }
  if (typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean') {
    return [valor];
  }
  if (Array.isArray(valor)) {
    const acumulado: (string | number | boolean | null)[] = [];
    for (const item of valor) {
      acumulado.push(...coletarValoresPrimitivos(item));
    }
    return acumulado;
  }
  if (typeof valor === 'object') {
    const acumulado: (string | number | boolean | null)[] = [];
    for (const entrada of Object.values(valor)) {
      acumulado.push(...coletarValoresPrimitivos(entrada));
    }
    return acumulado;
  }
  return [];
}

describe('Oráculo do replay — constantes (API-REPLAY §Exportações)', () => {
  it('API-REPLAY §Exportações: estadoInicial é { evento: "E00", foco: null }', () => {
    const esperado: EstadoNavegacao = { evento: 'E00', foco: null };
    expect(estadoInicial).toEqual(esperado);
  });

  it('API-REPLAY §Exportações: versaoCenario é "2.0"', () => {
    expect(versaoCenario).toBe('2.0');
  });

  it('API-REPLAY §Exportações e docs/stack-v2.md §8.1: focos é exatamente ["agua", "aporte", "garantia", "transicao"]', () => {
    expect(focos).toEqual(FOCOS_ESPERADOS);
  });
});

describe('Oráculo do replay — capítulos (API-REPLAY §Capítulos)', () => {
  it('API-REPLAY §Capítulos: capitulos contém exatamente os cinco capítulos da tabela (1 a 5)', () => {
    expect(capitulos).toEqual(CAPITULOS_ESPERADOS);
    expect(capitulos.map((c) => c.numero)).toEqual([1, 2, 3, 4, 5]);
  });

  it('API-REPLAY §Capítulos: a concatenação dos eventos dos cinco capítulos é igual a ordemEventos', () => {
    const concatenados = capitulos.flatMap((c) => c.eventos);
    expect(concatenados).toEqual(ordemEventos);
    expect(concatenados).toHaveLength(16);
    expect(concatenados.indexOf('E13B')).toBe(concatenados.indexOf('E13') + 1);
    expect(concatenados.indexOf('E14')).toBe(concatenados.indexOf('E13B') + 1);
  });

  it('API-REPLAY §Capítulos: capituloDe devolve o capítulo correto para cada um dos 16 eventos', () => {
    let totalConferido = 0;
    for (const capitulo of CAPITULOS_ESPERADOS) {
      for (const evento of capitulo.eventos) {
        const obtido: Capitulo = capituloDe(evento);
        expect(obtido).toBe(capitulo.numero);
        totalConferido += 1;
      }
    }
    expect(totalConferido).toBe(16);
  });

  it('API-REPLAY §Capítulos: capituloDe lança Error para "E15", "e13", "E13b" e ""', () => {
    for (const invalido of ['E15', 'e13', 'E13b', '']) {
      expect(() => capituloDe(invalido)).toThrow(Error);
    }
  });
});

describe('Oráculo do replay — avancar e recuar (API-REPLAY §reduzirNavegacao)', () => {
  it('API-REPLAY §reduzirNavegacao: 15 avanços desde E00 visitam ordemEventos em ordem (E13B entre E13 e E14) e o 16º permanece em E14', () => {
    let cursor: EstadoNavegacao = estadoInicial;
    const visitados: string[] = [cursor.evento];

    for (let passo = 1; passo < ordemEventos.length; passo += 1) {
      cursor = reduzirNavegacao(cursor, { tipo: 'avancar' });
      visitados.push(cursor.evento);
    }

    expect(visitados).toEqual(ordemEventos);
    expect(visitados[13]).toBe('E13');
    expect(visitados[14]).toBe('E13B');
    expect(visitados[15]).toBe('E14');

    const aposLimite = reduzirNavegacao(cursor, { tipo: 'avancar' });
    expect(aposLimite).toEqual({ evento: 'E14', foco: null });
  });

  it('API-REPLAY §reduzirNavegacao: 15 recuos desde E14 visitam ordemEventos no sentido inverso e o 16º permanece em E00', () => {
    let cursor: EstadoNavegacao = { evento: 'E14', foco: null };
    const visitados: string[] = [cursor.evento];

    for (let passo = 1; passo < ordemEventos.length; passo += 1) {
      cursor = reduzirNavegacao(cursor, { tipo: 'recuar' });
      visitados.push(cursor.evento);
    }

    expect(visitados).toEqual([...ordemEventos].reverse());
    expect(visitados[0]).toBe('E14');
    expect(visitados[1]).toBe('E13B');
    expect(visitados[2]).toBe('E13');
    expect(visitados[15]).toBe('E00');

    const aposLimite = reduzirNavegacao(cursor, { tipo: 'recuar' });
    expect(aposLimite).toEqual({ evento: 'E00', foco: null });
  });

  it('API-REPLAY §reduzirNavegacao: avancar e recuar preservam foco em eventos intermediários e nos limites E00/E14', () => {
    for (const foco of FOCOS_COM_NULO) {
      expect(reduzirNavegacao({ evento: 'E13', foco }, { tipo: 'avancar' })).toEqual({
        evento: 'E13B',
        foco,
      });
      expect(reduzirNavegacao({ evento: 'E13B', foco }, { tipo: 'avancar' })).toEqual({
        evento: 'E14',
        foco,
      });
      expect(reduzirNavegacao({ evento: 'E14', foco }, { tipo: 'avancar' })).toEqual({
        evento: 'E14',
        foco,
      });
      expect(reduzirNavegacao({ evento: 'E14', foco }, { tipo: 'recuar' })).toEqual({
        evento: 'E13B',
        foco,
      });
      expect(reduzirNavegacao({ evento: 'E13B', foco }, { tipo: 'recuar' })).toEqual({
        evento: 'E13',
        foco,
      });
      expect(reduzirNavegacao({ evento: 'E00', foco }, { tipo: 'recuar' })).toEqual({
        evento: 'E00',
        foco,
      });
    }
  });
});

describe('Oráculo do replay — saltarCapitulo (API-REPLAY §reduzirNavegacao)', () => {
  it('API-REPLAY §reduzirNavegacao: saltarCapitulo mapeia 1→E00, 2→E01, 3→E05, 4→E08, 5→E14 preservando foco', () => {
    const destinos: readonly { readonly capitulo: Capitulo; readonly primeiroEvento: string }[] = [
      { capitulo: 1, primeiroEvento: 'E00' },
      { capitulo: 2, primeiroEvento: 'E01' },
      { capitulo: 3, primeiroEvento: 'E05' },
      { capitulo: 4, primeiroEvento: 'E08' },
      { capitulo: 5, primeiroEvento: 'E14' },
    ];

    for (const foco of FOCOS_COM_NULO) {
      const origem: EstadoNavegacao = { evento: 'E06', foco };
      for (const { capitulo, primeiroEvento } of destinos) {
        const proximo = reduzirNavegacao(origem, { tipo: 'saltarCapitulo', capitulo });
        expect(proximo).toEqual({ evento: primeiroEvento, foco });
      }
    }
  });

  it('API-REPLAY §reduzirNavegacao: saltarCapitulo inválido (0, 6, -1, 2.5, NaN, Infinity) devolve estado igual ao recebido', () => {
    const origem: EstadoNavegacao = { evento: 'E07', foco: 'aporte' };
    const invalidos = [0, 6, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY];

    for (const capitulo of invalidos) {
      const resultado = reduzirNavegacao(origem, { tipo: 'saltarCapitulo', capitulo });
      expect(resultado).toEqual(origem);
    }
  });
});

describe('Oráculo do replay — irPara (API-REPLAY §reduzirNavegacao)', () => {
  it('API-REPLAY §reduzirNavegacao: irPara navega para cada um dos 16 ids preservando foco', () => {
    for (const foco of FOCOS_COM_NULO) {
      for (const destino of ordemEventos) {
        const origem: EstadoNavegacao = {
          evento: destino === 'E07' ? 'E00' : 'E07',
          foco,
        };
        const resultado = reduzirNavegacao(origem, { tipo: 'irPara', evento: destino });
        expect(resultado).toEqual({ evento: destino, foco });
      }
    }
  });

  it('API-REPLAY §reduzirNavegacao: irPara com id inválido ("E15", "e13", "E13b", "") devolve estado igual ao recebido, nunca outro evento', () => {
    const origem: EstadoNavegacao = { evento: 'E09', foco: 'garantia' };
    for (const evento of ['E15', 'e13', 'E13b', '']) {
      const resultado = reduzirNavegacao(origem, { tipo: 'irPara', evento });
      expect(resultado).toEqual(origem);
    }
  });
});

describe('Oráculo do replay — reiniciar (API-REPLAY §reduzirNavegacao)', () => {
  it('API-REPLAY §reduzirNavegacao: reiniciar devolve estadoInicial a partir de qualquer evento e foco', () => {
    for (const evento of ordemEventos) {
      for (const foco of FOCOS_COM_NULO) {
        const resultado = reduzirNavegacao({ evento, foco }, { tipo: 'reiniciar' });
        expect(resultado).toEqual(estadoInicial);
      }
    }
  });
});

describe('Oráculo do replay — focar (API-REPLAY §reduzirNavegacao e docs/stack-v2.md §5.2)', () => {
  it('API-REPLAY §reduzirNavegacao e docs/stack-v2.md §5.2: focar troca só o foco (inclusive para null) sem alterar o evento nem projecaoDoCursor', () => {
    for (const evento of ['E00', 'E07', 'E13', 'E13B', 'E14']) {
      let estado: EstadoNavegacao = { evento, foco: null };
      const projecaoBase: ProjecaoCaso = projecaoDoCursor(estado);
      expect(projecaoBase).toEqual(projetar(evento));

      for (const proximoFoco of [...FOCOS_ESPERADOS, null]) {
        const atualizado = reduzirNavegacao(estado, { tipo: 'focar', foco: proximoFoco });
        expect(atualizado).toEqual({ evento, foco: proximoFoco });
        expect(projecaoDoCursor(atualizado)).toEqual(projecaoBase);
        expect(projecaoDoCursor(atualizado)).toEqual(projetar(evento));
        estado = atualizado;
      }
    }
  });
});

describe('Oráculo do replay — equivalência de caminhos (docs/stack-v2.md §13.2 Replay)', () => {
  it('docs/stack-v2.md §13.2 Replay e API-REPLAY §projecaoDoCursor: os 16 eventos têm projeção igual a projetar(id) por avanços desde E00, recuos desde E14, saltarCapitulo+avanços e irPara', () => {
    for (const [indice, eventoId] of ordemEventos.entries()) {
      const esperada: ProjecaoCaso = projetar(eventoId);

      // Caminho 1: avanços desde E00
      const acoesAvancar: AcaoNavegacao[] = Array.from({ length: indice }, () => ({
        tipo: 'avancar',
      }));
      const porAvancos = aplicarAcoes(estadoInicial, acoesAvancar);
      expect(porAvancos.evento).toBe(eventoId);
      expect(projecaoDoCursor(porAvancos)).toEqual(esperada);

      // Caminho 2: recuos desde E14
      const passosRecuo = ordemEventos.length - 1 - indice;
      const acoesRecuar: AcaoNavegacao[] = Array.from({ length: passosRecuo }, () => ({
        tipo: 'recuar',
      }));
      const porRecuos = aplicarAcoes({ evento: 'E14', foco: null }, acoesRecuar);
      expect(porRecuos.evento).toBe(eventoId);
      expect(projecaoDoCursor(porRecuos)).toEqual(esperada);

      // Caminho 3: saltarCapitulo seguido de avanços dentro do capítulo
      const numeroCapitulo = capituloDe(eventoId);
      const capituloObj = capitulos.find((c) => c.numero === numeroCapitulo);
      expect(capituloObj).toBeDefined();
      if (!capituloObj) {
        throw new Error(`Capítulo ${numeroCapitulo} ausente para ${eventoId}`);
      }
      const deslocamentoNoCapitulo = capituloObj.eventos.indexOf(eventoId);
      expect(deslocamentoNoCapitulo).toBeGreaterThanOrEqual(0);
      const origemSalto: EstadoNavegacao = {
        evento: eventoId === 'E00' ? 'E14' : 'E00',
        foco: null,
      };
      const acoesSalto: AcaoNavegacao[] = [
        { tipo: 'saltarCapitulo', capitulo: numeroCapitulo },
        ...Array.from({ length: deslocamentoNoCapitulo }, (): AcaoNavegacao => ({
          tipo: 'avancar',
        })),
      ];
      const porSalto = aplicarAcoes(origemSalto, acoesSalto);
      expect(porSalto.evento).toBe(eventoId);
      expect(projecaoDoCursor(porSalto)).toEqual(esperada);

      // Caminho 4: irPara direto
      const porIrPara = reduzirNavegacao(
        { evento: eventoId === 'E14' ? 'E00' : 'E14', foco: null },
        { tipo: 'irPara', evento: eventoId },
      );
      expect(porIrPara.evento).toBe(eventoId);
      expect(projecaoDoCursor(porIrPara)).toEqual(esperada);

      // Caminho 5: URL (API-REPLAY §projecaoDoCursor)
      const porUrl = lerUrl(escreverUrl({ evento: eventoId, foco: null }));
      expect(porUrl).toEqual({ estado: { evento: eventoId, foco: null }, aviso: null });
      expect(projecaoDoCursor(porUrl.estado)).toEqual(esperada);
    }
  });

  it('docs/stack-v2.md §13.2 Replay: reiniciar desde E14 produz projeção igual a projetar("E00")', () => {
    const aposReiniciar = reduzirNavegacao({ evento: 'E14', foco: 'transicao' }, { tipo: 'reiniciar' });
    expect(aposReiniciar).toEqual(estadoInicial);
    expect(projecaoDoCursor(aposReiniciar)).toEqual(projetar('E00'));
  });
});

describe('Oráculo do replay — ausência de vazamento temporal ao voltar (docs/roteiro-v2.md §20.1 item 2)', () => {
  it('docs/roteiro-v2.md §20.1 item 2 e API-REPLAY §projecaoDoCursor: ir até E14 e recuar até E00 devolve projetar("E00"), full_month_total_m3 null e nenhum valor contém 13000 nem 580', () => {
    let cursor: EstadoNavegacao = estadoInicial;
    for (let passo = 1; passo < ordemEventos.length; passo += 1) {
      cursor = reduzirNavegacao(cursor, { tipo: 'avancar' });
    }
    expect(cursor.evento).toBe('E14');
    const projecaoE14 = projecaoDoCursor(cursor);
    expect(projecaoE14.water.full_month_total_m3).not.toBeNull();

    for (let passo = 1; passo < ordemEventos.length; passo += 1) {
      cursor = reduzirNavegacao(cursor, { tipo: 'recuar' });
    }
    expect(cursor.evento).toBe('E00');

    const projecaoVoltaE00 = projecaoDoCursor(cursor);
    expect(projecaoVoltaE00).toEqual(projetar('E00'));
    expect(projecaoVoltaE00.water.full_month_total_m3).toBeNull();

    const valores = coletarValoresPrimitivos(projecaoVoltaE00);
    expect(valores).not.toContain(13000);
    expect(valores).not.toContain(580);
    const textos = valores
      .filter((v): v is string | number => typeof v === 'string' || typeof v === 'number')
      .map(String);
    for (const texto of textos) {
      expect(texto).not.toContain('13000');
      expect(texto).not.toContain('580');
    }
  });
});

describe('Oráculo do replay — imutabilidade (API-REPLAY §reduzirNavegacao)', () => {
  it('API-REPLAY §reduzirNavegacao: reduzirNavegacao com estado congelado por Object.freeze não lança erro nem muta o objeto recebido para todas as ações', () => {
    const casosComMudanca: readonly {
      readonly estado: EstadoNavegacao;
      readonly acao: AcaoNavegacao;
    }[] = [
      { estado: { evento: 'E07', foco: 'agua' }, acao: { tipo: 'avancar' } },
      { estado: { evento: 'E07', foco: 'aporte' }, acao: { tipo: 'recuar' } },
      { estado: { evento: 'E13B', foco: 'garantia' }, acao: { tipo: 'reiniciar' } },
      { estado: { evento: 'E00', foco: null }, acao: { tipo: 'saltarCapitulo', capitulo: 4 } },
      { estado: { evento: 'E02', foco: 'transicao' }, acao: { tipo: 'irPara', evento: 'E13B' } },
      { estado: { evento: 'E09', foco: null }, acao: { tipo: 'focar', foco: 'garantia' } },
      { estado: { evento: 'E09', foco: 'garantia' }, acao: { tipo: 'focar', foco: null } },
    ];

    const casosSemMudanca: readonly {
      readonly estado: EstadoNavegacao;
      readonly acao: AcaoNavegacao;
    }[] = [
      { estado: { evento: 'E14', foco: 'agua' }, acao: { tipo: 'avancar' } },
      { estado: { evento: 'E00', foco: 'aporte' }, acao: { tipo: 'recuar' } },
      { estado: { evento: 'E05', foco: 'agua' }, acao: { tipo: 'saltarCapitulo', capitulo: 99 } },
      { estado: { evento: 'E02', foco: 'transicao' }, acao: { tipo: 'irPara', evento: 'E15' } },
    ];

    for (const { estado, acao } of casosComMudanca) {
      const snapshot: EstadoNavegacao = { evento: estado.evento, foco: estado.foco };
      const congelado: EstadoNavegacao = Object.freeze({ ...estado });

      const resultado = reduzirNavegacao(congelado, acao);
      expect(congelado).toEqual(snapshot);
      expect(resultado).not.toBe(congelado);
      expect(resultado).not.toEqual(snapshot);
    }

    for (const { estado, acao } of casosSemMudanca) {
      const snapshot: EstadoNavegacao = { evento: estado.evento, foco: estado.foco };
      const congelado: EstadoNavegacao = Object.freeze({ ...estado });

      const resultado = reduzirNavegacao(congelado, acao);
      expect(congelado).toEqual(snapshot);
      expect(resultado).toEqual(snapshot);
    }
  });
});

describe('Oráculo do replay — URL (API-REPLAY §URL, docs/stack-v2.md §8.2 e §13.2 URL)', () => {
  it('API-REPLAY §URL: ida e volta lerUrl(escreverUrl(e)) devolve { estado: e, aviso: null } para todas as 16 × 5 combinações de evento e foco', () => {
    let combinacoes = 0;
    for (const evento of ordemEventos) {
      for (const foco of FOCOS_COM_NULO) {
        const estado: EstadoNavegacao = { evento, foco };
        const busca = escreverUrl(estado);
        const leitura: LeituraUrl = lerUrl(busca);
        expect(leitura).toEqual({ estado, aviso: null });
        combinacoes += 1;
      }
    }
    expect(combinacoes).toBe(80);
  });

  it('API-REPLAY §URL e docs/stack-v2.md §8.2 item 2: escreverUrl({ evento: "E13", foco: "garantia" }) é exatamente "?v=2.0&evento=E13&foco=garantia" e sem foco omite o parâmetro foco', () => {
    expect(escreverUrl({ evento: 'E13', foco: 'garantia' })).toBe(
      '?v=2.0&evento=E13&foco=garantia',
    );
    expect(escreverUrl({ evento: 'E13', foco: null })).toBe('?v=2.0&evento=E13');
    expect(escreverUrl(estadoInicial)).toBe('?v=2.0&evento=E00');
  });

  it('API-REPLAY §URL: busca vazia, "?" e só chaves desconhecidas devolvem estadoInicial sem aviso', () => {
    for (const busca of ['', '?', '?foo=bar', '?foo=bar&baz=123']) {
      expect(lerUrl(busca)).toEqual({ estado: estadoInicial, aviso: null });
    }
  });

  it('API-REPLAY §URL: busca sem "?" inicial devolve o mesmo resultado que com "?"', () => {
    const amostras = [
      'v=2.0&evento=E13&foco=garantia',
      'v=2.0&evento=E13B',
      'foo=bar&baz=1',
      'v=1.0&evento=E05',
      'v=2.0&evento=E15',
      'v=2.0&evento=E09&foco=desconhecido',
    ];
    for (const semInterrogacao of amostras) {
      expect(lerUrl(semInterrogacao)).toEqual(lerUrl(`?${semInterrogacao}`));
    }
  });

  it('API-REPLAY §URL e docs/stack-v2.md §13.2 URL: v ausente com evento/foco presente, v="1.0", v="2.00" e v="" devolvem estadoInicial com aviso "versao_diferente"', () => {
    const buscas = [
      '?evento=E13',
      '?evento=E00',
      '?foco=agua',
      '?v=1.0&evento=E13&foco=garantia',
      '?v=2.00&evento=E13',
      '?v=2.00',
      '?v=&evento=E05',
      '?v=',
    ];
    const avisoEsperado: AvisoUrl = 'versao_diferente';
    for (const busca of buscas) {
      expect(lerUrl(busca)).toEqual({ estado: estadoInicial, aviso: avisoEsperado });
    }
  });

  it('API-REPLAY §URL e docs/stack-v2.md §13.2 URL: evento "E15", "e13", "E13b" e vazio devolvem estadoInicial com aviso "evento_desconhecido"', () => {
    const buscas = [
      '?v=2.0&evento=E15',
      '?v=2.0&evento=e13',
      '?v=2.0&evento=E13b',
      '?v=2.0&evento=',
      '?v=2.0&evento=E15&foco=agua',
    ];
    const avisoEsperado: AvisoUrl = 'evento_desconhecido';
    for (const busca of buscas) {
      expect(lerUrl(busca)).toEqual({ estado: estadoInicial, aviso: avisoEsperado });
    }
  });

  it('API-REPLAY §URL: precedência — versão diferente e evento desconhecido juntos devolvem "versao_diferente"', () => {
    expect(lerUrl('?v=1.0&evento=E15')).toEqual({
      estado: estadoInicial,
      aviso: 'versao_diferente',
    });
    expect(lerUrl('?v=2.00&evento=e13&foco=invalido')).toEqual({
      estado: estadoInicial,
      aviso: 'versao_diferente',
    });
    expect(lerUrl('?evento=E15&foco=invalido')).toEqual({
      estado: estadoInicial,
      aviso: 'versao_diferente',
    });
    expect(lerUrl('?v=2.0&evento=E15&foco=invalido')).toEqual({
      estado: estadoInicial,
      aviso: 'evento_desconhecido',
    });
  });

  it('API-REPLAY §URL: foco desconhecido mantém o evento pedido com foco null e aviso "foco_desconhecido"', () => {
    const avisoEsperado: AvisoUrl = 'foco_desconhecido';
    expect(lerUrl('?v=2.0&evento=E13&foco=desconhecido')).toEqual({
      estado: { evento: 'E13', foco: null },
      aviso: avisoEsperado,
    });
    expect(lerUrl('?v=2.0&evento=E13B&foco=AGUA')).toEqual({
      estado: { evento: 'E13B', foco: null },
      aviso: avisoEsperado,
    });
    expect(lerUrl('?v=2.0&evento=E05&foco=')).toEqual({
      estado: { evento: 'E05', foco: null },
      aviso: avisoEsperado,
    });
    expect(lerUrl('?v=2.0&foco=desconhecido')).toEqual({
      estado: { evento: 'E00', foco: null },
      aviso: avisoEsperado,
    });
  });

  it('API-REPLAY §URL: v correto sem evento dá E00 e ignora chaves desconhecidas', () => {
    expect(lerUrl('?v=2.0')).toEqual({
      estado: { evento: 'E00', foco: null },
      aviso: null,
    });
    expect(lerUrl('?v=2.0&foco=agua')).toEqual({
      estado: { evento: 'E00', foco: 'agua' },
      aviso: null,
    });
    expect(lerUrl('?extra=1&v=2.0&evento=E09&utm=teste&foco=aporte')).toEqual({
      estado: { evento: 'E09', foco: 'aporte' },
      aviso: null,
    });
  });

  it('API-REPLAY §URL: parâmetro repetido usa o primeiro valor', () => {
    expect(lerUrl('?v=2.0&v=1.0&evento=E05&evento=E14&foco=agua&foco=garantia')).toEqual({
      estado: { evento: 'E05', foco: 'agua' },
      aviso: null,
    });
    expect(lerUrl('?v=1.0&v=2.0&evento=E05')).toEqual({
      estado: estadoInicial,
      aviso: 'versao_diferente',
    });
    expect(lerUrl('?v=2.0&evento=E15&evento=E05')).toEqual({
      estado: estadoInicial,
      aviso: 'evento_desconhecido',
    });
    expect(lerUrl('?v=2.0&evento=E05&foco=invalido&foco=agua')).toEqual({
      estado: { evento: 'E05', foco: null },
      aviso: 'foco_desconhecido',
    });
  });

  it('docs/stack-v2.md §8.2 item 2 e §13.2 URL: nenhum caso com aviso de versão ou de evento produz estado diferente de E00', () => {
    const buscasInvalidas = [
      '?evento=E14',
      '?evento=E09&foco=garantia',
      '?v=1.0&evento=E14&foco=transicao',
      '?v=2.00&evento=E13B',
      '?v=3.0&evento=E05',
      '?v=2.0&evento=E15',
      '?v=2.0&evento=e13',
      '?v=2.0&evento=E13b',
      '?v=2.0&evento=',
      '?v=2.0&evento=E99&foco=agua',
      '?v=1.0&evento=E15&foco=invalido',
      'v=2.0&evento=E15',
      'v=1.0&evento=E10',
    ];

    for (const busca of buscasInvalidas) {
      const resultado = lerUrl(busca);
      expect(
        resultado.aviso === 'versao_diferente' || resultado.aviso === 'evento_desconhecido',
      ).toBe(true);
      expect(resultado.estado).toEqual(estadoInicial);
      expect(resultado.estado.evento).toBe('E00');
      expect(projecaoDoCursor(resultado.estado)).toEqual(projetar('E00'));
    }
  });
});

describe('Oráculo do replay — teclado (API-REPLAY §Teclado e docs/stack-v2.md §8.2 item 3)', () => {
  it('API-REPLAY §Teclado e docs/stack-v2.md §8.2 item 3: ArrowRight → avancar, ArrowLeft → recuar, Home → reiniciar', () => {
    const mapeamentos: readonly {
      readonly tecla: TeclaPressionada;
      readonly acao: AcaoNavegacao;
    }[] = [
      { tecla: { key: 'ArrowRight' }, acao: { tipo: 'avancar' } },
      { tecla: { key: 'ArrowLeft' }, acao: { tipo: 'recuar' } },
      { tecla: { key: 'Home' }, acao: { tipo: 'reiniciar' } },
      {
        tecla: {
          key: 'ArrowRight',
          altKey: false,
          ctrlKey: false,
          metaKey: false,
          shiftKey: false,
        },
        acao: { tipo: 'avancar' },
      },
    ];

    for (const { tecla, acao } of mapeamentos) {
      expect(acaoDaTecla(tecla)).toEqual(acao);
    }
  });

  it('API-REPLAY §Teclado: teclas não mapeadas ("End", "Enter", " ", "a") devolvem null', () => {
    for (const key of ['End', 'Enter', ' ', 'a', 'arrowright', 'home']) {
      expect(acaoDaTecla({ key })).toBeNull();
    }
  });

  it('API-REPLAY §Teclado: modificadores (altKey, ctrlKey, metaKey, shiftKey) em teclas mapeadas devolvem null', () => {
    const casos: readonly TeclaPressionada[] = [
      { key: 'ArrowLeft', altKey: true },
      { key: 'ArrowRight', ctrlKey: true },
      { key: 'ArrowRight', metaKey: true },
      { key: 'ArrowRight', shiftKey: true },
      { key: 'Home', shiftKey: true },
      { key: 'ArrowRight', altKey: true },
      { key: 'ArrowLeft', ctrlKey: true },
      { key: 'ArrowLeft', metaKey: true },
      { key: 'ArrowLeft', shiftKey: true },
      { key: 'Home', altKey: true },
      { key: 'Home', ctrlKey: true },
      { key: 'Home', metaKey: true },
    ];

    for (const tecla of casos) {
      expect(acaoDaTecla(tecla)).toBeNull();
    }
  });
});

describe('Oráculo do replay — determinismo sem relógio real (API-REPLAY §Módulo e docs/stack-v2.md §6.2)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('API-REPLAY §Módulo e docs/stack-v2.md §6.2: mesma sequência de ações produz os mesmos estados e projeções sob datas diferentes do relógio do sistema', () => {
    const sequencia: readonly AcaoNavegacao[] = [
      { tipo: 'avancar' },
      { tipo: 'focar', foco: 'agua' },
      { tipo: 'saltarCapitulo', capitulo: 4 },
      { tipo: 'irPara', evento: 'E13' },
      { tipo: 'avancar' },
      { tipo: 'focar', foco: 'garantia' },
      { tipo: 'avancar' },
      { tipo: 'recuar' },
      { tipo: 'reiniciar' },
      { tipo: 'irPara', evento: 'E14' },
    ];

    const executar = (): {
      readonly estados: readonly EstadoNavegacao[];
      readonly projecoes: readonly ProjecaoCaso[];
    } => {
      const estados: EstadoNavegacao[] = [estadoInicial];
      const projecoes: ProjecaoCaso[] = [projecaoDoCursor(estadoInicial)];
      let atual: EstadoNavegacao = estadoInicial;

      for (const acao of sequencia) {
        atual = reduzirNavegacao(atual, acao);
        estados.push(atual);
        projecoes.push(projecaoDoCursor(atual));
      }

      return { estados, projecoes };
    };

    const dataInicial = '2026-12-01T12:00:00Z';
    const outrasDatas = [
      '2035-12-17T14:00:00Z',
      '2035-12-25T12:00:00Z',
      '2040-06-15T00:00:00Z',
    ];

    vi.useFakeTimers();

    vi.setSystemTime(new Date(dataInicial));
    const referencia = executar();

    for (const data of outrasDatas) {
      vi.setSystemTime(new Date(data));
      const obtido = executar();
      expect(obtido.estados).toEqual(referencia.estados);
      expect(obtido.projecoes).toEqual(referencia.projecoes);
    }

    for (const [indice, estado] of referencia.estados.entries()) {
      expect(referencia.projecoes[indice]).toEqual(projetar(estado.evento));
    }
  });
});
