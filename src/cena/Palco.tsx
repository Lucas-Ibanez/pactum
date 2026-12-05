import type { CSSProperties } from 'react';
import { ArrowUpRight, Building2, Droplets, Landmark, Shield, Maximize2 } from 'lucide-react';
import type { AssuntoId, DestaquePalco } from '../telas/useJornada';
import { textos } from '../textos/idioma';
import type { EtapaJornada } from '../textos/pt-BR';
import type { PassoAnalista } from '../ui/posesAnalista';
import CampusIsometrico, {
  POSICAO_PINO_ACORDO,
  POSICAO_PINO_UM01,
} from './CampusIsometrico';
import { roteiroVisual } from './roteiroVisual';
import { CENTRO_BANCO_3D, CENTRO_CAMPUS_3D, CENTRO_FUNDACAO_3D, MEDIDOR_3D } from './mundo';
import { coordenadaEmPorcentagem } from './primitivas';

const VINCULOS = {
  agua: { get titulo() { return textos.cartoes.agua.titulo; }, id: 'titulo-agua', Icone: Droplets, posicao: coordenadaEmPorcentagem(...MEDIDOR_3D) },
  aporte: { get titulo() { return textos.cartoes.aporte.titulo; }, id: 'titulo-aporte', Icone: Landmark, posicao: coordenadaEmPorcentagem(...CENTRO_FUNDACAO_3D) },
  garantia: { get titulo() { return textos.cartoes.garantia.titulo; }, id: 'titulo-garantia', Icone: Shield, posicao: coordenadaEmPorcentagem(...CENTRO_BANCO_3D) },
  transicao: { get titulo() { return textos.cartoes.continuidade.titulo; }, id: 'titulo-transicao', Icone: Building2, posicao: coordenadaEmPorcentagem(...CENTRO_CAMPUS_3D) },
} as const;

export interface PalcoProps {
  readonly etapa: EtapaJornada;
  readonly destaque: DestaquePalco;
  readonly passo: PassoAnalista;
  readonly onExplorarAgua?: () => void;
  readonly onExplorarAcordo?: () => void;
  /** Assunto em leitura na direita; realça a parte correspondente da cena. */
  readonly realce?: AssuntoId;
  readonly assuntos: readonly AssuntoId[];
  readonly assuntoMarcado?: AssuntoId;
  readonly assuntoContexto?: AssuntoId;
  readonly passoCamera?: PassoAnalista;
  readonly onExplorarAssunto: (assunto: AssuntoId) => void;
  readonly onRestaurarVisao: () => void;
  readonly onRealcarAssunto: (assunto: AssuntoId | undefined, origem: 'ponteiro' | 'foco') => void;
}

