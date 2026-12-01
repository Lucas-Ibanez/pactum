import type { DestaquePalco } from '../telas/useJornada';
import {
  VIEWBOX_ALTURA,
  VIEWBOX_LARGURA,
  caixa,
  coordenadaEmPorcentagem,
  poligonoIso,
  projetarIso,
} from './primitivas';
import type { CaixaIsometrica } from './primitivas';

export interface CampusIsometricoProps {
  readonly destaque: DestaquePalco;
}

type Coordenada3D = readonly [number, number, number];

/** Pontos 3D de ancoragem usados tanto pelas guias do SVG quanto pelos rótulos HTML. */
const ANCORA_ACORDO_BASE_3D: Coordenada3D = [16.8, 5.4, 3.65];
const ANCORA_ACORDO_PINO_3D: Coordenada3D = [15.8, 4.6, 5.2];

const ANCORA_UM01_BASE_3D: Coordenada3D = [14.3, 23.4, 0.4];
const ANCORA_UM01_PINO_3D: Coordenada3D = [14.3, 25.8, 0];

export const POSICAO_PINO_ACORDO = coordenadaEmPorcentagem(
  ANCORA_ACORDO_PINO_3D[0],
  ANCORA_ACORDO_PINO_3D[1],
  ANCORA_ACORDO_PINO_3D[2],
);

export const POSICAO_PINO_UM01 = coordenadaEmPorcentagem(
  ANCORA_UM01_PINO_3D[0],
  ANCORA_UM01_PINO_3D[1],
  ANCORA_UM01_PINO_3D[2],
);

interface BlocoVolumeProps {
  readonly geometria: CaixaIsometrica;
  readonly prefixoClasse: string;
}

function BlocoVolume({ geometria, prefixoClasse }: BlocoVolumeProps) {
  return (
    <g>
      <polygon
        points={geometria.esquerda}
        className={`${prefixoClasse}-esquerda`}
      />
      <polygon
        points={geometria.direita}
        className={`${prefixoClasse}-direita`}
      />
      <polygon points={geometria.topo} className={`${prefixoClasse}-topo`} />
    </g>
  );
}

interface EspecificacaoCasa {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly profundidade: number;
  readonly altura: number;
  readonly alturaTelhado: number;
}

const CASAS_TRAS: readonly EspecificacaoCasa[] = [
  {
    id: 'casa-oeste-1',
    x: 2.8,
    y: 10.4,
    largura: 2.8,
    profundidade: 2.3,
    altura: 1.35,
    alturaTelhado: 0.55,
  },
  {
    id: 'casa-oeste-2',
    x: 2.2,
    y: 15.8,
    largura: 2.9,
    profundidade: 2.3,
    altura: 1.25,
    alturaTelhado: 0.5,
  },
];

const CASAS_LESTE: readonly EspecificacaoCasa[] = [
  {
    id: 'casa-leste-1',
    x: 26.8,
    y: 11.2,
    largura: 2.7,
    profundidade: 2.3,
    altura: 1.3,
    alturaTelhado: 0.5,
  },
];

const CASAS_FRENTE: readonly EspecificacaoCasa[] = [
  {
    id: 'casa-sul-oeste',
    x: 5.8,
    y: 28.4,
    largura: 2.7,
    profundidade: 2.1,
    altura: 1.2,
    alturaTelhado: 0.45,
  },
  {
    id: 'casa-sul-leste',
    x: 23.2,
    y: 28.6,
    largura: 2.8,
    profundidade: 2.1,
    altura: 1.25,
    alturaTelhado: 0.45,
  },
];

