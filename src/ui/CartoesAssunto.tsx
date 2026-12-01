import type { LucideIcon } from 'lucide-react';
import {
  Bookmark,
  Check,
  ClipboardList,
  Clock,
  FileCheck,
  FileText,
  FileWarning,
  Info,
  Landmark,
  Minus,
  RefreshCw,
  Scale,
  Send,
  ShieldAlert,
} from 'lucide-react';
import type {
  BlocoAguaProjecao,
  StatusBlocoAguaProjecao,
  StatusFinanceiroProjecao,
} from '../dominio/projecao';
import type { ProjecaoCaso } from '../dominio/projetar';
import type {
  EstadoTransicaoCanonico,
  ProcedimentoHidricoCanonico,
} from '../dominio/tipos';
import type { Foco } from '../replay/navegacao';
import { textos } from '../textos/pt-BR';
import {
  calcularPercentualRecebido,
  formatarDinheiro,
  formatarInstante,
  formatarPercentual,
  formatarVolume,
} from './formatos';

type TomSemantica = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface VisualEstado {
  readonly tom: TomSemantica;
  readonly Icone: LucideIcon;
}

const visualStatusAgua: Readonly<Record<StatusBlocoAguaProjecao, VisualEstado>> = {
  within_rule: { tom: 'success', Icone: Check },
  above_rule: { tom: 'danger', Icone: ShieldAlert },
  insufficient_evidence: { tom: 'warning', Icone: FileWarning },
  inconclusive: { tom: 'info', Icone: Info },
};

const visualProcedimentoAgua: Readonly<
  Record<ProcedimentoHidricoCanonico, VisualEstado>
> = {
  not_communicated: { tom: 'neutral', Icone: Minus },
  communicated: { tom: 'info', Icone: Send },
  contested: { tom: 'warning', Icone: Scale },
  technical_review_complete: { tom: 'info', Icone: FileCheck },
  corrective_plan_requested: { tom: 'warning', Icone: ClipboardList },
  plan_submitted: { tom: 'info', Icone: FileText },
  implementation_pending: { tom: 'info', Icone: Clock },
};

const visualStatusFinanceiro: Readonly<
  Record<StatusFinanceiroProjecao, VisualEstado>
> = {
  partial_receipt: { tom: 'warning', Icone: FileWarning },
  cure_period: { tom: 'warning', Icone: Clock },
  cure_expired_balance_open: { tom: 'danger', Icone: ShieldAlert },
  draw_authorized_not_received: { tom: 'info', Icone: FileCheck },
  bank_documents_accepted_not_received: { tom: 'info', Icone: Landmark },
  bank_honored_credit_pending: { tom: 'info', Icone: RefreshCw },
  benefit_received: { tom: 'success', Icone: Check },
};

const visualTransicao: Readonly<Record<EstadoTransicaoCanonico, VisualEstado>> = {
  not_announced: { tom: 'neutral', Icone: Minus },
  conditions_not_attested: { tom: 'warning', Icone: FileWarning },
};

interface SeloEstadoProps {
  readonly rotulo: string;
  readonly visual: VisualEstado;
}

function SeloEstado({ rotulo, visual }: SeloEstadoProps) {
  const { tom, Icone } = visual;
  return (
    <span className={`selo-estado selo-${tom}`}>
      <Icone
        aria-hidden="true"
        focusable="false"
        size={16}
        strokeWidth={1.75}
        className="selo-icone"
      />
      <span>{rotulo}</span>
    </span>
  );
}

interface BotaoDestacarProps {
  readonly titulo: string;
  readonly ativo: boolean;
  readonly onAlternar: () => void;
}

function BotaoDestacar({ titulo, ativo, onAlternar }: BotaoDestacarProps) {
  return (
    <button
      type="button"
      className={ativo ? 'botao-destacar ativo' : 'botao-destacar'}
      aria-pressed={ativo}
      onClick={onAlternar}
    >
      <Bookmark
        aria-hidden="true"
        focusable="false"
        size={16}
        strokeWidth={1.75}
      />
      <span>{textos.cartoes.destacar(titulo)}</span>
    </button>
  );
}

interface BlocoAguaProps {
  readonly idTitulo: string;
  readonly titulo: string;
  readonly bloco: BlocoAguaProjecao;
}

