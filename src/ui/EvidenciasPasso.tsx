import { useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { textos } from '../textos/pt-BR';
import { formatarInstante } from './formatos';
import { useRegiaoRolavel } from './useRegiaoRolavel';

export interface EvidenciaPassoItem {
  readonly id: string;
  readonly titulo: string;
  readonly emissor: string;
  readonly disponivelEm: string;
  readonly sha256: string;
  readonly sintetico: boolean;
}

export interface EvidenciasPassoProps {
  readonly passoId: string;
  readonly evidencias: readonly EvidenciaPassoItem[];
  readonly documentoAbertoId: string | null;
  readonly onAbrirDocumento: (
    documentoId: string,
    acionador: HTMLButtonElement,
  ) => void;
}

export default function EvidenciasPasso({
  passoId,
  evidencias,
  documentoAbertoId,
  onAbrirDocumento,
}: EvidenciasPassoProps) {
  const secaoRef = useRef<HTMLElement | null>(null);
  const secaoRolavel = useRegiaoRolavel(
    secaoRef,
    `${passoId}:${evidencias.length}`,
  );

  useEffect(() => {
    if (secaoRef.current !== null) {
      secaoRef.current.scrollTop = 0;
    }
  }, [passoId]);

  if (evidencias.length === 0) {
    return null;
  }

  return (
    <section
      ref={secaoRef}
      className="evidencias-passo"
      aria-labelledby="titulo-evidencias-passo"
      tabIndex={secaoRolavel ? 0 : undefined}
    >
      <h2 id="titulo-evidencias-passo">{textos.evidencias.tituloSecao}</h2>

      <ul className="evidencias-lista">
        {evidencias.map((doc) => {
          const disponibilidade = formatarInstante(doc.disponivelEm);
          const aberto = documentoAbertoId === doc.id;
          const idDescricao = `evidencia-disponivel-${doc.id}`;

          return (
            <li key={doc.id} className="evidencia-item">
              <button
                type="button"
                className="evidencia-botao"
                aria-haspopup="dialog"
                aria-expanded={aberto}
                aria-describedby={idDescricao}
                onClick={(evento) =>
                  onAbrirDocumento(doc.id, evento.currentTarget)
                }
              >
                <FileText
                  aria-hidden="true"
                  focusable="false"
                  size={16}
                  strokeWidth={1.75}
                  className="evidencia-icone"
                />
                <span className="evidencia-botao-texto">
                  <span className="somente-leitor">
                    {textos.evidencias.abrirPrefixo}{' '}
                  </span>
                  <span className="referencia">{doc.id}</span>
                  <span>{' — '}</span>
                  <span className="evidencia-titulo">{doc.titulo}</span>
                </span>
              </button>
              <p
                id={idDescricao}
                className="evidencia-disponibilidade valor-numerico"
              >
                {textos.evidencias.disponivelDesde(disponibilidade)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
