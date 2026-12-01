import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Exceção: o Playwright exige desestruturação de objeto no 1º argumento da fixture; `{}` não pode virar identificador.
// eslint-disable-next-line no-empty-pattern
const test = base.extend({
  baseURL: async ({}, use) => {
    const url = process.env.PACTUM_E2E_BASE_URL;
    if (!url || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) {
      throw new Error('URL local do runner não fornecida');
    }
    await use(url);
  },
});

type StatusAgua = 'within_rule' | 'above_rule' | 'insufficient_evidence' | 'inconclusive';

type ProcedimentoAgua =
  | 'not_communicated'
  | 'communicated'
  | 'contested'
  | 'technical_review_complete'
  | 'corrective_plan_requested'
  | 'plan_submitted'
  | 'implementation_pending';

type StatusFinanceiro =
  | 'partial_receipt'
  | 'cure_period'
  | 'cure_expired_balance_open'
  | 'draw_authorized_not_received'
  | 'bank_documents_accepted_not_received'
  | 'bank_honored_credit_pending'
  | 'benefit_received';

type StatusTransicao = 'not_announced' | 'conditions_not_attested';

type FocoCartao = 'agua' | 'aporte' | 'garantia' | 'transicao';

interface BlocoAguaEsperado {
  readonly expected_days: number;
  readonly observed_days: number;
  readonly observed_m3: number;
  readonly status: StatusAgua;
}

interface EstadoEsperado {
  readonly through_event: string;
  readonly as_of: string;
  readonly water: {
    readonly normal: BlocoAguaEsperado;
    readonly alert: BlocoAguaEsperado;
    readonly observed_total_m3: number;
    readonly full_month_total_m3: number | null;
  };
  readonly water_procedure: ProcedimentoAgua;
  readonly financial_status: StatusFinanceiro;
  readonly benefit_due: number;
  readonly benefit_received: number;
  readonly benefit_open: number;
  readonly guarantee_remaining: number;
  readonly draw_pending: number;
  readonly payment_in_reconciliation: number;
  readonly financial_exposure_for_new_draw: number;
  readonly guarantee_replenishment_due: number;
  readonly replenishment_deadline: string | null;
  readonly replenishment_overdue: boolean;
  readonly transition: StatusTransicao;
  readonly debtor: string;
}

const estadosEsperados: readonly EstadoEsperado[] = JSON.parse(
  readFileSync(resolve('dados/canonico/estados_esperados.json'), 'utf8'),
) as EstadoEsperado[];

const TOTAL_EVENTOS = estadosEsperados.length;

const ROTULO_STATUS_AGUA: Record<StatusAgua, string> = {
  within_rule: 'Dentro da regra',
  above_rule: 'Acima da regra',
  insufficient_evidence: 'Evidência insuficiente',
  inconclusive: 'Inconclusivo',
};

const ROTULO_PROCEDIMENTO_AGUA: Record<ProcedimentoAgua, string> = {
  not_communicated: 'Sem comunicação de achado',
  communicated: 'Achado comunicado',
  contested: 'Contestação em revisão',
  technical_review_complete: 'Revisão técnica concluída',
  corrective_plan_requested: 'Plano corretivo solicitado',
  plan_submitted: 'Plano apresentado',
  implementation_pending: 'Implementação em acompanhamento',
};

const ROTULO_STATUS_FINANCEIRO: Record<StatusFinanceiro, string> = {
  partial_receipt: 'Recebimento parcial',
  cure_period: 'Prazo de cura em curso',
  cure_expired_balance_open: 'Cura vencida, saldo em aberto',
  draw_authorized_not_received: 'Pedido à garantia autorizado, sem recebimento',
  bank_documents_accepted_not_received: 'Documentos aceitos pelo banco, sem recebimento',
  bank_honored_credit_pending: 'Honrado pelo banco, crédito em conciliação',
  benefit_received: 'Aporte recebido',
};

const ROTULO_TRANSICAO: Record<StatusTransicao, string> = {
  not_announced: 'Nenhuma transição anunciada',
  conditions_not_attested: 'Condições de transição não atestadas',
};

interface DefinicaoCapitulo {
  readonly numero: 1 | 2 | 3 | 4 | 5;
  readonly nomeBotao: string;
  readonly primeiroEvento: string;
  readonly eventos: readonly string[];
}

const CAPITULOS: readonly DefinicaoCapitulo[] = [
  {
    numero: 1,
    nomeBotao: 'Capítulo 1: Evidência incompleta',
    primeiroEvento: 'E00',
    eventos: ['E00'],
  },
  {
    numero: 2,
    nomeBotao: 'Capítulo 2: Registro recebido',
    primeiroEvento: 'E01',
    eventos: ['E01', 'E02', 'E03', 'E04'],
  },
  {
    numero: 3,
    nomeBotao: 'Capítulo 3: Revisão',
    primeiroEvento: 'E05',
    eventos: ['E05', 'E06', 'E07'],
  },
  {
    numero: 4,
    nomeBotao: 'Capítulo 4: Garantia',
    primeiroEvento: 'E08',
    eventos: ['E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E13B'],
  },
  {
    numero: 5,
    nomeBotao: 'Capítulo 5: Continuidade',
    primeiroEvento: 'E14',
    eventos: ['E14'],
  },
];

interface DefinicaoCartao {
  readonly foco: FocoCartao;
  readonly titulo: string;
  readonly nomeBotaoDestaque: string;
}

