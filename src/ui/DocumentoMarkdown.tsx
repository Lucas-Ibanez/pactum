import { useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { textos } from '../textos/idioma';
import { useRegiaoRolavel } from './useRegiaoRolavel';

export interface DocumentoMarkdownProps {
  readonly conteudo: string;
  readonly rotuloArtigo: string;
  readonly rotuloTabela?: string;
  readonly legendaTabela?: string;
}

interface TabelaRolavelProps {
  readonly rotulo: string;
  readonly legenda: string;
  readonly chaveConteudo: string;
  readonly children?: ReactNode;
}

function TabelaRolavel({
  rotulo,
  legenda,
  chaveConteudo,
  children,
}: TabelaRolavelProps) {
  const regiaoRef = useRef<HTMLDivElement | null>(null);
  const rolavel = useRegiaoRolavel(regiaoRef, chaveConteudo);

  return (
    <div
      ref={regiaoRef}
      className="tabela-scroll"
      role="region"
      aria-label={rotulo}
      tabIndex={rolavel ? 0 : undefined}
    >
      <table>
        <caption>{legenda}</caption>
        {children}
      </table>
    </div>
  );
}

export default function DocumentoMarkdown({
  conteudo,
  rotuloArtigo,
  rotuloTabela = textos.evidencias.tabelaRegiao,
  legendaTabela = textos.evidencias.tabelaLegenda,
}: DocumentoMarkdownProps) {
  const componentes = useMemo(
    () => ({
      h1: ({ children }: { readonly children?: ReactNode }) => (
        <h3>{children}</h3>
      ),
      h2: ({ children }: { readonly children?: ReactNode }) => (
        <h3>{children}</h3>
      ),
      a: ({ children }: { readonly children?: ReactNode }) => (
        <span>{children}</span>
      ),
      img: () => null,
      table: ({ children }: { readonly children?: ReactNode }) => (
        <TabelaRolavel
          rotulo={rotuloTabela}
          legenda={legendaTabela}
          chaveConteudo={conteudo}
        >
          {children}
        </TabelaRolavel>
      ),
      th: ({ children }: { readonly children?: ReactNode }) => (
        <th scope="col">{children}</th>
      ),
    }),
    [rotuloTabela, legendaTabela, conteudo],
  );

  return (
    <article className="documento" aria-label={rotuloArtigo}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={() => ''}
        components={componentes}
      >
        {conteudo}
      </Markdown>
    </article>
  );
}
