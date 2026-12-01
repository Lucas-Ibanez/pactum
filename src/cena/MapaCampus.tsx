import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  FileWarning,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { StatusBlocoAguaProjecao } from '../dominio/projecao';
import type { ProjecaoCaso } from '../dominio/projetar';
import type { Foco } from '../replay/navegacao';
import { textos } from '../textos/pt-BR';
import CampusIsometrico, {
  POSICAO_PINO_ACORDO,
  POSICAO_PINO_UM01,
} from './CampusIsometrico';
import { VIEWBOX_ALTURA, VIEWBOX_LARGURA } from './primitivas';

type TomSemantica = 'success' | 'warning' | 'danger' | 'info';

interface VisualStatusAgua {
  readonly tom: TomSemantica;
  readonly Icone: LucideIcon;
}

const visualStatusAgua: Readonly<
  Record<StatusBlocoAguaProjecao, VisualStatusAgua>
> = {
  within_rule: { tom: 'success', Icone: Check },
  above_rule: { tom: 'danger', Icone: ShieldAlert },
  insufficient_evidence: { tom: 'warning', Icone: FileWarning },
  inconclusive: { tom: 'info', Icone: Info },
};

export interface MapaCampusProps {
  readonly projecao: ProjecaoCaso;
  readonly focoAtual: Foco | null;
  readonly onFocar: (foco: Foco | null) => void;
  readonly onAbrirAcordo: (acionador: HTMLButtonElement) => void;
}

export default function MapaCampus({
  projecao,
  focoAtual,
  onFocar,
  onAbrirAcordo,
}: MapaCampusProps) {
  const [mapaVisivel, setMapaVisivel] = useState(true);

  const statusAlerta = projecao.water.alert.status;
  const rotuloUm01 = textos.statusAgua[statusAlerta];
  const visualUm01 = visualStatusAgua[statusAlerta];
  const IconeUm01 = visualUm01.Icone;
  const aguaEmFoco = focoAtual === 'agua';

  const alternarFocoAgua = (): void => {
    onFocar(aguaEmFoco ? null : 'agua');
  };

  return (
    <section className="mapa-campus" aria-labelledby="titulo-mapa-campus">
      <div className="mapa-cabecalho">
        <div className="mapa-cabecalho-texto">
          <h2 id="titulo-mapa-campus">{textos.campusCena.titulo}</h2>
          <p className="mapa-legenda">{textos.campusCena.legenda}</p>
        </div>

        <button
          type="button"
          className="botao secundario"
          aria-expanded={mapaVisivel}
          aria-controls="conteudo-mapa-campus"
          onClick={() => setMapaVisivel((visivel) => !visivel)}
        >
          {mapaVisivel ? (
            <ChevronUp
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
          ) : (
            <ChevronDown
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
          )}
          <span>
            {mapaVisivel
              ? textos.campusCena.ocultarMapa
              : textos.campusCena.mostrarMapa}
          </span>
        </button>
      </div>

      <div
        id="conteudo-mapa-campus"
        className="mapa-area-cena"
        hidden={!mapaVisivel}
      >
        <div
          className="cena-palco"
          style={{ aspectRatio: `${VIEWBOX_LARGURA} / ${VIEWBOX_ALTURA}` }}
        >
          <CampusIsometrico aguaEmFoco={aguaEmFoco} />

          <button
            type="button"
            className={
              aguaEmFoco ? 'pino-campus pino-um01 ativo' : 'pino-campus pino-um01'
            }
            style={{
              left: POSICAO_PINO_UM01.left,
              top: POSICAO_PINO_UM01.top,
            }}
            aria-pressed={aguaEmFoco}
            onClick={alternarFocoAgua}
          >
            <span className="pino-um01-codigo">
              {textos.campusCena.codigoUm01}
            </span>
            <span className="somente-leitor">
              {textos.campusCena.pinoUm01Separador}
            </span>
            <span className={`pino-um01-status selo-${visualUm01.tom}`}>
              <IconeUm01
                aria-hidden="true"
                focusable="false"
                size={14}
                strokeWidth={1.75}
                className="selo-icone"
              />
              <span>{rotuloUm01}</span>
            </span>
          </button>

          <button
            type="button"
            className="pino-campus pino-acordo"
            style={{
              left: POSICAO_PINO_ACORDO.left,
              top: POSICAO_PINO_ACORDO.top,
            }}
            aria-haspopup="dialog"
            onClick={(evento) => onAbrirAcordo(evento.currentTarget)}
          >
            <FileText
              aria-hidden="true"
              focusable="false"
              size={16}
              strokeWidth={1.75}
              className="selo-icone"
            />
            <span>{textos.campusCena.pinoAcordo}</span>
          </button>
        </div>
      </div>

      <div className="pontos-campus">
        <h3 id="titulo-pontos-campus" className="pontos-campus-titulo">
          {textos.campusCena.listaTitulo}
        </h3>
        <ul
          className="lista-pontos-campus"
          aria-labelledby="titulo-pontos-campus"
        >
          <li className="item-ponto-campus">
            <div className="item-ponto-info">
              <span className="item-ponto-nome">
                {textos.campusCena.codigoUm01}
              </span>
              <span className={`selo-estado selo-${visualUm01.tom}`}>
                <IconeUm01
                  aria-hidden="true"
                  focusable="false"
                  size={16}
                  strokeWidth={1.75}
                  className="selo-icone"
                />
                <span>{rotuloUm01}</span>
              </span>
            </div>

            <button
              type="button"
              className={
                aguaEmFoco
                  ? 'botao-destacar ativo botao-ponto-lista'
                  : 'botao-destacar botao-ponto-lista'
              }
              aria-pressed={aguaEmFoco}
              onClick={alternarFocoAgua}
            >
              <Bookmark
                aria-hidden="true"
                focusable="false"
                size={16}
                strokeWidth={1.75}
              />
              <span>{textos.campusCena.destacarUm01Lista}</span>
            </button>
          </li>

          <li className="item-ponto-campus">
            <div className="item-ponto-info">
              <span className="item-ponto-nome">
                {textos.campusCena.pinoAcordo}
              </span>
            </div>

            <button
              type="button"
              className="botao secundario botao-ponto-lista"
              aria-haspopup="dialog"
              onClick={(evento) => onAbrirAcordo(evento.currentTarget)}
            >
              <FileText
                aria-hidden="true"
                focusable="false"
                size={16}
                strokeWidth={1.75}
              />
              <span>{textos.campusCena.abrirAcordoLista}</span>
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
