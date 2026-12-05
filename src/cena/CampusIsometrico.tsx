import type { CSSProperties, ReactElement } from 'react';
import type { AssuntoId, DestaquePalco } from '../telas/useJornada';
import type { PassoAnalista } from '../ui/posesAnalista';
import {
  VIEWBOX_ALTURA,
  VIEWBOX_LARGURA,
  caixa,
  coordenadaEmPorcentagem,
  poligonoIso,
  projetarIso,
} from './primitivas';
import type { CaixaIsometrica, Ponto2D, Ponto3D } from './primitivas';
import {
  ANCORA_ACORDO_BASE_3D,
  ANCORA_ACORDO_PINO_3D,
  ANCORA_UM01_BASE_3D,
  ANCORA_UM01_PINO_3D,
  ARVORES,
  BANCO,
  CASAS,
  CENTRO_BANCO_3D,
  CENTRO_FUNDACAO_3D,
  CENTRO_V3_3D,
  FUNDACAO,
  LOTE_CAMPUS,
  MEDIDOR_3D,
  PERIMETRO,
  POSTES,
  TORRE_AGUA,
  TORRE_TOPO_3D,
  TRAJETO_AGUA,
  UM01,
  VIA_PRINCIPAL_Y,
  VIA_TRANSVERSAL_X,
  VOLUMES_CAMPUS,
} from './mundo';
import type { Arvore, Casa, Coordenada3D, Volume } from './mundo';

export interface CampusIsometricoProps {
  readonly destaque: DestaquePalco;
  readonly passo: PassoAnalista;
  /** Assunto da direita sob o ponteiro ou o foco: realça a parte correspondente da cena. */
  readonly realce?: AssuntoId;
}

export const POSICAO_PINO_ACORDO = coordenadaEmPorcentagem(...ANCORA_ACORDO_PINO_3D);
export const POSICAO_PINO_UM01 = coordenadaEmPorcentagem(...ANCORA_UM01_PINO_3D);

// ---------------------------------------------------------------------------
// Utilitários de desenho

function p(ponto: Coordenada3D): Ponto2D {
  return projetarIso(ponto[0], ponto[1], ponto[2]);
}

function trajeto(pontos: readonly Coordenada3D[]): string {
  return pontos.map((ponto) => {
    const q = p(ponto);
    return `${q.x},${q.y}`;
  }).join(' ');
}

/** Arco em tela entre dois pontos 3D, elevado para ler como ligação entre partes. */
function arco(a: Coordenada3D, b: Coordenada3D, elevacao: number): string {
  const pa = p(a);
  const pb = p(b);
  const cx = (pa.x + pb.x) / 2;
  const cy = Math.min(pa.y, pb.y) - elevacao;
  return `M ${pa.x} ${pa.y} Q ${cx} ${cy} ${pb.x} ${pb.y}`;
}

function face(pontos: readonly Ponto3D[]): string {
  return poligonoIso(pontos);
}

function Bloco({ g, classe }: { readonly g: CaixaIsometrica; readonly classe: string }) {
  return (
    <>
      <polygon points={g.esquerda} className={`${classe} cena-face-esquerda`} />
      <polygon points={g.direita} className={`${classe} cena-face-direita`} />
      <polygon points={g.topo} className={`${classe} cena-face-topo`} />
    </>
  );
}

function sombraVolume(v: { x: number; y: number; largura: number; profundidade: number }, altura: number): string {
  const s = altura * 0.55;
  const k = s * 0.4;
  const { x, y, largura: w, profundidade: d } = v;
  return face([
    [x, y],
    [x + s, y - k],
    [x + w + s, y - k],
    [x + w + s, y + d - k],
    [x + w, y + d],
    [x, y + d],
  ]);
}

// ---------------------------------------------------------------------------
// Objetos do mundo

interface Objeto {
  readonly chave: string;
  readonly profundidade: number;
  readonly elemento: ReactElement;
}

function indiceJanela(a: number, b: number): number {
  return Math.abs(Math.round(a * 5 + b * 3)) % 24;
}

function Janelas({ v, z1, z2 }: { readonly v: Volume; readonly z1: number; readonly z2: number }) {
  const elementos: ReactElement[] = [];
  const { x, y, largura: w, profundidade: d } = v;
  for (let px = x + 0.45; px + 0.55 < x + w - 0.2; px += 0.95) {
    const pontos = face([[px, y + d + 0.01, z1], [px + 0.55, y + d + 0.01, z1], [px + 0.55, y + d + 0.01, z2], [px, y + d + 0.01, z2]]);
    const i = indiceJanela(px, y);
    elementos.push(
      <g key={`je-${px.toFixed(2)}`}>
        <polygon points={pontos} className="cena-janela" />
        <polygon points={pontos} className="cena-janela-luz" style={{ '--i': i } as CSSProperties} />
      </g>,
    );
  }
  for (let py = y + 0.45; py + 0.55 < y + d - 0.2; py += 0.95) {
    const pontos = face([[x + w + 0.01, py, z1], [x + w + 0.01, py + 0.55, z1], [x + w + 0.01, py + 0.55, z2], [x + w + 0.01, py, z2]]);
    const i = indiceJanela(x, py);
    elementos.push(
      <g key={`jd-${py.toFixed(2)}`}>
        <polygon points={pontos} className="cena-janela" />
        <polygon points={pontos} className="cena-janela-luz" style={{ '--i': i } as CSSProperties} />
      </g>,
    );
  }
  return <>{elementos}</>;
}

