import analistaAnalisando512 from '../../design/personagens/analista/analista_analisando_512.webp';
import analistaAnalisando1024 from '../../design/personagens/analista/analista_analisando_1024.webp';
import analistaApresentando512 from '../../design/personagens/analista/analista_apresentando_512.webp';
import analistaApresentando1024 from '../../design/personagens/analista/analista_apresentando_1024.webp';
import analistaAtencao512 from '../../design/personagens/analista/analista_atencao_512.webp';
import analistaAtencao1024 from '../../design/personagens/analista/analista_atencao_1024.webp';
import analistaAvatar512 from '../../design/personagens/analista/analista_avatar_512.webp';
import analistaAvatar1024 from '../../design/personagens/analista/analista_avatar_1024.webp';
import analistaBoasVindas512 from '../../design/personagens/analista/analista_boas_vindas_512.webp';
import analistaBoasVindas1024 from '../../design/personagens/analista/analista_boas_vindas_1024.webp';
import analistaConfirmacao512 from '../../design/personagens/analista/analista_confirmacao_512.webp';
import analistaConfirmacao1024 from '../../design/personagens/analista/analista_confirmacao_1024.webp';
import analistaPensativa512 from '../../design/personagens/analista/analista_pensativa_512.webp';
import analistaPensativa1024 from '../../design/personagens/analista/analista_pensativa_1024.webp';
import analistaSemDados512 from '../../design/personagens/analista/analista_sem_dados_512.webp';
import analistaSemDados1024 from '../../design/personagens/analista/analista_sem_dados_1024.webp';
import type { PassoFala } from '../textos/pt-BR';

export type PoseAnalista =
  | 'boas_vindas'
  | 'sem_dados'
  | 'analisando'
  | 'atencao'
  | 'pensativa'
  | 'apresentando'
  | 'confirmacao'
  | 'avatar';

export type PassoAnalista = PassoFala;

interface ArquivosPoseAnalista {
  readonly w512: string;
  readonly w1024: string;
}

export interface RetratoAnalista {
  readonly pose: PoseAnalista;
  readonly src: string;
  readonly srcset: string;
}

/** Recursos WebP (512w e 1024w) de todas as 8 poses da analista Laura Narume (ASSET-01). */
export const RECURSOS_POSE_ANALISTA: Readonly<
  Record<PoseAnalista, ArquivosPoseAnalista>
> = Object.freeze({
  boas_vindas: Object.freeze({
    w512: analistaBoasVindas512,
    w1024: analistaBoasVindas1024,
  }),
  sem_dados: Object.freeze({
    w512: analistaSemDados512,
    w1024: analistaSemDados1024,
  }),
  analisando: Object.freeze({
    w512: analistaAnalisando512,
    w1024: analistaAnalisando1024,
  }),
  atencao: Object.freeze({
    w512: analistaAtencao512,
    w1024: analistaAtencao1024,
  }),
  pensativa: Object.freeze({
    w512: analistaPensativa512,
    w1024: analistaPensativa1024,
  }),
  apresentando: Object.freeze({
    w512: analistaApresentando512,
    w1024: analistaApresentando1024,
  }),
  confirmacao: Object.freeze({
    w512: analistaConfirmacao512,
    w1024: analistaConfirmacao1024,
  }),
  avatar: Object.freeze({
    w512: analistaAvatar512,
    w1024: analistaAvatar1024,
  }),
});

/** Tabela passo -> pose do Complemento v2.2 de API-JORNADA.md. */
export const POSE_POR_PASSO: Readonly<Record<PassoAnalista, PoseAnalista>> =
  Object.freeze({
    inicio: 'boas_vindas',
    E00: 'sem_dados',
    E01: 'analisando',
    E02: 'atencao',
    E03: 'apresentando',
    E04: 'atencao',
    E05: 'pensativa',
    E06: 'analisando',
    E07: 'apresentando',
    E08: 'atencao',
    E09: 'pensativa',
    E10: 'atencao',
    E11: 'pensativa',
    E12: 'analisando',
    E13: 'atencao',
    E13B: 'confirmacao',
    E14: 'atencao',
    conta: 'analisando',
    conclusao: 'apresentando',
  });

/** Devolve pose, src (512w) e srcset (512w e 1024w) para o passo atual. */
export function obterRetratoAnalista(passo: PassoAnalista): RetratoAnalista {
  const pose = POSE_POR_PASSO[passo];
  const arquivos = RECURSOS_POSE_ANALISTA[pose];
  return {
    pose,
    src: arquivos.w512,
    srcset: `${arquivos.w512} 512w, ${arquivos.w1024} 1024w`,
  };
}
