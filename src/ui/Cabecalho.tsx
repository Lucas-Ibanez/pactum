import { textos } from '../textos/pt-BR';
import { formatarInstante } from './formatos';

export interface CabecalhoProps {
  readonly instante: string;
}

export default function Cabecalho({ instante }: CabecalhoProps) {
  const instanteFormatado = formatarInstante(instante);

  return (
    <header className="cabecalho" data-pactum-theme="dark">
      <div className="cabecalho-interior">
        <div className="cabecalho-topo">
          <div className="cabecalho-identidade">
            <img
              src="/branding/assets/logos/svg/pactum-horizontal-reverse.svg"
              alt={textos.marca}
              width={168}
              height={40}
              className="cabecalho-logo"
            />
            <div className="cabecalho-contexto">
              <span className="cabecalho-campus">{textos.campus}</span>{' '}
              <span className="cabecalho-ficcao">{textos.ficcao}</span>
            </div>
          </div>

          <div className="cabecalho-tempo">
            <span className="cabecalho-periodo">{textos.periodoApurado}</span>{' '}
            <span className="cabecalho-posicao valor-numerico">
              {textos.posicaoCabecalho(instanteFormatado)}
            </span>
          </div>
        </div>

        <nav className="nav-principal" aria-label={textos.nav.rotulo}>
          <ul className="nav-lista">
            <li className="nav-item">
              <a
                href="#conteudo"
                className="nav-link-atual"
                aria-current="page"
              >
                {textos.nav.visaoGeral}
              </a>
            </li>
            {textos.nav.futuras.map((secao) => (
              <li key={secao} className="nav-item nav-item-futuro">
                <span className="nav-nome-futuro">{secao}</span>{' '}
                <span className="nav-motivo-futuro">
                  {textos.nav.emEtapaPosterior}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