export default function Palco({
  etapa,
  destaque,
  passo,
  onExplorarAgua,
  onExplorarAcordo,
  realce,
  assuntos,
  assuntoMarcado,
  assuntoContexto,
  passoCamera,
  onExplorarAssunto,
  onRestaurarVisao,
  onRealcarAssunto,
}: PalcoProps) {
  const roteiro = roteiroVisual(passoCamera ?? passo);
  const vinculo = assuntoMarcado !== undefined && assuntos.includes(assuntoMarcado)
    ? VINCULOS[assuntoMarcado]
    : undefined;
  const exibirRotuloDestaque = etapa >= 2 && etapa <= 5 && assuntoMarcado === undefined;
  const exibirRotuloUm01 = exibirRotuloDestaque && destaque === 'um01';
  const exibirRotuloAcordo = exibirRotuloDestaque && destaque === 'acordo';

  return (
    <section
      className="palco-campus"
      aria-labelledby="titulo-mapa-campus"
      data-destaque={destaque}
      data-camera={roteiro.foco}
      data-assunto-ativo={realce ?? assuntoMarcado ?? assuntoContexto}
    >
      <div className="palco-cabecalho">
        <h2 id="titulo-mapa-campus" tabIndex={-1}>{textos.campusCena.titulo}</h2>
        <p className="mapa-legenda">{textos.campusCena.legenda}</p>
      </div>

      {assuntos.length > 0 && (
        <div className="palco-conexoes">
          {assuntos.map((assunto) => {
            const { titulo, id, Icone } = VINCULOS[assunto];
            return (
              <button
                key={assunto}
                type="button"
                className="palco-conexao"
                data-assunto={assunto}
                data-ativo={(realce ?? assuntoMarcado ?? assuntoContexto) === assunto}
                aria-controls={id}
                onClick={() => onExplorarAssunto(assunto)}
                onPointerEnter={() => onRealcarAssunto(assunto, 'ponteiro')}
                onPointerLeave={() => onRealcarAssunto(undefined, 'ponteiro')}
                onFocus={() => onRealcarAssunto(assunto, 'foco')}
                onBlur={() => onRealcarAssunto(undefined, 'foco')}
              >
                <Icone aria-hidden="true" focusable="false" size={16} strokeWidth={1.75} />
                <span>{titulo}</span>
                <ArrowUpRight aria-hidden="true" focusable="false" size={14} strokeWidth={1.75} />
              </button>
            );
          })}
          {assuntoMarcado !== undefined && (
            <button type="button" className="palco-conexao palco-visao-geral" onClick={onRestaurarVisao}>
              <Maximize2 size={16} aria-hidden="true" />
              <span>{textos.campusCena.visaoGeral}</span>
            </button>
          )}
        </div>
      )}

      <div className="palco-quadro">
        <div
          className="cena-palco"
          data-destaque={destaque}
        >
          <div
            className="cena-camera"
            data-camera={roteiro.foco}
            data-passo={passo}
            style={{
              '--camera-zoom': roteiro.zoom,
              '--camera-x': `${roteiro.x}%`,
              '--camera-y': `${roteiro.y}%`,
            } as CSSProperties}
          >
          <CampusIsometrico destaque={destaque} passo={passo} realce={realce} />

          {vinculo !== undefined && assuntoMarcado !== undefined && (
            <button
              type="button"
              className="palco-vinculo"
              data-assunto={assuntoMarcado}
              data-ativo={realce === assuntoMarcado}
              aria-controls={vinculo.id}
              style={{ left: vinculo.posicao.left, top: vinculo.posicao.top }}
              onClick={() => onExplorarAssunto(assuntoMarcado)}
              onPointerEnter={() => onRealcarAssunto(assuntoMarcado, 'ponteiro')}
              onPointerLeave={() => onRealcarAssunto(undefined, 'ponteiro')}
              onFocus={() => onRealcarAssunto(assuntoMarcado, 'foco')}
              onBlur={() => onRealcarAssunto(undefined, 'foco')}
            >
              <vinculo.Icone aria-hidden="true" focusable="false" size={16} strokeWidth={1.75} />
              <span>{vinculo.titulo}</span>
              <ArrowUpRight aria-hidden="true" focusable="false" size={14} strokeWidth={1.75} />
            </button>
          )}

          {exibirRotuloUm01 && (
            <button
              type="button"
              className="rotulo-palco rotulo-palco-um01"
              data-destaque="um01"
              onClick={onExplorarAgua}
              style={{
                left: POSICAO_PINO_UM01.left,
                top: POSICAO_PINO_UM01.top,
              }}
            >
              <span className="rotulo-palco-codigo">
                {textos.campusCena.rotuloUm01}
              </span>
            </button>
          )}

          {exibirRotuloAcordo && (
            <button
              type="button"
              className="rotulo-palco rotulo-palco-acordo"
              data-destaque="acordo"
              onClick={onExplorarAcordo}
              style={{
                left: POSICAO_PINO_ACORDO.left,
                top: POSICAO_PINO_ACORDO.top,
              }}
            >
              <span>{textos.campusCena.rotuloAcordo}</span>
            </button>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