function VolumeDatacenter({ v }: { readonly v: Volume }) {
  const { x, y, largura: w, profundidade: d, altura: h } = v;
  const corpo = caixa(x, y, 0, w, d, h);
  const base = caixa(x - 0.12, y - 0.12, 0, w + 0.24, d + 0.24, 0.22);
  const parapeito = caixa(x + 0.2, y + 0.2, h, w - 0.4, d - 0.4, 0.18);
  const faixaEsq = face([[x, y + d + 0.01, h - 0.62], [x + w, y + d + 0.01, h - 0.62], [x + w, y + d + 0.01, h - 0.36], [x, y + d + 0.01, h - 0.36]]);
  const faixaDir = face([[x + w + 0.01, y, h - 0.62], [x + w + 0.01, y + d, h - 0.62], [x + w + 0.01, y + d, h - 0.36], [x + w + 0.01, y, h - 0.36]]);
  const paineis: ReactElement[] = [];
  for (let px = x + 0.8; px < x + w - 0.2; px += 0.8) {
    paineis.push(<polyline key={`pe-${px.toFixed(2)}`} points={face([[px, y + d + 0.01, 0.25], [px, y + d + 0.01, h - 0.7]])} className="cena-dc-painel" />);
  }
  for (let py = y + 0.8; py < y + d - 0.2; py += 0.8) {
    paineis.push(<polyline key={`pd-${py.toFixed(2)}`} points={face([[x + w + 0.01, py, 0.25], [x + w + 0.01, py, h - 0.7]])} className="cena-dc-painel" />);
  }
  const doca = (px: number) => face([[px, y + d + 0.02, 0.05], [px + 0.95, y + d + 0.02, 0.05], [px + 0.95, y + d + 0.02, 1.15], [px, y + d + 0.02, 1.15]]);
  const chillers: ReactElement[] = [];
  const colunas = Math.max(2, Math.floor((w - 1.0) / 1.25));
  const linhas = Math.max(1, Math.floor((d - 1.0) / 1.35));
  for (let c = 0; c < colunas; c += 1) {
    for (let l = 0; l < linhas; l += 1) {
      const cx = x + 0.6 + c * 1.25;
      const cy = y + 0.6 + l * 1.35;
      const unidade = caixa(cx, cy, h + 0.18, 0.95, 0.95, 0.42);
      const centro = projetarIso(cx + 0.475, cy + 0.475, h + 0.6);
      chillers.push(
        <g key={`ch-${c}-${l}`}>
          <Bloco g={unidade} classe="cena-chiller" />
          <ellipse cx={centro.x} cy={centro.y} rx={4.6} ry={2.8} className="cena-ventoinha" />
          <ellipse cx={centro.x} cy={centro.y} rx={1.4} ry={0.9} className="cena-ventoinha-eixo" />
        </g>,
      );
    }
  }
  return (
    <g className="cena-obj cena-alvo-campus cena-alvo-acordo">
      <Bloco g={base} classe="cena-dc-base" />
      <Bloco g={corpo} classe="cena-dc" />
      {paineis}
      <polygon points={faixaEsq} className="cena-faixa-marca" />
      <polygon points={faixaDir} className="cena-faixa-marca-sombra" />
      <Janelas v={v} z1={h * 0.42} z2={h * 0.42 + 0.42} />
      <polygon points={doca(x + w * 0.22)} className="cena-doca" />
      <polygon points={doca(x + w * 0.22 + 1.2)} className="cena-doca" />
      <Bloco g={parapeito} classe="cena-parapeito" />
      {chillers}
    </g>
  );
}

function CasaVizinha({ casa }: { readonly casa: Casa }) {
  const { x, y, largura: w, profundidade: d, altura: h, telhado: t, variante } = casa;
  const corpo = caixa(x, y, 0, w, d, h);
  const meio = y + d / 2;
  const aguaTras = face([[x - 0.1, y - 0.15, h], [x + w + 0.1, y - 0.15, h], [x + w + 0.1, meio, h + t], [x - 0.1, meio, h + t]]);
  const aguaFrente = face([[x - 0.1, y + d + 0.15, h], [x + w + 0.1, y + d + 0.15, h], [x + w + 0.1, meio, h + t], [x - 0.1, meio, h + t]]);
  const oitao = face([[x + w, y, h], [x + w, y + d, h], [x + w, meio, h + t]]);
  const porta = face([[x + w * 0.3, y + d + 0.01, 0], [x + w * 0.3 + 0.45, y + d + 0.01, 0], [x + w * 0.3 + 0.45, y + d + 0.01, 0.8], [x + w * 0.3, y + d + 0.01, 0.8]]);
  const janela = face([[x + w * 0.62, y + d + 0.01, 0.45], [x + w * 0.62 + 0.55, y + d + 0.01, 0.45], [x + w * 0.62 + 0.55, y + d + 0.01, 0.9], [x + w * 0.62, y + d + 0.01, 0.9]]);
  const janelaLateral = face([[x + w + 0.01, y + d * 0.35, 0.45], [x + w + 0.01, y + d * 0.35 + 0.55, 0.45], [x + w + 0.01, y + d * 0.35 + 0.55, 0.9], [x + w + 0.01, y + d * 0.35, 0.9]]);
  return (
    <g className="cena-obj">
      <Bloco g={corpo} classe={`cena-casa-${variante}`} />
      <polygon points={oitao} className={`cena-casa-${variante} cena-face-direita`} />
      <polygon points={porta} className="cena-casa-porta" />
      <polygon points={janela} className="cena-casa-janela" />
      <polygon points={janelaLateral} className="cena-casa-janela" />
      <polygon points={aguaTras} className={`cena-telhado-${variante} cena-face-topo`} />
      <polygon points={aguaFrente} className={`cena-telhado-${variante} cena-face-esquerda`} />
    </g>
  );
}

