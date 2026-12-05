export const VIEWBOX_LARGURA = 800;
export const VIEWBOX_ALTURA = 640;

const ORIGEM_X = 344;
const ORIGEM_Y = 100;
const PASSO_X = 11.4;
const PASSO_Y = 7.0;
const PASSO_Z = 10.5;

export interface Ponto2D {
  readonly x: number;
  readonly y: number;
}

export type Ponto3D = readonly [number, number, number?];

export interface CaixaIsometrica {
  readonly topo: string;
  readonly esquerda: string;
  readonly direita: string;
}

export interface PosicaoPercentual {
  readonly left: string;
  readonly top: string;
}

function arredondar(valor: number): number {
  return Number(valor.toFixed(1));
}

/** Projeta uma coordenada isométrica (x, y, z) para o sistema do viewBox. */
export function projetarIso(x: number, y: number, z = 0): Ponto2D {
  return {
    x: arredondar(ORIGEM_X + (x - y) * PASSO_X),
    y: arredondar(ORIGEM_Y + (x + y) * PASSO_Y - z * PASSO_Z),
  };
}

/** Formata uma sequência de pontos 2D como string de atributo points do SVG. */
export function pontosParaSvg(pontos: readonly Ponto2D[]): string {
  return pontos.map((ponto) => `${ponto.x},${ponto.y}`).join(' ');
}

/** Projeta uma lista de vértices 3D em uma string de points para polygon ou polyline. */
export function poligonoIso(pontos: readonly Ponto3D[]): string {
  return pontosParaSvg(
    pontos.map(([x, y, z = 0]) => projetarIso(x, y, z)),
  );
}

/**
 * Primitiva pura isométrica (opção A, API-CENA.md).
 * Devolve os três polígonos visíveis de um paralelepípedo: topo, face esquerda (+y) e face direita (+x).
 */
export function caixa(
  x: number,
  y: number,
  z: number,
  largura: number,
  profundidade: number,
  altura: number,
): CaixaIsometrica {
  const b10 = projetarIso(x + largura, y, z);
  const b11 = projetarIso(x + largura, y + profundidade, z);
  const b01 = projetarIso(x, y + profundidade, z);

  const t00 = projetarIso(x, y, z + altura);
  const t10 = projetarIso(x + largura, y, z + altura);
  const t11 = projetarIso(x + largura, y + profundidade, z + altura);
  const t01 = projetarIso(x, y + profundidade, z + altura);

  return {
    topo: pontosParaSvg([t00, t10, t11, t01]),
    esquerda: pontosParaSvg([t01, t11, b11, b01]),
    direita: pontosParaSvg([t10, t11, b11, b10]),
  };
}

/** Converte um ponto 3D da cena em coordenadas percentuais relativas ao viewBox. */
export function coordenadaEmPorcentagem(
  x: number,
  y: number,
  z = 0,
): PosicaoPercentual {
  const ponto = projetarIso(x, y, z);
  return {
    left: `${((ponto.x / VIEWBOX_LARGURA) * 100).toFixed(2)}%`,
    top: `${((ponto.y / VIEWBOX_ALTURA) * 100).toFixed(2)}%`,
  };
}

/** Mesmo ponto de coordenadaEmPorcentagem, como números (0–100) para o enquadramento da câmera. */
export function porcentagemNumerica(x: number, y: number, z = 0): Ponto2D {
  const ponto = projetarIso(x, y, z);
  return {
    x: (ponto.x / VIEWBOX_LARGURA) * 100,
    y: (ponto.y / VIEWBOX_ALTURA) * 100,
  };
}
