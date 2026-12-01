import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { FileWarning } from 'lucide-react';
import MapaCampus from '../cena/MapaCampus';
import { textos } from '../textos/pt-BR';
import Cabecalho from '../ui/Cabecalho';
import CartaoAcordo from '../ui/CartaoAcordo';
import CartoesAssunto from '../ui/CartoesAssunto';
import ControlesHistoria from '../ui/ControlesHistoria';
import FaixaCapitulos from '../ui/FaixaCapitulos';
import { formatarInstante } from '../ui/formatos';
import { useReplay } from './useReplay';

const MEDIA_DESKTOP = '(min-width: 1024px)';

function lerTelaDesktop(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return true;
  }
  return window.matchMedia(MEDIA_DESKTOP).matches;
}

function assinarTelaDesktop(aoAlterar: () => void): () => void {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return () => undefined;
  }
  const consulta = window.matchMedia(MEDIA_DESKTOP);
  consulta.addEventListener('change', aoAlterar);
  return () => {
    consulta.removeEventListener('change', aoAlterar);
  };
}

function useTelaDesktop(): boolean {
  return useSyncExternalStore(assinarTelaDesktop, lerTelaDesktop, () => true);
}

export default function VisaoGeral() {
  const {
    estado,
    projecao,
    eventoAtual,
    descricaoEvento,
    atorEvento,
    indiceEvento,
    totalEventos,
    capituloAtual,
    ehPrimeiro,
    ehUltimo,
    avisoUrl,
    anuncioEvento,
    avancar,
    recuar,
    reiniciar,
    saltarCapitulo,
    focar,
  } = useReplay();

  const [acordoAberto, setAcordoAberto] = useState(false);
  const acionadorAcordoRef = useRef<HTMLButtonElement | null>(null);
  const acordoEstavaAbertoRef = useRef(false);

  const abrirAcordo = useCallback((acionador: HTMLButtonElement) => {
    acionadorAcordoRef.current = acionador;
    setAcordoAberto(true);
  }, []);

  const alterarAcordoAberto = useCallback((proximoAberto: boolean) => {
    setAcordoAberto(proximoAberto);
  }, []);

  useEffect(() => {
    const estavaAberto = acordoEstavaAbertoRef.current;
    acordoEstavaAbertoRef.current = acordoAberto;

    if (estavaAberto && !acordoAberto) {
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
  }, [acordoAberto]);

  const ehDesktop = useTelaDesktop();
  const instanteAtual = formatarInstante(eventoAtual.conhecidoEm);

  const blocoMapa = (
    <MapaCampus
      key="mapa-campus"
      projecao={projecao}
      focoAtual={estado.foco}
      onFocar={focar}
      onAbrirAcordo={abrirAcordo}
    />
  );

  const blocoCartoes = (
    <div key="coluna-cartoes" className="coluna-cartoes">
      <CartoesAssunto
        projecao={projecao}
        focoAtual={estado.foco}
        onFocar={focar}
      />
    </div>
  );

  return (
    <>
      <Cabecalho instante={projecao.as_of} />

      <main id="conteudo" tabIndex={-1} className="conteudo-principal">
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
            anuncioEvento
          )}
        </div>

        <div className="contexto-visao">
          <div className="contexto-texto">
            <p className="rotulo">{textos.slogan}</p>
            <h1>{textos.visaoGeral.titulo}</h1>
            <p className="introducao">{textos.visaoGeral.introducao}</p>
          </div>
          <p className="posicao-evento valor-numerico">
            <span className="referencia">{eventoAtual.id}</span>
            <span aria-hidden="true"> · </span>
            <span>
              {textos.visaoGeral.posicaoEvento(indiceEvento + 1, totalEventos)}
            </span>
          </p>
        </div>

        <section
          className="painel-historia"
          aria-labelledby="titulo-acontecimento"
        >
          <div className="acontecimento-atual">
            <h2 id="titulo-acontecimento">
              {textos.visaoGeral.acontecimentoAtual}
            </h2>
            <p className="meta-acontecimento">
              <span className="valor-numerico">{instanteAtual}</span>
              <span aria-hidden="true"> · </span>
              <span className="ator-acontecimento">{atorEvento}</span>
            </p>
            <p className="descricao-acontecimento">{descricaoEvento}</p>
          </div>

          <ControlesHistoria
            ehPrimeiro={ehPrimeiro}
            ehUltimo={ehUltimo}
            onAvancar={avancar}
            onVoltar={recuar}
            onReiniciar={reiniciar}
          />
        </section>

        <div className="bloco-principal-visao">
          {ehDesktop ? [blocoMapa, blocoCartoes] : [blocoCartoes, blocoMapa]}
        </div>

        <FaixaCapitulos
          capituloAtual={capituloAtual}
          onSaltarCapitulo={saltarCapitulo}
        />

        <CartaoAcordo
          aberto={acordoAberto}
          onAlterarAberto={alterarAcordoAberto}
          onAbrir={abrirAcordo}
        />
      </main>
    </>
  );
}
