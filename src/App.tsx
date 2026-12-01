import CartaoAcordo from './ui/CartaoAcordo';
import { abertura } from './gerado/abertura';
import { textos } from './textos/pt-BR';

export default function App(){
  const posicao=new Intl.DateTimeFormat('pt-BR',{timeZone:abertura.fuso,dateStyle:'short',timeStyle:'short'}).format(new Date(abertura.instante));
  return <div className="pactum-ui">
    <a className="pular" href="#conteudo">Pular para o conteúdo</a>
    <header className="cabecalho" data-pactum-theme="dark">
      <img src="/branding/assets/logos/svg/pactum-horizontal-reverse.svg" alt="Pactum" width="180"/>
      <span>{textos.ficcao}</span>
    </header>
    <main id="conteudo" tabIndex={-1}>
      <p className="rotulo">{textos.slogan}</p>
      <h1>{textos.titulo}</h1>
      <p className="introducao">{textos.introducao}</p>
      <p className="contexto">Período de referência: novembro de 2035 · Abertura: {posicao}, Nova York.</p>
      <CartaoAcordo/>
      <aside className="limite" aria-label="Escopo desta versão">{textos.limite}</aside>
    </main>
    <footer>Cenário {abertura.versao} · <span className="referencia">{abertura.acordo} · {abertura.hash.slice(0,12)}</span></footer>
  </div>;
}
