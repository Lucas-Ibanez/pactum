import { useIdioma } from '../textos/idioma';
import { SeletorIdioma } from './idioma';
import { formatarInstante } from './formatos';
import logo from '../../design/branding/assets/logos/svg/pactum-horizontal-reverse.svg';

export interface CabecalhoProps {
  readonly instante: string | null;
}

export default function Cabecalho({ instante }: CabecalhoProps) {
  const { textos } = useIdioma();
  const instanteFormatado =
    instante !== null ? formatarInstante(instante) : null;

  return (
    <header className="cabecalho" data-pactum-theme="dark">
      <div className="cabecalho-interior">
        <div className="cabecalho-identidade">
          <img
            src={logo}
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

        <div className="cabecalho-acoes">
        {instanteFormatado !== null && (
          <div className="cabecalho-tempo">
            <span className="cabecalho-posicao valor-numerico">
              {textos.posicaoCabecalho(instanteFormatado)}
            </span>
          </div>
        )}
        <SeletorIdioma />
        </div>
      </div>
    </header>
  );
}
