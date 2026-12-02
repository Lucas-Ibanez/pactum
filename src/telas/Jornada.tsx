import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileWarning } from 'lucide-react';
import Palco from '../cena/Palco';
import { economiaDoCaso } from '../dominio/economia';
import { textos } from '../textos/pt-BR';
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

const ID_TITULO_ASSUNTO: Readonly<Record<AssuntoId, string>> = {
  agua: 'titulo-agua',
  aporte: 'titulo-aporte',
  garantia: 'titulo-garantia',
  transicao: 'titulo-transicao',
};

export default function Jornada() {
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
      <Cabecalho instante={instanteCabecalho} />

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

        <h1 className="jornada-titulo">{tituloEtapa}</h1>

        <div className="jornada-colunas">
          <Palco etapa={etapa} destaque={destaquePalco} />

          <div className="coluna-narrativa">
            <GuiaAnalista passo={passoChave} fala={falaAtual} />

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
                  role="group"
                  aria-labelledby={idsTitulosAssuntos}
                  tabIndex={assuntosRolavel ? 0 : undefined}
                >
                  <CartoesAssunto
                    assuntos={assuntosVisiveis}
                    projecao={projecao}
                  />
                </div>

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
              </>
            )}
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
