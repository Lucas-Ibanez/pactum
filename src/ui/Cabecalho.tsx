import { textos } from '../textos/pt-BR';
import { formatarInstante } from './formatos';

export interface CabecalhoProps {
  readonly instante: string | null;
}

export default function Cabecalho({ instante }: CabecalhoProps) {
  const instanteFormatado =
    instante !== null ? formatarInstante(instante) : null;

  return (
    <header className="cabecalho" data-pactum-theme="dark">
      <div className="cabecalho-interior">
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

        {instanteFormatado !== null && (
          <div className="cabecalho-tempo">
            <span className="cabecalho-posicao valor-numerico">
              {textos.posicaoCabecalho(instanteFormatado)}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
