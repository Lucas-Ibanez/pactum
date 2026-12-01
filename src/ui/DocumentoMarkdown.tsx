import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { textos } from '../textos/pt-BR';

export interface DocumentoMarkdownProps {
  readonly conteudo: string;
  readonly rotuloArtigo: string;
  readonly rotuloTabela?: string;
  readonly legendaTabela?: string;
}

export default function DocumentoMarkdown({
  conteudo,
  rotuloArtigo,
  rotuloTabela = textos.evidencias.tabelaRegiao,
  legendaTabela = textos.evidencias.tabelaLegenda,
}: DocumentoMarkdownProps) {
  return (
    <article className="documento" aria-label={rotuloArtigo}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={() => ''}
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h3>{children}</h3>,
          a: ({ children }) => <span>{children}</span>,
          img: () => null,
          table: ({ children }) => (
            <div
              className="tabela-scroll"
              role="region"
              aria-label={rotuloTabela}
              tabIndex={0}
            >
              <table>
                <caption>{legendaTabela}</caption>
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => <th scope="col">{children}</th>,
        }}
      >
        {conteudo}
      </Markdown>
    </article>
  );
}