const CARTOES: readonly DefinicaoCartao[] = [
  { foco: 'agua', titulo: 'Água da rede', nomeBotaoDestaque: 'Destacar Água da rede' },
  {
    foco: 'aporte',
    titulo: 'Aporte comunitário',
    nomeBotaoDestaque: 'Destacar Aporte comunitário',
  },
  { foco: 'garantia', titulo: 'Garantia', nomeBotaoDestaque: 'Destacar Garantia' },
  { foco: 'transicao', titulo: 'Continuidade', nomeBotaoDestaque: 'Destacar Continuidade' },
];

const AVISOS_URL = {
  versao_diferente: 'Este link é de outra versão do cenário. Mostrando a abertura (E00).',
  evento_desconhecido:
    'Este link aponta para um evento que não existe neste cenário. Mostrando a abertura (E00).',
  foco_desconhecido:
    'O destaque pedido no link não existe. O evento foi mantido, sem destaque.',
} as const;

interface DefinicaoAcontecimento {
  readonly evento: string;
  readonly descricaoRoteiro: string;
  readonly trechosSignificativos: readonly string[];
}

// Derivado da coluna "Ator e acontecimento" de docs/roteiro-v2.md §7, com "Pactum" no lugar de "Pacto" (contrato §Estrutura e nomes acessíveis).
const ACONTECIMENTOS_ESPERADOS: readonly DefinicaoAcontecimento[] = [
  {
    evento: 'E00',
    descricaoRoteiro: 'Pactum abre revisão; conhece 29 leituras e recibo parcial',
    trechosSignificativos: ['Pactum', 'abre revisão', '29 leituras', 'recibo parcial'],
  },
  {
    evento: 'E01',
    descricaoRoteiro: 'SAVH disponibiliza leitura de 15/11',
    trechosSignificativos: ['SAVH', 'disponibiliza', 'leitura de 15/11'],
  },
  {
    evento: 'E02',
    descricaoRoteiro: 'Pactum prepara ficha/achado',
    trechosSignificativos: ['Pactum', 'prepara', 'ficha', 'achado'],
  },
  {
    evento: 'E03',
    descricaoRoteiro: 'Pactum comunica achado hídrico',
    trechosSignificativos: ['Pactum', 'comunica achado hídrico'],
  },
  {
    evento: 'E04',
    descricaoRoteiro: 'Fundação notifica saldo financeiro, com recebimento registrado',
    trechosSignificativos: ['Fundação', 'notifica saldo financeiro', 'recebimento registrado'],
  },
  {
    evento: 'E05',
    descricaoRoteiro: 'Operador contesta janela',
    trechosSignificativos: ['contesta janela'],
  },
  {
    evento: 'E06',
    descricaoRoteiro: 'Especialista emite parecer',
    trechosSignificativos: ['emite parecer'],
  },
  {
    evento: 'E07',
    descricaoRoteiro: 'Fiscal encaminha pedido de plano',
    trechosSignificativos: ['encaminha pedido de plano'],
  },
  {
    evento: 'E08',
    descricaoRoteiro: 'Banco atualiza situação da garantia',
    trechosSignificativos: ['atualiza situação da garantia'],
  },
  {
    evento: 'E09',
    descricaoRoteiro: 'Fundação autoriza pedido150 com expediente',
    trechosSignificativos: ['Fundação', 'autoriza pedido', 'expediente'],
  },
  {
    evento: 'E10',
    descricaoRoteiro: 'Banco aceita documentos',
    trechosSignificativos: ['aceita documentos'],
  },
  {
    evento: 'E11',
    descricaoRoteiro: 'Proprietário apresenta plano',
    trechosSignificativos: ['apresenta plano'],
  },
  {
    evento: 'E12',
    descricaoRoteiro: 'Fiscal registra recebimento tempestivo',
    trechosSignificativos: ['registra recebimento tempestivo'],
  },
  {
    evento: 'E13',
    descricaoRoteiro: 'Banco informa honra150 e baixa',
    trechosSignificativos: ['informa honra', 'baixa'],
  },
  {
    evento: 'E13B',
    descricaoRoteiro: 'Fundação confirma crédito150 pela mesma referência',
    trechosSignificativos: ['Fundação', 'confirma crédito', 'mesma referência'],
  },
  {
    evento: 'E14',
    descricaoRoteiro: 'Proprietário anuncia venda do ativo',
    trechosSignificativos: ['anuncia venda do ativo'],
  },
];

const formatadorInstanteNy = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/New_York',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const formatadorVolume = new Intl.NumberFormat('pt-BR');

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

