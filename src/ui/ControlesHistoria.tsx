import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { textos } from '../textos/pt-BR';

export interface ControlesHistoriaProps {
  readonly ehPrimeiro: boolean;
  readonly ehUltimo: boolean;
  readonly onAvancar: () => void;
  readonly onVoltar: () => void;
  readonly onReiniciar: () => void;
}

export default function ControlesHistoria({
  ehPrimeiro,
  ehUltimo,
  onAvancar,
  onVoltar,
  onReiniciar,
}: ControlesHistoriaProps) {
  return (
    <div className="controles-bloco">
      <div
        className="controles-historia"
        role="group"
        aria-label={textos.controles.regiao}
      >
        <button
          type="button"
          className="botao"
          onClick={onAvancar}
          disabled={ehUltimo}
        >
          <span>{textos.controles.avancar}</span>
          <ArrowRight aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          className="botao secundario"
          onClick={onVoltar}
          disabled={ehPrimeiro}
        >
          <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          <span>{textos.controles.voltar}</span>
        </button>

        <button
          type="button"
          className="botao secundario"
          onClick={onReiniciar}
        >
          <RotateCcw aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          <span>{textos.controles.reiniciar}</span>
        </button>
      </div>

      {ehUltimo && (
        <p className="fim-historia">{textos.controles.fimDaHistoria}</p>
      )}
    </div>
  );
}
