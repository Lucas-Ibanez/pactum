import { abertura } from './gerado/abertura';
import Jornada from './telas/Jornada';
import { IdiomaProvider, useIdioma } from './textos/idioma';
import { TemaProvider } from './ui/Tema';

function ConteudoApp() {
  const { textos } = useIdioma();
  return (
    <div className="pactum-ui">
      <a className="pular" href="#conteudo">
        {textos.pular}
      </a>
      <Jornada />
      <footer className="rodape">
        {textos.rodape.cenario} {abertura.versao} ·{' '}
        <span className="referencia">
          {abertura.acordo} · {abertura.hash.slice(0, 12)}
        </span>
      </footer>
    </div>
  );
}

export default function App() {
  return <IdiomaProvider><TemaProvider><ConteudoApp /></TemaProvider></IdiomaProvider>;
}
