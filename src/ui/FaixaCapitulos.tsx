import { capitulos } from '../replay/navegacao';
import type { Capitulo } from '../replay/navegacao';
import { textos } from '../textos/pt-BR';

export interface FaixaCapitulosProps {
  readonly capituloAtual: Capitulo;
  readonly onSaltarCapitulo: (capitulo: Capitulo) => void;
}

export default function FaixaCapitulos({
  capituloAtual,
  onSaltarCapitulo,
}: FaixaCapitulosProps) {
  return (
    <nav className="faixa-capitulos" aria-label={textos.capitulos.regiao}>
      <ol className="lista-capitulos">
        {capitulos.map((cap) => {
          const ativo = cap.numero === capituloAtual;
          return (
            <li key={cap.numero} className="item-capitulo">
              <button
                type="button"
                className={ativo ? 'botao-capitulo ativo' : 'botao-capitulo'}
                aria-current={ativo ? 'step' : undefined}
                onClick={() => onSaltarCapitulo(cap.numero)}
              >
                {textos.capitulos.titulos[cap.numero]}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