function normalizarEspacos(texto: string): string {
  return texto.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatarInstanteNy(iso: string): string {
  const partes = formatadorInstanteNy.formatToParts(new Date(iso));
  const parte = (tipo: Intl.DateTimeFormatPartTypes): string => {
    const item = partes.find((p) => p.type === tipo);
    if (!item) {
      throw new Error(`Parte ${tipo} ausente ao formatar instante ${iso}`);
    }
    return item.value;
  };
  const horaBruta = parte('hour');
  const hora = horaBruta === '24' ? '00' : horaBruta;
  const minuto = parte('minute');
  return `${parte('day')}/${parte('month')}/${parte('year')}, ${hora}h${minuto === '00' ? '' : minuto}`;
}

function formatarVolume(m3: number): string {
  return `${formatadorVolume.format(m3)} m³`;
}

function formatarDinheiro(dolares: number): string {
  return normalizarEspacos(formatadorMoeda.format(dolares));
}

function calcularPercentualRecebido(estado: EstadoEsperado): number {
  return Math.round((estado.benefit_received * 100) / estado.benefit_due);
}

function formatarPercentualRecebido(estado: EstadoEsperado): string {
  return `${calcularPercentualRecebido(estado)}%`;
}

function capituloDoEvento(idEvento: string): DefinicaoCapitulo {
  const encontrado = CAPITULOS.find((cap) => cap.eventos.includes(idEvento));
  if (!encontrado) {
    throw new Error(`Evento sem capítulo definido: ${idEvento}`);
  }
  return encontrado;
}

function obterEstadoEsperado(idEvento: string): EstadoEsperado {
  const encontrado = estadosEsperados.find((e) => e.through_event === idEvento);
  if (!encontrado) {
    throw new Error(`Estado esperado ausente para ${idEvento}`);
  }
  return encontrado;
}

function obterAcontecimentoEsperado(idEvento: string): DefinicaoAcontecimento {
  const encontrado = ACONTECIMENTOS_ESPERADOS.find((a) => a.evento === idEvento);
  if (!encontrado) {
    throw new Error(`Acontecimento esperado ausente para ${idEvento}`);
  }
  return encontrado;
}

async function lerTextoVisivelNormalizado(alvo: Locator): Promise<string> {
  return normalizarEspacos(await alvo.innerText());
}

async function lerTextoBlocoAcontecimento(page: Page): Promise<string> {
  const titulo = page.getByRole('heading', {
    level: 2,
    name: 'Acontecimento atual',
    exact: true,
  });
  await expect(titulo).toBeVisible();

  const textoBruto = await titulo.evaluate((h2) => {
    const ehContenedorExclusivo = (el: HTMLElement | null): el is HTMLElement => {
      if (!el) {
        return false;
      }
      const tag = el.tagName.toLowerCase();
      if (tag === 'main' || tag === 'body' || tag === 'html') {
        return false;
      }
      if (el.querySelector('h1, [role="banner"]')) {
        return false;
      }
      return el.querySelectorAll('h2').length === 1;
    };

    const secaoOuArtigo = h2.closest('section, article');
    if (secaoOuArtigo instanceof HTMLElement && ehContenedorExclusivo(secaoOuArtigo)) {
      return secaoOuArtigo.innerText;
    }

    const paiInicial = h2.parentElement;
    let candidato: HTMLElement | null = null;
    if (ehContenedorExclusivo(paiInicial)) {
      let atual: HTMLElement = paiInicial;
      let proximo: HTMLElement | null = atual.parentElement;
      while (ehContenedorExclusivo(proximo)) {
        atual = proximo;
        proximo = atual.parentElement;
      }
      const textoCandidato = atual.innerText.trim();
      const textoTitulo = h2.textContent?.trim() ?? '';
      if (textoCandidato.length > textoTitulo.length) {
        return atual.innerText;
      }
      candidato = atual;
    }

    const ancora: Element = candidato ?? h2;
    const partes: string[] = [ancora instanceof HTMLElement ? ancora.innerText : (ancora.textContent ?? '')];
    let irmao = ancora.nextElementSibling;
    while (irmao) {
      const tag = irmao.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag) || tag === 'section' || tag === 'article' || tag === 'nav') {
        break;
      }
      partes.push(irmao instanceof HTMLElement ? irmao.innerText : (irmao.textContent ?? ''));
      irmao = irmao.nextElementSibling;
    }
    return partes.join(' ');
  });

  return normalizarEspacos(textoBruto);
}

async function conferirAcontecimentoAtual(page: Page, estado: EstadoEsperado): Promise<void> {
  const acontecimento = obterAcontecimentoEsperado(estado.through_event);
  const instante = formatarInstanteNy(estado.as_of);
  const textoBloco = await lerTextoBlocoAcontecimento(page);
  const textoBlocoMinusculo = textoBloco.toLowerCase();

  expect(
    textoBloco,
    `bloco Acontecimento atual deve conter o instante ${instante} em ${estado.through_event}`,
  ).toContain(instante);

  for (const trecho of acontecimento.trechosSignificativos) {
    expect(
      textoBlocoMinusculo,
      `bloco Acontecimento atual em ${estado.through_event} deve conter "${trecho}" (roteiro §7: "${acontecimento.descricaoRoteiro}")`,
    ).toContain(trecho.toLowerCase());
  }

  expect(
    textoBloco,
    `bloco Acontecimento atual em ${estado.through_event} não pode conter "Pacto"`,
  ).not.toMatch(/\bPacto\b/);
}

async function esperarPosicao(page: Page, numeroEvento: number): Promise<void> {
  await expect
    .poll(async () => lerTextoVisivelNormalizado(page.locator('body')))
    .toContain(`Evento ${numeroEvento} de ${TOTAL_EVENTOS}`);
}

async function conferirCapituloAtivo(page: Page, capituloEsperado: DefinicaoCapitulo): Promise<void> {
  const navCapitulos = page.getByRole('navigation', { name: 'Capítulos da história' });
  await expect(navCapitulos).toBeVisible();
  for (const capitulo of CAPITULOS) {
    const botao = navCapitulos.getByRole('button', { name: capitulo.nomeBotao, exact: true });
    if (capitulo.numero === capituloEsperado.numero) {
      await expect(botao).toHaveAttribute('aria-current', 'step');
    } else {
      await expect(botao).not.toHaveAttribute('aria-current', 'step');
    }
  }
}

