/**
 * Layout do mundo ilustrado (coordenadas isométricas da cena).
 * Compartilhado pela cena e pela câmera; não contém valores, estados nem fatos do caso.
 */
import { VIEWBOX_ALTURA, VIEWBOX_LARGURA, projetarIso } from './primitivas';

export type Coordenada3D = readonly [number, number, number];

export interface Retangulo {
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly profundidade: number;
}

export interface Volume extends Retangulo {
  readonly altura: number;
}

export const LOTE_CAMPUS: Retangulo = { x: 8.5, y: 2.2, largura: 16.5, profundidade: 19.3 };

export const VOLUMES_CAMPUS: readonly (Volume & { readonly id: string })[] = [
  { id: 'v1', x: 10.2, y: 3.8, largura: 6.2, profundidade: 4.4, altura: 3.5 },
  { id: 'v2', x: 17.8, y: 4.4, largura: 5.4, profundidade: 5.0, altura: 3.2 },
  { id: 'v3', x: 14.0, y: 11.4, largura: 8.0, profundidade: 5.2, altura: 2.5 },
];

export const UM01: Retangulo = { x: 13.0, y: 21.7, largura: 2.6, profundidade: 2.0 };
export const BANCO: Volume = { x: 26.6, y: 3.6, largura: 3.6, profundidade: 3.2, altura: 2.1 };
export const FUNDACAO: Volume = { x: 26.6, y: 11.2, largura: 3.6, profundidade: 3.4, altura: 1.5 };
export const TORRE_AGUA = { x: 4.6, y: 19.4 } as const;

export const VIA_PRINCIPAL_Y: readonly [number, number] = [24.2, 27.4];
export const VIA_TRANSVERSAL_X: readonly [number, number] = [31.6, 34.6];

/** Pontos de ancoragem compartilhados por SVG, rótulos HTML e câmera. */
export const ANCORA_UM01_BASE_3D: Coordenada3D = [14.3, 23.4, 0.4];
export const ANCORA_UM01_PINO_3D: Coordenada3D = [14.3, 25.8, 0];
export const ANCORA_ACORDO_BASE_3D: Coordenada3D = [20.5, 6.9, 3.65];
export const ANCORA_ACORDO_PINO_3D: Coordenada3D = [20.5, 6.9, 6.3];

export const CENTRO_CAMPUS_3D: Coordenada3D = [16.8, 11.6, 0];
export const CENTRO_FUNDACAO_3D: Coordenada3D = [28.4, 12.9, 2.2];
export const CENTRO_BANCO_3D: Coordenada3D = [28.4, 5.2, 3.0];
export const CENTRO_V2_3D: Coordenada3D = [20.5, 6.9, 3.6];
export const CENTRO_V3_3D: Coordenada3D = [18.0, 14.0, 2.6];
export const MEDIDOR_3D: Coordenada3D = [14.3, 22.7, 2.2];
export const TORRE_TOPO_3D: Coordenada3D = [TORRE_AGUA.x + 0.9, TORRE_AGUA.y + 0.9, 5.4];

/** Rede pública de água: torre → via → medidor UM-01 → campus. */
export const TRAJETO_AGUA: readonly Coordenada3D[] = [
  [5.5, 20.3, 0.05],
  [5.5, 23.9, 0.05],
  [14.3, 23.9, 0.05],
  [14.3, 21.7, 0.05],
  [14.3, 16.6, 0.05],
];

/** Perímetro do campus para o traçado da cerca. */
export const PERIMETRO: readonly Coordenada3D[] = [
  [8.5, 2.2, 0.75],
  [25.0, 2.2, 0.75],
  [25.0, 21.5, 0.75],
  [19.8, 21.5, 0.75],
  [16.5, 21.5, 0.75],
  [8.5, 21.5, 0.75],
  [8.5, 2.2, 0.75],
];

// ---------------------------------------------------------------------------
// Vizinhança determinística (sem aleatoriedade em tempo de execução).

