import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { FileText } from 'lucide-react';
import { abertura } from '../gerado/abertura';
import { textos } from '../textos/pt-BR';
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
  readonly aberto?: boolean;
  readonly onAlterarAberto?: (aberto: boolean) => void;
  readonly onAbrir?: (acionador: HTMLButtonElement) => void;
}

export default function CartaoAcordo({
  aberto,
  onAlterarAberto,
  onAbrir,
}: CartaoAcordoProps) {
  const [abertoLocal, setAbertoLocal] = useState(false);
  const acionadorLocalRef = useRef<HTMLButtonElement | null>(null);
  const estavaAbertoLocalRef = useRef(false);

  const controlado = aberto !== undefined && onAlterarAberto !== undefined;
  const estaAberto =
    aberto !== undefined && onAlterarAberto !== undefined
      ? aberto
      : abertoLocal;

  const alterarAbertura = (proximoAberto: boolean): void => {
    if (aberto !== undefined && onAlterarAberto !== undefined) {
      onAlterarAberto(proximoAberto);
    } else {
      setAbertoLocal(proximoAberto);
    }
  };

  useEffect(() => {
    if (controlado) {
      return;
    }
    const estavaAberto = estavaAbertoLocalRef.current;
    estavaAbertoLocalRef.current = abertoLocal;
    if (estavaAberto && !abertoLocal) {
      const alvo = acionadorLocalRef.current;
      if (alvo !== null && alvo.isConnected) {
        alvo.focus();
      }
    }
  }, [abertoLocal, controlado]);

  const abrirPeloCartao = (acionador: HTMLButtonElement): void => {
    if (onAbrir !== undefined) {
      onAbrir(acionador);
      return;
    }
    acionadorLocalRef.current = acionador;
    alterarAbertura(true);
  };

  const disponibilidadeFormatada = formatarInstante(
    abertura.documento.disponivelEm,
  );

  return (
    <section className="cartao cartao-acordo" aria-labelledby="titulo-acordo">
      <div className="cartao-acordo-corpo">
        <span className="referencia">{abertura.acordo} · E00</span>
        <h2 id="titulo-acordo">{textos.cartao}</h2>
        <p>{textos.descricao}</p>
        <p className="origem">{textos.origemAcordo(abertura.versao)}</p>
      </div>

      <button
        type="button"
        className="botao secundario"
        aria-haspopup="dialog"
        aria-expanded={estaAberto}
        onClick={(evento) => abrirPeloCartao(evento.currentTarget)}
      >
        <FileText
          aria-hidden="true"
          focusable="false"
          size={18}
          strokeWidth={1.75}
        />
        <span>{textos.abrir}</span>
      </button>

      <Dialog.Root open={estaAberto} onOpenChange={alterarAbertura}>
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
    </section>
  );
}
