import { useEffect, useRef } from 'react';
import { Info, SlidersHorizontal } from 'lucide-react';
import type { ResultadoEconomia } from '../dominio/economia';
import { cenariosEconomia } from '../gerado/economia';
import { textos } from '../textos/idioma';
import EvidenciasPasso from './EvidenciasPasso';
import type { EvidenciaPassoItem } from './EvidenciasPasso';
import {
  formatarDiferencaDinheiro,
  formatarDinheiro,
  formatarPercentualFracao,
} from './formatos';
import { useRegiaoRolavel } from './useRegiaoRolavel';

const cenarioBaseGerado = cenariosEconomia.find(
  (cenario) => cenario.id === 'base',
);

export interface ContaProprietarioProps {
  readonly resultado: ResultadoEconomia;
  readonly evidencias: readonly EvidenciaPassoItem[];
  readonly documentoAbertoId: string | null;
  readonly sensibilidadesAberto: boolean;
  readonly onAbrirSensibilidades: (acionador: HTMLButtonElement) => void;
  readonly onAbrirDocumento: (
    documentoId: string,
    acionador: HTMLButtonElement,
  ) => void;
}

export default function ContaProprietario({
  resultado,
  evidencias,
  documentoAbertoId,
  sensibilidadesAberto,
  onAbrirSensibilidades,
  onAbrirDocumento,
}: ContaProprietarioProps) {
  const regiaoRef = useRef<HTMLDivElement | null>(null);
  const regiaoRolavel = useRegiaoRolavel(regiaoRef, evidencias.length);

  useEffect(() => {
    if (regiaoRef.current !== null) {
      regiaoRef.current.scrollTop = 0;
    }
  }, []);

  if (cenarioBaseGerado === undefined) {
    throw new Error('Cenário base ausente em cenariosEconomia');
  }

  const { parametros } = cenarioBaseGerado;

  return (
    <div
      ref={regiaoRef}
      className="conta-regiao"
      data-rolavel={regiaoRolavel}
      role="region"
      aria-label={textos.conta.regiao}
      tabIndex={regiaoRolavel ? 0 : undefined}
    >
      <div className="conta-conteudo">
        <section
          className="conta-hipotese"
          aria-labelledby="titulo-hipotese-caso"
        >
          <h2
            id="titulo-hipotese-caso"
            className="selo-estado selo-warning conta-selo-hipotese"
          >
            <Info
              aria-hidden="true"
              focusable="false"
              size={15}
              strokeWidth={1.75}
              className="selo-icone"
            />
            <span>{textos.conta.hipotese.selo}</span>
          </h2>
          <p className="conta-hipotese-texto">{textos.conta.hipotese.texto}</p>
        </section>

        <div className="conta-destaque">
          <p className="conta-destaque-principal">
            <strong className="conta-destaque-valor valor-numerico">
              {formatarDinheiro(resultado.diferencaEquivalenteAnualCentavos)}
            </strong>{' '}
            {textos.conta.destaqueComplemento}
          </p>
          <p className="conta-destaque-subtitulo valor-numerico">
            {textos.conta.destaqueSubtitulo(
              formatarPercentualFracao(resultado.percentualEquivalente),
            )}
          </p>
        </div>

        <div className="conta-bloco">
          <div className="conta-tabela-envoltoria">
            <table className="tabela-economia tabela-tres-anos">
              <caption>{textos.conta.tabelaTresAnos.legenda}</caption>
              <thead>
                <tr>
                  <td />
                  {resultado.anos.map((item) => (
                    <th
                      key={item.ano}
                      scope="col"
                      className="coluna-numerica"
                    >
                      {textos.conta.tabelaTresAnos.colunaAno(item.ano)}
                    </th>
                  ))}
                  <th scope="col" className="coluna-numerica">
                    {textos.conta.tabelaTresAnos.colunaTresAnos}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    {textos.conta.tabelaTresAnos.linhaAlternativa}
                  </th>
                  {resultado.anos.map((item) => (
                    <td
                      key={item.ano}
                      className="coluna-numerica valor-numerico"
                    >
                      {formatarDinheiro(item.alternativaCentavos)}
                    </td>
                  ))}
                  <td className="coluna-numerica valor-numerico">
                    {formatarDinheiro(resultado.totalAlternativaCentavos)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    {textos.conta.tabelaTresAnos.linhaComPactum}
                  </th>
                  {resultado.anos.map((item) => (
                    <td
                      key={item.ano}
                      className="coluna-numerica valor-numerico"
                    >
                      {formatarDinheiro(item.comPactumCentavos)}
                    </td>
                  ))}
                  <td className="coluna-numerica valor-numerico">
                    {formatarDinheiro(resultado.totalComPactumCentavos)}
                  </td>
                </tr>
                <tr className="linha-diferenca">
                  <th scope="row">
                    {textos.conta.tabelaTresAnos.linhaDiferenca}
                  </th>
                  {resultado.anos.map((item) => (
                    <td
                      key={item.ano}
                      className="coluna-numerica valor-numerico"
                    >
                      {formatarDiferencaDinheiro(item.diferencaCentavos)}
                    </td>
                  ))}
                  <td className="coluna-numerica valor-numerico">
                    {formatarDiferencaDinheiro(
                      resultado.diferencaTotalCentavos,
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="conta-bloco">
          <h2 id="titulo-premissas-cenario" className="conta-subtitulo">
            {textos.conta.premissas.titulo}
          </h2>
          <ul
            className="conta-premissas-lista"
            aria-labelledby="titulo-premissas-cenario"
          >
            <li className="valor-numerico">
              {textos.conta.premissas.implantacao(
                formatarDinheiro(parametros.implantacaoCentavos),
              )}
            </li>
            <li className="valor-numerico">
              {textos.conta.premissas.assinatura(
                formatarDinheiro(parametros.assinaturaAnualCentavos),
              )}
            </li>
            <li className="valor-numerico">
              {textos.conta.premissas.retidos(
                formatarDinheiro(parametros.retidosAnualCentavos),
              )}
            </li>
            <li className="valor-numerico">
              {textos.conta.premissas.alternativa(
                formatarDinheiro(parametros.alternativaAnualCentavos),
              )}
            </li>
          </ul>
        </div>

        <p className="conta-recorrente valor-numerico">
          {textos.conta.recorrente(
            formatarDinheiro(resultado.economiaRecorrenteAnualCentavos),
          )}
        </p>

        <div className="conta-acoes">
          <button
            type="button"
            className="botao secundario"
            aria-haspopup="dialog"
            aria-expanded={sensibilidadesAberto}
            onClick={(evento) => onAbrirSensibilidades(evento.currentTarget)}
          >
            <SlidersHorizontal
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
            />
            <span>{textos.conta.verSensibilidades}</span>
          </button>
        </div>

        {evidencias.length > 0 && (
          <EvidenciasPasso
            passoId="conta"
            evidencias={evidencias}
            documentoAbertoId={documentoAbertoId}
            onAbrirDocumento={onAbrirDocumento}
          />
        )}
      </div>
    </div>
  );
}
