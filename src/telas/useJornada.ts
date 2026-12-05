import { useCallback, useEffect, useRef, useState } from 'react';
import { ordemEventos } from '../dominio/projetar';
import type { ProjecaoCaso } from '../dominio/projetar';
import type { AtorId, Evento, EventoId } from '../dominio/tipos';
import { pacote } from '../gerado/pacote';
import {
  acaoDaTecla,
  capituloDe,
  escreverUrl,
  estadoInicial,
  lerUrl,
  projecaoDoCursor,
  reduzirNavegacao,
  versaoCenario,
} from '../replay/navegacao';
import type { Capitulo, EstadoNavegacao } from '../replay/navegacao';
import { textos, useIdioma } from '../textos/idioma';
import type { AvisoUrlJornada, EtapaJornada, PassoFala } from '../textos/pt-BR';
import { useModoNavegacao } from '../ui/ModoNavegacao';
import type { EvidenciaPassoItem } from '../ui/EvidenciasPasso';

export type TelaJornada = 'inicio' | 'evento' | 'conta' | 'conclusao';
export type DestaquePalco = 'campus' | 'um01' | 'acordo';
export type AssuntoId = 'agua' | 'aporte' | 'garantia' | 'transicao';

const ID_DOCUMENTO_CONTA = 'D18';

interface PosicaoJornada {
  readonly tela: TelaJornada;
  readonly replay: EstadoNavegacao;
}

interface LeituraUrlJornada {
  readonly posicao: PosicaoJornada;
  readonly aviso: AvisoUrlJornada | null;
}

interface EstadoVisorAberto {
  readonly documentoId: string;
  readonly visita: number;
  readonly chave: number;
}

type DocumentoPacote = (typeof pacote.documentos)[number];

const eventosPorId: ReadonlyMap<string, Evento> = new Map(
  pacote.eventos.map((evento) => [evento.id, evento]),
);

const documentosPorId: ReadonlyMap<string, DocumentoPacote> = new Map(
  pacote.documentos.map((documento) => [documento.id, documento]),
);

const indicesPorEvento: ReadonlyMap<string, number> = new Map(
  ordemEventos.map((id, indice) => [id, indice]),
);

const primeiroEvento = ordemEventos[0] ?? estadoInicial.evento;
const ultimoEvento =
  ordemEventos[ordemEventos.length - 1] ?? estadoInicial.evento;

const POSICAO_INICIO: PosicaoJornada = {
  tela: 'inicio',
  replay: estadoInicial,
};

const POSICAO_CONTA: PosicaoJornada = {
  tela: 'conta',
  replay: { evento: ultimoEvento, foco: null },
};

const POSICAO_CONCLUSAO: PosicaoJornada = {
  tela: 'conclusao',
  replay: { evento: ultimoEvento, foco: null },
};

const DESTAQUE_POR_ETAPA: Readonly<Record<EtapaJornada, DestaquePalco>> = {
  1: 'campus',
  2: 'um01',
  3: 'um01',
  4: 'um01',
  5: 'acordo',
  6: 'campus',
  7: 'campus',
  8: 'campus',
};

const ASSUNTOS_POR_ETAPA: Readonly<
  Record<EtapaJornada, readonly AssuntoId[]>
> = {
  1: ['agua', 'aporte'],
  2: ['agua', 'aporte'],
  3: ['agua', 'aporte'],
  4: ['agua'],
  5: ['aporte', 'garantia'],
  6: ['transicao', 'garantia'],
  7: [],
  8: ['agua', 'aporte', 'garantia', 'transicao'],
};

function etapaDe(posicao: PosicaoJornada): EtapaJornada {
  if (posicao.tela === 'inicio') {
    return 1;
  }
  if (posicao.tela === 'conta') {
    return 7;
  }
  if (posicao.tela === 'conclusao') {
    return 8;
  }
  const capitulo = capituloDe(posicao.replay.evento);
  return (capitulo + 1) as EtapaJornada;
}

function obterEvento(id: string): Evento {
  const encontrado = eventosPorId.get(id);
  if (encontrado === undefined) {
    throw new Error(`Evento ausente no pacote: ${id}`);
  }
  return encontrado;
}

function obterDescricaoEvento(id: string): string {
  const descricoes: Readonly<Record<string, string>> = textos.eventos;
  return descricoes[id] ?? '';
}

