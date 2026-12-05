import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { useIdioma } from '../textos/idioma';

type Modo = 'guiado' | 'livre';
const Contexto = createContext<{ modo: Modo; alterarModo: (modo: Modo) => void } | null>(null);
export function ModoNavegacaoProvider({ children }: { readonly children: ReactNode }) {
  const [modo, alterarModo] = useState<Modo>('guiado');
  return <Contexto.Provider value={{ modo, alterarModo }}>{children}</Contexto.Provider>;
}
export function useModoNavegacao() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('ModoNavegacaoProvider ausente');
  return contexto;
}
export function SeletorModo() {
  const { modo, alterarModo } = useModoNavegacao();
  const { idioma } = useIdioma();
  const en = idioma === 'en';
  return <fieldset className="seletor-modo" data-pactum-theme="light">
    <legend className="somente-leitor">{en ? 'Navigation mode' : 'Modo de navegação'}</legend>
    {(['guiado', 'livre'] as const).map((opcao) => <button type="button" key={opcao} aria-pressed={modo === opcao} onClick={() => alterarModo(opcao)}>{opcao === 'guiado' ? (en ? 'Guided' : 'Guiado') : (en ? 'Free' : 'Livre')}</button>)}
  </fieldset>;
}
