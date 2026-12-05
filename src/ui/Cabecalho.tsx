import { useIdioma } from '../textos/idioma';
import { SeletorIdioma } from './idioma';
import { formatarInstante } from './formatos';
import logo from '../../design/branding/assets/logos/svg/pactum-horizontal-reverse.svg';
import logoClaro from '../../design/branding/assets/logos/svg/pactum-horizontal-color.svg';
import { Popover } from '@base-ui/react/popover';
import { Menu, X } from 'lucide-react';
import { SeletorTema, useTema } from './Tema';
import { SeletorModo, useModoNavegacao } from './ModoNavegacao';

export interface CabecalhoProps {
  readonly instante: string | null;
  readonly compacto: boolean;
}

export default function Cabecalho({ instante, compacto }: CabecalhoProps) {
  const { textos, idioma } = useIdioma();
  const en = idioma === 'en';
  const { tema } = useTema();
  const { modo } = useModoNavegacao();
  const instanteFormatado =
    instante !== null ? formatarInstante(instante) : null;

  return (
    <header className="cabecalho" data-pactum-theme={tema === 'dark' ? 'light' : 'dark'}>
      <div className="cabecalho-interior">
        <div className="cabecalho-identidade">
          <img
            src={tema === 'dark' ? logoClaro : logo}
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
            <Popover.Trigger className="botao-preferencias" aria-label={en ? 'Navigation, language and appearance settings' : 'Opções de navegação, idioma e aparência'} title={modo === 'guiado' ? (en ? 'Guided mode' : 'Modo guiado') : (en ? 'Free mode' : 'Modo livre')}>
              <Menu size={22} aria-hidden="true" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="end" sideOffset={12} className="preferencias-posicao">
                <Popover.Popup className="preferencias-painel">
                  <div className="preferencias-titulo">
                    <Popover.Title>{en ? 'Preferences' : 'Preferências'}</Popover.Title>
                    <Popover.Close className="preferencias-fechar" aria-label={en ? 'Close preferences' : 'Fechar preferências'}><X size={18} aria-hidden="true" /></Popover.Close>
                  </div>
                  <div className="preferencias-linha"><span>{en ? 'Navigation' : 'Navegação'}</span><SeletorModo /></div>
                  <p className="preferencias-ajuda">{modo === 'guiado' ? (en ? 'Follow the story step by step.' : 'Acompanhe a história passo a passo.') : (en ? 'Choose any stage or event. Guided mode resumes where you left off.' : 'Escolha qualquer etapa ou acontecimento. O modo guiado retoma de onde você parou.')}</p>
                  <div className="preferencias-linha"><span>{en ? 'Language' : 'Idioma'}</span><SeletorIdioma /></div>
                  <div className="preferencias-linha"><span>{en ? 'Appearance' : 'Aparência'}</span><SeletorTema /></div>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ) : (
          <div className="preferencias-iniciais"><SeletorModo /><SeletorTema /><SeletorIdioma /></div>
        )}
        </div>
      </div>
    </header>
  );
}