async function conferirCartoesDoEstado(page: Page, estado: EstadoEsperado): Promise<void> {
  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  const cartaoAporte = page.getByRole('region', { name: 'Aporte comunitário' });
  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  const cartaoContinuidade = page.getByRole('region', { name: 'Continuidade' });

  const grupoNormal = cartaoAgua.getByRole('group', { name: 'Período normal' });
  const grupoAlerta = cartaoAgua.getByRole('group', { name: 'Janela de alerta' });
  await expect(grupoNormal).toBeVisible();
  await expect(grupoAlerta).toBeVisible();

  const textoNormal = await lerTextoVisivelNormalizado(grupoNormal);
  expect(textoNormal).toContain('Período normal');
  expect(textoNormal).toContain(ROTULO_STATUS_AGUA[estado.water.normal.status]);
  expect(textoNormal).toContain(
    `${estado.water.normal.observed_days} de ${estado.water.normal.expected_days} dias`,
  );
  expect(textoNormal).toContain(`${formatarVolume(estado.water.normal.observed_m3)} observados`);
  expect(textoNormal).not.toContain('Janela de alerta');

  const textoAlerta = await lerTextoVisivelNormalizado(grupoAlerta);
  expect(textoAlerta).toContain('Janela de alerta');
  expect(textoAlerta).toContain(ROTULO_STATUS_AGUA[estado.water.alert.status]);
  expect(textoAlerta).toContain(
    `${estado.water.alert.observed_days} de ${estado.water.alert.expected_days} dias`,
  );
  expect(textoAlerta).toContain(`${formatarVolume(estado.water.alert.observed_m3)} observados`);
  expect(textoAlerta).not.toContain('Período normal');

  const textoAgua = await lerTextoVisivelNormalizado(cartaoAgua);
  const diasObservadosTotal = estado.water.normal.observed_days + estado.water.alert.observed_days;
  const diasEsperadosTotal = estado.water.normal.expected_days + estado.water.alert.expected_days;
  const totalCompletoEsperado =
    estado.water.full_month_total_m3 === null
      ? 'Total completo do mês: desconhecido'
      : `Total completo do mês: ${formatarVolume(estado.water.full_month_total_m3)}`;

  expect(textoAgua).toContain(`Cobertura: ${diasObservadosTotal} de ${diasEsperadosTotal} dias`);
  expect(textoAgua).toContain(`Volume observado: ${formatarVolume(estado.water.observed_total_m3)}`);
  expect(textoAgua).toContain(totalCompletoEsperado);
  expect(textoAgua).toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[estado.water_procedure]}`);

  const percentualRecebido = calcularPercentualRecebido(estado);
  const textoAporte = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(textoAporte).toContain(ROTULO_STATUS_FINANCEIRO[estado.financial_status]);
  expect(textoAporte).toContain(
    `Recebido: ${formatarDinheiro(estado.benefit_received)} de ${formatarDinheiro(estado.benefit_due)}`,
  );
  expect(textoAporte).toContain(formatarPercentualRecebido(estado));
  expect(textoAporte).toContain(`Ainda devido: ${formatarDinheiro(estado.benefit_open)}`);

  const barraRecebimento = cartaoAporte
    .getByRole('meter', { name: 'Recebimento confirmado' })
    .or(cartaoAporte.getByRole('progressbar', { name: 'Recebimento confirmado' }));
  await expect(barraRecebimento).toBeVisible();
  await expect(barraRecebimento).toHaveAttribute('aria-valuenow', String(percentualRecebido));
  await expect(barraRecebimento).toHaveAttribute(
    'aria-valuetext',
    new RegExp(`(?:^|\\D)${percentualRecebido}%`),
  );

  if (estado.draw_pending > 0) {
    expect(textoAporte).toContain(
      `Pedido à garantia em curso: ${formatarDinheiro(estado.draw_pending)}`,
    );
  } else {
    expect(textoAporte).not.toContain('Pedido à garantia em curso:');
  }

  if (estado.payment_in_reconciliation > 0) {
    expect(textoAporte).toContain(
      `Em conciliação: ${formatarDinheiro(estado.payment_in_reconciliation)}`,
    );
  } else {
    expect(textoAporte).not.toContain('Em conciliação:');
  }

  const textoGarantia = await lerTextoVisivelNormalizado(cartaoGarantia);
  expect(textoGarantia).toContain(
    `Saldo da garantia: ${formatarDinheiro(estado.guarantee_remaining)}`,
  );
  expect(textoGarantia).toContain(
    `Exposição para novo pedido: ${formatarDinheiro(estado.financial_exposure_for_new_draw)}`,
  );

  if (estado.guarantee_replenishment_due > 0) {
    expect(textoGarantia).toContain(
      `Recomposição devida: ${formatarDinheiro(estado.guarantee_replenishment_due)}`,
    );
  } else {
    expect(textoGarantia).not.toContain('Recomposição devida:');
  }

  if (estado.replenishment_deadline !== null) {
    expect(textoGarantia).toContain(
      `Prazo de recomposição: ${formatarInstanteNy(estado.replenishment_deadline)}`,
    );
    expect(textoGarantia).toContain(estado.replenishment_overdue ? 'Vencido' : 'No prazo');
    expect(textoGarantia).not.toContain(estado.replenishment_overdue ? 'No prazo' : 'Vencido');
  } else {
    expect(textoGarantia).not.toContain('Prazo de recomposição:');
  }

  const textoContinuidade = await lerTextoVisivelNormalizado(cartaoContinuidade);
  expect(textoContinuidade).toContain(`Transição: ${ROTULO_TRANSICAO[estado.transition]}`);
  expect(textoContinuidade).toContain(`Devedor vigente: ${estado.debtor}`);
}

function derivarMarcadoresPorPrimeiraAparicao(): readonly {
  readonly texto: string;
  readonly primeiroIndice: number;
}[] {
  const primeiraAparicao = new Map<string, number>();
  const registrar = (texto: string, indice: number): void => {
    if (!primeiraAparicao.has(texto)) {
      primeiraAparicao.set(texto, indice);
    }
  };

  for (const [indice, estado] of estadosEsperados.entries()) {
    registrar(ROTULO_STATUS_AGUA[estado.water.normal.status], indice);
    registrar(ROTULO_STATUS_AGUA[estado.water.alert.status], indice);
    registrar(ROTULO_PROCEDIMENTO_AGUA[estado.water_procedure], indice);
    registrar(ROTULO_STATUS_FINANCEIRO[estado.financial_status], indice);
    registrar(ROTULO_TRANSICAO[estado.transition], indice);
    registrar(formatarPercentualRecebido(estado), indice);
    registrar(`${formatarVolume(estado.water.alert.observed_m3)}`, indice);
    if (estado.water.full_month_total_m3 !== null) {
      registrar(
        `Total completo do mês: ${formatarVolume(estado.water.full_month_total_m3)}`,
        indice,
      );
    }
    registrar(
      `Recebido: ${formatarDinheiro(estado.benefit_received)} de ${formatarDinheiro(estado.benefit_due)}`,
      indice,
    );
    registrar(`Ainda devido: ${formatarDinheiro(estado.benefit_open)}`, indice);
    registrar(`Saldo da garantia: ${formatarDinheiro(estado.guarantee_remaining)}`, indice);
    registrar(
      `Exposição para novo pedido: ${formatarDinheiro(estado.financial_exposure_for_new_draw)}`,
      indice,
    );
    if (estado.draw_pending > 0) {
      registrar(`Pedido à garantia em curso: ${formatarDinheiro(estado.draw_pending)}`, indice);
    }
    if (estado.payment_in_reconciliation > 0) {
      registrar(
        `Em conciliação: ${formatarDinheiro(estado.payment_in_reconciliation)}`,
        indice,
      );
    }
    if (estado.guarantee_replenishment_due > 0) {
      registrar(
        `Recomposição devida: ${formatarDinheiro(estado.guarantee_replenishment_due)}`,
        indice,
      );
    }
    if (estado.replenishment_deadline !== null) {
      registrar(
        `Prazo de recomposição: ${formatarInstanteNy(estado.replenishment_deadline)}`,
        indice,
      );
      registrar(formatarInstanteNy(estado.replenishment_deadline), indice);
    }
  }

  return [...primeiraAparicao.entries()]
    .filter(([, primeiroIndice]) => primeiroIndice > 0)
    .map(([texto, primeiroIndice]) => ({ texto, primeiroIndice }));
}

async function coletarSuperficiesDeTexto(page: Page): Promise<{
  readonly corpoTexto: string;
  readonly corpoVisivel: string;
  readonly atributos: string;
  readonly regiaoViva: string;
}> {
  const bruto = await page.evaluate(() => {
    const corpoTexto = document.body.textContent ?? '';
    const corpoVisivel = document.body.innerText ?? '';
    const atributos = [...document.querySelectorAll('[aria-label],[alt],[title],[aria-valuetext]')]
      .map((el) =>
        ['aria-label', 'alt', 'title', 'aria-valuetext']
          .map((attr) => el.getAttribute(attr) ?? '')
          .join(' '),
      )
      .join(' ');
    const regiaoViva = [...document.querySelectorAll('[role="status"], output')]
      .map((el) => el.textContent ?? '')
      .join(' ');
    return { corpoTexto, corpoVisivel, atributos, regiaoViva };
  });

  return {
    corpoTexto: normalizarEspacos(bruto.corpoTexto),
    corpoVisivel: normalizarEspacos(bruto.corpoVisivel),
    atributos: normalizarEspacos(bruto.atributos),
    regiaoViva: normalizarEspacos(bruto.regiaoViva),
  };
}

test('E00 campo a campo, estrutura, cabeçalho e navegação (contrato §Estrutura e nomes acessíveis, §Conteúdo dos cartões; roteiro §20.1 item 2)', async ({
  page,
}) => {
  expect(TOTAL_EVENTOS).toBe(16);
  const e00 = obterEstadoEsperado('E00');

  await page.goto('/');

  const cabecalho = page.getByRole('banner');
  await expect(cabecalho.getByRole('img', { name: 'Pactum', exact: true })).toBeVisible();
  const textoCabecalho = await lerTextoVisivelNormalizado(cabecalho);
  expect(textoCabecalho).toContain('Campus Horizonte');
  expect(textoCabecalho).toContain('Cenário fictício · 2035');
  expect(textoCabecalho).toContain('Período apurado: novembro de 2035');
  expect(textoCabecalho).toContain('Posição: 03/12/2035, 09h (Nova York)');

  const navSecoes = page.getByRole('navigation', { name: 'Seções' });
  await expect(navSecoes).toBeVisible();
  await expect(navSecoes.getByRole('link', { name: 'Visão geral', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const textoNavSecoes = await lerTextoVisivelNormalizado(navSecoes);
  expect(textoNavSecoes).toContain('em etapa posterior');
  for (const secaoFutura of ['Acordo', 'Evidências', 'Histórico', 'Custos']) {
    expect(textoNavSecoes).toContain(secaoFutura);
    await expect(navSecoes.getByRole('link', { name: secaoFutura })).toHaveCount(0);
    await expect(navSecoes.getByRole('button', { name: secaoFutura })).toHaveCount(0);
  }

  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText('Visão geral do Campus Horizonte');

  await esperarPosicao(page, 1);

  await conferirAcontecimentoAtual(page, e00);
  expect(await lerTextoVisivelNormalizado(page.locator('body'))).not.toMatch(/\bPacto\b/);

  for (const cartao of CARTOES) {
    const secao = page.getByRole('region', { name: cartao.titulo });
    await expect(secao).toBeVisible();
    await expect(
      secao.getByRole('heading', { level: 2, name: cartao.titulo, exact: true }),
    ).toBeVisible();
    await expect(secao).not.toHaveAttribute('data-foco', 'true');
    const botaoDestaque = secao.getByRole('button', {
      name: cartao.nomeBotaoDestaque,
      exact: true,
    });
    await expect(botaoDestaque).toHaveAttribute('aria-pressed', 'false');
  }

  await conferirCartoesDoEstado(page, e00);

  const textoAgua = await lerTextoVisivelNormalizado(page.getByRole('region', { name: 'Água da rede' }));
  expect(textoAgua).toContain('Total completo do mês: desconhecido');
  expect(textoAgua).toContain('Cobertura: 29 de 30 dias');
  expect(textoAgua).toContain('Volume observado: 12.420 m³');

  const textoAporte = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Aporte comunitário' }),
  );
  expect(textoAporte).toContain('Recebimento parcial');
  expect(textoAporte).toContain('Recebido: US$ 350 mil de US$ 500 mil');
  expect(textoAporte).toContain('70%');
  expect(textoAporte).toContain('Ainda devido: US$ 150 mil');

  const textoGarantia = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Garantia' }),
  );
  expect(textoGarantia).toContain('Saldo da garantia: US$ 500 mil');
  expect(textoGarantia).toContain('Exposição para novo pedido: US$ 150 mil');

  const textoContinuidade = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Continuidade' }),
  );
  expect(textoContinuidade).toContain('Transição: Nenhuma transição anunciada');
  expect(textoContinuidade).toContain('Devedor vigente: Campus Horizonte LLC');

  await conferirCapituloAtivo(page, capituloDoEvento('E00'));
  await expect(
    page.getByRole('button', { name: 'Ler acordo e evidência', exact: true }),
  ).toBeVisible();
});

test('percurso E00→E14 só com Avançar história derivado das expectativas (contrato §Estrutura e nomes acessíveis, §Conteúdo dos cartões; stack §13.1; roteiro §20.1 item 10)', async ({
  page,
}) => {
  await page.goto('/');

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const cabecalho = page.getByRole('banner');

  for (const [indice, estado] of estadosEsperados.entries()) {
    await esperarPosicao(page, indice + 1);

    const instante = formatarInstanteNy(estado.as_of);
    await expect
      .poll(async () => lerTextoVisivelNormalizado(cabecalho))
      .toContain(`Posição: ${instante} (Nova York)`);

    await conferirCapituloAtivo(page, capituloDoEvento(estado.through_event));
    await conferirAcontecimentoAtual(page, estado);
    await conferirCartoesDoEstado(page, estado);
    expect(
      await lerTextoVisivelNormalizado(page.locator('body')),
      `corpo visível em ${estado.through_event} não pode conter "Pacto" isolada`,
    ).not.toMatch(/\bPacto\b/);

    if (indice < estadosEsperados.length - 1) {
      await expect(botaoAvancar).toBeEnabled();
      await botaoAvancar.click();
    } else {
      await expect(botaoAvancar).toBeDisabled();
      await expect(page.getByText('Fim da história: este é o último evento.')).toBeVisible();
      await expect(botaoAvancar).not.toContainText('Fim da história: este é o último evento.');
    }
  }
});

test('vazamento temporal em E00, durante o percurso e ao reiniciar (contrato §Regras de dados; roteiro §20.1 item 2; stack §6.3, §13.1)', async ({
  page,
}) => {
  const marcadoresFuturos = derivarMarcadoresPorPrimeiraAparicao();
  expect(marcadoresFuturos.some((m) => m.texto === 'Aporte recebido')).toBe(true);
  expect(marcadoresFuturos.some((m) => m.texto === '100%')).toBe(true);

  await page.goto('/');

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const [indice, estado] of estadosEsperados.entries()) {
    await esperarPosicao(page, indice + 1);
    const superficies = await coletarSuperficiesDeTexto(page);

    if (estado.through_event === 'E00') {
      for (const proibido of ['13.000', '580']) {
        expect(superficies.corpoTexto, `vazamento de ${proibido} no DOM em E00`).not.toContain(
          proibido,
        );
        expect(superficies.corpoVisivel, `vazamento de ${proibido} visível em E00`).not.toContain(
          proibido,
        );
        expect(superficies.atributos, `vazamento de ${proibido} em atributos em E00`).not.toContain(
          proibido,
        );
        expect(
          superficies.regiaoViva,
          `vazamento de ${proibido} na região viva em E00`,
        ).not.toContain(proibido);
      }
    }

    for (const marcador of marcadoresFuturos) {
      if (indice < marcador.primeiroIndice) {
        expect(
          superficies.corpoTexto,
          `"${marcador.texto}" não pode vazar no DOM em ${estado.through_event}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.corpoVisivel,
          `"${marcador.texto}" não pode vazar no texto visível em ${estado.through_event}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.atributos,
          `"${marcador.texto}" não pode vazar em atributos em ${estado.through_event}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.regiaoViva,
          `"${marcador.texto}" não pode vazar na região viva em ${estado.through_event}`,
        ).not.toContain(marcador.texto);
      }
    }

    if (indice < estadosEsperados.length - 1) {
      await botaoAvancar.click();
    }
  }

  await page.getByRole('button', { name: 'Reiniciar história', exact: true }).click();
  await esperarPosicao(page, 1);

  const superficiesAposReiniciar = await coletarSuperficiesDeTexto(page);
  for (const proibido of ['13.000', '580', 'Aporte recebido', '100%', 'Condições de transição não atestadas']) {
    expect(superficiesAposReiniciar.corpoTexto).not.toContain(proibido);
    expect(superficiesAposReiniciar.atributos).not.toContain(proibido);
    expect(superficiesAposReiniciar.regiaoViva).not.toContain(proibido);
  }
});