function obterNomeAtor(ator: string): string {
  const nomes: Readonly<Record<string, string>> = textos.atores;
  const conhecido = nomes[ator as AtorId];
  if (conhecido !== undefined) {
    return conhecido;
  }
  const atoresPacote: Readonly<Record<string, string>> = pacote.atores;
  return atoresPacote[ator] ?? ator;
}

function montarEvidenciaPorId(docId: string): EvidenciaPassoItem | null {
  const meta = documentosPorId.get(docId);
  if (meta === undefined) {
    return null;
  }
  return {
    id: meta.id,
    titulo: meta.titulo,
    emissor: obterNomeAtor(meta.emissor),
    disponivelEm: meta.disponivelEm,
    sha256: meta.sha256,
    sintetico: meta.sintetico,
  };
}

function montarEvidenciasPasso(
  tela: TelaJornada,
  evento: Evento | null,
  projecao: ProjecaoCaso | null,
): readonly EvidenciaPassoItem[] {
  if (tela === 'conta') {
    const evidenciaConta = montarEvidenciaPorId(ID_DOCUMENTO_CONTA);
    return evidenciaConta !== null ? [evidenciaConta] : [];
  }

  if (tela !== 'evento' || evento === null || projecao === null) {
    return [];
  }

  const disponiveis = new Set<string>(projecao.available_documents);
  const lista: EvidenciaPassoItem[] = [];

  for (const docId of evento.documentos) {
    if (!disponiveis.has(docId)) {
      continue;
    }
    const item = montarEvidenciaPorId(docId);
    if (item !== null) {
      lista.push(item);
    }
  }

  return lista;
}

function obterFala(posicao: PosicaoJornada): string {
  if (posicao.tela === 'inicio') {
    return textos.jornada.falas.inicio;
  }
  if (posicao.tela === 'conta') {
    return textos.jornada.falas.conta;
  }
  if (posicao.tela === 'conclusao') {
    return textos.jornada.falas.conclusao;
  }
  const falas: Readonly<Record<PassoFala, string>> = textos.jornada.falas;
  return falas[posicao.replay.evento as EventoId] ?? '';
}

function montarAnuncioPasso(posicao: PosicaoJornada): string {
  const etapa = etapaDe(posicao);
  const titulo = textos.jornada.etapas[etapa].titulo;
  const fala = obterFala(posicao);
  return textos.jornada.anuncioPasso(titulo, fala);
}

function posicoesIguais(a: PosicaoJornada, b: PosicaoJornada): boolean {
  if (a.tela !== b.tela) {
    return false;
  }
  if (a.tela === 'evento') {
    return a.replay.evento === b.replay.evento;
  }
  return true;
}

function escreverUrlJornada(posicao: PosicaoJornada): string {
  if (posicao.tela === 'inicio') {
    const params = new URLSearchParams();
    params.set('v', versaoCenario);
    params.set('tela', 'inicio');
    return `?${params.toString()}`;
  }
  if (posicao.tela === 'conta') {
    const params = new URLSearchParams();
    params.set('v', versaoCenario);
    params.set('tela', 'conta');
    return `?${params.toString()}`;
  }
  if (posicao.tela === 'conclusao') {
    const params = new URLSearchParams();
    params.set('v', versaoCenario);
    params.set('tela', 'conclusao');
    return `?${params.toString()}`;
  }
  return escreverUrl({ evento: posicao.replay.evento, foco: null });
}

function lerUrlJornada(busca: string): LeituraUrlJornada {
  const params = new URLSearchParams(busca);
  params.delete('foco');

  const temVersao = params.has('v');
  const temTela = params.has('tela');
  const temEvento = params.has('evento');

  if (!temVersao && !temTela && !temEvento) {
    return { posicao: POSICAO_INICIO, aviso: null };
  }

  if (temTela) {
    const versao = params.get('v');
    if (!temVersao || versao !== versaoCenario) {
      return { posicao: POSICAO_INICIO, aviso: 'versao_diferente' };
    }
    const telaParam = params.get('tela');
    if (telaParam === 'inicio') {
      return { posicao: POSICAO_INICIO, aviso: null };
    }
    if (telaParam === 'conta') {
      return { posicao: POSICAO_CONTA, aviso: null };
    }
    if (telaParam === 'conclusao') {
      return { posicao: POSICAO_CONCLUSAO, aviso: null };
    }
    return { posicao: POSICAO_INICIO, aviso: 'evento_desconhecido' };
  }

  const buscaSemFoco = params.toString();
  const leitura = lerUrl(buscaSemFoco ? `?${buscaSemFoco}` : '');
  if (
    leitura.aviso === 'versao_diferente' ||
    leitura.aviso === 'evento_desconhecido'
  ) {
    return { posicao: POSICAO_INICIO, aviso: leitura.aviso };
  }

  if (!temEvento) {
    return { posicao: POSICAO_INICIO, aviso: null };
  }

  return {
    posicao: {
      tela: 'evento',
      replay: { evento: leitura.estado.evento, foco: null },
    },
    aviso: null,
  };
}