function geradorSemente(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dentro(r: Retangulo, x: number, y: number, margem = 0): boolean {
  return (
    x >= r.x - margem &&
    x <= r.x + r.largura + margem &&
    y >= r.y - margem &&
    y <= r.y + r.profundidade + margem
  );
}

/** Mantém só o que aparece no viewBox (com folga para copas e telhados). */
function visivel(x: number, y: number): boolean {
  const p = projetarIso(x, y);
  return p.x > -40 && p.x < VIEWBOX_LARGURA + 40 && p.y > -30 && p.y < VIEWBOX_ALTURA + 60;
}

export type VarianteCasa = 'a' | 'b' | 'c' | 'd';

export interface Casa extends Volume {
  readonly id: string;
  readonly telhado: number;
  readonly variante: VarianteCasa;
}

export type VarianteArvore = 'redonda' | 'conifera' | 'arbusto';

export interface Arvore {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly escala: number;
  readonly variante: VarianteArvore;
  readonly tom: 'a' | 'b' | 'c';
}

const VARIANTES_CASA: readonly VarianteCasa[] = ['a', 'b', 'c', 'd'];

function gerarCasas(): readonly Casa[] {
  const casas: Casa[] = [];
  const sorteio = geradorSemente(2035);
  const adicionar = (id: string, x: number, y: number) => {
    if (!visivel(x + 1.3, y + 1.1)) return;
    const largura = 2.4 + sorteio() * 0.8;
    const profundidade = 2.0 + sorteio() * 0.5;
    casas.push({
      id,
      x,
      y,
      largura,
      profundidade,
      altura: 1.15 + sorteio() * 0.35,
      telhado: 0.6 + sorteio() * 0.25,
      variante: VARIANTES_CASA[Math.floor(sorteio() * VARIANTES_CASA.length)] ?? 'a',
    });
  };
  // Fileira ao sul da via principal e segunda fileira mais abaixo.
  for (let x = -14; x <= 44; x += 5.2) {
    adicionar(`sul-${x}`, x, 29.2);
    adicionar(`sul2-${x}`, x + 2.4, 35.6);
  }
  // Oeste do campus, entre o bosque e a via.
  for (const [x, y] of [[0.8, 10.2], [-3.6, 13.4], [0.6, 14.8], [-3.8, 18.6], [-8.2, 16.2], [-8.4, 20.4]] as const) {
    adicionar(`oeste-${x}-${y}`, x, y);
  }
  // Leste da via transversal.
  for (let y = -6; y <= 20; y += 5.0) {
    adicionar(`leste-${y}`, 36.4, y);
    adicionar(`leste2-${y}`, 41.6, y + 2.2);
  }
  return casas;
}

export const CASAS: readonly Casa[] = gerarCasas();

const AREAS_RESERVADAS: readonly Retangulo[] = [
  { x: LOTE_CAMPUS.x - 0.9, y: LOTE_CAMPUS.y - 0.9, largura: LOTE_CAMPUS.largura + 1.8, profundidade: LOTE_CAMPUS.profundidade + 1.1 },
  { x: -40, y: VIA_PRINCIPAL_Y[0] - 1.0, largura: 120, profundidade: VIA_PRINCIPAL_Y[1] - VIA_PRINCIPAL_Y[0] + 2.0 },
  { x: VIA_TRANSVERSAL_X[0] - 1.0, y: -40, largura: VIA_TRANSVERSAL_X[1] - VIA_TRANSVERSAL_X[0] + 2.0, profundidade: 66 },
  { x: BANCO.x - 0.7, y: BANCO.y - 0.7, largura: BANCO.largura + 1.4, profundidade: BANCO.profundidade + 1.4 },
  { x: FUNDACAO.x - 0.7, y: FUNDACAO.y - 0.7, largura: FUNDACAO.largura + 1.6, profundidade: FUNDACAO.profundidade + 1.6 },
  { x: TORRE_AGUA.x - 0.8, y: TORRE_AGUA.y - 0.8, largura: 3.4, profundidade: 4.4 },
  { x: UM01.x - 0.5, y: UM01.y - 0.5, largura: UM01.largura + 1, profundidade: UM01.profundidade + 1 },
];

function gerarArvores(): readonly Arvore[] {
  const arvores: Arvore[] = [];
  const sorteio = geradorSemente(1123);
  const ocupadas = [
    ...AREAS_RESERVADAS,
    ...CASAS.map((c) => ({ x: c.x - 0.4, y: c.y - 0.4, largura: c.largura + 0.8, profundidade: c.profundidade + 0.8 })),
  ];
  const tons = ['a', 'b', 'c'] as const;
  for (let gx = -30; gx <= 60; gx += 2.3) {
    for (let gy = -30; gy <= 58; gy += 2.3) {
      const x = gx + (sorteio() - 0.5) * 1.8;
      const y = gy + (sorteio() - 0.5) * 1.8;
      const chance = sorteio();
      if (!visivel(x, y)) continue;
      if (ocupadas.some((r) => dentro(r, x, y, 0.3))) continue;
      // Bosque denso atrás do campus; vizinhança mais esparsa ao redor.
      const bosque = y < 1.5 || (x < 7.5 && y < 9.5);
      if (chance > (bosque ? 0.78 : 0.34)) continue;
      const tipo = sorteio();
      arvores.push({
        id: `arvore-${gx.toFixed(1)}-${gy.toFixed(1)}`,
        x,
        y,
        escala: 0.8 + sorteio() * 0.45,
        variante: bosque && tipo < 0.45 ? 'conifera' : tipo > 0.86 ? 'arbusto' : 'redonda',
        tom: tons[Math.floor(sorteio() * tons.length)] ?? 'a',
      });
    }
  }
  // Paisagismo interno do campus.
  for (const [x, y] of [[9.3, 11.2], [9.4, 13.8], [9.2, 16.2], [12.2, 10.9], [9.4, 3.0], [13.0, 2.9], [24.0, 3.0], [24.2, 10.4]] as const) {
    arvores.push({ id: `jardim-${x}-${y}`, x, y, escala: 0.85, variante: 'redonda', tom: 'b' });
  }
  return arvores;
}

export const ARVORES: readonly Arvore[] = gerarArvores();

export interface PosteLuz {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export const POSTES: readonly PosteLuz[] = Array.from({ length: 14 }, (_, i) => ({
  id: `poste-${i}`,
  x: -10 + i * 5,
  y: VIA_PRINCIPAL_Y[0] - 0.35,
})).filter((p) => visivel(p.x, p.y) && !(p.x > 12 && p.x < 21));
