import { Component, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { FileText } from 'lucide-react';
import { abertura } from '../gerado/abertura';
import { textos } from '../textos/pt-BR';

const Documento=lazy(()=>import('./DocumentoAbertura'));
class LimiteDocumento extends Component<{children:ReactNode},{erro:boolean}>{
  state={erro:false};
  static getDerivedStateFromError(){return {erro:true};}
  render(){return this.state.erro?<p role="alert">{textos.falha}</p>:this.props.children;}
}
export default function CartaoAcordo(){
  return <section className="cartao" aria-labelledby="titulo-acordo">
    <span className="referencia">{abertura.acordo} · E00</span>
    <h2 id="titulo-acordo">{textos.cartao}</h2>
    <p>{textos.descricao}</p>
    <p className="origem">Origem: D01 · Extratos do acordo · versão do cenário {abertura.versao}</p>
    <Dialog.Root>
      <Dialog.Trigger className="botao"><FileText aria-hidden="true" size={20}/>{textos.abrir}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fundo-detalhe"/>
        <Dialog.Popup className="detalhe">
          <header className="titulo-detalhe">
            <div><p className="rotulo">{textos.sintetico} · D01</p><Dialog.Title>{textos.detalhe}</Dialog.Title></div>
            <Dialog.Close className="botao secundario">{textos.fechar}</Dialog.Close>
          </header>
          <Dialog.Description>Fonte canônica conhecida na abertura E00. Disponível em {new Intl.DateTimeFormat('pt-BR',{timeZone:abertura.fuso,dateStyle:'short',timeStyle:'short'}).format(new Date(abertura.documento.disponivelEm))}, Nova York.</Dialog.Description>
          <LimiteDocumento><Suspense fallback={<p role="status">{textos.carregando}</p>}><Documento/></Suspense></LimiteDocumento>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </section>;
}
