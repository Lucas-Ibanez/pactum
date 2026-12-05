import { useIdioma } from '../textos/idioma';
import { SeletorIdioma } from './idioma';
import { formatarInstante } from './formatos';
import logo from '../../design/branding/assets/logos/svg/pactum-horizontal-reverse.svg';
import { Popover } from '@base-ui/react/popover';
import { Menu, X } from 'lucide-react';
import { SeletorTema } from './Tema';

export interface CabecalhoProps {
  readonly instante: string | null;
  readonly compacto: boolean;
}

export default function Cabecalho({ instante, compacto }: CabecalhoProps) {
  const { textos, idioma } = useIdioma();
  const en = idioma === 'en';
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
        {compacto ? (
          <Popover.Root key="preferencias-caso">
            <Popover.Trigger className="botao-preferencias" aria-label={en ? 'Language and appearance settings' : 'Opções de idioma e aparência'}>
              <Menu size={22} aria-hidden="true" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="end" sideOffset={12} className="preferencias-posicao">
                <Popover.Popup className="preferencias-painel">
                  <div className="preferencias-titulo">
                    <Popover.Title>{en ? 'Preferences' : 'Preferências'}</Popover.Title>
                    <Popover.Close className="preferencias-fechar" aria-label={en ? 'Close preferences' : 'Fechar preferências'}><X size={18} aria-hidden="true" /></Popover.Close>
                  </div>
                  <div className="preferencias-linha"><span>{en ? 'Language' : 'Idioma'}</span><SeletorIdioma /></div>
                  <div className="preferencias-linha"><span>{en ? 'Appearance' : 'Aparência'}</span><SeletorTema /></div>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ) : (
          <div className="preferencias-iniciais"><SeletorTema /><SeletorIdioma /></div>
        )}
        </div>
      </div>
    </header>
  );
}