function haDialogoAberto(): boolean {
  return (
    document.querySelector(
      '[role="dialog"]:not([hidden]):not([data-closed]), [role="alertdialog"]:not([hidden]):not([data-closed]), dialog[open]',
    ) !== null
  );
}

function alvoExcluidoDeAtalho(alvo: EventTarget | null): boolean {
  if (haDialogoAberto()) {
    return true;
  }
  if (!(alvo instanceof Element)) {
    return false;
  }
  if (
    alvo.matches('input, textarea, select') ||
    alvo.closest('input, textarea, select') !== null ||
    alvo.closest('[contenteditable]:not([contenteditable="false"])') !== null ||
    (alvo instanceof HTMLElement && alvo.isContentEditable)
  ) {
    return true;
  }
  if (
    alvo.closest(
      '[role="tablist"], [role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], dialog[open]',
    ) !== null
  ) {
    return true;
  }
  return false;
}

export interface ResultadoJornada {
  readonly tela: TelaJornada;
  readonly etapa: EtapaJornada;
  readonly maiorEtapaVisitada: EtapaJornada;
  readonly tituloEtapa: string;
  readonly falaAtual: string;
  readonly destaquePalco: DestaquePalco;
  readonly assuntosVisiveis: readonly AssuntoId[];
  readonly projecao: ProjecaoCaso | null;
  readonly eventoAtual: Evento | null;
  readonly descricaoEvento: string;
  readonly atorEvento: string;
  readonly indiceEvento: number;
  readonly totalEventos: number;
  readonly passoChave: PassoFala;
  readonly idVisita: number;
  readonly avisoUrl: AvisoUrlJornada | null;
  readonly anuncioPasso: string;
  readonly versaoCenario: string;
  readonly evidenciasPasso: readonly EvidenciaPassoItem[];
  readonly documentoVisor: EvidenciaPassoItem | null;
  readonly chaveVisor: number;
  readonly sensibilidadesAberto: boolean;
  readonly avancar: () => void;
  readonly voltar: () => void;
  readonly reiniciar: () => void;
  readonly irParaEvento: (evento: string) => void;
  readonly irParaEtapa: (destino: EtapaJornada) => void;
  readonly abrirDocumentoVisor: (documentoId: string) => void;
  readonly fecharDocumentoVisor: () => void;
  readonly abrirSensibilidades: () => void;
  readonly fecharSensibilidades: () => void;
}

