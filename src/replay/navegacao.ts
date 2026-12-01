import { ordemEventos, projetar } from '../dominio/projetar';
import type { ProjecaoCaso } from '../dominio/projetar';
import { pacote } from '../gerado/pacote';

/** Assuntos focáveis do detalhe do caso (API-REPLAY.md §Exportações; stack-v2.md §8.1). */
export type Foco = 'agua' | 'aporte' | 'garantia' | 'transicao';

/** Índice de navegação dos cinco capítulos derivados de S1–S5 (API-REPLAY.md §Capítulos; stack-v2.md §4). */
export type Capitulo = 1 | 2 | 3 | 4 | 5;

/** Estado de navegação separado do estado projetado do caso (API-REPLAY.md §Exportações; stack-v2.md §5.2). */
export interface EstadoNavegacao {
  readonly evento: string;
  readonly foco: Foco | null;
}

/** Ações puras de transição do cursor e do foco (API-REPLAY.md §reduzirNavegacao). */
export type AcaoNavegacao =
  | { readonly tipo: 'avancar' }
  | { readonly tipo: 'recuar' }
  | { readonly tipo: 'reiniciar' }
  | { readonly tipo: 'saltarCapitulo'; readonly capitulo: number }
  | { readonly tipo: 'irPara'; readonly evento: string }
  | { readonly tipo: 'focar'; readonly foco: Foco | null };

/** Avisos de leitura de parâmetros de busca (API-REPLAY.md §URL; stack-v2.md §8.2 item 2). */
export type AvisoUrl = 'versao_diferente' | 'evento_desconhecido' | 'foco_desconhecido';

/** Resultado determinístico de lerUrl (API-REPLAY.md §URL). */
export interface LeituraUrl {
  readonly estado: EstadoNavegacao;
  readonly aviso: AvisoUrl | null;
}

/** Recorte mínimo de evento de teclado para mapeamento puro (API-REPLAY.md §Teclado). */
export interface TeclaPressionada {
  readonly key: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
}

const NUMEROS_CAPITULO: readonly Capitulo[] = [1, 2, 3, 4, 5];
const LISTA_FOCOS: readonly Foco[] = ['agua', 'aporte', 'garantia', 'transicao'];

/** Versão publicada do cenário, derivada diretamente do pacote compilado (API-REPLAY.md §Exportações). */
export const versaoCenario: string = pacote.versao;

/** Lista ordenada de focos válidos do painel de detalhe (API-REPLAY.md §Exportações; stack-v2.md §8.1). */
export const focos: readonly Foco[] = Object.freeze(LISTA_FOCOS);

const conjuntoFocos: ReadonlySet<string> = new Set<string>(focos);

const indicePorEvento = new Map<string, number>();
ordemEventos.forEach((id, indice) => {
  indicePorEvento.set(id, indice);
});

const primeiroEvento = ordemEventos[0];
if (primeiroEvento === undefined) {
  throw new Error('Cenário sem eventos em ordemEventos.');
}

function ehCapituloValido(valor: number): valor is Capitulo {
  return valor === 1 || valor === 2 || valor === 3 || valor === 4 || valor === 5;
}

// Ordena pelo campo numérico `ordem` e agrupa por `capitulo` (1 a 5), sem tabela fixa à mão (API-REPLAY.md §Capítulos).
const eventosOrdenadosDoPacote = [...pacote.eventos].sort((a, b) => a.ordem - b.ordem);
const eventosAgrupadosPorCapitulo = new Map<Capitulo, string[]>();
for (const numero of NUMEROS_CAPITULO) {
  eventosAgrupadosPorCapitulo.set(numero, []);
}
const capituloPorEvento = new Map<string, Capitulo>();

for (const evento of eventosOrdenadosDoPacote) {
  if (ehCapituloValido(evento.capitulo)) {
    const lista = eventosAgrupadosPorCapitulo.get(evento.capitulo);
    if (lista !== undefined) {
      lista.push(evento.id);
    }
    capituloPorEvento.set(evento.id, evento.capitulo);
  }
}

/** Capítulos 1 a 5 derivados do pacote; a concatenação dos eventos coincide com ordemEventos (API-REPLAY.md §Capítulos). */
export const capitulos: readonly {
  readonly numero: Capitulo;
  readonly eventos: readonly string[];
}[] = Object.freeze(
  NUMEROS_CAPITULO.map((numero) =>
    Object.freeze({
      numero,
      eventos: Object.freeze(eventosAgrupadosPorCapitulo.get(numero) ?? []),
    }),
  ),
);

const primeiroEventoPorCapitulo = new Map<Capitulo, string>();
for (const cap of capitulos) {
  const inicio = cap.eventos[0];
  if (inicio !== undefined) {
    primeiroEventoPorCapitulo.set(cap.numero, inicio);
  }
}

/** Estado inicial do replay em E00 e sem foco ativo (API-REPLAY.md §Exportações). */
export const estadoInicial: EstadoNavegacao = Object.freeze({
  evento: primeiroEvento,
  foco: null,
});

function ehFocoValido(valor: string): valor is Foco {
  return conjuntoFocos.has(valor);
}

/** Devolve o capítulo (1 a 5) do evento informado; lança Error para id fora de ordemEventos (API-REPLAY.md §Capítulos). */
export function capituloDe(evento: string): Capitulo {
  if (!indicePorEvento.has(evento)) {
    throw new Error(`Evento desconhecido: ${evento}`);
  }
  const capitulo = capituloPorEvento.get(evento);
  if (capitulo === undefined) {
    throw new Error(`Capítulo ausente para o evento: ${evento}`);
  }
  return capitulo;
}