interface EspecificacaoArvore {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

const ARVORES_TRAS: readonly EspecificacaoArvore[] = [
  { id: 'arvore-no-1', x: 5.8, y: 4.8 },
  { id: 'arvore-no-2', x: 4.2, y: 7.6 },
  { id: 'arvore-o-1', x: 6.4, y: 14.0 },
  { id: 'arvore-o-2', x: 5.6, y: 19.6 },
  { id: 'arvore-ne-1', x: 26.5, y: 6.4 },
];

const ARVORES_LESTE: readonly EspecificacaoArvore[] = [
  { id: 'arvore-le-1', x: 27.4, y: 16.8 },
];

const ARVORES_FRENTE: readonly EspecificacaoArvore[] = [
  { id: 'arvore-so-1', x: 10.2, y: 28.8 },
  { id: 'arvore-sl-1', x: 20.2, y: 29.0 },
];

function CasaEsquematica({ casa }: { readonly casa: EspecificacaoCasa }) {
  const corpo = caixa(
    casa.x,
    casa.y,
    0,
    casa.largura,
    casa.profundidade,
    casa.altura,
  );
  const telhado = caixa(
    casa.x + 0.2,
    casa.y + 0.2,
    casa.altura,
    casa.largura - 0.4,
    casa.profundidade - 0.4,
    casa.alturaTelhado,
  );
  return (
    <g>
      <BlocoVolume geometria={corpo} prefixoClasse="cena-casa" />
      <BlocoVolume geometria={telhado} prefixoClasse="cena-telhado" />
    </g>
  );
}

function ArvoreEsquematica({ arvore }: { readonly arvore: EspecificacaoArvore }) {
  const tronco = caixa(arvore.x + 0.35, arvore.y + 0.35, 0, 0.35, 0.35, 0.85);
  const copa = caixa(arvore.x, arvore.y, 0.85, 1.05, 1.05, 1.2);
  return (
    <g>
      <BlocoVolume geometria={tronco} prefixoClasse="cena-tronco" />
      <BlocoVolume geometria={copa} prefixoClasse="cena-copa" />
    </g>
  );
}

interface SegmentoCerca {
  readonly id: string;
  readonly inicio: readonly [number, number];
  readonly fim: readonly [number, number];
  readonly postes: number;
}

function CercaSegmento({ segmento }: { readonly segmento: SegmentoCerca }) {
  const [x1, y1] = segmento.inicio;
  const [x2, y2] = segmento.fim;
  const linhaBase = poligonoIso([
    [x1, y1, 0],
    [x2, y2, 0],
  ]);
  const linhaTopo = poligonoIso([
    [x1, y1, 0.7],
    [x2, y2, 0.7],
  ]);

  const postes = Array.from({ length: segmento.postes + 1 }, (_, indice) => {
    const t = indice / segmento.postes;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    const base = projetarIso(px, py, 0);
    const topo = projetarIso(px, py, 0.78);
    return { chave: `${segmento.id}-${indice}`, base, topo };
  });

  return (
    <g>
      <polyline points={linhaBase} className="cena-cerca-linha" />
      <polyline points={linhaTopo} className="cena-cerca-linha" />
      {postes.map((poste) => (
        <line
          key={poste.chave}
          x1={poste.base.x}
          y1={poste.base.y}
          x2={poste.topo.x}
          y2={poste.topo.y}
          className="cena-cerca-poste"
        />
      ))}
    </g>
  );
}

const LINHAS_GRADE_X: readonly number[] = [6, 12, 18, 24, 30];
const LINHAS_GRADE_Y: readonly number[] = [6, 12, 18, 24, 30];

const CERCA_TRAS: readonly SegmentoCerca[] = [
  { id: 'cerca-norte', inicio: [8.5, 2.2], fim: [25.0, 2.2], postes: 6 },
  { id: 'cerca-oeste', inicio: [8.5, 2.2], fim: [8.5, 21.5], postes: 7 },
];

const CERCA_FRENTE: readonly SegmentoCerca[] = [
  { id: 'cerca-leste', inicio: [25.0, 2.2], fim: [25.0, 21.5], postes: 7 },
  { id: 'cerca-sul-esq', inicio: [8.5, 21.5], fim: [16.5, 21.5], postes: 3 },
  { id: 'cerca-sul-dir', inicio: [19.8, 21.5], fim: [25.0, 21.5], postes: 2 },
];

// Geometrias pré-calculadas dos três volumes industriais do campus e do gabinete UM-01.
const VOLUME_1_CORPO = caixa(10.2, 3.8, 0, 6.2, 4.4, 3.5);
const VOLUME_1_TOPO = caixa(11.0, 4.5, 3.5, 4.6, 3.0, 0.45);

const VOLUME_2_CORPO = caixa(17.8, 4.4, 0, 5.4, 5.0, 3.2);
const VOLUME_2_TOPO = caixa(18.5, 5.1, 3.2, 4.0, 3.6, 0.45);

const VOLUME_3_CORPO = caixa(14.0, 11.4, 0, 8.0, 5.2, 2.5);
const VOLUME_3_TOPO = caixa(14.8, 12.1, 2.5, 6.4, 3.8, 0.35);
const VOLUME_3_PORTICO = caixa(15.2, 16.6, 0, 2.6, 0.9, 1.5);

const UM01_BASE = caixa(13.0, 21.7, 0, 2.6, 2.0, 0.3);
const UM01_GABINETE = caixa(13.45, 22.0, 0.3, 1.7, 1.4, 1.75);
const UM01_REGISTRO = caixa(13.9, 23.4, 0, 0.8, 0.6, 0.4);

const TERRENO_EXTERNO = poligonoIso([
  [0.5, 0.5],
  [31.5, 0.5],
  [31.5, 31.5],
  [0.5, 31.5],
]);

const LOTE_CAMPUS = poligonoIso([
  [8.5, 2.2],
  [25.0, 2.2],
  [25.0, 21.5],
  [8.5, 21.5],
]);

const CONTORNO_CAMPUS = poligonoIso([
  [8.0, 1.7, 0.05],
  [25.5, 1.7, 0.05],
  [25.5, 22.0, 0.05],
  [8.0, 22.0, 0.05],
]);

const CONTORNO_ACORDO = poligonoIso([
  [9.6, 3.2, 0.05],
  [23.8, 3.2, 0.05],
  [23.8, 17.6, 0.05],
  [9.6, 17.6, 0.05],
]);

const CONTORNO_UM01 = poligonoIso([
  [12.3, 21.1, 0.05],
  [16.3, 21.1, 0.05],
  [16.3, 24.4, 0.05],
  [12.3, 24.4, 0.05],
]);

const PATIO_INTERNO = poligonoIso([
  [10.0, 8.6],
  [23.2, 8.6],
  [23.2, 10.6],
  [10.0, 10.6],
]);

const CAMINHO_ACESSO_INTERNO = poligonoIso([
  [16.5, 16.6],
  [19.8, 16.6],
  [19.8, 21.5],
  [16.5, 21.5],
]);

const CALCADA_VIA = poligonoIso([
  [2.0, 23.6],
  [30.0, 23.6],
  [30.0, 27.9],
  [2.0, 27.9],
]);

const VIA_PRINCIPAL = poligonoIso([
  [2.0, 24.2],
  [30.0, 24.2],
  [30.0, 27.4],
  [2.0, 27.4],
]);

const RAMAL_ACESSO = poligonoIso([
  [16.5, 21.5],
  [19.8, 21.5],
  [19.8, 24.2],
  [16.5, 24.2],
]);

const FAIXA_CENTRAL_VIA = poligonoIso([
  [2.8, 25.8],
  [29.2, 25.8],
]);

const REDE_AGUA_VIA = poligonoIso([
  [2.4, 24.0, 0.05],
  [14.3, 24.0, 0.05],
  [14.3, 22.8, 0.05],
]);

const REDE_AGUA_CAMPUS = poligonoIso([
  [14.3, 21.7, 0.05],
  [14.3, 16.6, 0.05],
]);

const GUIA_ACORDO_INICIO = projetarIso(
  ANCORA_ACORDO_BASE_3D[0],
  ANCORA_ACORDO_BASE_3D[1],
  ANCORA_ACORDO_BASE_3D[2],
);
const GUIA_ACORDO_FIM = projetarIso(
  ANCORA_ACORDO_PINO_3D[0],
  ANCORA_ACORDO_PINO_3D[1],
  ANCORA_ACORDO_PINO_3D[2],
);

const GUIA_UM01_INICIO = projetarIso(
  ANCORA_UM01_BASE_3D[0],
  ANCORA_UM01_BASE_3D[1],
  ANCORA_UM01_BASE_3D[2],
);
const GUIA_UM01_FIM = projetarIso(
  ANCORA_UM01_PINO_3D[0],
  ANCORA_UM01_PINO_3D[1],
  ANCORA_UM01_PINO_3D[2],
);

export default function CampusIsometrico({ destaque }: CampusIsometricoProps) {
  const um01EmDestaque = destaque === 'um01';
  const acordoEmDestaque = destaque === 'acordo';
  const campusEmDestaque = destaque === 'campus';

  return (
    <svg
      className="cena-svg"
      viewBox={`0 0 ${VIEWBOX_LARGURA} ${VIEWBOX_ALTURA}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x={0}
        y={0}
        width={VIEWBOX_LARGURA}
        height={VIEWBOX_ALTURA}
        className="cena-fundo"
      />

      {/* Base do terreno e grade técnica de referência */}
      <polygon points={TERRENO_EXTERNO} className="cena-terreno" />
      <g className="cena-grade">
        {LINHAS_GRADE_X.map((x) => {
          const inicio = projetarIso(x, 0.5);
          const fim = projetarIso(x, 31.5);
          return (
            <line
              key={`gx-${x}`}
              x1={inicio.x}
              y1={inicio.y}
              x2={fim.x}
              y2={fim.y}
            />
          );
        })}
        {LINHAS_GRADE_Y.map((y) => {
          const inicio = projetarIso(0.5, y);
          const fim = projetarIso(31.5, y);
          return (
            <line
              key={`gy-${y}`}
              x1={inicio.x}
              y1={inicio.y}
              x2={fim.x}
              y2={fim.y}
            />
          );
        })}
      </g>

      {/* Lote do campus e pátios internos */}
      <polygon points={LOTE_CAMPUS} className="cena-lote" />
      <polygon points={PATIO_INTERNO} className="cena-patio" />
      <polygon points={CAMINHO_ACESSO_INTERNO} className="cena-patio" />

      {/* Contorno de destaque do campus ou do acordo no plano do terreno */}
      {campusEmDestaque && (
        <polygon points={CONTORNO_CAMPUS} className="cena-contorno-destaque" />
      )}
      {acordoEmDestaque && (
        <polygon points={CONTORNO_ACORDO} className="cena-contorno-destaque" />
      )}

      {/* Via de acesso e ligação à rede pública de água */}
      <polygon points={CALCADA_VIA} className="cena-calcada" />
      <polygon points={VIA_PRINCIPAL} className="cena-via" />
      <polygon points={RAMAL_ACESSO} className="cena-via" />
      <polyline points={FAIXA_CENTRAL_VIA} className="cena-via-faixa" />

      <polyline points={REDE_AGUA_CAMPUS} className="cena-rede-agua-base" />
      <polyline points={REDE_AGUA_CAMPUS} className="cena-rede-agua" />
      <polyline points={REDE_AGUA_VIA} className="cena-rede-agua-base" />
      <polyline points={REDE_AGUA_VIA} className="cena-rede-agua" />

      {/* Contexto residencial e arbóreo traseiro */}
      {ARVORES_TRAS.map((arvore) => (
        <ArvoreEsquematica key={arvore.id} arvore={arvore} />
      ))}
      {CASAS_TRAS.map((casa) => (
        <CasaEsquematica key={casa.id} casa={casa} />
      ))}

      {/* Cerca traseira do perímetro do campus */}
      {CERCA_TRAS.map((segmento) => (
        <CercaSegmento key={segmento.id} segmento={segmento} />
      ))}

      {/* Três volumes do campus */}
      <g
        className={
          acordoEmDestaque ? 'cena-volumes-grupo ativo' : 'cena-volumes-grupo'
        }
      >
        <BlocoVolume geometria={VOLUME_1_CORPO} prefixoClasse="cena-volume" />
        <BlocoVolume geometria={VOLUME_1_TOPO} prefixoClasse="cena-cobertura" />

        <BlocoVolume geometria={VOLUME_2_CORPO} prefixoClasse="cena-volume" />
        <BlocoVolume geometria={VOLUME_2_TOPO} prefixoClasse="cena-cobertura" />

        <BlocoVolume geometria={VOLUME_3_CORPO} prefixoClasse="cena-volume" />
        <BlocoVolume geometria={VOLUME_3_TOPO} prefixoClasse="cena-cobertura" />
        <BlocoVolume
          geometria={VOLUME_3_PORTICO}
          prefixoClasse="cena-cobertura"
        />
      </g>

      {/* Cerca frontal com abertura no portão de acesso */}
      {CERCA_FRENTE.map((segmento) => (
        <CercaSegmento key={segmento.id} segmento={segmento} />
      ))}

      {/* Contexto leste */}
      {CASAS_LESTE.map((casa) => (
        <CasaEsquematica key={casa.id} casa={casa} />
      ))}
      {ARVORES_LESTE.map((arvore) => (
        <ArvoreEsquematica key={arvore.id} arvore={arvore} />
      ))}

      {/* Contorno e gabinete do medidor UM-01 junto ao acesso, ligado à rede pela via */}
      {um01EmDestaque && (
        <polygon points={CONTORNO_UM01} className="cena-contorno-destaque" />
      )}
      <g className={um01EmDestaque ? 'cena-um01-grupo ativo' : 'cena-um01-grupo'}>
        <BlocoVolume geometria={UM01_BASE} prefixoClasse="cena-um01-base" />
        <BlocoVolume geometria={UM01_GABINETE} prefixoClasse="cena-um01" />
        <BlocoVolume geometria={UM01_REGISTRO} prefixoClasse="cena-um01-base" />
      </g>

      {/* Contexto residencial e arbóreo do outro lado da via */}
      {CASAS_FRENTE.map((casa) => (
        <CasaEsquematica key={casa.id} casa={casa} />
      ))}
      {ARVORES_FRENTE.map((arvore) => (
        <ArvoreEsquematica key={arvore.id} arvore={arvore} />
      ))}

      {/* Guia do destaque ativo ligando o ponto ao rótulo HTML */}
      {acordoEmDestaque && (
        <g>
          <line
            x1={GUIA_ACORDO_INICIO.x}
            y1={GUIA_ACORDO_INICIO.y}
            x2={GUIA_ACORDO_FIM.x}
            y2={GUIA_ACORDO_FIM.y}
            className="cena-guia-pino cena-guia-pino-ativo"
          />
          <circle
            cx={GUIA_ACORDO_INICIO.x}
            cy={GUIA_ACORDO_INICIO.y}
            r={4.5}
            className="cena-ponto-ancora cena-ponto-ancora-ativo"
          />
        </g>
      )}

      {um01EmDestaque && (
        <g>
          <line
            x1={GUIA_UM01_INICIO.x}
            y1={GUIA_UM01_INICIO.y}
            x2={GUIA_UM01_FIM.x}
            y2={GUIA_UM01_FIM.y}
            className="cena-guia-pino cena-guia-pino-ativo"
          />
          <circle
            cx={GUIA_UM01_INICIO.x}
            cy={GUIA_UM01_INICIO.y}
            r={4.5}
            className="cena-ponto-ancora cena-ponto-ancora-ativo"
          />
        </g>
      )}
    </svg>
  );
}
