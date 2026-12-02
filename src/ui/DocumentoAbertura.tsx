import { useRef } from 'react';
import type { ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import conteudo from '../gerado/documento-abertura';
import { useRegiaoRolavel } from './useRegiaoRolavel';

function TabelaAbertura({ children }: { readonly children?: ReactNode }) {
  const regiaoRef = useRef<HTMLDivElement | null>(null);
  const rolavel = useRegiaoRolavel(regiaoRef, conteudo);

  return (
    <div
      ref={regiaoRef}
      className="tabela-scroll"
      role="region"
      aria-label="Metadados do documento"
      tabIndex={rolavel ? 0 : undefined}
    >
      <table>
        <caption>Metadados derivados do manifesto canônico</caption>
        {children}
      </table>
    </div>
  );
}

export default function DocumentoAbertura() {
  return (
    <article className="documento" aria-label="D01 — documento sintético">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={() => ''}
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h3>{children}</h3>,
          a: ({ children }) => <span>{children}</span>,
          img: () => null,
          table: TabelaAbertura,
          th: ({ children }) => <th scope="col">{children}</th>,
        }}
      >
        {conteudo}
      </Markdown>
    </article>
  );
}
