import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ordemEventos } from '../dominio/projetar';
import type { ProjecaoCaso } from '../dominio/projetar';
import type { AtorId, Evento } from '../dominio/tipos';
import { pacote } from '../gerado/pacote';
import {
  acaoDaTecla,
  capituloDe,
  escreverUrl,
  lerUrl,
  projecaoDoCursor,
  reduzirNavegacao,
} from '../replay/navegacao';
import type {
  AcaoNavegacao,
  AvisoUrl,
  Capitulo,
  EstadoNavegacao,
  Foco,
} from '../replay/navegacao';
import { textos } from '../textos/pt-BR';
import { formatarInstante } from '../ui/formatos';

const eventosPorId: ReadonlyMap<string, Evento> = new Map(
  pacote.eventos.map((evento) => [evento.id, evento]),
);

const indicesPorEvento: ReadonlyMap<string, number> = new Map(
  ordemEventos.map((id, indice) => [id, indice]),
);

type AcaoInterna =
  | AcaoNavegacao
  | { readonly tipo: '__sincronizar'; readonly estado: EstadoNavegacao };

function redutorReplay(
  estado: EstadoNavegacao,
  acao: AcaoInterna,
): EstadoNavegacao {
  if (acao.tipo === '__sincronizar') {
    const comEvento = reduzirNavegacao(estado, {
      tipo: 'irPara',
      evento: acao.estado.evento,
    });
    return reduzirNavegacao(comEvento, {
      tipo: 'focar',
      foco: acao.estado.foco,
    });
  }
  return reduzirNavegacao(estado, acao);
}

function obterEvento(id: string): Evento {
  const encontrado = eventosPorId.get(id);
  if (encontrado === undefined) {
    throw new Error(`Evento ausente no pacote: ${id}`);
  }
  return encontrado;
}

export function obterDescricaoEvento(id: string): string {
  const descricoes: Readonly<Record<string, string>> = textos.eventos;
  return descricoes[id] ?? '';
}

export function obterNomeAtor(ator: string): string {
  const nomes: Readonly<Record<string, string>> = textos.atores;
  const conhecido = nomes[ator as AtorId];
  if (conhecido !== undefined) {
    return conhecido;
  }
  const atoresPacote: Readonly<Record<string, string>> = pacote.atores;
  return atoresPacote[ator] ?? ator;
}

