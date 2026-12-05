import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronsUpDown, FileWarning } from 'lucide-react';
import Palco from '../cena/Palco';
import { roteiroVisual } from '../cena/roteiroVisual';
import { economiaDoCaso } from '../dominio/economia';
import { textos } from '../textos/idioma';
import Cabecalho from '../ui/Cabecalho';
import CartaoAcordo from '../ui/CartaoAcordo';
import CartoesAssunto from '../ui/CartoesAssunto';
import ContaProprietario from '../ui/ContaProprietario';
import ControlesHistoria from '../ui/ControlesHistoria';
import EvidenciasPasso from '../ui/EvidenciasPasso';
import { formatarInstante } from '../ui/formatos';
import GuiaAnalista from '../ui/GuiaAnalista';
import ProgressoJornada from '../ui/ProgressoJornada';
import SensibilidadesDialogo from '../ui/SensibilidadesDialogo';
import { useRegiaoRolavel } from '../ui/useRegiaoRolavel';
import VisorDocumento from '../ui/VisorDocumento';
import { useJornada } from './useJornada';
import type { AssuntoId } from './useJornada';
import { useModoNavegacao } from '../ui/ModoNavegacao';
import NavegacaoLivre from '../ui/NavegacaoLivre';

const ID_TITULO_ASSUNTO: Readonly<Record<AssuntoId, string>> = {
  agua: 'titulo-agua',
  aporte: 'titulo-aporte',
  garantia: 'titulo-garantia',
  transicao: 'titulo-transicao',
};

const ASSUNTO_POR_TITULO: ReadonlyMap<string, AssuntoId> = new Map(
  (Object.entries(ID_TITULO_ASSUNTO) as [AssuntoId, string][]).map(([assunto, id]) => [id, assunto]),
);

/** Enquadramentos já existentes, usados somente após escolha explícita de assunto. */
const PASSO_CAMERA_POR_ASSUNTO = {
  agua: 'E02',
  aporte: 'E13B',
  garantia: 'E08',
  transicao: 'E14',
} as const;

/** Assunto do cartão da direita que contém o alvo do ponteiro ou do foco. */
function assuntoDoAlvo(alvo: EventTarget | null): AssuntoId | undefined {
  if (!(alvo instanceof Element)) return undefined;
  const cartao = alvo.closest('.cartao-assunto[aria-labelledby]');
  const titulo = cartao?.getAttribute('aria-labelledby');
  return titulo ? ASSUNTO_POR_TITULO.get(titulo) : undefined;
}

