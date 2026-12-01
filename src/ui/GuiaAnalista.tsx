import { textos } from '../textos/pt-BR';
import { obterRetratoAnalista } from './posesAnalista';
import type { PassoAnalista } from './posesAnalista';

const TAMANHO_RETRATO = 112;

export interface GuiaAnalistaProps {
  readonly passo: PassoAnalista;
  readonly fala: string;
}

export default function GuiaAnalista({ passo, fala }: GuiaAnalistaProps) {
  const retrato = obterRetratoAnalista(passo);

  return (
    <section
      className="guia-analista"
      aria-labelledby="titulo-guia-analista"
    >
      <img
        key={retrato.pose}
        className="guia-retrato"
        src={retrato.src}
        srcSet={retrato.srcset}
        sizes={`${TAMANHO_RETRATO}px`}
        alt={textos.jornada.analista.retratoAlt}
        data-pose={retrato.pose}
        width={TAMANHO_RETRATO}
        height={TAMANHO_RETRATO}
      />

      <div className="guia-conteudo">
        <div className="guia-identidade">
          <p className="guia-nome">{textos.jornada.analista.nome}</p>
          <h2 id="titulo-guia-analista" className="guia-cargo">
            {textos.jornada.analista.cargo}
          </h2>
        </div>

        <p className="guia-fala">{fala}</p>
      </div>
    </section>
  );
}
