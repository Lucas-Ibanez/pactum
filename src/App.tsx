import { abertura } from './gerado/abertura';
import VisaoGeral from './telas/VisaoGeral';
import { textos } from './textos/pt-BR';

export default function App() {
  return (
    <div className="pactum-ui">
      <a className="pular" href="#conteudo">
        {textos.pular}
      </a>
      <VisaoGeral />
      <footer className="rodape">
        {textos.rodape.cenario} {abertura.versao} ·{' '}
        <span className="referencia">
          {abertura.acordo} · {abertura.hash.slice(0, 12)}
        </span>
      </footer>
    </div>
  );
}
