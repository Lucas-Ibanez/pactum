import { useCallback, useEffect, useRef, useState } from 'react';
import { FileWarning } from 'lucide-react';
import Palco from '../cena/Palco';
import { textos } from '../textos/pt-BR';
import Cabecalho from '../ui/Cabecalho';
import CartaoAcordo from '../ui/CartaoAcordo';
import CartoesAssunto from '../ui/CartoesAssunto';
import ControlesHistoria from '../ui/ControlesHistoria';
import { formatarInstante } from '../ui/formatos';
import GuiaAnalista from '../ui/GuiaAnalista';
import ProgressoJornada from '../ui/ProgressoJornada';
import { useJornada } from './useJornada';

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
    avancar,
    voltar,
    reiniciar,
    irParaEtapa,
  } = useJornada();

  const [acordoAbertoNaVisita, setAcordoAbertoNaVisita] = useState<
    number | null
  >(null);
  const acionadorAcordoRef = useRef<HTMLButtonElement | null>(null);
  const acordoEstavaAbertoRef = useRef(false);
  const colunaNarrativaRef = useRef<HTMLDivElement | null>(null);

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

  const dialogoAcordoAberto =
    tela === 'inicio' && acordoAbertoNaVisita === idVisita;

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

  // Volta a rolagem contida da coluna direita ao topo a cada mudança de passo.
  useEffect(() => {
    if (colunaNarrativaRef.current !== null) {
      colunaNarrativaRef.current.scrollTop = 0;
    }
  }, [passoChave]);

  const instanteCabecalho =
    eventoAtual !== null && projecao !== null ? projecao.as_of : null;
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

          <div
            ref={colunaNarrativaRef}
            className="coluna-narrativa"
            role="region"
            aria-label={textos.jornada.colunaNarrativaRegiao}
            tabIndex={0}
          >
            <GuiaAnalista passo={passoChave} fala={falaAtual} />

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

            <CartoesAssunto assuntos={assuntosVisiveis} projecao={projecao} />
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
      </main>
    </>
  );
}