export function useJornada(): ResultadoJornada {
  const { modo } = useModoNavegacao();
  const { idioma } = useIdioma();
  const [posicao, setPosicao] = useState<PosicaoJornada>(
    () => lerUrlJornada(window.location.search).posicao,
  );
  const [maiorEtapaVisitada, setMaiorEtapaVisitada] = useState<EtapaJornada>(
    () => etapaDe(lerUrlJornada(window.location.search).posicao),
  );
  const [avisoUrl, setAvisoUrl] = useState<AvisoUrlJornada | null>(
    () => lerUrlJornada(window.location.search).aviso,
  );
  const [anuncioPasso, setAnuncioPasso] = useState<string>('');
  const [idVisita, setIdVisita] = useState<number>(0);
  const [visorAberto, setVisorAberto] = useState<EstadoVisorAberto | null>(
    null,
  );
  const [sensibilidadesAbertoNaVisita, setSensibilidadesAbertoNaVisita] =
    useState<number | null>(null);

  const posicaoRef = useRef<PosicaoJornada>(posicao);
  const maiorEtapaRef = useRef<EtapaJornada>(maiorEtapaVisitada);
  const idVisitaRef = useRef<number>(idVisita);
  const chaveVisorRef = useRef<number>(0);
  const visorAbertoRef = useRef<boolean>(false);
  const sensibilidadesAbertoRef = useRef<boolean>(false);

  useEffect(() => {
    posicaoRef.current = posicao;
  }, [posicao]);

  useEffect(() => {
    maiorEtapaRef.current = maiorEtapaVisitada;
  }, [maiorEtapaVisitada]);

  useEffect(() => {
    idVisitaRef.current = idVisita;
  }, [idVisita]);

  // A região viva permanece silenciosa na abertura; após navegação, acompanha
  // uma troca de idioma sem manter a fala anterior para leitores de tela.
  useEffect(() => {
    setAnuncioPasso((anterior) =>
      anterior === '' ? anterior : montarAnuncioPasso(posicaoRef.current),
    );
  }, [idioma]);

  // Quando a URL inicial gerou aviso, reescreve a barra de endereço com a URL canônica.
  useEffect(() => {
    if (avisoUrl === null) {
      return;
    }
    const buscaCanonica = escreverUrlJornada(posicaoRef.current);
    if (window.location.search !== buscaCanonica) {
      window.history.replaceState(
        null,
        '',
        `${buscaCanonica}${window.location.hash}`,
      );
    }
  }, [avisoUrl]);

  const navegarPara = useCallback(
    (proxima: PosicaoJornada, opcoes?: { readonly resetarVisitadas?: boolean }) => {
      const anterior = posicaoRef.current;
      if (posicoesIguais(anterior, proxima)) {
        return;
      }

      const novaEtapa = etapaDe(proxima);
      const proximaMaior: EtapaJornada = modo === 'livre' ? maiorEtapaRef.current : opcoes?.resetarVisitadas
        ? 1
        : novaEtapa > maiorEtapaRef.current
          ? novaEtapa
          : maiorEtapaRef.current;

      const proximaVisita = idVisitaRef.current + 1;
      posicaoRef.current = proxima;
      maiorEtapaRef.current = proximaMaior;
      idVisitaRef.current = proximaVisita;
      visorAbertoRef.current = false;
      sensibilidadesAbertoRef.current = false;

      setPosicao(proxima);
      setMaiorEtapaVisitada(proximaMaior);
      setAvisoUrl(null);
      setAnuncioPasso(montarAnuncioPasso(proxima));
      setIdVisita(proximaVisita);
      setVisorAberto(null);
      setSensibilidadesAbertoNaVisita(null);

      const buscaCanonica = escreverUrlJornada(proxima);
      window.history.pushState(null, '', buscaCanonica);
    },
    [modo],
  );

  const modoAnteriorRef = useRef(modo);
  const posicaoGuiadaRef = useRef(posicao);
  useEffect(() => {
    if (modoAnteriorRef.current === modo) return;
    if (modo === 'livre') posicaoGuiadaRef.current = posicaoRef.current;
    else navegarPara(posicaoGuiadaRef.current);
    modoAnteriorRef.current = modo;
  }, [modo, navegarPara]);

  const irParaEvento = useCallback((evento: string) => {
    if (modo !== 'livre' || !eventosPorId.has(evento)) return;
    const replay = reduzirNavegacao(posicaoRef.current.replay, { tipo: 'irPara', evento });
    navegarPara({ tela: 'evento', replay });
  }, [modo, navegarPara]);

  const abrirDocumentoVisor = useCallback((documentoId: string) => {
    const atual = posicaoRef.current;
    if (atual.tela === 'conta') {
      if (
        documentoId !== ID_DOCUMENTO_CONTA ||
        !documentosPorId.has(documentoId)
      ) {
        return;
      }
    } else if (atual.tela === 'evento') {
      const evento = obterEvento(atual.replay.evento);
      if (!evento.documentos.includes(documentoId)) {
        return;
      }
      const projecaoAtual = projecaoDoCursor(atual.replay);
      if (!projecaoAtual.available_documents.includes(documentoId)) {
        return;
      }
      if (!documentosPorId.has(documentoId)) {
        return;
      }
    } else {
      return;
    }

    chaveVisorRef.current += 1;
    visorAbertoRef.current = true;
    setVisorAberto({
      documentoId,
      visita: idVisitaRef.current,
      chave: chaveVisorRef.current,
    });
  }, []);

  const fecharDocumentoVisor = useCallback(() => {
    visorAbertoRef.current = false;
    setVisorAberto(null);
  }, []);

  const abrirSensibilidades = useCallback(() => {
    if (posicaoRef.current.tela !== 'conta') {
      return;
    }
    sensibilidadesAbertoRef.current = true;
    setSensibilidadesAbertoNaVisita(idVisitaRef.current);
  }, []);

  const fecharSensibilidades = useCallback(() => {
    sensibilidadesAbertoRef.current = false;
    setSensibilidadesAbertoNaVisita(null);
  }, []);

  const avancar = useCallback(() => {
    const atual = posicaoRef.current;
    if (atual.tela === 'conclusao') {
      return;
    }
    if (atual.tela === 'inicio') {
      navegarPara({ tela: 'evento', replay: estadoInicial });
      return;
    }
    if (atual.tela === 'conta') {
      navegarPara(POSICAO_CONCLUSAO);
      return;
    }
    if (atual.replay.evento === ultimoEvento) {
      navegarPara(POSICAO_CONTA);
      return;
    }
    const proximoReplay = reduzirNavegacao(atual.replay, { tipo: 'avancar' });
    navegarPara({ tela: 'evento', replay: proximoReplay });
  }, [navegarPara]);

  const voltar = useCallback(() => {
    const atual = posicaoRef.current;
    if (atual.tela === 'inicio') {
      return;
    }
    if (atual.tela === 'conclusao') {
      navegarPara(POSICAO_CONTA);
      return;
    }
    if (atual.tela === 'conta') {
      const replayUltimo = reduzirNavegacao(estadoInicial, {
        tipo: 'irPara',
        evento: ultimoEvento,
      });
      navegarPara({ tela: 'evento', replay: replayUltimo });
      return;
    }
    if (atual.replay.evento === primeiroEvento) {
      navegarPara(POSICAO_INICIO);
      return;
    }
    const replayAnterior = reduzirNavegacao(atual.replay, { tipo: 'recuar' });
    navegarPara({ tela: 'evento', replay: replayAnterior });
  }, [navegarPara]);

  const reiniciar = useCallback(() => {
    const replayReiniciado = reduzirNavegacao(posicaoRef.current.replay, {
      tipo: 'reiniciar',
    });
    const destino: PosicaoJornada = { tela: 'inicio', replay: replayReiniciado };
    if (posicoesIguais(posicaoRef.current, destino)) {
      if (modo === 'guiado' && maiorEtapaRef.current !== 1) {
        maiorEtapaRef.current = 1;
        setMaiorEtapaVisitada(1);
      }
      setAvisoUrl(null);
      return;
    }
    navegarPara(destino, { resetarVisitadas: true });
  }, [navegarPara, modo]);

  const irParaEtapa = useCallback(
    (destino: EtapaJornada) => {
      if (modo !== 'livre' && destino > maiorEtapaRef.current) {
        return;
      }
      if (destino === 1) {
        navegarPara(POSICAO_INICIO);
        return;
      }
      if (destino === 7) {
        navegarPara(POSICAO_CONTA);
        return;
      }
      if (destino === 8) {
        navegarPara(POSICAO_CONCLUSAO);
        return;
      }
      const capitulo = (destino - 1) as Capitulo;
      const replayDestino = reduzirNavegacao(posicaoRef.current.replay, {
        tipo: 'saltarCapitulo',
        capitulo,
      });
      navegarPara({ tela: 'evento', replay: replayDestino });
    },
    [navegarPara, modo],
  );

  // Sincroniza ao usar Voltar/Avançar do navegador.
  useEffect(() => {
    const aoPopState = (): void => {
      const leitura = lerUrlJornada(window.location.search);
      const anterior = posicaoRef.current;
      const mudou = !posicoesIguais(anterior, leitura.posicao);

      const novaEtapa = etapaDe(leitura.posicao);
      const proximaMaior: EtapaJornada =
        modo === 'guiado' && novaEtapa > maiorEtapaRef.current ? novaEtapa : maiorEtapaRef.current;

      posicaoRef.current = leitura.posicao;
      maiorEtapaRef.current = proximaMaior;

      setPosicao(leitura.posicao);
      setMaiorEtapaVisitada(proximaMaior);
      setAvisoUrl(leitura.aviso);

      if (mudou) {
        const proximaVisita = idVisitaRef.current + 1;
        idVisitaRef.current = proximaVisita;
        visorAbertoRef.current = false;
        sensibilidadesAbertoRef.current = false;
        setIdVisita(proximaVisita);
        setVisorAberto(null);
        setSensibilidadesAbertoNaVisita(null);
      }

      if (leitura.aviso !== null) {
        setAnuncioPasso('');
        const buscaCanonica = escreverUrlJornada(leitura.posicao);
        if (window.location.search !== buscaCanonica) {
          window.history.replaceState(
            null,
            '',
            `${buscaCanonica}${window.location.hash}`,
          );
        }
        return;
      }

      if (mudou) {
        setAnuncioPasso(montarAnuncioPasso(leitura.posicao));
      }
    };

    window.addEventListener('popstate', aoPopState);
    return () => {
      window.removeEventListener('popstate', aoPopState);
    };
  }, [modo]);

  // Atalhos de teclado no documento com as exclusões do contrato.
  useEffect(() => {
    const aoKeyDown = (evento: KeyboardEvent): void => {
      if (
        visorAbertoRef.current ||
        sensibilidadesAbertoRef.current ||
        alvoExcluidoDeAtalho(evento.target)
      ) {
        return;
      }
      const acao = acaoDaTecla(evento);
      if (acao === null) {
        return;
      }
      if (acao.tipo === 'avancar') {
        if (posicaoRef.current.tela === 'conclusao') {
          return;
        }
        evento.preventDefault();
        avancar();
        return;
      }
      if (acao.tipo === 'recuar') {
        if (posicaoRef.current.tela === 'inicio') {
          return;
        }
        evento.preventDefault();
        voltar();
        return;
      }
      if (acao.tipo === 'reiniciar') {
        evento.preventDefault();
        reiniciar();
      }
    };

    document.addEventListener('keydown', aoKeyDown);
    return () => {
      document.removeEventListener('keydown', aoKeyDown);
    };
  }, [avancar, voltar, reiniciar]);

  const etapa = etapaDe(posicao);
  const tituloEtapa = textos.jornada.etapas[etapa].titulo;
  const falaAtual = obterFala(posicao);
  const destaquePalco = DESTAQUE_POR_ETAPA[etapa];
  const assuntosVisiveis = ASSUNTOS_POR_ETAPA[etapa];

  const eventoAtual =
    posicao.tela === 'evento' ? obterEvento(posicao.replay.evento) : null;
  const projecao =
    posicao.tela === 'evento' || posicao.tela === 'conclusao'
      ? projecaoDoCursor(posicao.replay)
      : null;
  const indiceEvento =
    eventoAtual !== null ? (indicesPorEvento.get(eventoAtual.id) ?? 0) : 0;
  const totalEventos = ordemEventos.length;
  const passoChave: PassoFala =
    posicao.tela === 'evento'
      ? (posicao.replay.evento as EventoId)
      : posicao.tela;

  const evidenciasPasso = montarEvidenciasPasso(
    posicao.tela,
    eventoAtual,
    projecao,
  );
  const documentoVisor =
    visorAberto !== null &&
    visorAberto.visita === idVisita &&
    ((posicao.tela === 'evento' &&
      projecao !== null &&
      projecao.available_documents.includes(visorAberto.documentoId)) ||
      (posicao.tela === 'conta' &&
        visorAberto.documentoId === ID_DOCUMENTO_CONTA))
      ? (evidenciasPasso.find((doc) => doc.id === visorAberto.documentoId) ??
        null)
      : null;
  const chaveVisor = visorAberto?.chave ?? 0;
  const sensibilidadesAberto =
    posicao.tela === 'conta' && sensibilidadesAbertoNaVisita === idVisita;

  useEffect(() => {
    visorAbertoRef.current = documentoVisor !== null;
  }, [documentoVisor]);

  useEffect(() => {
    sensibilidadesAbertoRef.current = sensibilidadesAberto;
  }, [sensibilidadesAberto]);

  return {
    tela: posicao.tela,
    etapa,
    maiorEtapaVisitada,
    tituloEtapa,
    falaAtual,
    destaquePalco,
    assuntosVisiveis,
    projecao,
    eventoAtual,
    descricaoEvento:
      eventoAtual !== null ? obterDescricaoEvento(eventoAtual.id) : '',
    atorEvento: eventoAtual !== null ? obterNomeAtor(eventoAtual.ator) : '',
    indiceEvento,
    totalEventos,
    passoChave,
    idVisita,
    avisoUrl,
    anuncioPasso,
    versaoCenario,
    evidenciasPasso,
    documentoVisor,
    chaveVisor,
    sensibilidadesAberto,
    avancar,
    voltar,
    reiniciar,
    irParaEtapa,
    irParaEvento,
    abrirDocumentoVisor,
    fecharDocumentoVisor,
    abrirSensibilidades,
    fecharSensibilidades,
  };
}
