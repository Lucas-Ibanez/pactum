import { abertura } from './gerado/abertura';
import Jornada from './telas/Jornada';
import { IdiomaProvider, useIdioma } from './textos/idioma';
import { TemaProvider } from './ui/Tema';
import { ModoNavegacaoProvider } from './ui/ModoNavegacao';
import { useState } from 'react';
import BoasVindas from './ui/BoasVindas';

function ConteudoApp() {
  const { textos } = useIdioma();
  const [entradaConcluida, concluirEntrada] = useState(false);
  return (
    <div className="pactum-ui">
      <a className="pular" href="#conteudo">
        {textos.pular}
      </a>
      <Jornada />
      <BoasVindas aberto={!entradaConcluida} onComecar={() => concluirEntrada(true)} />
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
  return <IdiomaProvider><TemaProvider><ModoNavegacaoProvider><ConteudoApp /></ModoNavegacaoProvider></TemaProvider></IdiomaProvider>;
}
