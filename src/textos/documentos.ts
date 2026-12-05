import type { Idioma } from './idioma';
import metadados from './documentos/metadados.json';

export interface EdicaoDocumento {
  readonly titulo: string;
  readonly emissor: string;
  readonly conteudo: string;
}

type DocumentoBilingue = { readonly pt: EdicaoDocumento; readonly en: EdicaoDocumento };
const arquivos = import.meta.glob<{ default: DocumentoBilingue }>('./documentos/D*.json');

export function metadadosDocumento(id: string, idioma: Idioma) {
  const catalogo: Readonly<Record<string, { pt: Omit<EdicaoDocumento, 'conteudo'>; en: Omit<EdicaoDocumento, 'conteudo'> }>> = metadados;
  return catalogo[id]?.[idioma === 'en' ? 'en' : 'pt'];
}

export async function carregarEdicaoDocumento(id: string, idioma: Idioma): Promise<EdicaoDocumento> {
  const carregar = arquivos[`./documentos/${id}.json`];
  if (!carregar) throw new Error(`Documento indisponível: ${id}`);
  const modulo = await carregar();
  return modulo.default[idioma === 'en' ? 'en' : 'pt'];
}