function ArvoreViva({ arvore }: { readonly arvore: Arvore }) {
  const { x, y, escala: e, variante, tom } = arvore;
  const base = projetarIso(x, y);
  if (variante === 'arbusto') {
    return (
      <g className="cena-obj">
        <ellipse cx={base.x + 3} cy={base.y + 1} rx={8 * e} ry={3.5 * e} className="cena-arvore-sombra" />
        <ellipse cx={base.x} cy={base.y - 4 * e} rx={8 * e} ry={6 * e} className={`cena-copa-${tom}`} />
        <ellipse cx={base.x - 2.5 * e} cy={base.y - 6 * e} rx={4 * e} ry={3 * e} className="cena-copa-luz" />
      </g>
    );
  }
  const topoTronco = projetarIso(x, y, 1.1 * e);
  if (variante === 'conifera') {
    const topo = projetarIso(x, y, 3.6 * e);
    const meio = projetarIso(x, y, 1.6 * e);
    const r = 9 * e;
    return (
      <g className="cena-obj">
        <ellipse cx={base.x + 7 * e} cy={base.y + 1} rx={11 * e} ry={4 * e} className="cena-arvore-sombra" />
        <line x1={base.x} y1={base.y} x2={topoTronco.x} y2={topoTronco.y} className="cena-tronco" />
        <polygon points={`${meio.x - r},${meio.y + 4 * e} ${topo.x},${topo.y} ${meio.x + r},${meio.y + 4 * e}`} className={`cena-conifera-${tom}`} />
        <polygon points={`${meio.x},${meio.y + 4 * e} ${topo.x},${topo.y} ${meio.x + r},${meio.y + 4 * e}`} className="cena-conifera-sombra" />
      </g>
    );
  }
  const centro = projetarIso(x, y, 2.0 * e);
  return (
    <g className="cena-obj">
      <ellipse cx={base.x + 8 * e} cy={base.y + 1.5} rx={13 * e} ry={5 * e} className="cena-arvore-sombra" />
      <line x1={base.x} y1={base.y} x2={topoTronco.x} y2={topoTronco.y} className="cena-tronco" />
      <circle cx={centro.x + 3 * e} cy={centro.y + 3 * e} r={10 * e} className="cena-copa-sombra" />
      <circle cx={centro.x - 4 * e} cy={centro.y + 2 * e} r={8.5 * e} className={`cena-copa-${tom}`} />
      <circle cx={centro.x + 2 * e} cy={centro.y - 3 * e} r={9.5 * e} className={`cena-copa-${tom}`} />
      <circle cx={centro.x - 2.5 * e} cy={centro.y - 6 * e} r={4.5 * e} className="cena-copa-luz" />
    </g>
  );
}

function Carro({ x, y, eixo, cor, via = false, dx = 0 }: {
  readonly x: number;
  readonly y: number;
  readonly eixo: 'x' | 'y';
  readonly cor: 'vermelho' | 'amarelo' | 'azul' | 'branco' | 'verde';
  readonly via?: boolean;
  readonly dx?: number;
}) {
  const [w, d] = eixo === 'x' ? [1.5, 0.75] : [0.75, 1.5];
  const corpo = caixa(x, y, 0.08, w, d, 0.35);
  const cabine = eixo === 'x'
    ? caixa(x + 0.35, y + 0.08, 0.43, 0.75, d - 0.16, 0.28)
    : caixa(x + 0.08, y + 0.35, 0.43, w - 0.16, 0.75, 0.28);
  const deslocamento = projetarIso(dx, 0);
  const origem = projetarIso(0, 0);
  const estilo = via
    ? ({ '--dx': `${(deslocamento.x - origem.x).toFixed(1)}px`, '--dy': `${(deslocamento.y - origem.y).toFixed(1)}px` } as CSSProperties)
    : undefined;
  return (
    <g className={via ? 'cena-obj cena-carro-via' : 'cena-obj'} style={estilo}>
      <polygon points={face([[x - 0.1, y - 0.1], [x + w + 0.25, y - 0.1], [x + w + 0.25, y + d], [x - 0.1, y + d]])} className="cena-sombra-leve" />
      <Bloco g={corpo} classe={`cena-carro-${cor}`} />
      <Bloco g={cabine} classe="cena-carro-vidro" />
    </g>
  );
}

function Gerador({ x, y }: { readonly x: number; readonly y: number }) {
  const corpo = caixa(x, y, 0, 1.5, 1.5, 0.95);
  const chamine = caixa(x + 1.05, y + 0.25, 0.95, 0.22, 0.22, 0.7);
  const grade = face([[x + 1.51, y + 0.3, 0.3], [x + 1.51, y + 1.2, 0.3], [x + 1.51, y + 1.2, 0.7], [x + 1.51, y + 0.3, 0.7]]);
  return (
    <g className="cena-obj cena-alvo-campus">
      <Bloco g={corpo} classe="cena-gerador" />
      <polygon points={grade} className="cena-gerador-grade" />
      <Bloco g={chamine} classe="cena-chamine" />
    </g>
  );
}