/**
 * Redutor puro de navegação: não muta o estado recebido e nunca produz evento fora de ordemEventos.
 * Navega estritamente por ordemEventos, preservando a sequência E13 -> E13B -> E14 (API-REPLAY.md §reduzirNavegacao; stack-v2.md §5.1–5.2).
 */
export function reduzirNavegacao(
  estado: EstadoNavegacao,
  acao: AcaoNavegacao,
): EstadoNavegacao {
  switch (acao.tipo) {
    case 'avancar': {
      const indiceAtual = indicePorEvento.get(estado.evento);
      if (indiceAtual === undefined) {
        return { evento: primeiroEvento, foco: estado.foco };
      }
      const proximo = ordemEventos[indiceAtual + 1];
      if (proximo === undefined) {
        return estado;
      }
      return { evento: proximo, foco: estado.foco };
    }

    case 'recuar': {
      const indiceAtual = indicePorEvento.get(estado.evento);
      if (indiceAtual === undefined) {
        return { evento: primeiroEvento, foco: estado.foco };
      }
      const anterior = ordemEventos[indiceAtual - 1];
      if (anterior === undefined) {
        return estado;
      }
      return { evento: anterior, foco: estado.foco };
    }

    case 'reiniciar':
      return estadoInicial;

    case 'saltarCapitulo': {
      if (!ehCapituloValido(acao.capitulo)) {
        return estado;
      }
      const destino = primeiroEventoPorCapitulo.get(acao.capitulo);
      if (destino === undefined) {
        return estado;
      }
      return { evento: destino, foco: estado.foco };
    }

    case 'irPara': {
      if (!indicePorEvento.has(acao.evento)) {
        return estado;
      }
      return { evento: acao.evento, foco: estado.foco };
    }

    case 'focar': {
      if (acao.foco !== null && !ehFocoValido(acao.foco)) {
        return estado;
      }
      return { evento: estado.evento, foco: acao.foco };
    }

    default:
      return estado;
  }
}

/**
 * Projeta o estado do caso exclusivamente pelo motor de domínio em estado.evento.
 * O foco nunca altera a projeção e o recálculo desde E00 evita vazamento temporal (API-REPLAY.md §projecaoDoCursor; stack-v2.md §5.2, §6.2–6.3; roteiro-v2.md §20.1 item 2).
 */
export function projecaoDoCursor(estado: EstadoNavegacao): ProjecaoCaso {
  return projetar(estado.evento);
}

/**
 * Interpreta a string de busca (com ou sem '?' inicial) seguindo as regras 1 a 5 e sua precedência.
 * Avisos de versão ou evento devolvem sempre estadoInicial; foco desconhecido mantém o evento pedido (API-REPLAY.md §URL; stack-v2.md §8.2 item 2).
 */
export function lerUrl(busca: string): LeituraUrl {
  const params = new URLSearchParams(busca);
  const temVersao = params.has('v');
  const temEvento = params.has('evento');
  const temFoco = params.has('foco');

  // Regra 1 (API-REPLAY.md §URL): sem v, evento e foco (inclusive busca vazia).
  if (!temVersao && !temEvento && !temFoco) {
    return { estado: estadoInicial, aviso: null };
  }

  // Regra 2 (API-REPLAY.md §URL): v ausente ou diferente de versaoCenario por comparação exata.
  const versao = params.get('v');
  if (!temVersao || versao !== versaoCenario) {
    return { estado: estadoInicial, aviso: 'versao_diferente' };
  }

  // Regra 3 (API-REPLAY.md §URL): evento presente fora de ordemEventos gera aviso; ausente vale E00.
  let evento = primeiroEvento;
  if (temEvento) {
    const eventoParam = params.get('evento');
    if (eventoParam === null || !indicePorEvento.has(eventoParam)) {
      return { estado: estadoInicial, aviso: 'evento_desconhecido' };
    }
    evento = eventoParam;
  }

  // Regra 4 (API-REPLAY.md §URL): foco presente fora de focos mantém o evento pedido e limpa foco.
  if (temFoco) {
    const focoParam = params.get('foco');
    if (focoParam === null || !ehFocoValido(focoParam)) {
      return { estado: { evento, foco: null }, aviso: 'foco_desconhecido' };
    }
    // Regra 5 (API-REPLAY.md §URL): parâmetros válidos com foco.
    return { estado: { evento, foco: focoParam }, aviso: null };
  }

  // Regra 5 (API-REPLAY.md §URL): parâmetros válidos sem foco.
  return { estado: { evento, foco: null }, aviso: null };
}

/**
 * Serializa o estado de navegação no formato '?v=<versaoCenario>&evento=<id>' com '&foco=<foco>' opcional (API-REPLAY.md §URL; stack-v2.md §8.2 item 2).
 */
export function escreverUrl(estado: EstadoNavegacao): string {
  const params = new URLSearchParams();
  params.set('v', versaoCenario);
  params.set('evento', estado.evento);
  if (estado.foco !== null) {
    params.set('foco', estado.foco);
  }
  return `?${params.toString()}`;
}

/**
 * Mapeia teclas de navegação sem modificadores para ações puras do replay (API-REPLAY.md §Teclado; stack-v2.md §8.2 item 3).
 */
export function acaoDaTecla(tecla: TeclaPressionada): AcaoNavegacao | null {
  if (tecla.altKey || tecla.ctrlKey || tecla.metaKey || tecla.shiftKey) {
    return null;
  }

  switch (tecla.key) {
    case 'ArrowRight':
      return { tipo: 'avancar' };
    case 'ArrowLeft':
      return { tipo: 'recuar' };
    case 'Home':
      return { tipo: 'reiniciar' };
    default:
      return null;
  }
}
