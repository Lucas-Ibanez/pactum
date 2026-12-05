import documento from '../textos/documentos/D01.json';
import { useIdioma } from '../textos/idioma';
import DocumentoMarkdown from './DocumentoMarkdown';

export default function DocumentoAbertura() {
  const { idioma } = useIdioma();
  const ingles = idioma === 'en';
  const edicao = ingles ? documento.en : documento.pt;
  const metadados = ingles
    ? '\n\n## Navigation metadata\n\nTable derived from the manifest; it is not part of the original extract.\n\n| Field | Value |\n| --- | --- |\n| Reference | D01 |\n| Issuer (key) | owner |\n| Availability | 2031-01-01T12:00:00-05:00 |\n'
    : '\n\n## Metadados de navegação\n\nTabela derivada do manifesto; não integra o extrato original.\n\n| Campo | Valor |\n| --- | --- |\n| Referência | D01 |\n| Emissor (chave) | owner |\n| Disponibilidade | 2031-01-01T12:00:00-05:00 |\n';
  return (
    <DocumentoMarkdown
      conteudo={edicao.conteudo + metadados}
      rotuloArtigo={`D01 — ${edicao.titulo}`}
      rotuloTabela={ingles ? 'Document metadata' : 'Metadados do documento'}
      legendaTabela={ingles ? 'Metadata derived from the canonical manifest' : 'Metadados derivados do manifesto canônico'}
    />
  );
}
