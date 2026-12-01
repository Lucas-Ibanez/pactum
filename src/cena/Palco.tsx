import type { DestaquePalco } from '../telas/useJornada';
import { textos } from '../textos/pt-BR';
import type { EtapaJornada } from '../textos/pt-BR';
import CampusIsometrico, {
  POSICAO_PINO_ACORDO,
  POSICAO_PINO_UM01,
} from './CampusIsometrico';
import { VIEWBOX_ALTURA, VIEWBOX_LARGURA } from './primitivas';

export interface PalcoProps {
  readonly etapa: EtapaJornada;
  readonly destaque: DestaquePalco;
}

export default function Palco({ etapa, destaque }: PalcoProps) {
  const exibirRotuloDestaque = etapa >= 2 && etapa <= 5;
  const exibirRotuloUm01 = exibirRotuloDestaque && destaque === 'um01';
  const exibirRotuloAcordo = exibirRotuloDestaque && destaque === 'acordo';

  return (
    <section
      className="palco-campus"
      aria-labelledby="titulo-mapa-campus"
      data-destaque={destaque}
    >
      <div className="palco-cabecalho">
        <h2 id="titulo-mapa-campus">{textos.campusCena.titulo}</h2>
        <p className="mapa-legenda">{textos.campusCena.legenda}</p>
      </div>

      <div className="palco-quadro">
        <div
          className="cena-palco"
          data-destaque={destaque}
          style={{ aspectRatio: `${VIEWBOX_LARGURA} / ${VIEWBOX_ALTURA}` }}
        >
          <CampusIsometrico destaque={destaque} />

          {exibirRotuloUm01 && (
            <div
              className="rotulo-palco rotulo-palco-um01"
              data-destaque="um01"
              style={{
                left: POSICAO_PINO_UM01.left,
                top: POSICAO_PINO_UM01.top,
              }}
            >
              <span className="rotulo-palco-codigo">
                {textos.campusCena.rotuloUm01}
              </span>
            </div>
          )}

          {exibirRotuloAcordo && (
            <div
              className="rotulo-palco rotulo-palco-acordo"
              data-destaque="acordo"
              style={{
                left: POSICAO_PINO_ACORDO.left,
                top: POSICAO_PINO_ACORDO.top,
              }}
            >
              <span>{textos.campusCena.rotuloAcordo}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