function TorreAgua() {
  const { x, y } = TORRE_AGUA;
  const cx = x + 0.9;
  const cy = y + 0.9;
  const pernas = ([[x, y], [x + 1.8, y], [x + 1.8, y + 1.8], [x, y + 1.8]] as const).map(([px, py]) => {
    const a = projetarIso(px, py, 0);
    const b = projetarIso(cx + (px - cx) * 0.55, cy + (py - cy) * 0.55, 3.4);
    return <line key={`${px}-${py}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="cena-torre-perna" />;
  });
  const cb = projetarIso(cx, cy, 3.4);
  const ct = projetarIso(cx, cy, 4.9);
  const ap = projetarIso(cx, cy, 5.7);
  const rx = 18;
  const ry = 9;
  return (
    <g className="cena-obj cena-alvo-agua">
      <ellipse cx={projetarIso(cx, cy).x + 22} cy={projetarIso(cx, cy).y + 2} rx={26} ry={9} className="cena-sombra-leve" />
      {pernas}
      <path d={`M ${ct.x - rx} ${ct.y} L ${cb.x - rx} ${cb.y} A ${rx} ${ry} 0 0 0 ${cb.x + rx} ${cb.y} L ${ct.x + rx} ${ct.y} Z`} className="cena-torre-corpo" />
      <path d={`M ${cb.x + 4} ${cb.y + ry - 0.5} A ${rx} ${ry} 0 0 0 ${cb.x + rx} ${cb.y} L ${ct.x + rx} ${ct.y} L ${ct.x + 4} ${ct.y + ry}`} className="cena-torre-sombra" />
      <ellipse cx={ct.x} cy={ct.y} rx={rx} ry={ry} className="cena-torre-topo" />
      <polygon points={`${ct.x - rx},${ct.y} ${ap.x},${ap.y} ${ct.x + rx},${ct.y}`} className="cena-torre-tampa" />
      <polygon points={`${ct.x},${ct.y + ry} ${ap.x},${ap.y} ${ct.x + rx},${ct.y}`} className="cena-torre-tampa-sombra" />
    </g>
  );
}

function Banco() {
  const { x, y, largura: w, profundidade: d, altura: h } = BANCO;
  const degraus = caixa(x - 0.3, y - 0.2, 0, w + 0.6, d + 0.7, 0.2);
  const corpo = caixa(x, y, 0.2, w, d, h);
  const frontao = caixa(x - 0.15, y - 0.1, h + 0.2, w + 0.3, d + 0.35, 0.35);
  const colunas = [0.35, 1.15, 1.95, 2.75].map((ox) => {
    const g = caixa(x + ox, y + d + 0.1, 0.2, 0.28, 0.22, h);
    return <Bloco key={ox} g={g} classe="cena-banco-coluna" />;
  });
  const porta = face([[x + 1.45, y + d + 0.01, 0.2], [x + 2.15, y + d + 0.01, 0.2], [x + 2.15, y + d + 0.01, 1.5], [x + 1.45, y + d + 0.01, 1.5]]);
  return (
    <g className="cena-obj cena-alvo-garantia cena-alvo-acordo">
      <polygon points={sombraVolume(BANCO, h + 0.6)} className="cena-sombra" />
      <Bloco g={degraus} classe="cena-banco-degrau" />
      <Bloco g={corpo} classe="cena-banco" />
      <polygon points={porta} className="cena-banco-porta" />
      {colunas}
      <Bloco g={frontao} classe="cena-banco-frontao" />
    </g>
  );
}

function Fundacao() {
  const { x, y, largura: w, profundidade: d, altura: h } = FUNDACAO;
  const corpo = caixa(x, y, 0, w, d, h);
  const meio = x + w / 2;
  const t = 1.0;
  const aguaEsq = face([[x - 0.15, y - 0.15, h], [x - 0.15, y + d + 0.15, h], [meio, y + d + 0.15, h + t], [meio, y - 0.15, h + t]]);
  const aguaDir = face([[x + w + 0.15, y - 0.15, h], [x + w + 0.15, y + d + 0.15, h], [meio, y + d + 0.15, h + t], [meio, y - 0.15, h + t]]);
  const oitao = face([[x, y + d, h], [x + w, y + d, h], [meio, y + d, h + t]]);
  const porta = face([[meio - 0.4, y + d + 0.01, 0], [meio + 0.4, y + d + 0.01, 0], [meio + 0.4, y + d + 0.01, 1.05], [meio - 0.4, y + d + 0.01, 1.05]]);
  const janelas = [0.45, w - 1.05].map((ox) => (
    <polygon key={ox} points={face([[x + ox, y + d + 0.01, 0.45], [x + ox + 0.6, y + d + 0.01, 0.45], [x + ox + 0.6, y + d + 0.01, 1.0], [x + ox, y + d + 0.01, 1.0]])} className="cena-casa-janela" />
  ));
  const mastroBase = projetarIso(x + w + 0.7, y + d + 0.6, 0);
  const mastroTopo = projetarIso(x + w + 0.7, y + d + 0.6, 3.6);
  const flores = [0, 1, 2, 3, 4, 5].map((i) => {
    const f = projetarIso(x + 0.3 + i * 0.55, y + d + 0.75);
    return <circle key={i} cx={f.x} cy={f.y} r={2.2} className={i % 2 === 0 ? 'cena-flor-a' : 'cena-flor-b'} />;
  });
  return (
    <g className="cena-obj cena-alvo-aporte cena-alvo-acordo">
      <polygon points={sombraVolume(FUNDACAO, h + t)} className="cena-sombra" />
      <polygon points={face([[x - 0.3, y + d + 0.4], [x + w + 0.3, y + d + 0.4], [x + w + 0.3, y + d + 1.05], [x - 0.3, y + d + 1.05]])} className="cena-canteiro" />
      {flores}
      <Bloco g={corpo} classe="cena-fundacao" />
      <polygon points={oitao} className="cena-fundacao cena-face-esquerda" />
      <polygon points={porta} className="cena-fundacao-porta" />
      {janelas}
      <polygon points={aguaEsq} className="cena-telhado-f cena-face-topo" />
      <polygon points={aguaDir} className="cena-telhado-f cena-face-direita" />
      <line x1={mastroBase.x} y1={mastroBase.y} x2={mastroTopo.x} y2={mastroTopo.y} className="cena-mastro" />
      <polygon points={`${mastroTopo.x},${mastroTopo.y} ${mastroTopo.x + 16},${mastroTopo.y + 5} ${mastroTopo.x},${mastroTopo.y + 10}`} className="cena-bandeira" />
    </g>
  );
}

function Medidor() {
  const base = caixa(UM01.x, UM01.y, 0, UM01.largura, UM01.profundidade, 0.3);
  const gabinete = caixa(13.45, 22.0, 0.3, 1.7, 1.4, 1.75);
  const registro = caixa(13.9, 23.4, 0, 0.8, 0.6, 0.4);
  const visor = face([[13.75, 23.41, 1.1], [14.6, 23.41, 1.1], [14.6, 23.41, 1.65], [13.75, 23.41, 1.65]]);
  const tampa = caixa(13.35, 21.9, 2.05, 1.9, 1.6, 0.14);
  return (
    <g className="cena-obj cena-um01-grupo cena-alvo-agua">
      <Bloco g={base} classe="cena-um01-base" />
      <Bloco g={gabinete} classe="cena-um01" />
      <polygon points={visor} className="cena-um01-visor" />
      <Bloco g={tampa} classe="cena-um01-tampa" />
      <Bloco g={registro} classe="cena-um01-base" />
    </g>
  );
}

function PlacaVenda() {
  const base = projetarIso(21.0, 22.6, 0);
  const topo = projetarIso(21.0, 22.6, 1.9);
  const placa = face([[20.2, 22.6, 1.0], [21.8, 22.6, 1.0], [21.8, 22.6, 1.85], [20.2, 22.6, 1.85]]);
  const faixa = face([[20.2, 22.61, 1.0], [20.75, 22.61, 1.0], [21.8, 22.61, 1.55], [21.8, 22.61, 1.85], [21.25, 22.61, 1.85], [20.2, 22.61, 1.3]]);
  return (
    <g className="cena-placa">
      <line x1={base.x} y1={base.y} x2={topo.x} y2={topo.y} className="cena-placa-poste" />
      <polygon points={placa} className="cena-placa-fundo" />
      <polygon points={faixa} className="cena-placa-faixa" />
    </g>
  );
}

function pecasCerca(): readonly Objeto[] {
  const pecas: Objeto[] = [];
  for (let i = 0; i < PERIMETRO.length - 1; i += 1) {
    const [x1, y1] = PERIMETRO[i] ?? [0, 0, 0];
    const [x2, y2] = PERIMETRO[i + 1] ?? [0, 0, 0];
    const portao = x1 === 19.8 && x2 === 16.5;
    if (portao) continue;
    const comprimento = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.round(comprimento / 1.6));
    for (let k = 0; k < n; k += 1) {
      const a: [number, number] = [x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n];
      const b: [number, number] = [x1 + ((x2 - x1) * (k + 1)) / n, y1 + ((y2 - y1) * (k + 1)) / n];
      const postes = [a, b].map(([px, py], j) => {
        const pb = projetarIso(px, py, 0);
        const pt = projetarIso(px, py, 0.8);
        return <line key={j} x1={pb.x} y1={pb.y} x2={pt.x} y2={pt.y} className="cena-cerca-poste" />;
      });
      pecas.push({
        chave: `cerca-${i}-${k}`,
        profundidade: (a[0] + b[0]) / 2 + (a[1] + b[1]) / 2,
        elemento: (
          <g className="cena-obj cena-alvo-transicao cena-cerca">
            <polygon points={face([[a[0], a[1], 0.05], [b[0], b[1], 0.05], [b[0], b[1], 0.72], [a[0], a[1], 0.72]])} className="cena-cerca-tela" />
            <polyline points={face([[a[0], a[1], 0.72], [b[0], b[1], 0.72]])} className="cena-cerca-linha" />
            <polyline points={face([[a[0], a[1], 0.36], [b[0], b[1], 0.36]])} className="cena-cerca-linha" />
            {postes}
          </g>
        ),
      });
    }
  }
  return pecas;
}

function objetosDoMundo(): readonly Objeto[] {
  const objetos: Objeto[] = [];
  const adicionar = (chave: string, x: number, y: number, elemento: ReactElement) => {
    objetos.push({ chave, profundidade: x + y, elemento });
  };
  for (const arvore of ARVORES) adicionar(arvore.id, arvore.x, arvore.y, <ArvoreViva arvore={arvore} />);
  for (const casa of CASAS) adicionar(casa.id, casa.x + casa.largura / 2, casa.y + casa.profundidade / 2, <CasaVizinha casa={casa} />);
  for (const v of VOLUMES_CAMPUS) adicionar(v.id, v.x + v.largura / 2, v.y + v.profundidade / 2, <VolumeDatacenter v={v} />);
  const portico = caixa(15.2, 16.6, 0, 2.6, 0.9, 1.5);
  adicionar('portico', 16.5, 17.0, <g className="cena-obj cena-alvo-campus"><Bloco g={portico} classe="cena-parapeito" /></g>);
  [11.8, 14.0, 16.2, 18.4].forEach((gy, i) => adicionar(`gerador-${i}`, 23.6, gy + 0.75, <Gerador x={22.9} y={gy} />));
  adicionar('torre', TORRE_AGUA.x + 0.9, TORRE_AGUA.y + 0.9, <TorreAgua />);
  adicionar('banco', BANCO.x + BANCO.largura / 2, BANCO.y + BANCO.profundidade / 2, <Banco />);
  adicionar('fundacao', FUNDACAO.x + FUNDACAO.largura / 2, FUNDACAO.y + FUNDACAO.profundidade / 2, <Fundacao />);
  adicionar('medidor', 14.3, 22.7, <Medidor />);
  // Estacionamento interno e carros parados.
  ([[9.75, 18.0, 'azul'], [11.55, 18.0, 'branco'], [12.45, 19.75, 'vermelho'], [9.75, 19.75, 'amarelo']] as const).forEach(([cx, cy, cor]) =>
    adicionar(`carro-${cx}-${cy}`, cx + 0.4, cy + 0.75, <Carro x={cx} y={cy} eixo="y" cor={cor} />),
  );
  // Carros na via principal (chegam ao enquadramento na abertura e no fechamento).
  ([[2.0, 24.55, 'vermelho', -7], [24.5, 24.55, 'branco', -6], [9.0, 26.25, 'azul', 7], [37.5, 26.25, 'verde', 6], [-6.0, 26.25, 'amarelo', 6]] as const).forEach(([cx, cy, cor, dx]) =>
    adicionar(`via-${cx}`, cx + 0.75, cy + 0.4, <Carro x={cx} y={cy} eixo="x" cor={cor} via dx={dx} />),
  );
  for (const poste of POSTES) {
    const b = projetarIso(poste.x, poste.y, 0);
    const t = projetarIso(poste.x, poste.y, 2.4);
    adicionar(poste.id, poste.x, poste.y, (
      <g className="cena-obj">
        <line x1={b.x} y1={b.y} x2={t.x} y2={t.y} className="cena-poste" />
        <ellipse cx={t.x} cy={t.y} rx={8} ry={4} className="cena-poste-luz" />
        <circle cx={t.x} cy={t.y} r={2.4} className="cena-poste-lampada" />
      </g>
    ));
  }
  const cancelaBase = projetarIso(19.8, 21.5, 0);
  const cancelaTopo = projetarIso(19.8, 21.5, 0.9);
  const cancelaPonta = projetarIso(16.8, 21.5, 0.75);
  adicionar('cancela', 18.2, 21.6, (
    <g className="cena-obj cena-alvo-transicao">
      <line x1={cancelaBase.x} y1={cancelaBase.y} x2={cancelaTopo.x} y2={cancelaTopo.y} className="cena-cerca-poste" />
      <line x1={cancelaTopo.x} y1={cancelaTopo.y - 2} x2={cancelaPonta.x} y2={cancelaPonta.y - 2} className="cena-cancela" />
    </g>
  ));
  objetos.push(...pecasCerca());
  return [...objetos].sort((a, b) => a.profundidade - b.profundidade);
}

// ---------------------------------------------------------------------------
// Solo (sem ordenação de profundidade)

function retanguloSolo(x0: number, y0: number, x1: number, y1: number, z = 0): string {
  return face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]);
}

const [VIA_Y0, VIA_Y1] = VIA_PRINCIPAL_Y;
const [VT_X0, VT_X1] = VIA_TRANSVERSAL_X;

function Solo() {
  const relvas = [
    [-12, -8, 6, 6], [30, -14, 42, -2], [-16, 30, -4, 40], [20, 36, 34, 48], [36, 14, 48, 22], [0, 2, 7, 9],
  ] as const;
  const sombras = [...VOLUMES_CAMPUS].map((v) => (
    <polygon key={`s-${v.id}`} points={sombraVolume(v, v.altura + 0.7)} className="cena-sombra" />
  ));
  return (
    <g>
      <rect x={0} y={0} width={VIEWBOX_LARGURA} height={VIEWBOX_ALTURA} className="cena-fundo" />
      {relvas.map(([a, b, c, d]) => (
        <polygon key={`${a}-${b}`} points={retanguloSolo(a, b, c, d)} className="cena-relva" />
      ))}
      {/* Lote do campus, pátios, estacionamento e jardins */}
      <polygon points={retanguloSolo(LOTE_CAMPUS.x, LOTE_CAMPUS.y, LOTE_CAMPUS.x + LOTE_CAMPUS.largura, LOTE_CAMPUS.y + LOTE_CAMPUS.profundidade)} className="cena-lote" />
      <polygon points={retanguloSolo(8.75, 10.9, 13.4, 17.2)} className="cena-canteiro" />
      <polygon points={retanguloSolo(9.2, 2.45, 24.6, 3.4)} className="cena-canteiro" />
      <polygon points={retanguloSolo(10.0, 8.6, 23.2, 10.6)} className="cena-patio" />
      <polygon points={retanguloSolo(16.5, 16.6, 19.8, 21.5)} className="cena-patio" />
      <polygon points={retanguloSolo(22.6, 11.2, 24.7, 20.6)} className="cena-patio" />
      <polygon points={retanguloSolo(9.2, 17.6, 13.8, 21.1)} className="cena-estacionamento" />
      {[9.65, 10.55, 11.45, 12.35, 13.25].map((x) => (
        <polyline key={`vaga-${x}`} points={face([[x, 17.75, 0.01], [x, 19.35, 0.01]])} className="cena-vaga" />
      ))}
      {[9.65, 10.55, 11.45, 12.35, 13.25].map((x) => (
        <polyline key={`vaga2-${x}`} points={face([[x, 19.5, 0.01], [x, 21.0, 0.01]])} className="cena-vaga" />
      ))}
      {sombras}

      {/* Vias, calçadas e faixas */}
      <polygon points={retanguloSolo(-40, VIA_Y0 - 0.6, 80, VIA_Y1 + 0.6)} className="cena-calcada" />
      <polygon points={retanguloSolo(VT_X0 - 0.6, -40, VT_X1 + 0.6, VIA_Y0)} className="cena-calcada" />
      <polygon points={retanguloSolo(-40, VIA_Y0, 80, VIA_Y1)} className="cena-via" />
      <polygon points={retanguloSolo(VT_X0, -40, VT_X1, VIA_Y1)} className="cena-via" />
      <polygon points={retanguloSolo(16.5, 21.5, 19.8, VIA_Y0)} className="cena-via" />
      <polyline points={face([[-40, 25.8, 0.01], [VT_X0 - 0.2, 25.8, 0.01]])} className="cena-via-faixa" />
      <polyline points={face([[VT_X1 + 0.2, 25.8, 0.01], [80, 25.8, 0.01]])} className="cena-via-faixa" />
      <polyline points={face([[33.1, -40, 0.01], [33.1, VIA_Y0 - 0.2, 0.01]])} className="cena-via-faixa" />
      {[16.8, 17.4, 18.0, 18.6, 19.2].map((x) => (
        <polygon key={`fp-${x}`} points={retanguloSolo(x, VIA_Y0 + 0.15, x + 0.32, VIA_Y1 - 0.15, 0.01)} className="cena-faixa-pedestre" />
      ))}

      {/* Rede pública de água até o UM-01 e o campus */}
      <polyline points={trajeto(TRAJETO_AGUA)} className="cena-rede-agua-base" />
      <polyline points={trajeto(TRAJETO_AGUA)} className="cena-rede-agua cena-alvo-agua" />
    </g>
  );
}

const MUNDO = (
  <g className="cena-mundo">
    <Solo />
    {objetosDoMundo().map((objeto) => (
      <g key={objeto.chave}>{objeto.elemento}</g>
    ))}
  </g>
);

// ---------------------------------------------------------------------------
// Ligações, contornos e efeitos por passo

const ARCO_APORTE = arco([21.6, 8.6, 3.4], CENTRO_FUNDACAO_3D, 46);
const ARCO_GARANTIA = arco(CENTRO_BANCO_3D, [28.4, 12.2, 2.4], 34);
const ARCO_NOTIFICA = arco(CENTRO_FUNDACAO_3D, [21.6, 8.6, 3.4], 46);
const ARCO_PEDIDO = arco([28.4, 12.2, 2.4], CENTRO_BANCO_3D, 34);
const ARCO_LEITURA = arco(TORRE_TOPO_3D, MEDIDOR_3D, 40);
const ARCO_OPERADOR = arco(CENTRO_V3_3D, MEDIDOR_3D, 34);

const CONTORNO: Readonly<Record<DestaquePalco, string>> = {
  campus: face([[8.0, 1.7, 0.05], [25.5, 1.7, 0.05], [25.5, 22.0, 0.05], [8.0, 22.0, 0.05]]),
  acordo: face([[9.6, 3.2, 0.05], [30.8, 3.2, 0.05], [30.8, 15.8, 0.05], [23.8, 15.8, 0.05], [23.8, 17.6, 0.05], [9.6, 17.6, 0.05]]),
  um01: face([[12.3, 21.1, 0.05], [16.3, 21.1, 0.05], [16.3, 24.4, 0.05], [12.3, 24.4, 0.05]]),
};

function Onda({ em, tom = 'marca', atraso = false }: { readonly em: Coordenada3D; readonly tom?: 'marca' | 'alerta' | 'info'; readonly atraso?: boolean }) {
  const c = p(em);
  return (
    <>
      <ellipse cx={c.x} cy={c.y} rx={30} ry={15} className={`cena-fx-onda cena-fx-${tom}${atraso ? ' cena-fx-atraso' : ''}`} />
      <ellipse cx={c.x} cy={c.y} rx={30} ry={15} className={`cena-fx-onda cena-fx-${tom} cena-fx-atraso-2`} />
      <ellipse cx={c.x} cy={c.y} rx={17} ry={8.5} className={`cena-fx-marcador cena-fx-${tom}`} />
    </>
  );
}

function Cometa({ d, tom = 'marca' }: { readonly d: string; readonly tom?: 'marca' | 'alerta' | 'info' }) {
  return (
    <>
      <path d={d} pathLength={100} className={`cena-fx-rastro cena-fx-${tom}`} />
      <path d={d} pathLength={100} className={`cena-fx-cometa cena-fx-${tom}`} />
    </>
  );
}

const MEDIDOR_SOLO: Coordenada3D = [14.3, 22.7, 0.2];
const FUNDACAO_SOLO: Coordenada3D = [FUNDACAO.x + FUNDACAO.largura / 2, FUNDACAO.y + FUNDACAO.profundidade / 2, 0];
const BANCO_SOLO: Coordenada3D = [BANCO.x + BANCO.largura / 2, BANCO.y + BANCO.profundidade / 2, 0];
const V3_SOLO: Coordenada3D = [18.0, 14.0, 0];

function efeitosDoPasso(passo: PassoAnalista): ReactElement | null {
  const fluxo = (tom: 'agua' | 'alerta' = 'agua') => (
    <polyline points={trajeto(TRAJETO_AGUA)} pathLength={100} className={`cena-fx-fluxo cena-fx-fluxo-${tom}`} />
  );
  switch (passo) {
    case 'E00':
      return (
        <>
          {fluxo()}
          <polygon points={face([[15.9, 22.0, 0.05], [17.0, 22.0, 0.05], [17.0, 23.1, 0.05], [15.9, 23.1, 0.05]])} className="cena-fx-lacuna" />
        </>
      );
    case 'E01':
      return (<>{fluxo()}<Cometa d={ARCO_LEITURA} tom="info" /><Onda em={MEDIDOR_SOLO} tom="info" atraso /></>);
    case 'E02':
      return (<>{fluxo('alerta')}<Onda em={MEDIDOR_SOLO} tom="alerta" /></>);
    case 'E03':
    case 'E07':
      return <Onda em={MEDIDOR_SOLO} tom="info" />;
    case 'E04':
      return (<><Cometa d={ARCO_NOTIFICA} tom="alerta" /><Onda em={FUNDACAO_SOLO} tom="alerta" /></>);
    case 'E05':
    case 'E11':
      return (<><Cometa d={ARCO_OPERADOR} tom="info" /><Onda em={MEDIDOR_SOLO} tom="info" atraso /></>);
    case 'E06':
      return <Onda em={MEDIDOR_SOLO} tom="marca" />;
    case 'E08':
    case 'E10':
      return <Onda em={BANCO_SOLO} tom="marca" />;
    case 'E09':
      return (<><Cometa d={ARCO_PEDIDO} tom="marca" /><Onda em={BANCO_SOLO} tom="marca" atraso /></>);
    case 'E12':
      return <Onda em={V3_SOLO} tom="info" />;
    case 'E13':
      return <Onda em={BANCO_SOLO} tom="alerta" />;
    case 'E13B':
      return <Onda em={FUNDACAO_SOLO} tom="marca" />;
    case 'E14':
      return <polyline points={trajeto(PERIMETRO)} pathLength={100} className="cena-fx-perimetro" />;
    case 'conta':
      return (
        <>
          <polyline points={trajeto(TRAJETO_AGUA)} className="cena-fx-resumo" />
          <polyline points={trajeto(PERIMETRO)} className="cena-fx-resumo" />
        </>
      );
    default:
      return null;
  }
}

const PASSOS_COM_PLACA: ReadonlySet<PassoAnalista> = new Set(['E14', 'conta', 'conclusao']);

const NUVENS = [
  { x: 120, y: 70, e: 1.1 },
  { x: 610, y: 120, e: 0.9 },
  { x: 470, y: 30, e: 0.7 },
] as const;

export default function CampusIsometrico({ destaque, passo, realce }: CampusIsometricoProps) {
  const pinoAcordoBase = p(ANCORA_ACORDO_BASE_3D);
  const pinoAcordo = p(ANCORA_ACORDO_PINO_3D);
  const pinoUm01Base = p(ANCORA_UM01_BASE_3D);
  const pinoUm01 = p(ANCORA_UM01_PINO_3D);

  return (
    <svg
      className="cena-svg"
      viewBox={`0 0 ${VIEWBOX_LARGURA} ${VIEWBOX_ALTURA}`}
      aria-hidden="true"
      focusable="false"
      data-passo={passo}
      data-destaque={destaque}
      data-realce={realce}
    >
      {MUNDO}

      {/* Ligações do acordo: aporte (campus → Fundação) e garantia (banco → Fundação) */}
      <path d={ARCO_APORTE} className="cena-elo cena-elo-aporte cena-alvo-aporte" />
      <path d={ARCO_GARANTIA} className="cena-elo cena-elo-garantia cena-alvo-garantia" />

      {PASSOS_COM_PLACA.has(passo) && <PlacaVenda />}

      <g key={`contorno-${passo}`} className="cena-enfase">
        <polygon points={CONTORNO[destaque]} className="cena-contorno-destaque" />
      </g>

      <g key={`fx-${passo}`} className="cena-efeitos">
        {efeitosDoPasso(passo)}
      </g>

      <g className="cena-nuvens">
        {NUVENS.map((n) => (
          <g key={n.x} className="cena-nuvem" transform={`translate(${n.x} ${n.y}) scale(${n.e})`}>
            <ellipse cx={0} cy={0} rx={34} ry={13} />
            <ellipse cx={-16} cy={-6} rx={18} ry={12} />
            <ellipse cx={12} cy={-10} rx={20} ry={14} />
          </g>
        ))}
      </g>

      {destaque === 'acordo' && (
        <g className="cena-pino">
          <line x1={pinoAcordoBase.x} y1={pinoAcordoBase.y} x2={pinoAcordo.x} y2={pinoAcordo.y} className="cena-guia-pino" />
          <circle cx={pinoAcordoBase.x} cy={pinoAcordoBase.y} r={4.5} className="cena-ponto-ancora" />
        </g>
      )}
      {destaque === 'um01' && (
        <g className="cena-pino">
          <line x1={pinoUm01Base.x} y1={pinoUm01Base.y} x2={pinoUm01.x} y2={pinoUm01.y} className="cena-guia-pino" />
          <circle cx={pinoUm01Base.x} cy={pinoUm01Base.y} r={4.5} className="cena-ponto-ancora" />
        </g>
      )}
    </svg>
  );
}
