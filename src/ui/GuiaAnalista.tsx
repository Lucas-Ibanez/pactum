import { textos } from '../textos/pt-BR';

export interface GuiaAnalistaProps {
  readonly fala: string;
}

export default function GuiaAnalista({ fala }: GuiaAnalistaProps) {
  return (
    <section
      className="guia-analista"
      aria-labelledby="titulo-guia-analista"
    >
      <div className="guia-cabecalho">
        <svg
          className="guia-retrato"
          viewBox="0 0 64 64"
          width={56}
          height={56}
          role="img"
          aria-label={textos.jornada.analista.retratoAlt}
          focusable="false"
        >
          <rect
            x={2}
            y={2}
            width={60}
            height={60}
            rx={14}
            className="guia-retrato-fundo"
          />
          <rect
            x={6}
            y={6}
            width={52}
            height={52}
            rx={10}
            className="guia-retrato-moldura"
          />
          <path d="M 18 21 V 43 H 30" className="guia-retrato-traco" />
          <path d="M 35 43 V 21 L 46 43 V 21" className="guia-retrato-traco" />
        </svg>

        <div className="guia-identidade">
          <p className="guia-nome">{textos.jornada.analista.nome}</p>
          <h2 id="titulo-guia-analista" className="guia-cargo">
            {textos.jornada.analista.cargo}
          </h2>
        </div>
      </div>

      <p className="guia-fala">{fala}</p>
    </section>
  );
}
