import { Component, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { abertura } from '../gerado/abertura';
import { textos } from '../textos/idioma';
import { formatarInstante } from './formatos';

const Documento = lazy(() => import('./DocumentoAbertura'));

class LimiteDocumento extends Component<
  { readonly children: ReactNode },
  { readonly erro: boolean }
> {
  state = { erro: false };

  static getDerivedStateFromError(): { erro: boolean } {
    return { erro: true };
  }

  render(): ReactNode {
    return this.state.erro ? (
      <p role="alert">{textos.falha}</p>
    ) : (
      this.props.children
    );
  }
}

export interface CartaoAcordoProps {
  readonly aberto: boolean;
  readonly onAlterarAberto: (aberto: boolean) => void;
}

export default function CartaoAcordo({
  aberto,
  onAlterarAberto,
}: CartaoAcordoProps) {
  const disponibilidadeFormatada = formatarInstante(
    abertura.documento.disponivelEm,
  );

  return (
    <Dialog.Root open={aberto} onOpenChange={onAlterarAberto}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fundo-detalhe" />
        <Dialog.Popup className="detalhe">
          <header className="titulo-detalhe">
            <div>
              <p className="rotulo">{textos.sintetico} · D01</p>
              <Dialog.Title>{textos.detalhe}</Dialog.Title>
            </div>
            <Dialog.Close className="botao secundario">
              {textos.fechar}
            </Dialog.Close>
          </header>
          <Dialog.Description>
            {textos.disponibilidadeAcordo(disponibilidadeFormatada)}
          </Dialog.Description>
          <LimiteDocumento>
            <Suspense fallback={<p aria-live="polite">{textos.carregando}</p>}>
              <Documento />
            </Suspense>
          </LimiteDocumento>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
