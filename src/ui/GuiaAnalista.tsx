import { useEffect, useRef } from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { textos } from '../textos/idioma';
import { obterRetratoAnalista } from './posesAnalista';
import { useRegiaoRolavel } from './useRegiaoRolavel';
import type { PassoAnalista } from './posesAnalista';

const TAMANHO_RETRATO = 112;

export interface GuiaAnalistaProps {
  readonly passo: PassoAnalista;
  readonly fala: string;
}

export default function GuiaAnalista({ passo, fala }: GuiaAnalistaProps) {
  const retrato = obterRetratoAnalista(passo);
  const falaRef = useRef<HTMLDivElement | null>(null);
  const falaRolavel = useRegiaoRolavel(falaRef, passo);

  useEffect(() => {
    if (falaRef.current !== null) falaRef.current.scrollTop = 0;
  }, [passo]);

  return (
    <section
      className="guia-analista"
      aria-labelledby="titulo-guia-analista"
    >
      <div className="guia-apresentacao">
        <img
          key={retrato.pose}
          className="guia-retrato"
          src={retrato.src}
          srcSet={retrato.srcset}
          sizes={`(max-height: 780px) 96px, ${TAMANHO_RETRATO}px`}
          alt={textos.jornada.analista.retratoAlt}
          data-pose={retrato.pose}
          width={TAMANHO_RETRATO}
          height={TAMANHO_RETRATO}
        />
        <div className="guia-identidade">
          <p className="guia-nome">{textos.jornada.analista.nome}</p>
          <h2 id="titulo-guia-analista" className="guia-cargo">
            {textos.jornada.analista.cargo}
          </h2>
        </div>
      </div>

      <div className="guia-balao" data-rolavel={falaRolavel}>
        <div
          ref={falaRef}
          className="guia-conteudo"
          data-rolavel={falaRolavel}
          tabIndex={falaRolavel ? 0 : undefined}
          role="group"
          aria-labelledby="titulo-guia-analista"
        >
          <p className="guia-fala">{fala}</p>
        </div>
        <ChevronsUpDown
          className="guia-rolagem"
          aria-hidden="true"
          focusable="false"
          size={18}
          strokeWidth={1.75}
        />
      </div>
    </section>
  );
}