function BlocoAgua({ idTitulo, titulo, bloco }: BlocoAguaProps) {
  return (
    <div className="bloco-agua" role="group" aria-labelledby={idTitulo}>
      <div className="bloco-agua-topo">
        <h3 id={idTitulo}>{titulo}</h3>
        <SeloEstado
          rotulo={textos.statusAgua[bloco.status]}
          visual={visualStatusAgua[bloco.status]}
        />
      </div>
      <p className="linha-dado valor-numerico">
        {textos.cartoes.agua.dias(bloco.observed_days, bloco.expected_days)}
      </p>
      <p className="linha-dado valor-numerico">
        {textos.cartoes.agua.observados(formatarVolume(bloco.observed_m3))}
      </p>
    </div>
  );
}

export interface CartoesAssuntoProps {
  readonly projecao: ProjecaoCaso;
  readonly focoAtual: Foco | null;
  readonly onFocar: (foco: Foco | null) => void;
}

export default function CartoesAssunto({
  projecao,
  focoAtual,
  onFocar,
}: CartoesAssuntoProps) {
  const alternarFoco = (foco: Foco): void => {
    onFocar(focoAtual === foco ? null : foco);
  };

  const { water } = projecao;
  const diasObservadosTotal =
    water.normal.observed_days + water.alert.observed_days;
  const diasEsperadosTotal =
    water.normal.expected_days + water.alert.expected_days;
  const totalCompletoTexto =
    water.full_month_total_m3 === null
      ? textos.cartoes.agua.desconhecido
      : formatarVolume(water.full_month_total_m3);

  const percentualRecebido = calcularPercentualRecebido(
    projecao.benefit_received,
    projecao.benefit_due,
  );
  const percentualFormatado = formatarPercentual(percentualRecebido);

  const visualPrazoRecomposicao: VisualEstado = projecao.replenishment_overdue
    ? { tom: 'danger', Icone: ShieldAlert }
    : { tom: 'info', Icone: Clock };

  const aguaEmFoco = focoAtual === 'agua';
  const aporteEmFoco = focoAtual === 'aporte';
  const garantiaEmFoco = focoAtual === 'garantia';
  const transicaoEmFoco = focoAtual === 'transicao';

  return (
    <div className="grade-assuntos">
      {/* 1. Água da rede */}
      <section
        className="cartao-assunto"
        aria-labelledby="titulo-agua"
        data-foco={aguaEmFoco ? 'true' : undefined}
      >
        <div className="cartao-cabecalho">
          <h2 id="titulo-agua">{textos.cartoes.agua.titulo}</h2>
          <BotaoDestacar
            titulo={textos.cartoes.agua.titulo}
            ativo={aguaEmFoco}
            onAlternar={() => alternarFoco('agua')}
          />
        </div>

        <div className="blocos-agua">
          <BlocoAgua
            idTitulo="titulo-agua-normal"
            titulo={textos.cartoes.agua.periodoNormal}
            bloco={water.normal}
          />
          <BlocoAgua
            idTitulo="titulo-agua-alerta"
            titulo={textos.cartoes.agua.janelaAlerta}
            bloco={water.alert}
          />
        </div>

        <div className="resumo-cartao">
          <p className="linha-dado valor-numerico">
            {textos.cartoes.agua.cobertura(
              diasObservadosTotal,
              diasEsperadosTotal,
            )}
          </p>
          <p className="linha-dado valor-numerico">
            {textos.cartoes.agua.volumeObservado(
              formatarVolume(water.observed_total_m3),
            )}
          </p>
          <p className="linha-dado valor-numerico">
            {textos.cartoes.agua.totalCompleto(totalCompletoTexto)}
          </p>
          <div className="linha-selo">
            <span className="prefixo-selo">
              {textos.cartoes.agua.procedimentoPrefixo}
            </span>{' '}
            <SeloEstado
              rotulo={textos.procedimentoAgua[projecao.water_procedure]}
              visual={visualProcedimentoAgua[projecao.water_procedure]}
            />
          </div>
        </div>
      </section>

      {/* 2. Aporte comunitário */}
      <section
        className="cartao-assunto"
        aria-labelledby="titulo-aporte"
        data-foco={aporteEmFoco ? 'true' : undefined}
      >
        <div className="cartao-cabecalho">
          <h2 id="titulo-aporte">{textos.cartoes.aporte.titulo}</h2>
          <BotaoDestacar
            titulo={textos.cartoes.aporte.titulo}
            ativo={aporteEmFoco}
            onAlternar={() => alternarFoco('aporte')}
          />
        </div>

        <div className="estado-principal-cartao">
          <SeloEstado
            rotulo={textos.statusFinanceiro[projecao.financial_status]}
            visual={visualStatusFinanceiro[projecao.financial_status]}
          />
        </div>

        <div className="resumo-cartao">
          <p className="linha-dado valor-numerico">
            {textos.cartoes.aporte.recebido(
              formatarDinheiro(projecao.benefit_received),
              formatarDinheiro(projecao.benefit_due),
            )}
          </p>

          <div className="medidor-bloco">
            <div className="medidor-cabecalho">
              <span className="medidor-rotulo">
                {textos.cartoes.aporte.medidorNome}
              </span>{' '}
              <span className="medidor-percentual valor-numerico">
                {percentualFormatado}
              </span>
            </div>
            <div
              role="meter"
              aria-label={textos.cartoes.aporte.medidorNome}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentualRecebido}
              aria-valuetext={percentualFormatado}
              className="medidor-trilha"
            >
              <div
                className="medidor-preenchimento"
                style={{ width: `${Math.min(100, Math.max(0, percentualRecebido))}%` }}
              />
            </div>
          </div>

          <p className="linha-dado valor-numerico">
            {textos.cartoes.aporte.aindaDevido(
              formatarDinheiro(projecao.benefit_open),
            )}
          </p>

          {projecao.draw_pending > 0 && (
            <p className="linha-dado valor-numerico">
              {textos.cartoes.aporte.pedidoEmCurso(
                formatarDinheiro(projecao.draw_pending),
              )}
            </p>
          )}

          {projecao.payment_in_reconciliation > 0 && (
            <p className="linha-dado valor-numerico">
              {textos.cartoes.aporte.emConciliacao(
                formatarDinheiro(projecao.payment_in_reconciliation),
              )}
            </p>
          )}
        </div>
      </section>

      {/* 3. Garantia */}
      <section
        className="cartao-assunto"
        aria-labelledby="titulo-garantia"
        data-foco={garantiaEmFoco ? 'true' : undefined}
      >
        <div className="cartao-cabecalho">
          <h2 id="titulo-garantia">{textos.cartoes.garantia.titulo}</h2>
          <BotaoDestacar
            titulo={textos.cartoes.garantia.titulo}
            ativo={garantiaEmFoco}
            onAlternar={() => alternarFoco('garantia')}
          />
        </div>

        <div className="resumo-cartao">
          <p className="linha-dado valor-numerico">
            {textos.cartoes.garantia.saldo(
              formatarDinheiro(projecao.guarantee_remaining),
            )}
          </p>
          <p className="linha-dado valor-numerico">
            {textos.cartoes.garantia.exposicao(
              formatarDinheiro(projecao.financial_exposure_for_new_draw),
            )}
          </p>

          {projecao.guarantee_replenishment_due > 0 && (
            <p className="linha-dado valor-numerico">
              {textos.cartoes.garantia.recomposicaoDevida(
                formatarDinheiro(projecao.guarantee_replenishment_due),
              )}
            </p>
          )}

          {projecao.replenishment_deadline !== null && (
            <div className="linha-selo">
              <span className="valor-numerico">
                {textos.cartoes.garantia.prazoRecomposicao(
                  formatarInstante(projecao.replenishment_deadline),
                )}
              </span>{' '}
              <SeloEstado
                rotulo={
                  projecao.replenishment_overdue
                    ? textos.cartoes.garantia.vencido
                    : textos.cartoes.garantia.noPrazo
                }
                visual={visualPrazoRecomposicao}
              />
            </div>
          )}
        </div>
      </section>

      {/* 4. Continuidade */}
      <section
        className="cartao-assunto"
        aria-labelledby="titulo-transicao"
        data-foco={transicaoEmFoco ? 'true' : undefined}
      >
        <div className="cartao-cabecalho">
          <h2 id="titulo-transicao">{textos.cartoes.continuidade.titulo}</h2>
          <BotaoDestacar
            titulo={textos.cartoes.continuidade.titulo}
            ativo={transicaoEmFoco}
            onAlternar={() => alternarFoco('transicao')}
          />
        </div>

        <div className="resumo-cartao">
          <div className="linha-selo">
            <span className="prefixo-selo">
              {textos.cartoes.continuidade.transicaoPrefixo}
            </span>{' '}
            <SeloEstado
              rotulo={textos.transicao[projecao.transition]}
              visual={visualTransicao[projecao.transition]}
            />
          </div>
          <p className="linha-dado">
            {textos.cartoes.continuidade.devedorVigente(projecao.debtor)}
          </p>
        </div>
      </section>
    </div>
  );
}
