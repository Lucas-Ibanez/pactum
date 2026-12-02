import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

const LIMIAR_EXCESSO_PX = 1;

function excedeAreaVisivel(elemento: HTMLElement): boolean {
  const excessoVertical =
    elemento.scrollHeight - elemento.clientHeight > LIMIAR_EXCESSO_PX;
  const excessoHorizontal =
    elemento.scrollWidth - elemento.clientWidth > LIMIAR_EXCESSO_PX;
  return excessoVertical || excessoHorizontal;
}

/**
 * Informa se o contêiner referenciado excede a área visível na vertical ou na
 * horizontal (diferença maior que 1 px), para aplicar `tabIndex={0}` somente
 * quando houver rolagem efetiva.
 */
export function useRegiaoRolavel<T extends HTMLElement>(
  ref: RefObject<T | null>,
  dependencia?: unknown,
): boolean {
  const [rolavel, setRolavel] = useState(false);

  useLayoutEffect(() => {
    let ativo = true;
    const elemento = ref.current;

    if (elemento === null) {
      queueMicrotask(() => {
        if (ativo) {
          setRolavel((anterior) => (anterior ? false : anterior));
        }
      });
      return () => {
        ativo = false;
      };
    }

    const avaliar = (): void => {
      if (!ativo) {
        return;
      }
      const proximo = excedeAreaVisivel(elemento);
      setRolavel((anterior) => (anterior === proximo ? anterior : proximo));
    };

    const observados = new Set<Element>();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(avaliar)
        : null;

    const sincronizarFilhos = (): void => {
      if (resizeObserver === null) {
        return;
      }
      const atuais = new Set<Element>(Array.from(elemento.children));
      for (const antigo of observados) {
        if (!atuais.has(antigo)) {
          resizeObserver.unobserve(antigo);
          observados.delete(antigo);
        }
      }
      for (const filho of atuais) {
        if (!observados.has(filho)) {
          observados.add(filho);
          resizeObserver.observe(filho);
        }
      }
    };

    if (resizeObserver !== null) {
      resizeObserver.observe(elemento);
      sincronizarFilhos();
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            sincronizarFilhos();
            avaliar();
          })
        : null;

    if (mutationObserver !== null) {
      mutationObserver.observe(elemento, { childList: true });
    }

    window.addEventListener('resize', avaliar);
    queueMicrotask(avaliar);
    const idQuadro = window.requestAnimationFrame(avaliar);

    if (typeof document !== 'undefined' && document.fonts !== undefined) {
      void document.fonts.ready.then(avaliar);
    }

    return () => {
      ativo = false;
      window.cancelAnimationFrame(idQuadro);
      window.removeEventListener('resize', avaliar);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
      observados.clear();
    };
  }, [ref, dependencia]);

  return rolavel;
}
