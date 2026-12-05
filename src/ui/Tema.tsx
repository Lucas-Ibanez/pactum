import { createContext, useContext, useLayoutEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useIdioma } from '../textos/idioma';

type Tema = 'light' | 'dark';
const ContextoTema = createContext<{ tema: Tema; alterarTema: (tema: Tema) => void } | null>(null);

export function TemaProvider({ children }: { readonly children: ReactNode }) {
  const [tema, alterarTema] = useState<Tema>('light');
  useLayoutEffect(() => {
    document.documentElement.dataset.pactumTheme = tema;
  }, [tema]);
  return <ContextoTema.Provider value={{ tema, alterarTema }}>{children}</ContextoTema.Provider>;
}

export function SeletorTema() {
  const contexto = useContext(ContextoTema);
  const { idioma } = useIdioma();
  if (!contexto) throw new Error('TemaProvider ausente');
  const en = idioma === 'en';
  return (
    <fieldset className="seletor-idioma seletor-tema" data-pactum-theme="light">
      <legend className="somente-leitor">{en ? 'Appearance' : 'Aparência'}</legend>
      {(['light', 'dark'] as const).map((tema) => {
        const nome = tema === 'light' ? (en ? 'Light mode' : 'Modo claro') : (en ? 'Dark mode' : 'Modo escuro');
        const Icone = tema === 'light' ? Sun : Moon;
        return <button key={tema} type="button" data-tema={tema} aria-label={nome} title={nome} aria-pressed={contexto.tema === tema} onClick={() => contexto.alterarTema(tema)}><Icone size={20} aria-hidden="true" /></button>;
      })}
    </fieldset>
  );
}

export function useTema() {
  const contexto = useContext(ContextoTema);
  if (!contexto) throw new Error('TemaProvider ausente');
  return contexto;
}