test('região viva silenciosa no carregamento e anuncia evento novo ao trocar (contrato §Estrutura e nomes acessíveis; stack §8.2)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regioesPolite = page.getByRole('status').and(page.locator('[aria-live="polite"]'));
  expect(await regioesPolite.count()).toBeGreaterThanOrEqual(1);

  const textosIniciais = await regioesPolite.evaluateAll((els) =>
    els.map((el) => el.textContent ?? ''),
  );
  for (const texto of textosIniciais) {
    expect(normalizarEspacos(texto)).toBe('');
  }

  const conferirAnuncioEvento = async (idEvento: string): Promise<void> => {
    const instante = formatarInstanteNy(obterEstadoEsperado(idEvento).as_of);
    const acontecimento = obterAcontecimentoEsperado(idEvento);
    const regiaoEvento = regioesPolite.filter({ hasText: instante });
    await expect(regiaoEvento).toHaveCount(1);

    const padraoAnuncio = new RegExp(`^${escaparRegex(instante)}:\\s+\\S+`);
    await expect
      .poll(async () => normalizarEspacos((await regiaoEvento.textContent()) ?? ''))
      .toMatch(padraoAnuncio);

    const textoAnuncio = normalizarEspacos((await regiaoEvento.textContent()) ?? '');
    const textoMinusculo = textoAnuncio.toLowerCase();
    for (const trecho of acontecimento.trechosSignificativos) {
      expect(textoMinusculo).toContain(trecho.toLowerCase());
    }
    expect(textoAnuncio).not.toMatch(/\bPacto\b/);
  };

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  await botaoAvancar.click();
  await esperarPosicao(page, 2);
  await conferirAnuncioEvento('E01');

  await botaoAvancar.click();
  await esperarPosicao(page, 3);
  await conferirAnuncioEvento('E02');

  await page.getByRole('button', { name: 'Voltar um evento', exact: true }).click();
  await esperarPosicao(page, 2);
  await conferirAnuncioEvento('E01');
});

