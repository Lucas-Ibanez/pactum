import { Dialog } from '@base-ui/react/dialog';
import { ArrowRight, Route } from 'lucide-react';
import { useIdioma } from '../textos/idioma';
import { obterRetratoAnalista } from './posesAnalista';
import { SeletorIdioma } from './idioma';
import { SeletorTema } from './Tema';
import { SeletorModo } from './ModoNavegacao';

export default function BoasVindas({ aberto, onComecar }: {
  readonly aberto: boolean;
  readonly onComecar: () => void;
}) {
  const { textos } = useIdioma();
  const t = textos.boasVindas;
  const retrato = obterRetratoAnalista('inicio');
  return <Dialog.Root open={aberto} onOpenChange={(proximoAberto, detalhes) => {
    if (!proximoAberto && detalhes.reason === 'close-press') onComecar();
  }} onOpenChangeComplete={(proximoAberto) => {
    if (!proximoAberto) document.getElementById('conteudo')?.focus({ preventScroll: true });
  }}>
    <Dialog.Portal>
      <Dialog.Backdrop className="boas-vindas-fundo" />
      <Dialog.Popup className="boas-vindas" finalFocus={false}>
        <aside className="boas-vindas-laura">
          <img src={retrato.src} srcSet={retrato.srcset} sizes="220px" width={220} height={220} alt={textos.jornada.analista.retratoAlt} />
          <strong>{textos.jornada.analista.nome}</strong>
          <span>{textos.jornada.analista.cargo}</span>
        </aside>
        <div className="boas-vindas-conteudo">
          <p className="boas-vindas-marca">Pactum Campus</p>
          <Dialog.Title>{t.titulo}</Dialog.Title>
          <Dialog.Description>{t.saudacao}</Dialog.Description>
          <div className="boas-vindas-opcoes">
            <div className="boas-vindas-opcao"><span>{t.idioma}</span><SeletorIdioma /></div>
            <div className="boas-vindas-opcao"><span>{t.aparencia}</span><SeletorTema /></div>
            <div className="boas-vindas-opcao"><span>{t.navegacao}</span><SeletorModo /></div>
          </div>
          <div className="boas-vindas-recomendacao">
            <strong><Route size={18} aria-hidden="true" />{t.recomendado}</strong>
            <p>{t.orientacao}</p>
          </div>
          <p className="boas-vindas-nota">{t.alterarDepois}</p>
          <Dialog.Close className="botao primario boas-vindas-comecar">{t.comecar}<ArrowRight size={18} aria-hidden="true" /></Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
