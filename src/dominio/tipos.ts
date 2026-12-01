/** Contratos de importação conferidos com o pacote 2.0; sem projeção de domínio. */
export type Instante = string;
export type DiaCivil = string;
export type Centavos = number;
export type M3 = number;
export interface Evento {
  id: string;
  ordem: number;
  capitulo: 1 | 2 | 3 | 4 | 5;
  conhecidoEm: Instante;
  ator: string;
  acao: string;
  documentos: string[];
}
export interface Documento {
  id: string;
  titulo: string;
  emissor: string;
  disponivelEm: Instante;
  caminho: string;
  sha256: string;
  sintetico: true;
}
export interface Leitura {
  id: string;
  dia: DiaCivil;
  ponto: 'UM-01';
  volume: M3;
  unidade: 'm3';
  fonte: string;
  documento: string;
  disponivelEm: Instante;
}
export interface Lancamento {
  id: string;
  evento: string;
  registradoEm: Instante;
  ator: string;
  tipo: string;
  referenciaCentavos: Centavos;
  transacao: string | null;
  pedido: string | null;
  documento: string;
  recebidoCentavos: Centavos;
  garantiaCentavos: Centavos;
  pedidoCentavos: Centavos;
  conciliacaoCentavos: Centavos;
}
export interface Pacote {
  id: string;
  versao: string;
  fuso: 'America/New_York';
  sintetico: true;
  atores: Record<string,string>;
  monetarioCentavos: Record<string,Centavos>;
  eventos: Evento[];
  documentos: Documento[];
  leituras: Leitura[];
  lancamentos: Lancamento[];
}
