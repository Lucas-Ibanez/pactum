import { useIdioma } from '../textos/idioma';
import type { EtapaJornada } from '../textos/pt-BR';
import { useModoNavegacao } from './ModoNavegacao';

const ETAPAS: readonly EtapaJornada[] = [1, 2, 3, 4, 5, 6, 7, 8];

export interface ProgressoJornadaProps {
  readonly etapaAtual: EtapaJornada;
  readonly maiorEtapaVisitada: EtapaJornada;
  readonly onIrParaEtapa: (etapa: EtapaJornada) => void;
}

export default function ProgressoJornada({
  etapaAtual,
  maiorEtapaVisitada,
  onIrParaEtapa,
}: ProgressoJornadaProps) {
  const { textos } = useIdioma();
  const { modo } = useModoNavegacao();
  return (
    <nav
      className="progresso-jornada"
      aria-label={textos.jornada.progressoRegiao}
    >
      <ol className="lista-etapas">
        {ETAPAS.map((numero) => {
          const ehAtual = numero === etapaAtual;
          const visitada = numero <= maiorEtapaVisitada;
          const nome = textos.jornada.etapas[numero].nome;

          return (
            <li key={numero} className="item-etapa" data-visitada={visitada} data-atual={ehAtual}>
              {visitada || modo === 'livre' ? (
                <button
                  type="button"
                  className={
                    ehAtual ? 'etapa-botao atual' : visitada ? 'etapa-botao visitada' : 'etapa-botao'
                  }
                  aria-current={ehAtual ? 'step' : undefined}
                  onClick={() => onIrParaEtapa(numero)}
                >
                  <span className="etapa-marcador" aria-hidden="true" />
                  <span className="etapa-nome">{nome}</span>
                </button>
              ) : (
                <span className="etapa-futura">
                  <span className="etapa-marcador" aria-hidden="true" />
                  <span className="etapa-nome">{nome}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