export default function Jornada() {
  const { modo } = useModoNavegacao();
  const {
    tela,
    etapa,
    maiorEtapaVisitada,
    tituloEtapa,
    falaAtual,
    destaquePalco,
    assuntosVisiveis,
    projecao,
    eventoAtual,
    descricaoEvento,
    atorEvento,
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
  } = useJornada();

  const [acordoAbertoNaVisita, setAcordoAbertoNaVisita] = useState<
    number | null
  >(null);
  const acionadorAcordoRef = useRef<HTMLButtonElement | null>(null);
  const acordoEstavaAbertoRef = useRef(false);
  const acionadorVisorRef = useRef<HTMLButtonElement | null>(null);
  const visitaVisorAbertoRef = useRef<number | null>(null);
  const acionadorSensibilidadesRef = useRef<HTMLButtonElement | null>(null);
  const visitaSensibilidadesAbertoRef = useRef<number | null>(null);
  const assuntosRegiaoRef = useRef<HTMLDivElement | null>(null);
  const assuntosRolavel = useRegiaoRolavel(assuntosRegiaoRef, passoChave);
  const [exploracao, setExploracao] = useState<{
    readonly visita: number;
    readonly assunto: AssuntoId;
  } | null>(null);
  const [realcePonteiro, setRealcePonteiro] = useState<{
    readonly visita: number;
    readonly assunto: AssuntoId;
  } | null>(null);
  const [realceFoco, setRealceFoco] = useState<{
    readonly visita: number;
    readonly assunto: AssuntoId;
  } | null>(null);
  const assuntoExplorado = exploracao?.visita === idVisita ? exploracao.assunto : undefined;
  const passoCamera = assuntoExplorado !== undefined
    ? PASSO_CAMERA_POR_ASSUNTO[assuntoExplorado]
    : passoChave;
  const visual = roteiroVisual(passoCamera);
  const assuntoContexto = assuntosVisiveis.includes('agua') && destaquePalco === 'um01'
    ? 'agua'
    : assuntosVisiveis.includes('transicao') && tela !== 'conclusao'
      ? 'transicao'
      : assuntosVisiveis.includes('garantia') && passoChave !== 'E13B'
        ? 'garantia'
        : assuntosVisiveis[0];
  const realceAtual = realceFoco?.visita === idVisita
    ? realceFoco.assunto
    : realcePonteiro?.visita === idVisita ? realcePonteiro.assunto : assuntoExplorado;

  const realcarPeloAlvo = useCallback((alvo: EventTarget | null, origem: 'ponteiro' | 'foco') => {
    const assunto = assuntoDoAlvo(alvo);
    const atualizar = origem === 'foco' ? setRealceFoco : setRealcePonteiro;
    atualizar((anterior) => {
      if (assunto === undefined) return anterior === null ? anterior : null;
      if (anterior?.visita === idVisita && anterior.assunto === assunto) return anterior;
      return { visita: idVisita, assunto };
    });
  }, [idVisita]);
  const realcarAssunto = useCallback((assunto: AssuntoId | undefined, origem: 'ponteiro' | 'foco') => {
    const atualizar = origem === 'foco' ? setRealceFoco : setRealcePonteiro;
    atualizar(assunto !== undefined && assuntosVisiveis.includes(assunto)
      ? { visita: idVisita, assunto }
      : null);
  }, [assuntosVisiveis, idVisita]);

  const explorarAssunto = useCallback((assunto: AssuntoId) => {
    if (!assuntosVisiveis.includes(assunto)) return;
    const titulo = document.getElementById(ID_TITULO_ASSUNTO[assunto]);
    if (titulo === null) return;
    setExploracao({ visita: idVisita, assunto });
    titulo.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    titulo.focus({ preventScroll: true });
  }, [assuntosVisiveis, idVisita]);

  const restaurarVisao = useCallback(() => {
    setExploracao(null);
    setRealceFoco(null);
    setRealcePonteiro(null);
    document.getElementById('titulo-mapa-campus')?.focus({ preventScroll: true });
  }, []);

  const explorarAgua = assuntosVisiveis.includes('agua')
    ? () => explorarAssunto('agua')
    : undefined;
  const assuntoAcordo = assuntosVisiveis.find((assunto) => assunto === 'aporte' || assunto === 'garantia');
  const explorarAcordo = assuntoAcordo !== undefined
    ? () => explorarAssunto(assuntoAcordo)
    : undefined;

  const economia = useMemo(
    () => (tela === 'conta' ? economiaDoCaso() : null),
    [tela],
  );

  const abrirAcordo = useCallback(
    (acionador: HTMLButtonElement) => {
      acionadorAcordoRef.current = acionador;
      setAcordoAbertoNaVisita(idVisita);
    },
    [idVisita],
  );

  const alterarAcordoAberto = useCallback(
    (proximoAberto: boolean) => {
      setAcordoAbertoNaVisita(proximoAberto ? idVisita : null);
    },
    [idVisita],
  );

  const abrirEvidencia = useCallback(
    (documentoId: string, acionador: HTMLButtonElement) => {
      acionadorVisorRef.current = acionador;
      abrirDocumentoVisor(documentoId);
    },
    [abrirDocumentoVisor],
  );

  const aoAbrirSensibilidades = useCallback(
    (acionador: HTMLButtonElement) => {
      acionadorSensibilidadesRef.current = acionador;
      abrirSensibilidades();
    },
    [abrirSensibilidades],
  );

  const dialogoAcordoAberto =
    tela === 'inicio' && acordoAbertoNaVisita === idVisita;
  const dialogoVisorAberto = documentoVisor !== null;

  // Garante retorno do foco ao botão "Ler o acordo" ao fechar o diálogo D01 na etapa 1.
  useEffect(() => {
    const estavaAberto = acordoEstavaAbertoRef.current;
    acordoEstavaAbertoRef.current = dialogoAcordoAberto;

    if (estavaAberto && !dialogoAcordoAberto && tela === 'inicio') {
      const alvo = acionadorAcordoRef.current;
      if (alvo !== null && alvo.isConnected) {
        alvo.focus();
        queueMicrotask(() => {
          if (alvo.isConnected && document.activeElement !== alvo) {
            alvo.focus();
          }
        });
      }
    }
  }, [dialogoAcordoAberto, tela]);

  // Garante retorno do foco ao botão que abriu o visor ao fechar no mesmo passo.
  useEffect(() => {
    const visitaAnterior = visitaVisorAbertoRef.current;
    visitaVisorAbertoRef.current = dialogoVisorAberto ? idVisita : null;

    if (visitaAnterior === idVisita && !dialogoVisorAberto) {
      const alvo = acionadorVisorRef.current;
      if (alvo !== null && alvo.isConnected) {
        alvo.focus();
        queueMicrotask(() => {
          if (alvo.isConnected && document.activeElement !== alvo) {
            alvo.focus();
          }
        });
      }
    }
  }, [dialogoVisorAberto, idVisita]);

  // Garante retorno do foco ao botão "Ver sensibilidades" ao fechar o diálogo na etapa 7.
  useEffect(() => {
    const visitaAnterior = visitaSensibilidadesAbertoRef.current;
    visitaSensibilidadesAbertoRef.current = sensibilidadesAberto
      ? idVisita
      : null;

    if (visitaAnterior === idVisita && !sensibilidadesAberto && tela === 'conta') {
      const alvo = acionadorSensibilidadesRef.current;
      if (alvo !== null && alvo.isConnected) {
        alvo.focus();
        queueMicrotask(() => {
          if (alvo.isConnected && document.activeElement !== alvo) {
            alvo.focus();
          }
        });
      }
    }
  }, [sensibilidadesAberto, idVisita, tela]);

  // Volta a rolagem interna dos cartões ao topo a cada mudança de passo.
  useEffect(() => {
    if (assuntosRegiaoRef.current !== null) {
      assuntosRegiaoRef.current.scrollTop = 0;
    }
  }, [passoChave]);

  const idsTitulosAssuntos = assuntosVisiveis
    .map((assunto) => ID_TITULO_ASSUNTO[assunto])
    .join(' ');

  const instanteCabecalho =
    tela === 'evento' && eventoAtual !== null && projecao !== null
      ? projecao.as_of
      : null;
  const instanteEvento =
    eventoAtual !== null ? formatarInstante(eventoAtual.conhecidoEm) : null;

  return (
    <>
      <Cabecalho instante={instanteCabecalho} compacto={tela !== 'inicio'} />

      <main id="conteudo" tabIndex={-1} className="jornada-principal">
        <div
          role="status"
          aria-live="polite"
          className={avisoUrl !== null ? 'aviso-url' : 'somente-leitor'}
        >
          {avisoUrl !== null ? (
            <>
              <FileWarning
                aria-hidden="true"
                focusable="false"
                size={18}
                strokeWidth={1.75}
                className="aviso-url-icone"
              />
              <span>{textos.avisosUrl[avisoUrl]}</span>
            </>
          ) : (
            anuncioPasso
          )}
        </div>

        <ProgressoJornada
          etapaAtual={etapa}
          maiorEtapaVisitada={maiorEtapaVisitada}
          onIrParaEtapa={irParaEtapa}
        />

        {modo === 'livre' && <NavegacaoLivre tela={tela} evento={eventoAtual?.id} onEvento={irParaEvento} onEtapa={irParaEtapa} />}

        <div className="jornada-area" data-tela={tela} data-assunto-realce={realceAtual}>
        <div className="jornada-colunas" data-tela={tela}>
          <div className="coluna-cena" data-guia={visual.guia} data-foco={visual.foco}>
            <Palco
              etapa={etapa}
              destaque={destaquePalco}
              passo={passoChave}
              onExplorarAgua={explorarAgua}
              onExplorarAcordo={explorarAcordo}
              realce={realceAtual}
              assuntos={assuntosVisiveis}
              assuntoMarcado={assuntoExplorado}
              assuntoContexto={assuntoContexto}
              passoCamera={passoCamera}
              onExplorarAssunto={explorarAssunto}
              onRestaurarVisao={restaurarVisao}
              onRealcarAssunto={realcarAssunto}
            />
            <GuiaAnalista passo={passoChave} fala={falaAtual} />
          </div>

          <div className="coluna-narrativa">
            <h1 className="jornada-titulo">{tituloEtapa}</h1>

            {tela === 'conta' && economia !== null ? (
              <ContaProprietario
                resultado={economia.base}
                evidencias={evidenciasPasso}
                documentoAbertoId={documentoVisor?.id ?? null}
                sensibilidadesAberto={sensibilidadesAberto}
                onAbrirSensibilidades={aoAbrirSensibilidades}
                onAbrirDocumento={abrirEvidencia}
              />
            ) : (
              <>
                {eventoAtual !== null && instanteEvento !== null && (
                  <section
                    className="acontecimento-jornada"
                    aria-labelledby="titulo-acontecimento"
                  >
                    <div className="acontecimento-topo">
                      <h2 id="titulo-acontecimento">
                        {textos.jornada.acontecimentoAtual}
                      </h2>
                      <p className="posicao-evento valor-numerico">
                        <span className="referencia">{eventoAtual.id}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {textos.jornada.posicaoEvento(
                            indiceEvento + 1,
                            totalEventos,
                          )}
                        </span>
                      </p>
                    </div>
                    <p className="meta-acontecimento">
                      <span className="valor-numerico">{instanteEvento}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="ator-acontecimento">{atorEvento}</span>
                    </p>
                    <p className="descricao-acontecimento">{descricaoEvento}</p>
                  </section>
                )}

                <div
                  ref={assuntosRegiaoRef}
                  className="assuntos-regiao"
                  data-rolavel={assuntosRolavel}
                  data-assunto-explorado={assuntoExplorado}
                  data-assunto-realce={realceAtual}
                  role="group"
                  aria-labelledby={idsTitulosAssuntos}
                  tabIndex={assuntosRolavel ? 0 : undefined}
                  onPointerOver={(evento) => realcarPeloAlvo(evento.target, 'ponteiro')}
                  onPointerLeave={() => setRealcePonteiro(null)}
                  onFocus={(evento) => realcarPeloAlvo(evento.target, 'foco')}
                  onBlur={(evento) => realcarPeloAlvo(evento.relatedTarget, 'foco')}
                >
                  <CartoesAssunto
                    assuntos={assuntosVisiveis}
                    projecao={projecao}
                  />

                  {tela === 'evento' &&
                    eventoAtual !== null &&
                    evidenciasPasso.length > 0 && (
                      <EvidenciasPasso
                        passoId={eventoAtual.id}
                        evidencias={evidenciasPasso}
                        documentoAbertoId={documentoVisor?.id ?? null}
                        onAbrirDocumento={abrirEvidencia}
                      />
                    )}
                </div>
              </>
            )}
            <ChevronsUpDown
              className="indicador-rolagem"
              aria-hidden="true"
              focusable="false"
              size={24}
              strokeWidth={1.75}
            />
          </div>
        </div>

        <ControlesHistoria
          tela={tela}
          acordoAberto={dialogoAcordoAberto}
          onAvancar={avancar}
          onVoltar={voltar}
          onReiniciar={reiniciar}
          onAbrirAcordo={abrirAcordo}
        />
        </div>

        {tela === 'inicio' && (
          <CartaoAcordo
            aberto={dialogoAcordoAberto}
            onAlterarAberto={alterarAcordoAberto}
          />
        )}

        {tela === 'conta' && economia !== null && (
          <SensibilidadesDialogo
            aberto={sensibilidadesAberto}
            sensibilidades={economia.sensibilidades}
            onFechar={fecharSensibilidades}
          />
        )}

        {(tela === 'evento' || tela === 'conta') && (
          <VisorDocumento
            documento={documentoVisor}
            chaveAbertura={chaveVisor}
            versaoCenario={versaoCenario}
            onFechar={fecharDocumentoVisor}
          />
        )}
      </main>
    </>
  );
}
