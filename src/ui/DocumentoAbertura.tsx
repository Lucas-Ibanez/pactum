import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import conteudo from '../gerado/documento-abertura';

export default function DocumentoAbertura(){
  return <article className="documento" aria-label="D01 — documento sintético">
    <Markdown remarkPlugins={[remarkGfm]} skipHtml
      urlTransform={()=>''}
      components={{
        h1:({children})=><h3>{children}</h3>,
        h2:({children})=><h3>{children}</h3>,
        a:({children})=><span>{children}</span>,
        img:()=>null,
        table:({children})=><div className="tabela-scroll" role="region" aria-label="Metadados do documento" tabIndex={0}><table><caption>Metadados derivados do manifesto canônico</caption>{children}</table></div>,
        th:({children})=><th scope="col">{children}</th>,
      }}>{conteudo}</Markdown>
  </article>;
}
