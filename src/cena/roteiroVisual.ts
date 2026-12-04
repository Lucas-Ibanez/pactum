import type { PassoAnalista } from '../ui/posesAnalista';
import type { Coordenada3D } from './mundo';
import {
  CENTRO_BANCO_3D,
  CENTRO_CAMPUS_3D,
  CENTRO_FUNDACAO_3D,
  MEDIDOR_3D,
} from './mundo';
import { porcentagemNumerica } from './primitivas';

export type FocoVisual = 'panorama' | 'agua' | 'acordo' | 'perimetro' | 'economia';
export type PosicaoGuia =
  | 'inferior-esquerda'
  | 'inferior-direita'
  | 'superior-direita'
  | 'superior-esquerda';

export interface RoteiroVisual {
  readonly foco: FocoVisual;
  readonly zoom: number;
  /** Deslocamentos da câmera em porcentagem do quadro. */
  readonly x: number;
  readonly y: number;
  readonly guia: PosicaoGuia;
}

interface Plano {
  readonly foco: FocoVisual;
  readonly zoom: number;
  readonly alvo: Coordenada3D;
  readonly guia: PosicaoGuia;
}

const MEIO_TORRE_MEDIDOR: Coordenada3D = [10.2, 22.0, 2.0];
const MEIO_MEDIDOR_FUNDACAO: Coordenada3D = [21.4, 17.8, 1.6];
const MEIO_V3_MEDIDOR: Coordenada3D = [16.2, 18.3, 1.5];
const MEIO_BANCO_FUNDACAO: Coordenada3D = [27.0, 9.4, 2.2];
const CAMPUS_E_MEDIDOR: Coordenada3D = [19.0, 14.0, 1.0];

/** Enquadramentos de apresentação; não projetam valores nem estados do caso. */
const PLANOS: Readonly<Record<PassoAnalista, Plano>> = {
  inicio: { foco: 'panorama', zoom: 1.12, alvo: [16.8, 14.0, 0], guia: 'inferior-esquerda' },
  E00: { foco: 'agua', zoom: 1.75, alvo: MEDIDOR_3D, guia: 'superior-direita' },
  E01: { foco: 'agua', zoom: 1.55, alvo: MEIO_TORRE_MEDIDOR, guia: 'inferior-direita' },
  E02: { foco: 'agua', zoom: 1.9, alvo: MEDIDOR_3D, guia: 'inferior-direita' },
  E03: { foco: 'agua', zoom: 1.7, alvo: MEDIDOR_3D, guia: 'inferior-direita' },
  E04: { foco: 'agua', zoom: 1.25, alvo: MEIO_MEDIDOR_FUNDACAO, guia: 'superior-esquerda' },
  E05: { foco: 'agua', zoom: 1.55, alvo: MEIO_V3_MEDIDOR, guia: 'superior-direita' },
  E06: { foco: 'agua', zoom: 1.85, alvo: MEDIDOR_3D, guia: 'superior-direita' },
  E07: { foco: 'agua', zoom: 1.65, alvo: MEDIDOR_3D, guia: 'superior-direita' },
  E08: { foco: 'acordo', zoom: 1.5, alvo: CENTRO_BANCO_3D, guia: 'inferior-esquerda' },
  E09: { foco: 'acordo', zoom: 1.42, alvo: MEIO_BANCO_FUNDACAO, guia: 'inferior-esquerda' },
  E10: { foco: 'acordo', zoom: 1.55, alvo: CENTRO_BANCO_3D, guia: 'inferior-esquerda' },
  E11: { foco: 'acordo', zoom: 1.16, alvo: CAMPUS_E_MEDIDOR, guia: 'inferior-direita' },
  E12: { foco: 'acordo', zoom: 1.24, alvo: CAMPUS_E_MEDIDOR, guia: 'inferior-direita' },
  E13: { foco: 'acordo', zoom: 1.45, alvo: MEIO_BANCO_FUNDACAO, guia: 'inferior-esquerda' },
  E13B: { foco: 'acordo', zoom: 1.5, alvo: CENTRO_FUNDACAO_3D, guia: 'inferior-esquerda' },
  E14: { foco: 'perimetro', zoom: 1.2, alvo: CENTRO_CAMPUS_3D, guia: 'inferior-esquerda' },
  conta: { foco: 'economia', zoom: 1.08, alvo: [17.4, 13.0, 0], guia: 'inferior-esquerda' },
  conclusao: { foco: 'panorama', zoom: 1.04, alvo: [16.8, 14.6, 0], guia: 'inferior-esquerda' },
};

/** Onde o alvo deve ficar no quadro para não disputar espaço com a guia. */
const POSICAO_DESEJADA: Readonly<Record<PosicaoGuia, readonly [number, number]>> = {
  'inferior-esquerda': [55, 40],
  'inferior-direita': [45, 40],
  'superior-direita': [45, 60],
  'superior-esquerda': [55, 60],
};

function limitar(valor: number, limite: number): number {
  return Math.max(-limite, Math.min(limite, valor));
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

function calcular(plano: Plano): RoteiroVisual {
  const alvo = porcentagemNumerica(plano.alvo[0], plano.alvo[1], plano.alvo[2]);
  const [desejadoX, desejadoY] = POSICAO_DESEJADA[plano.guia];
  // A escala acontece pelo centro; o deslocamento leva o alvo à posição desejada
  // sem nunca expor a borda do desenho (|t| ≤ (zoom − 1) · 50).
  const folga = (plano.zoom - 1) * 50;
  return {
    foco: plano.foco,
    zoom: plano.zoom,
    x: arredondar(limitar(desejadoX - 50 - (alvo.x - 50) * plano.zoom, folga)),
    y: arredondar(limitar(desejadoY - 50 - (alvo.y - 50) * plano.zoom, folga)),
    guia: plano.guia,
  };
}

const ROTEIRO = Object.fromEntries(
  (Object.entries(PLANOS) as [PassoAnalista, Plano][]).map(([passo, plano]) => [passo, calcular(plano)]),
) as Readonly<Record<PassoAnalista, RoteiroVisual>>;

export function roteiroVisual(passo: PassoAnalista): RoteiroVisual {
  return ROTEIRO[passo];
}
