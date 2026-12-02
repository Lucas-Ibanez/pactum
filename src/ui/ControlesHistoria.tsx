import { ArrowLeft, ArrowRight, FileText, RotateCcw } from 'lucide-react';
import type { TelaJornada } from '../telas/useJornada';
import { textos } from '../textos/pt-BR';

export interface ControlesHistoriaProps {
  readonly tela: TelaJornada;
  readonly acordoAberto: boolean;
  readonly onAvancar: () => void;
  readonly onVoltar: () => void;
  readonly onReiniciar: () => void;
  readonly onAbrirAcordo: (acionador: HTMLButtonElement) => void;
}

export default function ControlesHistoria({
  tela,
  acordoAberto,
  onAvancar,
  onVoltar,
  onReiniciar,
  onAbrirAcordo,
}: ControlesHistoriaProps) {
  return (
    <div
      className="controles-jornada"
      role="group"
      aria-label={textos.controles.regiao}
    >
      {tela === 'inicio' && (
        <>
          <button type="button" className="botao" onClick={onAvancar}>
            <span>{textos.controles.comecarCaso}</span>
            <ArrowRight
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            className="botao secundario"
            aria-haspopup="dialog"
            aria-expanded={acordoAberto}
            onClick={(evento) => onAbrirAcordo(evento.currentTarget)}
          >
            <FileText
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.controles.lerAcordo}</span>
          </button>
        </>
      )}

      {tela === 'evento' && (
        <>
          <button type="button" className="botao" onClick={onAvancar}>
            <span>{textos.controles.avancar}</span>
            <ArrowRight
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            className="botao secundario"
            onClick={onVoltar}
          >
            <ArrowLeft
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.controles.voltar}</span>
          </button>

          <button
            type="button"
            className="botao secundario"
            onClick={onReiniciar}
          >
            <RotateCcw
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.controles.reiniciar}</span>
          </button>
        </>
      )}

      {tela === 'conta' && (
        <>
          <button type="button" className="botao" onClick={onAvancar}>
            <span>{textos.controles.irParaConclusao}</span>
            <ArrowRight
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            className="botao secundario"
            onClick={onVoltar}
          >
            <ArrowLeft
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.controles.voltar}</span>
          </button>

          <button
            type="button"
            className="botao secundario"
            onClick={onReiniciar}
          >
            <RotateCcw
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.controles.reiniciar}</span>
          </button>
        </>
      )}

      {tela === 'conclusao' && (
        <button type="button" className="botao" onClick={onReiniciar}>
          <RotateCcw
            aria-hidden="true"
            focusable="false"
            size={18}
            strokeWidth={1.75}
          />
          <span>{textos.controles.reiniciar}</span>
        </button>
      )}
    </div>
  );
}