function montarAnuncioEvento(eventoId: string): string {
  const evento = obterEvento(eventoId);
  const instante = formatarInstante(evento.conhecidoEm);
  const descricao = obterDescricaoEvento(evento.id);
  return textos.visaoGeral.anuncioEvento(instante, descricao);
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

export interface ResultadoReplay {
  readonly estado: EstadoNavegacao;
  readonly projecao: ProjecaoCaso;
  readonly eventoAtual: Evento;
  readonly descricaoEvento: string;
  readonly atorEvento: string;
  readonly indiceEvento: number;
  readonly totalEventos: number;
  readonly capituloAtual: Capitulo;
  readonly ehPrimeiro: boolean;
  readonly ehUltimo: boolean;
  readonly avisoUrl: AvisoUrl | null;
  readonly anuncioEvento: string;
  readonly avancar: () => void;
  readonly recuar: () => void;
  readonly reiniciar: () => void;
  readonly saltarCapitulo: (capitulo: Capitulo) => void;
  readonly focar: (foco: Foco | null) => void;
}

export function useReplay(): ResultadoReplay {
  const [estado, dispatch] = useReducer(
    redutorReplay,
    undefined,
    () => lerUrl(window.location.search).estado,
  );
  const [avisoUrl, setAvisoUrl] = useState<AvisoUrl | null>(
    () => lerUrl(window.location.search).aviso,
  );
  const [anuncioEvento, setAnuncioEvento] = useState<string>('');

  const estadoAtualRef = useRef<EstadoNavegacao>(estado);

  useEffect(() => {
    estadoAtualRef.current = estado;
  }, [estado]);

  // Quando a URL inicial gerou aviso, reescreve a barra de endereço com o estado normalizado.
  useEffect(() => {
    if (avisoUrl === null) {
      return;
    }
    const buscaCanonica = escreverUrl(estadoAtualRef.current);
    if (window.location.search !== buscaCanonica) {
      window.history.replaceState(
        null,
        '',
        `${buscaCanonica}${window.location.hash}`,
      );
    }
  }, [avisoUrl]);

  const despachar = useCallback((acao: AcaoNavegacao) => {
    const anterior = estadoAtualRef.current;
    const proximo = reduzirNavegacao(anterior, acao);

    const mudouEvento = proximo.evento !== anterior.evento;
    const mudouFoco = proximo.foco !== anterior.foco;

    if (!mudouEvento && !mudouFoco) {
      return;
    }

    estadoAtualRef.current = proximo;
    dispatch(acao);
    setAvisoUrl(null);

    const buscaCanonica = escreverUrl(proximo);
    if (mudouEvento) {
      window.history.pushState(null, '', buscaCanonica);
      setAnuncioEvento(montarAnuncioEvento(proximo.evento));
    } else {
      window.history.replaceState(null, '', buscaCanonica);
    }
  }, []);

  // Sincroniza ao usar Voltar/Avançar do navegador.
  useEffect(() => {
    const aoPopState = (): void => {
      const leitura = lerUrl(window.location.search);
      const anterior = estadoAtualRef.current;
      const mudouEvento = leitura.estado.evento !== anterior.evento;

      estadoAtualRef.current = leitura.estado;
      dispatch({ tipo: '__sincronizar', estado: leitura.estado });
      setAvisoUrl(leitura.aviso);

      if (leitura.aviso !== null) {
        setAnuncioEvento('');
        const buscaCanonica = escreverUrl(leitura.estado);
        if (window.location.search !== buscaCanonica) {
          window.history.replaceState(
            null,
            '',
            `${buscaCanonica}${window.location.hash}`,
          );
        }
      }

      if (mudouEvento && leitura.aviso === null) {
        setAnuncioEvento(montarAnuncioEvento(leitura.estado.evento));
      }
    };

    window.addEventListener('popstate', aoPopState);
    return () => {
      window.removeEventListener('popstate', aoPopState);
    };
  }, []);

  // Atalhos de teclado no documento com as exclusões do contrato.
  useEffect(() => {
    const aoKeyDown = (evento: KeyboardEvent): void => {
      if (alvoExcluidoDeAtalho(evento.target)) {
        return;
      }
      const acao = acaoDaTecla(evento);
      if (acao === null) {
        return;
      }
      evento.preventDefault();
      despachar(acao);
    };

    document.addEventListener('keydown', aoKeyDown);
    return () => {
      document.removeEventListener('keydown', aoKeyDown);
    };
  }, [despachar]);

  const avancar = useCallback(() => {
    despachar({ tipo: 'avancar' });
  }, [despachar]);

  const recuar = useCallback(() => {
    despachar({ tipo: 'recuar' });
  }, [despachar]);

  const reiniciar = useCallback(() => {
    despachar({ tipo: 'reiniciar' });
  }, [despachar]);

  const saltarCapitulo = useCallback(
    (capitulo: Capitulo) => {
      despachar({ tipo: 'saltarCapitulo', capitulo });
    },
    [despachar],
  );

  const focar = useCallback(
    (foco: Foco | null) => {
      despachar({ tipo: 'focar', foco });
    },
    [despachar],
  );

  const projecao = projecaoDoCursor(estado);
  const eventoAtual = obterEvento(estado.evento);
  const indiceEvento = indicesPorEvento.get(estado.evento) ?? 0;
  const totalEventos = ordemEventos.length;
  const capituloAtual = capituloDe(estado.evento);

  return {
    estado,
    projecao,
    eventoAtual,
    descricaoEvento: obterDescricaoEvento(eventoAtual.id),
    atorEvento: obterNomeAtor(eventoAtual.ator),
    indiceEvento,
    totalEventos,
    capituloAtual,
    ehPrimeiro: indiceEvento === 0,
    ehUltimo: indiceEvento === totalEventos - 1,
    avisoUrl,
    anuncioEvento,
    avancar,
    recuar,
    reiniciar,
    saltarCapitulo,
    focar,
  };
}
