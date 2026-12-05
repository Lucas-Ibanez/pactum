import { Component, lazy, Suspense, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { AlertCircle, Info } from 'lucide-react';
import { carregarEdicaoDocumento, metadadosDocumento } from '../textos/documentos';
import { textos, useIdioma } from '../textos/idioma';
import type { EvidenciaPassoItem } from './EvidenciasPasso';
import { formatarInstante } from './formatos';

const DocumentoMarkdown = lazy(() => import('./DocumentoMarkdown'));

class LimiteDocumentoVisor extends Component<
  { readonly erroFallback: ReactNode; readonly children: ReactNode },
  { readonly erro: boolean }
> {
  state = { erro: false };

  static getDerivedStateFromError(): { erro: boolean } {
    return { erro: true };
  }

  render(): ReactNode {
    return this.state.erro ? this.props.erroFallback : this.props.children;
  }
}

type EstadoCarga =
  | { readonly status: 'pronto'; readonly chave: number; readonly idioma: string; readonly conteudo: string }
  | { readonly status: 'erro'; readonly chave: number; readonly idioma: string };

export interface VisorDocumentoProps {
  readonly documento: EvidenciaPassoItem | null;
  readonly chaveAbertura: number;
  readonly versaoCenario: string;
  readonly onFechar: () => void;
}

export default function VisorDocumento({
  documento,
  chaveAbertura,
  versaoCenario,
  onFechar,
}: VisorDocumentoProps) {
  const { idioma } = useIdioma();
  const [carga, setCarga] = useState<EstadoCarga | null>(null);

  const documentoId = documento?.id ?? null;

  useEffect(() => {
    if (documentoId === null) {
      return;
    }

    let cancelado = false;
    carregarEdicaoDocumento(documentoId, idioma)
      .then((modulo) => {
        if (!cancelado) {
          setCarga({
            status: 'pronto',
            chave: chaveAbertura,
            conteudo: modulo.conteudo,
            idioma,
          });
        }
      })
      .catch(() => {
        if (!cancelado) {
          setCarga({ status: 'erro', chave: chaveAbertura, idioma });
        }
      });

    return () => {
      cancelado = true;
    };
  }, [documentoId, chaveAbertura, idioma]);

  const aberto = documento !== null;
  const cargaAtual =
    aberto && carga !== null && carga.chave === chaveAbertura && carga.idioma === idioma ? carga : null;

  const metadados = documento ? metadadosDocumento(documento.id, idioma) : undefined;
  const tituloVisor =
    documento !== null
      ? textos.evidencias.tituloVisor(documento.id, metadados?.titulo ?? documento.titulo)
      : '';
  const disponibilidadeFormatada =
    documento !== null ? formatarInstante(documento.disponivelEm) : '';
  const hashCurto = documento !== null ? documento.sha256.slice(0, 12) : '';

  const estadoCarregando = (
    <p role="status" className="visor-estado">
      {textos.evidencias.carregando}
    </p>
  );

  const estadoErro = (
    <div role="alert" className="visor-estado visor-erro">
      <AlertCircle
        aria-hidden="true"
        focusable="false"
        size={18}
        strokeWidth={1.75}
        className="visor-erro-icone"
      />
      <span>{textos.evidencias.falha}</span>
    </div>
  );

  return (
    <Dialog.Root
      open={aberto}
      onOpenChange={(proximoAberto) => {
        if (!proximoAberto) {
          onFechar();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fundo-detalhe" />
        <Dialog.Popup className="detalhe visor-documento">
          {documento !== null && (
            <>
              <header className="titulo-detalhe">
                <div className="visor-cabecalho-titulo">
                  <span className="selo-estado selo-neutral selo-sintetico">
                    <Info
                      aria-hidden="true"
                      focusable="false"
                      size={15}
                      strokeWidth={1.75}
                      className="selo-icone"
                    />
                    <span>{textos.sintetico}</span>
                  </span>
                  <Dialog.Title>{tituloVisor}</Dialog.Title>
                </div>
                <Dialog.Close className="botao secundario">
                  {textos.evidencias.fechar}
                </Dialog.Close>
              </header>

              <div className="visor-metadados">
                <p className="visor-meta-linha">
                  <span className="visor-meta-rotulo">
                    {textos.evidencias.emissorPrefixo}
                  </span>{' '}
                  <span>{metadados?.emissor ?? documento.emissor}</span>
                </p>
                <p className="visor-meta-linha valor-numerico">
                  <span className="visor-meta-rotulo">
                    {textos.evidencias.disponivelDesdeCabecalhoPrefixo}
                  </span>{' '}
                  <span>{disponibilidadeFormatada}</span>
                </p>
                <p className="visor-meta-linha valor-numerico">
                  <span className="visor-meta-rotulo">
                    {textos.evidencias.versaoCenarioPrefixo}
                  </span>{' '}
                  <span>{versaoCenario}</span>
                  {' · '}
                  <span className="referencia" title={idioma === 'en' ? 'SHA-256 of the original source' : 'SHA-256 da fonte original'}>{hashCurto}</span>
                </p>
              </div>

              {cargaAtual === null && estadoCarregando}

              {cargaAtual?.status === 'erro' && estadoErro}

              {cargaAtual?.status === 'pronto' && (
                <LimiteDocumentoVisor
                  key={chaveAbertura}
                  erroFallback={estadoErro}
                >
                  <Suspense fallback={estadoCarregando}>
                    <DocumentoMarkdown
                      conteudo={cargaAtual.conteudo}
                      rotuloArtigo={tituloVisor}
                    />
                  </Suspense>
                </LimiteDocumentoVisor>
              )}
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
