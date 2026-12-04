import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { textos as en } from './en';
import { textos as pt } from './pt-BR';

export type Idioma = 'en' | 'pt-BR';

// O contrato estrutural do catálogo inglês é conferido em en.ts. O proxy mantém
// as leituras históricas de textos nos componentes sincronizadas com a escolha.
let catalogoAtual: typeof pt = en as unknown as typeof pt;
export const textos = new Proxy(pt, {
  get(_alvo, propriedade) {
    return Reflect.get(catalogoAtual, propriedade);
  },
}) as typeof pt;

interface ContextoIdioma {
  readonly idioma: Idioma;
  readonly alterarIdioma: (proximo: Idioma) => void;
  readonly textos: typeof pt;
}

const Contexto = createContext<ContextoIdioma | null>(null);

export function IdiomaProvider({ children }: { readonly children: ReactNode }) {
  const [idioma, definirIdioma] = useState<Idioma>(() => {
    catalogoAtual = en as unknown as typeof pt;
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);

  const alterarIdioma = (proximo: Idioma) => {
    catalogoAtual = proximo === 'en' ? en as unknown as typeof pt : pt;
    definirIdioma(proximo);
  };

  return (
    <Contexto.Provider value={{ idioma, alterarIdioma, textos }}>
      {children}
    </Contexto.Provider>
  );
}

export function useIdioma(): ContextoIdioma {
  const contexto = useContext(Contexto);
  if (contexto === null) throw new Error('IdiomaProvider ausente');
  return contexto;
}

export function idiomaAtual(): Idioma {
  return catalogoAtual === pt ? 'pt-BR' : 'en';
}