test('limites dos controles em E00 e E14 e reiniciar história (contrato §Estrutura e nomes acessíveis; stack §13.2)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoVoltar = page.getByRole('button', { name: 'Voltar um evento', exact: true });
  const botaoReiniciar = page.getByRole('button', { name: 'Reiniciar história', exact: true });

  await expect(botaoVoltar).toBeDisabled();
  await expect(botaoAvancar).toBeEnabled();
  await expect(page.getByText('Fim da história: este é o último evento.')).toHaveCount(0);

  await page.goto('/?v=2.0&evento=E14&foco=garantia');
  await esperarPosicao(page, TOTAL_EVENTOS);

  await expect(botaoAvancar).toBeDisabled();
  await expect(botaoVoltar).toBeEnabled();
  await expect(page.getByText('Fim da história: este é o último evento.')).toBeVisible();
  await expect(botaoAvancar).not.toContainText('Fim da história: este é o último evento.');

  await botaoVoltar.click();
  await esperarPosicao(page, TOTAL_EVENTOS - 1);
  await expect(botaoAvancar).toBeEnabled();
  await expect(page.getByText('Fim da história: este é o último evento.')).toHaveCount(0);

  await botaoReiniciar.click();
  await esperarPosicao(page, 1);
  await expect(botaoVoltar).toBeDisabled();
  await expect(botaoAvancar).toBeEnabled();
  await expect(page.getByRole('region', { name: 'Garantia' })).not.toHaveAttribute(
    'data-foco',
    'true',
  );
  await expect
    .poll(() => new URL(page.url()).search)
    .toBe('?v=2.0&evento=E00');
});

