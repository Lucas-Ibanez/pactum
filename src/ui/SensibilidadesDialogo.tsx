import { useRef } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import type { ResultadoEconomia } from '../dominio/economia';
import { textos } from '../textos/idioma';
import { formatarDiferencaDinheiro, formatarDinheiro } from './formatos';
import { useRegiaoRolavel } from './useRegiaoRolavel';

export interface SensibilidadeItem {
  readonly id: string;
  readonly resultado: ResultadoEconomia;
}

export interface SensibilidadesDialogoProps {
  readonly aberto: boolean;
  readonly sensibilidades: readonly SensibilidadeItem[];
  readonly onFechar: () => void;
}

interface TabelaSensibilidadesProps {
  readonly sensibilidades: readonly SensibilidadeItem[];
}

function TabelaSensibilidades({ sensibilidades }: TabelaSensibilidadesProps) {
  const tabelaRegiaoRef = useRef<HTMLDivElement | null>(null);
  const tabelaRolavel = useRegiaoRolavel(
    tabelaRegiaoRef,
    sensibilidades.length,
  );

  return (
    <div
      ref={tabelaRegiaoRef}
      className="sensibilidades-tabela-regiao"
      role="region"
      aria-label={textos.conta.sensibilidades.regiaoTabela}
      tabIndex={tabelaRolavel ? 0 : undefined}
    >
      <table className="tabela-economia tabela-sensibilidades">
        <caption>{textos.conta.sensibilidades.legendaTabela}</caption>
        <thead>
          <tr>
            <th scope="col">{textos.conta.sensibilidades.colunaCenario}</th>
            <th scope="col" className="coluna-numerica">
              {textos.conta.sensibilidades.colunaComPactum}
            </th>
            <th scope="col" className="coluna-numerica">
              {textos.conta.sensibilidades.colunaAlternativa}
            </th>
            <th scope="col" className="coluna-numerica">
              {textos.conta.sensibilidades.colunaDiferenca}
            </th>
          </tr>
        </thead>
        <tbody>
          {sensibilidades.map(({ id, resultado }) => {
            const primeiroAno = resultado.anos[0];
            if (primeiroAno === undefined) {
              throw new Error(
                `Cenário de sensibilidade sem anos calculados: ${id}`,
              );
            }
            const rotulo = textos.conta.sensibilidades.rotulosPorId[id] ?? id;

            return (
              <tr
                key={id}
                className={id === 'base' ? 'linha-cenario-base' : undefined}
              >
                <th scope="row">{rotulo}</th>
                <td className="coluna-numerica valor-numerico">
                  {formatarDinheiro(
                    resultado.equivalenteAnualComPactumCentavos,
                  )}
                </td>
                <td className="coluna-numerica valor-numerico">
                  {formatarDinheiro(primeiroAno.alternativaCentavos)}
                </td>
                <td className="coluna-numerica valor-numerico">
                  {formatarDiferencaDinheiro(
                    resultado.diferencaEquivalenteAnualCentavos,
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function SensibilidadesDialogo({
  aberto,
  sensibilidades,
  onFechar,
}: SensibilidadesDialogoProps) {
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
        <Dialog.Popup className="detalhe sensibilidades-dialogo">
          {aberto && (
            <>
              <header className="titulo-detalhe sensibilidades-cabecalho">
                <Dialog.Title>
                  {textos.conta.sensibilidades.titulo}
                </Dialog.Title>
                <Dialog.Close className="botao secundario">
                  {textos.conta.sensibilidades.fechar}
                </Dialog.Close>
              </header>

              <Dialog.Description className="sensibilidades-descricao">
                {textos.conta.sensibilidades.descricao}
              </Dialog.Description>

              <TabelaSensibilidades sensibilidades={sensibilidades} />

              <div className="sensibilidades-notas">
                <p>{textos.conta.sensibilidades.notaDesconto}</p>
                <p>{textos.conta.sensibilidades.notaEmpate}</p>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