test('capítulos levam ao primeiro evento correspondente (contrato §Estrutura e nomes acessíveis; stack §13.2)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const navCapitulos = page.getByRole('navigation', { name: 'Capítulos da história' });
  const sequenciaSaltos: readonly (1 | 2 | 3 | 4 | 5)[] = [2, 3, 4, 5, 1, 4, 2];

  for (const numero of sequenciaSaltos) {
    const capitulo = CAPITULOS.find((c) => c.numero === numero);
    if (!capitulo) {
      throw new Error(`Capítulo ${numero} não encontrado`);
    }
    const indiceEsperado = estadosEsperados.findIndex(
      (e) => e.through_event === capitulo.primeiroEvento,
    );
    expect(indiceEsperado).toBeGreaterThanOrEqual(0);

    await navCapitulos.getByRole('button', { name: capitulo.nomeBotao, exact: true }).click();
    await esperarPosicao(page, indiceEsperado + 1);
    await conferirCapituloAtivo(page, capitulo);
    await expect
      .poll(() => new URL(page.url()).search)
      .toBe(`?v=2.0&evento=${capitulo.primeiroEvento}`);
  }
});

test('atalhos de teclado ArrowRight, ArrowLeft, Home e Alt+ArrowLeft sem efeito (contrato §Navegação, URL e teclado; stack §8.2)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&evento=E02');
  await esperarPosicao(page, 3);

  await page.keyboard.press('Alt+ArrowLeft');
  await esperarPosicao(page, 3);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.keyboard.press('Alt+ArrowRight');
  await esperarPosicao(page, 3);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.keyboard.press('ArrowLeft');
  await esperarPosicao(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  await page.keyboard.press('ArrowRight');
  await esperarPosicao(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.keyboard.press('Home');
  await esperarPosicao(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  await page.getByRole('button', { name: 'Ler acordo e evidência', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await esperarPosicao(page, 1);
});

test('URL acompanha avançar, mantém estado ao recarregar, respeita voltar do navegador e abre foco direto (contrato §Navegação, URL e teclado; stack §8.2, §13.2)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  await botaoAvancar.click();
  await esperarPosicao(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  await botaoAvancar.click();
  await esperarPosicao(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.evaluate(() => {
    (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento =
      'sem-recarregar';
  });

  await page.getByRole('button', { name: 'Destacar Garantia', exact: true }).click();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02&foco=garantia');

  await page.goBack();
  await esperarPosicao(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');
  await expect(page.getByRole('region', { name: 'Garantia' })).not.toHaveAttribute(
    'data-foco',
    'true',
  );
  const sentinelaMesmoDocumento = await page.evaluate(
    () => (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento,
  );
  expect(sentinelaMesmoDocumento).toBe('sem-recarregar');

  await page.reload();
  await esperarPosicao(page, 2);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  await page.goto('/?v=2.0&evento=E13&foco=garantia');
  await esperarPosicao(page, 14);
  await conferirCartoesDoEstado(page, obterEstadoEsperado('E13'));

  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  const botaoDestacarGarantia = cartaoGarantia.getByRole('button', {
    name: 'Destacar Garantia',
    exact: true,
  });
  await expect(cartaoGarantia).toHaveAttribute('data-foco', 'true');
  await expect(botaoDestacarGarantia).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await esperarPosicao(page, 14);
  await expect(cartaoGarantia).toHaveAttribute('data-foco', 'true');
  await expect(botaoDestacarGarantia).toHaveAttribute('aria-pressed', 'true');
});

test('avisos de URL para versão diferente, evento desconhecido e foco desconhecido (contrato §Estrutura e nomes acessíveis, §Navegação, URL e teclado; stack §13.2)', async ({
  page,
}) => {
  await page.goto('/?v=1.0&evento=E10');
  await esperarPosicao(page, 1);
  await expect(
    page.getByRole('status').filter({ hasText: AVISOS_URL.versao_diferente }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await conferirCartoesDoEstado(page, obterEstadoEsperado('E00'));
  expect(await lerTextoVisivelNormalizado(page.locator('body'))).not.toContain(
    'Documentos aceitos pelo banco, sem recebimento',
  );

  await page.goto('/?v=2.0&evento=E99');
  await esperarPosicao(page, 1);
  await expect(
    page.getByRole('status').filter({ hasText: AVISOS_URL.evento_desconhecido }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await conferirCartoesDoEstado(page, obterEstadoEsperado('E00'));

  await page.goto('/?v=2.0&evento=E06&foco=inexistente');
  await esperarPosicao(page, 7);
  await expect(
    page.getByRole('status').filter({ hasText: AVISOS_URL.foco_desconhecido }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E06');
  await conferirCartoesDoEstado(page, obterEstadoEsperado('E06'));
  for (const cartao of CARTOES) {
    await expect(page.getByRole('region', { name: cartao.titulo })).not.toHaveAttribute(
      'data-foco',
      'true',
    );
    await expect(
      page.getByRole('button', { name: cartao.nomeBotaoDestaque, exact: true }),
    ).toHaveAttribute('aria-pressed', 'false');
  }
});

test('destacar cartão alterna foco sem alterar nenhum valor exibido (contrato §Estrutura e nomes acessíveis, §Navegação, URL e teclado; stack §5.2)', async ({
  page,
}) => {
  const estadoE13 = obterEstadoEsperado('E13');
  await page.goto('/?v=2.0&evento=E13');
  await esperarPosicao(page, 14);
  await conferirCartoesDoEstado(page, estadoE13);

  for (const cartao of CARTOES) {
    const secao = page.getByRole('region', { name: cartao.titulo });
    const botao = secao.getByRole('button', { name: cartao.nomeBotaoDestaque, exact: true });

    await botao.click();
    await expect(secao).toHaveAttribute('data-foco', 'true');
    await expect(botao).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => new URL(page.url()).search)
      .toBe(`?v=2.0&evento=E13&foco=${cartao.foco}`);

    for (const outro of CARTOES) {
      if (outro.foco !== cartao.foco) {
        await expect(page.getByRole('region', { name: outro.titulo })).not.toHaveAttribute(
          'data-foco',
          'true',
        );
        await expect(
          page.getByRole('button', { name: outro.nomeBotaoDestaque, exact: true }),
        ).toHaveAttribute('aria-pressed', 'false');
      }
    }

    await conferirCartoesDoEstado(page, estadoE13);
  }

  const ultimo = CARTOES[CARTOES.length - 1];
  if (!ultimo) {
    throw new Error('Lista de cartões vazia');
  }
  const botaoUltimo = page.getByRole('button', { name: ultimo.nomeBotaoDestaque, exact: true });
  await botaoUltimo.click();
  await expect(page.getByRole('region', { name: ultimo.titulo })).not.toHaveAttribute(
    'data-foco',
    'true',
  );
  await expect(botaoUltimo).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E13');
  await conferirCartoesDoEstado(page, estadoE13);
});

test('acessibilidade axe em E00, E06 e E14 e sem rolagem horizontal em E00 e E14 (contrato §Visual e acessibilidade; stack §13.2)', async ({
  page,
}) => {
  const marcos: readonly { readonly url: string; readonly posicao: number; readonly checarOverflow: boolean }[] = [
    { url: '/', posicao: 1, checarOverflow: true },
    { url: '/?v=2.0&evento=E06', posicao: 7, checarOverflow: true },
    { url: '/?v=2.0&evento=E14', posicao: TOTAL_EVENTOS, checarOverflow: true },
  ];

  for (const marco of marcos) {
    await page.goto(marco.url);
    await esperarPosicao(page, marco.posicao);

    const resultado = await new AxeBuilder({ page }).analyze();
    expect(
      resultado.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    if (marco.checarOverflow) {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    }
  }
});
