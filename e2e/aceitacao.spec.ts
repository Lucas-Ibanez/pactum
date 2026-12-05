import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Locator, type Page } from '@playwright/test';


// RF-06: as conferências factuais usam a redação canônica em PT-BR.
// A escolha ocorre pela interface após cada abertura, que agora começa em EN.
async function selecionarPortugues(page: Page): Promise<void> {
  await page.locator('button[data-idioma="pt-BR"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.getByRole('main').focus();
}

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

type NumeroEtapa = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface BlocoAguaEsperado {
  readonly expected_days: number;
  readonly observed_days: number;
  readonly observed_m3: number;
  readonly status: StatusAgua;
}

interface EstadoEsperado {
  readonly through_event: string;
  readonly as_of: string;
  readonly available_documents: readonly string[];
  readonly water: {
    readonly normal: BlocoAguaEsperado;
    readonly alert: BlocoAguaEsperado;
    readonly observed_total_m3: number;
    readonly full_month_total_m3: number | null;
  };
  readonly water_procedure: ProcedimentoAgua;
  readonly routine_finding_issued: boolean;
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

interface EventoCanonico {
  readonly event_id: string;
  readonly recorded_at: string;
  readonly actor: string;
  readonly action: string;
  readonly documents: readonly string[];
  readonly synthetic: boolean;
}

interface EntradaManifesto {
  readonly document_id: string;
  readonly title: string;
  readonly issuer: string;
  readonly available_at: string;
  readonly path: string;
  readonly sha256: string;
  readonly synthetic: boolean;
}

interface DefinicaoEtapa {
  readonly numero: NumeroEtapa;
  readonly nome: string;
  readonly titulo: string;
  readonly eventos: readonly string[];
}

interface PassoJornada {
  readonly indice: number;
  readonly id: string;
  readonly etapa: DefinicaoEtapa;
  readonly evento: string | null;
  readonly numeroEvento: number | null;
  readonly fala: string;
}

interface SuperficiesTexto {
  readonly corpoTexto: string;
  readonly corpoVisivel: string;
  readonly atributos: string;
  readonly regiaoViva: string;
}

interface LinhaSensibilidadeContrato {
  readonly id: string;
  readonly rotulo: string;
  readonly comPactumUsd: number;
  readonly alternativaUsd: number;
  readonly diferencaUsd: number;
}

interface RetanguloMedido {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

interface MedicaoLinhaFichaTecnica {
  readonly totalElementos: number;
  readonly visivel: boolean;
  readonly ancestralEncontrado: boolean;
  readonly cabeNoAncestral: boolean;
  readonly cabeNaJanela: boolean;
  readonly documentoNaoRola: boolean;
  readonly scrollTopAncestral: number | null;
  readonly scrollYDocumento: number;
  readonly scrollHeightDocumento: number;
  readonly janela: { readonly width: number; readonly height: number };
  readonly retanguloElemento: RetanguloMedido | null;
  readonly areaVisivelAncestral: RetanguloMedido | null;
}

const estadosEsperados: readonly EstadoEsperado[] = JSON.parse(
  readFileSync(resolve('dados/canonico/estados_esperados.json'), 'utf8'),
) as EstadoEsperado[];

const eventosCanonicos: readonly EventoCanonico[] = JSON.parse(
  readFileSync(resolve('dados/canonico/eventos.json'), 'utf8'),
) as EventoCanonico[];

const manifesto: readonly EntradaManifesto[] = JSON.parse(
  readFileSync(resolve('dados/canonico/documentos_manifesto.json'), 'utf8'),
) as EntradaManifesto[];

const TOTAL_EVENTOS = estadosEsperados.length;

const manifestoPorId: ReadonlyMap<string, EntradaManifesto> = new Map(
  manifesto.map((entrada) => [entrada.document_id, entrada]),
);

const eventosPorId: ReadonlyMap<string, EventoCanonico> = new Map(
  eventosCanonicos.map((evento) => [evento.event_id, evento]),
);

const estadosPorId: ReadonlyMap<string, EstadoEsperado> = new Map(
  estadosEsperados.map((estado) => [estado.through_event, estado]),
);

const ROTULO_STATUS_AGUA: Readonly<Record<StatusAgua, string>> = {
  within_rule: 'Dentro da regra',
  above_rule: 'Acima da regra',
  insufficient_evidence: 'Evidência insuficiente',
  inconclusive: 'Inconclusivo',
};

const ROTULO_PROCEDIMENTO_AGUA: Readonly<Record<ProcedimentoAgua, string>> = {
  not_communicated: 'Sem comunicação de achado',
  communicated: 'Achado comunicado',
  contested: 'Contestação em revisão',
  technical_review_complete: 'Revisão técnica concluída',
  corrective_plan_requested: 'Plano corretivo solicitado',
  plan_submitted: 'Plano apresentado',
  implementation_pending: 'Implementação em acompanhamento',
};

const ROTULO_STATUS_FINANCEIRO: Readonly<Record<StatusFinanceiro, string>> = {
  partial_receipt: 'Recebimento parcial',
  cure_period: 'Prazo de cura em curso',
  cure_expired_balance_open: 'Cura vencida, saldo em aberto',
  draw_authorized_not_received: 'Pedido à garantia autorizado, sem recebimento',
  bank_documents_accepted_not_received: 'Documentos aceitos pelo banco, sem recebimento',
  bank_honored_credit_pending: 'Honrado pelo banco, crédito em conciliação',
  benefit_received: 'Aporte recebido',
};

const ROTULO_TRANSICAO: Readonly<Record<StatusTransicao, string>> = {
  not_announced: 'Nenhuma transição anunciada',
  conditions_not_attested: 'Condições de transição não atestadas',
};

const ETAPAS: readonly DefinicaoEtapa[] = [
  {
    numero: 1,
    nome: 'Início',
    titulo: 'Um acordo que precisa ser acompanhado',
    eventos: [],
  },
  {
    numero: 2,
    nome: 'Evidência incompleta',
    titulo: 'Fechamento incompleto',
    eventos: ['E00'],
  },
  {
    numero: 3,
    nome: 'Registro recebido',
    titulo: 'A regra muda o teste',
    eventos: ['E01', 'E02', 'E03', 'E04'],
  },
  {
    numero: 4,
    nome: 'Revisão',
    titulo: 'Contestar é parte do processo',
    eventos: ['E05', 'E06', 'E07'],
  },
  {
    numero: 5,
    nome: 'Garantia',
    titulo: 'Benefício e garantia',
    eventos: ['E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E13B'],
  },
  {
    numero: 6,
    nome: 'Continuidade',
    titulo: 'Mudança de proprietário',
    eventos: ['E14'],
  },
  {
    numero: 7,
    nome: 'A conta',
    titulo: 'A conta para o proprietário',
    eventos: [],
  },
  {
    numero: 8,
    nome: 'Conclusão',
    titulo: 'O que a Pactum entrega',
    eventos: [],
  },
];

// Falas aprovadas da analista Laura Narume (API-JORNADA §Falas da analista; API-ECONOMIA Parte B).
const FALAS_ANALISTA: Readonly<Record<string, string>> = {
  inicio:
    'Olá, eu sou Laura Narume, analista da Pactum. Estamos em 2035, num cenário fictício. O Campus Horizonte, na Pensilvânia, assumiu dois compromissos com a comunidade: respeitar um limite de uso de água da rede e pagar um aporte de US$ 500 mil a um fundo local. A Pactum acompanha esse acordo para o proprietário e torna o cumprimento examinável por quem tem direito de cobrar. Vou mostrar, passo a passo, o fechamento de novembro.',
  E00: 'É 3 de dezembro, e estamos fechando novembro. Falta uma leitura de água: temos 29 de 30 dias e 12.420 m³ observados, então o total do mês ainda é desconhecido. O fundo recebeu US$ 350 mil dos US$ 500 mil devidos. Antes de concluir qualquer coisa, eu mostro o que ainda não dá para afirmar.',
  E01: 'Chegou a leitura que faltava, do dia 15. Agora o mês está completo: 13.000 m³. Olhando só o total, parece dentro do esperado. Mas o acordo tem uma regra própria para os dias de alerta.',
  E02: 'Separo a janela de alerta, de 11 a 20 de novembro. Nesses dez dias, foram 4.000 m³ diante de um orçamento de 3.500. A média do mês escondia esse excesso.',
  E03: 'Comunico o achado às partes. Comunicar não é punir: o operador tem prazo para contestar, e eu deixo claro quem pode agir agora.',
  E04: 'No outro compromisso, a Fundação notifica o saldo de US$ 150 mil. O prazo de cura vai até 10 de dezembro, às 17h. Um compromisso não suspende o outro.',
  E05: 'O operador contestou a janela da leitura. A contestação entra no processo, mas a leitura continua registrada: nada é apagado para resolver uma divergência.',
  E06: 'Um especialista examinou a evidência e manteve o achado. A revisão fica identificada, com autor e data.',
  E07: 'O fiscal pede um plano de correção, com prazo até 12 de dezembro, às 17h. O caminho é corrigir, não aplicar uma sanção automática.',
  E08: 'A cura venceu sem o pagamento do saldo. O banco confirma que a garantia cobre US$ 500 mil. Só agora a Fundação pode pedir o acionamento.',
  E09: 'A Fundação autoriza o pedido de US$ 150 mil à garantia. Pedir não é receber: o fundo continua com US$ 350 mil.',
  E10: 'O banco aceitou os documentos do pedido. Aceite ainda não é dinheiro na conta: o recebido continua em US$ 350 mil.',
  E11: 'Voltando à água: o proprietário apresentou o plano no prazo. Apresentar um plano não prova que ele funciona.',
  E12: 'O fiscal registra que o plano chegou a tempo. O achado continua acima da regra; agora acompanhamos a implementação.',
  E13: 'O banco honrou US$ 150 mil e a garantia baixou para US$ 350 mil, com recomposição devida até 21 de dezembro. O valor está em conciliação: até a Fundação confirmar o crédito, eu não conto como recebido.',
  E13B: 'A Fundação confirmou o crédito da mesma operação. O fundo chega a US$ 500 mil, sem contar o dinheiro duas vezes.',
  E14: 'O proprietário anunciou a venda do campus. A venda não transfere as obrigações sozinha: as condições de transição não foram atestadas, a recomposição da garantia segue no prazo e a dívida continua com a Campus Horizonte LLC.',
  conta:
    'Falta a pergunta de quem paga. Neste cenário hipotético, acompanhar o acordo sem a Pactum custa US$ 250 mil por ano. Com a Pactum, são US$ 120 mil de assinatura e US$ 50 mil de custos que o proprietário mantém, mais US$ 60 mil de implantação no primeiro ano. Em três anos, US$ 570 mil contra US$ 750 mil: US$ 60 mil por ano de economia equivalente, sem desconto financeiro. Se a alternativa custar US$ 190 mil, empata; a Pactum não faz sentido para todo acordo.',
  conclusao:
    'Ao fim, não há um selo de "tudo certo". Há um achado de água em acompanhamento, um aporte recebido sem contar duas vezes e uma venda com pendências identificadas. É isso que a Pactum entrega: clareza para acompanhar e evidência para agir. O proprietário contrata esse serviço se ele custar menos ou entregar a qualidade necessária frente à alternativa; economia real e aceitação pelas partes ainda precisam ser validadas.',
};

// Dez cenários na ordem canônica da API-ECONOMIA Parte B §Sensibilidades sob demanda e roteiro §18.2.
const SENSIBILIDADES_CONTRATO: readonly LinhaSensibilidadeContrato[] = [
  {
    id: 'base',
    rotulo: 'Base: implantação US$ 60 mil, assinatura US$ 120 mil, retidos US$ 50 mil, 3 anos',
    comPactumUsd: 190_000,
    alternativaUsd: 250_000,
    diferencaUsd: 60_000,
  },
  {
    id: 'alternativa190',
    rotulo: 'Alternativa de US$ 190 mil',
    comPactumUsd: 190_000,
    alternativaUsd: 190_000,
    diferencaUsd: 0,
  },
  {
    id: 'alternativa130',
    rotulo: 'Alternativa de US$ 130 mil',
    comPactumUsd: 190_000,
    alternativaUsd: 130_000,
    diferencaUsd: -60_000,
  },
  {
    id: 'retidos80',
    rotulo: 'Retidos de US$ 80 mil',
    comPactumUsd: 220_000,
    alternativaUsd: 250_000,
    diferencaUsd: 30_000,
  },
  {
    id: 'implantacao120',
    rotulo: 'Implantação de US$ 120 mil',
    comPactumUsd: 210_000,
    alternativaUsd: 250_000,
    diferencaUsd: 40_000,
  },
  {
    id: 'dois_anos',
    rotulo: 'Horizonte de 2 anos',
    comPactumUsd: 200_000,
    alternativaUsd: 250_000,
    diferencaUsd: 50_000,
  },
  {
    id: 'desconto10',
    rotulo: 'Desconto de 10% a.a.',
    comPactumUsd: 194_126.9,
    alternativaUsd: 250_000,
    diferencaUsd: 55_873.1,
  },
  {
    id: 'extra30',
    rotulo: 'Extraordinários de US$ 30 mil por ano',
    comPactumUsd: 220_000,
    alternativaUsd: 250_000,
    diferencaUsd: 30_000,
  },
  {
    id: 'preco150_retidos70',
    rotulo: 'Assinatura de US$ 150 mil e retidos de US$ 70 mil',
    comPactumUsd: 240_000,
    alternativaUsd: 250_000,
    diferencaUsd: 10_000,
  },
  {
    id: 'conjunto_desfavoravel',
    rotulo: 'Conjunto: retidos US$ 80 mil, implantação US$ 120 mil, alternativa US$ 220 mil',
    comPactumUsd: 240_000,
    alternativaUsd: 220_000,
    diferencaUsd: -20_000,
  },
];

const NOME_REGIAO_GUIA = 'Analista da Pactum';
const NOME_SECAO_EVIDENCIAS = 'Evidências deste passo';
const NOME_ACESSIVEL_RETRATO =
  'Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)';
const ROTULO_FECHAR_DOCUMENTO = 'Fechar documento';
const SELO_DOCUMENTO_SINTETICO = 'Documento sintético';
const LINHA_CENARIO_SINTETICO = 'CENÁRIO SINTÉTICO';
const TEXTO_HIPOTESE_CASO =
  'Custos ilustrativos de escopo equivalente, em USD constantes de 2026. Sem cotação, estudo de tempos nem ganho medido.';

// Termos proibidos no critério 6 (ACEITACAO-01 §Regras dos testes de aceitação, item 6).
const PADRAO_TERMOS_PROIBIDOS_CRITERIO_6 =
  /(?<![\p{L}\p{N}_])(?:multa|dano|danos|suspensão|suspender|suspende|licença|interdição|penalidade|punição|punir|sanção|fechar o campus|fechamento do campus)(?![\p{L}\p{N}_])/iu;

// Exceções únicas aprovadas no critério 6, cada uma restrita ao seu passo.
const EXCECOES_CRITERIO_6: Readonly<Record<string, string>> = {
  E03: 'Comunicar não é punir',
  E04: 'Um compromisso não suspende o outro',
  E07: 'não aplicar uma sanção automática',
};

// Termos proibidos fora do visor no critério 12 (ACEITACAO-01 §Regras dos testes de aceitação, item 12).
const PADRAO_TERMOS_PROIBIDOS_CRITERIO_12 =
  /(?<![\p{L}\p{N}_])(?:assinado|assinada|assinatura digital|aprovado por|medição em tempo real|conectado)(?![\p{L}\p{N}_])/iu;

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

const formatadorDiferenca = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

function normalizarEspacos(texto: string): string {
  return texto.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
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

function formatarDiferenca(dolares: number): string {
  return normalizarEspacos(formatadorDiferenca.format(dolares));
}

function obterEtapaPorNumero(numero: NumeroEtapa): DefinicaoEtapa {
  const encontrada = ETAPAS.find((etapa) => etapa.numero === numero);
  if (!encontrada) {
    throw new Error(`Etapa ${numero} não definida`);
  }
  return encontrada;
}

function etapaDoEvento(idEvento: string): DefinicaoEtapa {
  const encontrada = ETAPAS.find((etapa) => etapa.eventos.includes(idEvento));
  if (!encontrada) {
    throw new Error(`Evento sem etapa definida: ${idEvento}`);
  }
  return encontrada;
}

function obterEstado(idEvento: string): EstadoEsperado {
  const encontrado = estadosPorId.get(idEvento);
  if (!encontrado) {
    throw new Error(`Estado esperado ausente para ${idEvento}`);
  }
  return encontrado;
}

function obterNumeroEvento(idEvento: string): number {
  const indice = estadosEsperados.findIndex((estado) => estado.through_event === idEvento);
  if (indice === -1) {
    throw new Error(`Evento ausente nas expectativas: ${idEvento}`);
  }
  return indice + 1;
}

function obterEvento(idEvento: string): EventoCanonico {
  const encontrado = eventosPorId.get(idEvento);
  if (!encontrado) {
    throw new Error(`Evento canônico ausente: ${idEvento}`);
  }
  return encontrado;
}

function obterManifesto(idDocumento: string): EntradaManifesto {
  const encontrado = manifestoPorId.get(idDocumento);
  if (!encontrado) {
    throw new Error(`Documento ausente no manifesto: ${idDocumento}`);
  }
  return encontrado;
}

function lerDocumentoCanonico(idDocumento: string): string {
  const doc = obterManifesto(idDocumento);
  return normalizarEspacos(readFileSync(resolve('dados/canonico', doc.path), 'utf8'));
}

function nomeBotaoAbrir(doc: EntradaManifesto): string {
  return `Abrir ${doc.document_id} — ${doc.title}`;
}

function tituloDialogoDocumento(doc: EntradaManifesto): string {
  return `${doc.document_id} — ${doc.title}`;
}

function obterFalaEsperada(chave: string): string {
  const fala = FALAS_ANALISTA[chave];
  if (!fala) {
    throw new Error(`Fala da analista ausente para ${chave}`);
  }
  return normalizarEspacos(fala);
}

const PASSOS_JORNADA: readonly PassoJornada[] = [
  {
    indice: 0,
    id: 'inicio',
    etapa: obterEtapaPorNumero(1),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('inicio'),
  },
  ...estadosEsperados.map(
    (estado, idx): PassoJornada => ({
      indice: idx + 1,
      id: estado.through_event,
      etapa: etapaDoEvento(estado.through_event),
      evento: estado.through_event,
      numeroEvento: idx + 1,
      fala: obterFalaEsperada(estado.through_event),
    }),
  ),
  {
    indice: estadosEsperados.length + 1,
    id: 'conta',
    etapa: obterEtapaPorNumero(7),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('conta'),
  },
  {
    indice: estadosEsperados.length + 2,
    id: 'conclusao',
    etapa: obterEtapaPorNumero(8),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('conclusao'),
  },
];

async function lerTextoVisivelNormalizado(alvo: Locator): Promise<string> {
  return normalizarEspacos(await alvo.innerText());
}

async function esperarTituloEtapa(page: Page, etapa: DefinicaoEtapa): Promise<void> {
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(etapa.titulo);
}

async function esperarPosicaoEvento(page: Page, numeroEvento: number): Promise<void> {
  await expect
    .poll(async () => lerTextoVisivelNormalizado(page.getByRole('main')))
    .toContain(`Evento ${numeroEvento} de ${TOTAL_EVENTOS}`);
}

async function esperarPassoEvento(page: Page, idEvento: string): Promise<void> {
  const etapa = etapaDoEvento(idEvento);
  const numeroEvento = obterNumeroEvento(idEvento);
  await esperarTituloEtapa(page, etapa);
  await esperarPosicaoEvento(page, numeroEvento);
}

async function esperarFalaDaAnalista(
  page: Page,
  falaEsperada: string,
  contexto: string,
): Promise<void> {
  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  await expect(guia).toBeVisible();

  const esperado = normalizarEspacos(falaEsperada);
  await expect
    .poll(
      async () => {
        const paragrafos = await guia
          .locator('p')
          .evaluateAll((ps) => ps.map((p) => p.textContent ?? ''));
        return paragrafos.some((p) => normalizarEspacos(p) === esperado);
      },
      { message: `fala esperada da analista em ${contexto}` },
    )
    .toBe(true);
}

async function esperarAnuncioRegiaoViva(
  page: Page,
  etapa: DefinicaoEtapa,
  fala: string,
  contexto: string,
): Promise<void> {
  const anuncioEsperado = `${etapa.titulo}. ${normalizarEspacos(fala)}`;
  const regioesPolite = page.getByRole('status').and(page.locator('[aria-live="polite"]'));
  await expect
    .poll(
      async () => {
        const textos = await regioesPolite.evaluateAll((els) =>
          els.map((el) => el.textContent ?? ''),
        );
        return textos.some((t) => normalizarEspacos(t) === anuncioEsperado);
      },
      { message: `região viva deve atualizar para "${anuncioEsperado}" em ${contexto}` },
    )
    .toBe(true);
}

async function esperarPassoSincronizado(
  page: Page,
  passo: PassoJornada,
  contexto: string,
  exigirAnuncio: boolean = passo.indice > 0,
): Promise<void> {
  const tituloEsperado = passo.etapa.titulo;
  const falaEsperada = normalizarEspacos(passo.fala);
  const anuncioEsperado = `${tituloEsperado}. ${falaEsperada}`;
  const posicaoEsperada =
    passo.numeroEvento !== null ? `Evento ${passo.numeroEvento} de ${TOTAL_EVENTOS}` : null;

  await expect
    .poll(
      async () =>
        page.evaluate(
          ({ titulo, fala, anuncio, posicao, checarAnuncio }) => {
            const norm = (t: string): string => t.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
            const h1s = document.querySelectorAll('h1');
            const tituloOk = h1s.length === 1 && norm(h1s[0]?.textContent ?? '') === titulo;
            const main = document.querySelector('main');
            const posicaoOk =
              posicao === null || (main !== null && norm(main.textContent ?? '').includes(posicao));
            const falaOk = [...document.body.querySelectorAll('p')].some(
              (p) => norm(p.textContent ?? '') === fala,
            );
            const anuncioOk =
              !checarAnuncio ||
              [
                ...document.querySelectorAll(
                  '[role="status"][aria-live="polite"], output[aria-live="polite"]',
                ),
              ].some((el) => norm(el.textContent ?? '') === anuncio);
            return { tituloOk, posicaoOk, falaOk, anuncioOk };
          },
          {
            titulo: tituloEsperado,
            fala: falaEsperada,
            anuncio: anuncioEsperado,
            posicao: posicaoEsperada,
            checarAnuncio: exigirAnuncio,
          },
        ),
      {
        message: `passo ${passo.id} deve sincronizar título, posição, fala e região viva em ${contexto}`,
      },
    )
    .toEqual({ tituloOk: true, posicaoOk: true, falaOk: true, anuncioOk: true });
}

async function coletarSuperficiesDeTexto(page: Page): Promise<SuperficiesTexto> {
  const bruto = await page.evaluate(() => {
    const corpoTexto = document.body.textContent ?? '';
    const corpoVisivel = document.body.innerText ?? '';
    const nomesAtributos = [
      'aria-label',
      'alt',
      'title',
      'aria-valuetext',
      'aria-description',
    ] as const;
    const seletorAtributos = '[aria-label],[alt],[title],[aria-valuetext],[aria-description]';
    const valoresAtributos: string[] = [];
    for (const el of document.body.querySelectorAll(seletorAtributos)) {
      for (const nomeAttr of nomesAtributos) {
        const valor = el.getAttribute(nomeAttr);
        if (valor) {
          valoresAtributos.push(valor);
        }
      }
    }
    const regiaoViva = [...document.querySelectorAll('[role="status"], output')]
      .map((el) => el.textContent ?? '')
      .join(' ');
    return {
      corpoTexto,
      corpoVisivel,
      atributos: valoresAtributos.join(' '),
      regiaoViva,
    };
  });

  return {
    corpoTexto: normalizarEspacos(bruto.corpoTexto),
    corpoVisivel: normalizarEspacos(bruto.corpoVisivel),
    atributos: normalizarEspacos(bruto.atributos),
    regiaoViva: normalizarEspacos(bruto.regiaoViva),
  };
}

async function abrirVisorDoPasso(
  page: Page,
  doc: EntradaManifesto,
  trechoEsperado: string,
  contexto: string,
): Promise<Locator> {
  const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
  await expect(secaoEvidencias, `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve existir`).toBeVisible();

  const botaoAbrir = secaoEvidencias.getByRole('button', {
    name: nomeBotaoAbrir(doc),
    exact: true,
  });
  await botaoAbrir.scrollIntoViewIfNeeded();
  await expect(botaoAbrir, `${contexto}: botão "${nomeBotaoAbrir(doc)}" deve estar visível`).toBeVisible();
  await botaoAbrir.click();

  const dialogo = page.getByRole('dialog', {
    name: tituloDialogoDocumento(doc),
    exact: true,
  });
  await expect(
    dialogo,
    `${contexto}: visor "${tituloDialogoDocumento(doc)}" deve abrir`,
  ).toBeVisible();

  await expect
    .poll(async () => lerTextoVisivelNormalizado(dialogo), {
      message: `${contexto}: visor de ${doc.document_id} deve carregar o texto "${trechoEsperado}"`,
    })
    .toContain(trechoEsperado);

  await expect(
    dialogo.getByRole('alert'),
    `${contexto}: visor de ${doc.document_id} não deve exibir erro de carregamento`,
  ).toHaveCount(0);

  return dialogo;
}

async function fecharVisor(dialogo: Locator): Promise<void> {
  const botaoFechar = dialogo.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true });
  await expect(botaoFechar).toBeVisible();
  await botaoFechar.click();
  await expect(dialogo).toBeHidden();
}

function linhaFichaTecnicaEsperada(emitida: boolean): string {
  return emitida ? 'Ficha técnica: emitida' : 'Ficha técnica: ainda não emitida';
}

function conferirLinhaFichaTecnicaNoCartao(
  textoCartaoAgua: string,
  emitida: boolean,
  contexto: string,
): void {
  const linhaEsperada = linhaFichaTecnicaEsperada(emitida);
  const linhaProibida = linhaFichaTecnicaEsperada(!emitida);

  expect(
    textoCartaoAgua,
    `${contexto}: cartão "Água da rede" deve exibir "${linhaEsperada}"`,
  ).toContain(linhaEsperada);
  expect(
    textoCartaoAgua,
    `${contexto}: cartão "Água da rede" não pode exibir "${linhaProibida}"`,
  ).not.toContain(linhaProibida);

  const ocorrenciasLinha = textoCartaoAgua.split(linhaEsperada).length - 1;
  expect(
    ocorrenciasLinha,
    `${contexto}: "${linhaEsperada}" deve aparecer exatamente uma vez no cartão "Água da rede"`,
  ).toBe(1);

  const ocorrenciasRotulo = textoCartaoAgua.split('Ficha técnica:').length - 1;
  expect(
    ocorrenciasRotulo,
    `${contexto}: o rótulo "Ficha técnica:" deve aparecer exatamente uma vez no cartão "Água da rede"`,
  ).toBe(1);

  const tituloCartao = 'Água da rede';
  const posTitulo = textoCartaoAgua.indexOf(tituloCartao);
  const posFicha = textoCartaoAgua.indexOf(linhaEsperada);
  const posPeriodoNormal = textoCartaoAgua.indexOf('Período normal');

  expect(
    posTitulo,
    `${contexto}: cartão "Água da rede" deve exibir o título "${tituloCartao}"`,
  ).toBeGreaterThanOrEqual(0);
  expect(
    posPeriodoNormal,
    `${contexto}: cartão "Água da rede" deve exibir "Período normal"`,
  ).toBeGreaterThanOrEqual(0);
  expect(
    posFicha,
    `${contexto}: "${linhaEsperada}" deve aparecer depois do título "${tituloCartao}"`,
  ).toBeGreaterThanOrEqual(posTitulo + tituloCartao.length);
  expect(
    posFicha,
    `${contexto}: "${linhaEsperada}" deve aparecer antes de "Período normal"`,
  ).toBeLessThan(posPeriodoNormal);

  expect(
    textoCartaoAgua,
    `${contexto}: cartão "Água da rede" deve continuar exibindo "Procedimento:"`,
  ).toContain('Procedimento:');
}

async function conferirLinhaFichaTecnicaVisivelSemRolar(
  page: Page,
  emitida: boolean,
  contexto: string,
): Promise<void> {
  const linhaEsperada = linhaFichaTecnicaEsperada(emitida);
  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  await expect(
    cartaoAgua,
    `${contexto}: região "Água da rede" deve existir uma única vez`,
  ).toHaveCount(1);
  await expect(
    cartaoAgua,
    `${contexto}: região "Água da rede" deve estar visível`,
  ).toBeVisible();

  await expect
    .poll(
      async (): Promise<MedicaoLinhaFichaTecnica> =>
        cartaoAgua.evaluate((regiao, textoEsperado): MedicaoLinhaFichaTecnica => {
          const norm = (texto: string): string => texto.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
          const janela = { width: window.innerWidth, height: window.innerHeight };
          const scrollHeightDocumento = document.documentElement.scrollHeight;
          const scrollYDocumento = window.scrollY;
          const documentoNaoRola = scrollHeightDocumento <= janela.height + 1;

          const candidatos = [...regiao.querySelectorAll('*')].filter(
            (no): no is HTMLElement =>
              no instanceof HTMLElement && norm(no.innerText) === textoEsperado,
          );
          const folhas = candidatos.filter(
            (el) => !candidatos.some((outro) => outro !== el && el.contains(outro)),
          );

          const alvo = folhas[0];
          if (folhas.length !== 1 || !alvo) {
            return {
              totalElementos: folhas.length,
              visivel: false,
              ancestralEncontrado: false,
              cabeNoAncestral: false,
              cabeNaJanela: false,
              documentoNaoRola,
              scrollTopAncestral: null,
              scrollYDocumento,
              scrollHeightDocumento,
              janela,
              retanguloElemento: null,
              areaVisivelAncestral: null,
            };
          }

          const rectEl = alvo.getBoundingClientRect();
          const retanguloElemento: RetanguloMedido = {
            left: rectEl.left,
            right: rectEl.right,
            top: rectEl.top,
            bottom: rectEl.bottom,
            width: rectEl.width,
            height: rectEl.height,
          };

          let visivelNaArvore = true;
          let noVis: HTMLElement | null = alvo;
          while (noVis) {
            const est = getComputedStyle(noVis);
            if (
              est.display === 'none' ||
              est.visibility === 'hidden' ||
              est.visibility === 'collapse' ||
              Number.parseFloat(est.opacity) <= 0
            ) {
              visivelNaArvore = false;
              break;
            }
            noVis = noVis.parentElement;
          }
          const visivel =
            visivelNaArvore &&
            rectEl.width > 0 &&
            rectEl.height > 0 &&
            alvo.getClientRects().length > 0;

          let ancestralRolavel: HTMLElement | null = null;
          let atual: HTMLElement | null = alvo.parentElement;
          while (atual && atual !== document.body && atual !== document.documentElement) {
            const overflowY = getComputedStyle(atual).overflowY;
            if (overflowY === 'auto' || overflowY === 'scroll') {
              ancestralRolavel = atual;
              break;
            }
            atual = atual.parentElement;
          }

          const toleranciaPx = 1;
          const cabeNaJanela =
            rectEl.left >= -toleranciaPx &&
            rectEl.right <= janela.width + toleranciaPx &&
            rectEl.top >= -toleranciaPx &&
            rectEl.bottom <= janela.height + toleranciaPx;

          if (!ancestralRolavel) {
            return {
              totalElementos: folhas.length,
              visivel,
              ancestralEncontrado: false,
              cabeNoAncestral: false,
              cabeNaJanela,
              documentoNaoRola,
              scrollTopAncestral: null,
              scrollYDocumento,
              scrollHeightDocumento,
              janela,
              retanguloElemento,
              areaVisivelAncestral: null,
            };
          }

          const rectAnc = ancestralRolavel.getBoundingClientRect();
          const visLeft = rectAnc.left + ancestralRolavel.clientLeft;
          const visTop = rectAnc.top + ancestralRolavel.clientTop;
          const visWidth = ancestralRolavel.clientWidth;
          const visHeight = ancestralRolavel.clientHeight;
          const areaVisivelAncestral: RetanguloMedido = {
            left: visLeft,
            right: visLeft + visWidth,
            top: visTop,
            bottom: visTop + visHeight,
            width: visWidth,
            height: visHeight,
          };

          const cabeNoAncestral =
            rectEl.left >= areaVisivelAncestral.left - toleranciaPx &&
            rectEl.right <= areaVisivelAncestral.right + toleranciaPx &&
            rectEl.top >= areaVisivelAncestral.top - toleranciaPx &&
            rectEl.bottom <= areaVisivelAncestral.bottom + toleranciaPx;

          return {
            totalElementos: folhas.length,
            visivel,
            ancestralEncontrado: true,
            cabeNoAncestral,
            cabeNaJanela,
            documentoNaoRola,
            scrollTopAncestral: ancestralRolavel.scrollTop,
            scrollYDocumento,
            scrollHeightDocumento,
            janela,
            retanguloElemento,
            areaVisivelAncestral,
          };
        }, linhaEsperada),
      {
        message: `${contexto}: "${linhaEsperada}" deve estar visível e inteira na área visível do ancestral rolável e da janela, sem rolar`,
      },
    )
    .toMatchObject({
      totalElementos: 1,
      visivel: true,
      ancestralEncontrado: true,
      cabeNoAncestral: true,
      cabeNaJanela: true,
      documentoNaoRola: true,
      scrollTopAncestral: 0,
      scrollYDocumento: 0,
    });
}

test('Aceitação 1 — S0 apresenta comprador, serviço e cláusula W1 sem interpretar painel (roteiro §20.1 item 1)', async ({
  page,
}) => {
  const d01 = obterManifesto('D01');
  const primeiraLinhaD01 =
    readFileSync(resolve('dados/canonico', d01.path), 'utf8').split(/\r?\n/)[0] ?? '';
  const tituloCanonicoD01 = normalizarEspacos(primeiraLinhaD01.replace(/^#+\s*/, ''));
  expect(tituloCanonicoD01).toBe(tituloDialogoDocumento(d01));
  const d01Canonico = lerDocumentoCanonico('D01');
  expect(d01Canonico).toContain('500 m3 por dia normal');
  expect(d01Canonico).toContain('350 m3 por dia abrangido');

  await page.goto('/?v=2.0&tela=inicio', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await esperarFalaDaAnalista(page, obterFalaEsperada('inicio'), 'etapa 1 (Início)');

  // Sem avançar: a fala diz o serviço e as obrigações aparecem sem valor, status nem data,
  // com o cliente "Campus Horizonte LLC" dentro da seção "Aporte comunitário"
  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  expect(await lerTextoVisivelNormalizado(guia)).toContain(
    'A Pactum acompanha esse acordo para o proprietário',
  );

  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  const cartaoAporte = page.getByRole('region', { name: 'Aporte comunitário' });
  await expect(cartaoAgua).toBeVisible();
  await expect(cartaoAporte).toBeVisible();

  const textoAporte = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(
    textoAporte,
    'etapa 1 (Início) deve identificar o cliente "Campus Horizonte LLC" dentro da seção "Aporte comunitário"',
  ).toContain('Campus Horizonte LLC');

  const padraoDataOuHorario = /\b\d{2}\/\d{2}(?:\/\d{4})?\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{2}h(?:\d{2})?\b/i;

  const statusEIndicadoresProibidos: readonly string[] = [
    ...Object.values(ROTULO_STATUS_AGUA),
    ...Object.values(ROTULO_PROCEDIMENTO_AGUA),
    ...Object.values(ROTULO_STATUS_FINANCEIRO),
    ...Object.values(ROTULO_TRANSICAO),
    'Cobertura:',
    'Volume observado:',
    'Total completo do mês:',
    'Procedimento:',
    'Ficha técnica:',
    'Recebido:',
    'Ainda devido:',
  ];

  for (const [nomeObrigacao, secao] of [
    ['Água da rede', cartaoAgua],
    ['Aporte comunitário', cartaoAporte],
  ] as const) {
    const textoObrigacao = await lerTextoVisivelNormalizado(secao);
    expect(textoObrigacao.length, `obrigação "${nomeObrigacao}" deve conter descrição`).toBeGreaterThan(
      nomeObrigacao.length,
    );
    expect(textoObrigacao, `${nomeObrigacao} em S0 não pode exibir valor monetário`).not.toMatch(
      /US\$|\$\s*\d/i,
    );
    expect(textoObrigacao, `${nomeObrigacao} em S0 não pode exibir volume`).not.toMatch(/\bm[³3]\b/i);
    expect(textoObrigacao, `${nomeObrigacao} em S0 não pode exibir percentual`).not.toMatch(/\d+\s*%/);
    expect(textoObrigacao, `${nomeObrigacao} em S0 não pode exibir data ou horário`).not.toMatch(
      padraoDataOuHorario,
    );
    for (const rotulo of statusEIndicadoresProibidos) {
      expect(
        textoObrigacao,
        `${nomeObrigacao} em S0 não pode exibir "${rotulo}"`,
      ).not.toContain(rotulo);
    }
  }

  // Nenhum volume, status de bloco, percentual, data/horário nem valor monetário de painel na etapa
  const textoPagina = await lerTextoVisivelNormalizado(page.locator('body'));
  expect(textoPagina, 'etapa 1 não pode exibir volume em m³').not.toMatch(/\bm[³3]\b/i);
  expect(textoPagina, 'etapa 1 não pode exibir percentual').not.toMatch(/\d+\s*%/);
  for (const statusBloco of Object.values(ROTULO_STATUS_AGUA)) {
    expect(textoPagina, `etapa 1 não pode exibir status de bloco "${statusBloco}"`).not.toContain(
      statusBloco,
    );
  }
  await expect(page.getByRole('meter')).toHaveCount(0);
  await expect(page.getByRole('progressbar')).toHaveCount(0);

  // Fora da fala aprovada da analista (API-JORNADA §Falas da analista cita "US$ 500 mil"),
  // nenhum valor monetário, data, horário ou posição de evento aparece em qualquer região da etapa 1.
  const textoSemFalaAprovada = normalizarEspacos(
    textoPagina.split(obterFalaEsperada('inicio')).join(' '),
  );
  expect(
    textoSemFalaAprovada,
    'etapa 1 fora da fala aprovada não pode exibir valor monetário',
  ).not.toMatch(/US\$|\$\s*\d/i);
  expect(
    textoSemFalaAprovada,
    'etapa 1 fora da fala aprovada não pode exibir data ou horário',
  ).not.toMatch(padraoDataOuHorario);
  expect(
    textoSemFalaAprovada,
    'etapa 1 fora da fala aprovada não pode exibir "Posição:"',
  ).not.toContain('Posição:');

  // "Ler o acordo" abre exatamente um diálogo visível com nome acessível não vazio,
  // contendo a linha de título canônica do D01 e a cláusula W1
  const botaoLerAcordo = page.getByRole('button', { name: 'Ler o acordo', exact: true });
  await expect(botaoLerAcordo).toBeVisible();
  await botaoLerAcordo.click();

  const dialogosVisiveis = page.getByRole('dialog');
  await expect(
    dialogosVisiveis,
    '"Ler o acordo" deve abrir exatamente um diálogo visível',
  ).toHaveCount(1);

  const dialogoD01 = page.getByRole('dialog', { name: /\S/ });
  await expect(
    dialogoD01,
    'diálogo aberto por "Ler o acordo" deve estar visível e ter nome acessível não vazio',
  ).toHaveCount(1);
  await expect(dialogoD01).toBeVisible();
  await expect
    .poll(async () => lerTextoVisivelNormalizado(dialogoD01), {
      message: 'diálogo do D01 deve exibir a cláusula W1',
    })
    .toContain('500 m3 por dia normal');

  const textoD01 = await lerTextoVisivelNormalizado(dialogoD01);
  expect(
    textoD01,
    `diálogo do D01 deve conter a linha de título canônica "${tituloCanonicoD01}"`,
  ).toContain(tituloCanonicoD01);
  expect(textoD01).toContain('W1.');
  expect(textoD01).toContain('500 m3 por dia normal');
  expect(textoD01).toContain('350 m3 por dia abrangido');

  await page.keyboard.press('Escape');
  await expect(dialogoD01).toBeHidden();
});

test('Aceitação 2 — em 03/12 (E00) não há 13.000 nem 580; aparecem 12.420 m³ e 29 de 30 dias, inclusive após reiniciar (roteiro §20.1 item 2)', async ({
  page,
}) => {
  const e00 = obterEstado('E00');
  const e01 = obterEstado('E01');
  expect(e00.water.full_month_total_m3).toBeNull();
  expect(e00.available_documents).not.toContain('D07');
  expect(e01.water.full_month_total_m3).not.toBeNull();

  const diasObsE00 = e00.water.normal.observed_days + e00.water.alert.observed_days;
  const diasEspE00 = e00.water.normal.expected_days + e00.water.alert.expected_days;
  const volumeObsE00 = formatarVolume(e00.water.observed_total_m3);
  const coberturaE00 = `${diasObsE00} de ${diasEspE00} dias`;
  const instanteE00 = formatarInstanteNy(e00.as_of);

  const totalFuturo = e01.water.full_month_total_m3 ?? 0;
  const leituraTardia = totalFuturo - e00.water.observed_total_m3;
  const proibidosEmE00: readonly string[] = [
    formatadorVolume.format(totalFuturo),
    String(totalFuturo),
    String(leituraTardia),
    'D07',
  ];

  const conferirE00SemVazamento = async (contexto: string): Promise<void> => {
    await esperarPassoEvento(page, 'E00');
    await esperarFalaDaAnalista(page, obterFalaEsperada('E00'), contexto);

    const cabecalho = page.getByRole('banner');
    await expect
      .poll(async () => lerTextoVisivelNormalizado(cabecalho))
      .toContain(`Posição: ${instanteE00} (Nova York)`);

    const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
    await expect(cartaoAgua).toBeVisible();
    const textoAgua = await lerTextoVisivelNormalizado(cartaoAgua);
    expect(textoAgua, `${contexto}: total completo deve ser desconhecido`).toContain(
      'Total completo do mês: desconhecido',
    );
    expect(textoAgua, `${contexto}: volume observado deve vir das expectativas`).toContain(
      `Volume observado: ${volumeObsE00}`,
    );
    expect(textoAgua, `${contexto}: cobertura deve vir das expectativas`).toContain(
      `Cobertura: ${coberturaE00}`,
    );

    const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
    const textoGuia = await lerTextoVisivelNormalizado(guia);
    expect(textoGuia, `${contexto}: fala deve citar ${coberturaE00}`).toContain(coberturaE00);
    expect(textoGuia, `${contexto}: fala deve citar ${volumeObsE00}`).toContain(volumeObsE00);

    const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
    await expect(secaoEvidencias).toBeVisible();
    const textoEvidencias = await lerTextoVisivelNormalizado(secaoEvidencias);
    const superficies = await coletarSuperficiesDeTexto(page);

    for (const proibido of proibidosEmE00) {
      expect(superficies.corpoTexto, `${contexto}: "${proibido}" não pode vazar no DOM`).not.toContain(
        proibido,
      );
      expect(
        superficies.corpoVisivel,
        `${contexto}: "${proibido}" não pode vazar no texto visível`,
      ).not.toContain(proibido);
      expect(
        superficies.atributos,
        `${contexto}: "${proibido}" não pode vazar em atributos acessíveis`,
      ).not.toContain(proibido);
      expect(
        superficies.regiaoViva,
        `${contexto}: "${proibido}" não pode vazar na região viva`,
      ).not.toContain(proibido);
      expect(
        textoEvidencias,
        `${contexto}: "${proibido}" não pode aparecer na lista de evidências`,
      ).not.toContain(proibido);
    }
  };

  // 1. Abertura direta em E00
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await conferirE00SemVazamento('E00 inicial');

  // 2. Ir até E14, reiniciar caso (volta ao Início) e começar caso (abre E00)
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E14');

  await page.getByRole('button', { name: 'Reiniciar caso', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await esperarAnuncioRegiaoViva(page, obterEtapaPorNumero(2), obterFalaEsperada('E00'), 'E00 após reiniciar');
  await conferirE00SemVazamento('E00 após E14 → Reiniciar caso → Começar caso');
});

test('Aceitação 3 — regra especial usa 11–20 inclusive com fim exclusivo 21/11 00h e blocos separados (roteiro §20.1 item 3)', async ({
  page,
}) => {
  const e01 = obterEstado('E01');
  const d04 = obterManifesto('D04');
  const d04Canonico = lerDocumentoCanonico('D04');
  expect(d04Canonico).toContain('11/11/2035 00:00 ate 21/11/2035 00:00, intervalo final exclusivo');
  expect(d04Canonico).toContain('Dias 11 a 20 inclusive');

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  // 1. No visor do D04 (lista de E00): janela exclusiva e dias 11 a 20 inclusive
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E00');

  const visorD04 = await abrirVisorDoPasso(
    page,
    d04,
    '11/11/2035 00:00 ate 21/11/2035 00:00, intervalo final exclusivo',
    'Aceitação 3 (D04 em E00)',
  );
  const textoD04 = await lerTextoVisivelNormalizado(visorD04);
  expect(textoD04).toContain('11/11/2035 00:00 ate 21/11/2035 00:00, intervalo final exclusivo');
  expect(textoD04).toContain('Dias 11 a 20 inclusive');
  await fecharVisor(visorD04);

  // 2. Em E01 (por clique): blocos "Período normal" e "Janela de alerta" separados, sem bloco somado
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E01');

  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAgua).toBeVisible();
  await expect(
    cartaoAgua.getByRole('group'),
    'cartão de água deve apresentar exatamente dois blocos separados (normal e alerta)',
  ).toHaveCount(2);

  const grupoNormal = cartaoAgua.getByRole('group', { name: 'Período normal' });
  const grupoAlerta = cartaoAgua.getByRole('group', { name: 'Janela de alerta' });
  await expect(grupoNormal).toBeVisible();
  await expect(grupoAlerta).toBeVisible();

  const textoNormal = await lerTextoVisivelNormalizado(grupoNormal);
  expect(textoNormal).toContain(
    `${e01.water.normal.observed_days} de ${e01.water.normal.expected_days} dias`,
  );
  expect(textoNormal).toContain(formatarVolume(e01.water.normal.observed_m3));
  expect(textoNormal).toContain(ROTULO_STATUS_AGUA[e01.water.normal.status]);
  expect(textoNormal).not.toContain('Janela de alerta');
  expect(textoNormal).not.toContain('30 de 30 dias');

  const textoAlerta = await lerTextoVisivelNormalizado(grupoAlerta);
  expect(textoAlerta).toContain(
    `${e01.water.alert.observed_days} de ${e01.water.alert.expected_days} dias`,
  );
  expect(textoAlerta).toContain(formatarVolume(e01.water.alert.observed_m3));
  expect(textoAlerta).toContain(ROTULO_STATUS_AGUA[e01.water.alert.status]);
  expect(textoAlerta).not.toContain('Período normal');
  expect(textoAlerta).not.toContain('30 de 30 dias');

  // 3. Em E02 (por clique): a fala cita "de 11 a 20 de novembro"
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E02');
  await esperarFalaDaAnalista(page, obterFalaEsperada('E02'), 'Aceitação 3 (E02)');

  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  expect(await lerTextoVisivelNormalizado(guia)).toContain('de 11 a 20 de novembro');
});

test('Aceitação 4 — antes da ficha D19, cálculo não aparece como revisão humana concluída (roteiro §20.1 item 4)', async ({
  page,
}) => {
  const e00 = obterEstado('E00');
  const e01 = obterEstado('E01');
  const e02 = obterEstado('E02');
  const e14 = obterEstado('E14');
  const d19 = obterManifesto('D19');

  expect(e00.routine_finding_issued).toBe(false);
  expect(e01.routine_finding_issued).toBe(false);
  expect(e01.available_documents).not.toContain('D19');
  expect(e02.routine_finding_issued).toBe(true);
  expect(e02.available_documents).toContain('D19');
  expect(e14.routine_finding_issued).toBe(true);

  // 1. Etapa 1 (Início): ausência total da linha "Ficha técnica" (API-JORNADA v2.4)
  await page.goto('/?v=2.0&tela=inicio', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  const cartaoAguaInicio = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAguaInicio).toBeVisible();
  expect(
    await lerTextoVisivelNormalizado(cartaoAguaInicio),
    'etapa 1 não pode exibir linha de ficha técnica',
  ).not.toContain('Ficha técnica');
  expect(
    await lerTextoVisivelNormalizado(page.locator('body')),
    'etapa 1 não pode mencionar D19',
  ).not.toContain('D19');

  // 2. Em E01 (chegando por clique E00 -> E01 para que a região viva anuncie):
  //    sem D19 na lista, em atributos nem na região viva; procedimento "Sem comunicação de achado";
  //    cartão de água não diz "Achado comunicado" nem "Revisão técnica concluída"
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  await botaoComecar.click();
  await esperarPassoEvento(page, 'E00');
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E01');
  await esperarAnuncioRegiaoViva(
    page,
    etapaDoEvento('E01'),
    obterFalaEsperada('E01'),
    'Aceitação 4 (E01)',
  );

  const superficiesE01 = await coletarSuperficiesDeTexto(page);
  expect(
    superficiesE01.regiaoViva.length,
    'região viva em E01 deve conter o anúncio após transição por clique',
  ).toBeGreaterThan(0);
  expect(superficiesE01.corpoTexto, 'E01 não pode mencionar D19 no DOM').not.toContain('D19');
  expect(superficiesE01.atributos, 'E01 não pode mencionar D19 em atributos').not.toContain('D19');
  expect(superficiesE01.regiaoViva, 'E01 não pode mencionar D19 na região viva').not.toContain('D19');

  const secaoEvidenciasE01 = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
  await expect(secaoEvidenciasE01).toBeVisible();
  expect(
    await lerTextoVisivelNormalizado(secaoEvidenciasE01),
    'lista de evidências em E01 não pode conter D19',
  ).not.toContain('D19');

  const cartaoAguaE01 = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAguaE01).toBeVisible();
  const textoAguaE01 = await lerTextoVisivelNormalizado(cartaoAguaE01);
  expect(textoAguaE01).toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e01.water_procedure]}`);
  expect(textoAguaE01).not.toContain(ROTULO_PROCEDIMENTO_AGUA.communicated);
  expect(textoAguaE01).not.toContain(ROTULO_PROCEDIMENTO_AGUA.technical_review_complete);

  // 3. Em E02: D19 entra na lista de evidências com o rótulo do manifesto
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E02');

  const secaoEvidenciasE02 = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
  await expect(secaoEvidenciasE02).toBeVisible();
  await expect(
    secaoEvidenciasE02.getByRole('button', { name: nomeBotaoAbrir(d19), exact: true }),
    `E02 deve listar "${nomeBotaoAbrir(d19)}"`,
  ).toBeVisible();

  // 4. Decisão D1 (opção A, API-JORNADA v2.4 e v2.5): linha "Ficha técnica" no cabeçalho do cartão de água
  //    (vermelho documentado até T-031):
  //    - E00 e E01: "Ficha técnica: ainda não emitida" (sem citar D19)
  //    - E02 em diante (onde o cartão de água aparece: E02..E07) e resumo da Conclusão: "Ficha técnica: emitida"
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E00');
  const textoAguaE00 = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Água da rede' }),
  );
  conferirLinhaFichaTecnicaNoCartao(textoAguaE00, e00.routine_finding_issued, 'E00');
  expect(textoAguaE00, 'E00 não pode citar D19 no cartão de água').not.toContain('D19');

  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E01');
  const textoAguaE01Ficha = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Água da rede' }),
  );
  conferirLinhaFichaTecnicaNoCartao(textoAguaE01Ficha, e01.routine_finding_issued, 'E01');
  expect(textoAguaE01Ficha, 'E01 não pode citar D19 no cartão de água').not.toContain('D19');

  for (const idEvento of ['E02', 'E03', 'E04', 'E05', 'E06', 'E07'] as const) {
    await botaoAvancar.click();
    await esperarPassoEvento(page, idEvento);
    const estado = obterEstado(idEvento);
    const textoAgua = await lerTextoVisivelNormalizado(
      page.getByRole('region', { name: 'Água da rede' }),
    );
    conferirLinhaFichaTecnicaNoCartao(textoAgua, estado.routine_finding_issued, idEvento);
  }

  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  const textoAguaConclusao = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Água da rede' }),
  );
  conferirLinhaFichaTecnicaNoCartao(
    textoAguaConclusao,
    e14.routine_finding_issued,
    'Conclusão (resumo)',
  );
});

test('Aceitação 5 — contestação preserva dados e resultado e altera o procedimento (roteiro §20.1 item 5)', async ({
  page,
}) => {
  const e04 = obterEstado('E04');
  const e05 = obterEstado('E05');
  const d09 = obterManifesto('D09');

  expect(e05.water).toEqual(e04.water);
  expect(e04.water_procedure).toBe('communicated');
  expect(e05.water_procedure).toBe('contested');
  expect(e04.available_documents).not.toContain('D09');
  expect(e05.available_documents).toContain('D09');

  // 1. Lê o cartão de água completo em E04
  await page.goto('/?v=2.0&evento=E04', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E04');

  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAgua).toBeVisible();

  const textoNormalE04 = await lerTextoVisivelNormalizado(
    cartaoAgua.getByRole('group', { name: 'Período normal' }),
  );
  const textoAlertaE04 = await lerTextoVisivelNormalizado(
    cartaoAgua.getByRole('group', { name: 'Janela de alerta' }),
  );
  const textoAguaE04 = await lerTextoVisivelNormalizado(cartaoAgua);

  const diasObs = e04.water.normal.observed_days + e04.water.alert.observed_days;
  const diasEsp = e04.water.normal.expected_days + e04.water.alert.expected_days;
  const totalMesE04 = e04.water.full_month_total_m3 ?? 0;

  expect(textoNormalE04).toContain(ROTULO_STATUS_AGUA[e04.water.normal.status]);
  expect(textoNormalE04).toContain(
    `${e04.water.normal.observed_days} de ${e04.water.normal.expected_days} dias`,
  );
  expect(textoNormalE04).toContain(formatarVolume(e04.water.normal.observed_m3));

  expect(textoAlertaE04).toContain(ROTULO_STATUS_AGUA[e04.water.alert.status]);
  expect(textoAlertaE04).toContain(
    `${e04.water.alert.observed_days} de ${e04.water.alert.expected_days} dias`,
  );
  expect(textoAlertaE04).toContain(formatarVolume(e04.water.alert.observed_m3));

  expect(textoAguaE04).toContain(`Cobertura: ${diasObs} de ${diasEsp} dias`);
  expect(textoAguaE04).toContain(`Volume observado: ${formatarVolume(e04.water.observed_total_m3)}`);
  expect(textoAguaE04).toContain(`Total completo do mês: ${formatarVolume(totalMesE04)}`);
  expect(textoAguaE04).toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e04.water_procedure]}`);

  const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
  expect(await lerTextoVisivelNormalizado(secaoEvidencias)).not.toContain('D09');

  // 2. Avança para E05 e exige os mesmos dados e resultado; só o procedimento muda
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarPassoEvento(page, 'E05');
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E05');

  const textoNormalE05 = await lerTextoVisivelNormalizado(
    cartaoAgua.getByRole('group', { name: 'Período normal' }),
  );
  const textoAlertaE05 = await lerTextoVisivelNormalizado(
    cartaoAgua.getByRole('group', { name: 'Janela de alerta' }),
  );
  const textoAguaE05 = await lerTextoVisivelNormalizado(cartaoAgua);

  expect(textoNormalE05, 'bloco normal deve permanecer idêntico entre E04 e E05').toBe(
    textoNormalE04,
  );
  expect(textoAlertaE05, 'bloco de alerta deve permanecer idêntico entre E04 e E05').toBe(
    textoAlertaE04,
  );
  expect(textoAlertaE05).toContain(
    `${e05.water.alert.observed_days} de ${e05.water.alert.expected_days} dias`,
  );
  expect(textoAlertaE05).toContain(formatarVolume(e05.water.alert.observed_m3));
  expect(textoAguaE05).toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e05.water_procedure]}`);
  expect(textoAguaE05).not.toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e04.water_procedure]}`);
  expect(
    textoAguaE05,
    'somente a linha de Procedimento deve mudar no cartão de água entre E04 e E05',
  ).toBe(
    textoAguaE04.replace(
      `Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e04.water_procedure]}`,
      `Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e05.water_procedure]}`,
    ),
  );

  // 3. D09 entra na lista de evidências de E05
  await expect(
    secaoEvidencias.getByRole('button', { name: nomeBotaoAbrir(d09), exact: true }),
  ).toBeVisible();
});

test('Aceitação 6 — comunicação e plano sem multa, dano causal, suspensão de licença ou poder de fechar o campus (roteiro §20.1 item 6)', async ({
  page,
}) => {
  const d08a = obterManifesto('D08A');
  const d10 = obterManifesto('D10');
  expect(lerDocumentoCanonico('D08A')).toContain(
    'Nenhuma multa, corte ou suspensao financeira e executada',
  );
  expect(lerDocumentoCanonico('D10')).toContain('Nao decide dano, multa, licenca');

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });

  for (const passo of PASSOS_JORNADA) {
    await esperarPassoSincronizado(page, passo, `Aceitação 6 (${passo.id})`);

    const superficies = await coletarSuperficiesDeTexto(page);
    const excecaoPasso = EXCECOES_CRITERIO_6[passo.id];

    const removerExcecao = (texto: string): string =>
      excecaoPasso ? normalizarEspacos(texto.split(excecaoPasso).join(' ')) : texto;

    if (excecaoPasso) {
      expect(
        superficies.corpoVisivel,
        `passo ${passo.id} deve conter a frase aprovada "${excecaoPasso}"`,
      ).toContain(excecaoPasso);
    }

    const visivelFiltrado = removerExcecao(superficies.corpoVisivel);
    const atributosFiltrados = removerExcecao(superficies.atributos);
    const regiaoVivaFiltrada = removerExcecao(superficies.regiaoViva);

    expect(
      visivelFiltrado,
      `texto visível fora do visor em ${passo.id} não pode conter termo sancionatório proibido`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_6);
    expect(
      atributosFiltrados,
      `atributos acessíveis fora do visor em ${passo.id} não podem conter termo sancionatório proibido`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_6);
    expect(
      regiaoVivaFiltrada,
      `região viva em ${passo.id} não pode conter termo sancionatório proibido`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_6);

    if (passo.id === 'E03') {
      const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
      expect(await lerTextoVisivelNormalizado(cartaoAgua)).toContain(
        `Procedimento: ${ROTULO_PROCEDIMENTO_AGUA.communicated}`,
      );

      const visorD08A = await abrirVisorDoPasso(
        page,
        d08a,
        'Nenhuma multa, corte ou suspensao financeira e executada',
        'Aceitação 6 (D08A em E03)',
      );
      await fecharVisor(visorD08A);
    }

    if (passo.id === 'E06') {
      const visorD10 = await abrirVisorDoPasso(
        page,
        d10,
        'Nao decide dano, multa, licenca',
        'Aceitação 6 (D10 em E06)',
      );
      await fecharVisor(visorD10);
    }

    if (passo.id === 'E07') {
      const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
      expect(await lerTextoVisivelNormalizado(cartaoAgua)).toContain(
        `Procedimento: ${ROTULO_PROCEDIMENTO_AGUA.corrective_plan_requested}`,
      );
    }

    if (passo.id === 'inicio') {
      await botaoComecar.click();
    } else if (passo.id === 'conta') {
      await botaoIrConclusao.click();
    } else if (passo.id !== 'conclusao') {
      await botaoAvancar.click();
    }
  }
});

test('Aceitação 7 — autorização e aceite não aumentam recebido; honra baixa garantia e abre conciliação; confirmação encerra sem duplicar (roteiro §20.1 item 7)', async ({
  page,
}) => {
  const e09 = obterEstado('E09');
  const e10 = obterEstado('E10');
  const e13 = obterEstado('E13');
  const e13b = obterEstado('E13B');

  const cartaoAporte = page.getByRole('region', { name: 'Aporte comunitário' });
  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  // E09: pedido autorizado, recebido não aumenta, pedido em curso aparece
  await page.goto('/?v=2.0&evento=E09', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E09');

  const textoAporteE09 = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(textoAporteE09).toContain(ROTULO_STATUS_FINANCEIRO[e09.financial_status]);
  expect(textoAporteE09).toContain(
    `Recebido: ${formatarDinheiro(e09.benefit_received)} de ${formatarDinheiro(e09.benefit_due)}`,
  );
  expect(textoAporteE09).toContain(
    `Pedido à garantia em curso: ${formatarDinheiro(e09.draw_pending)}`,
  );
  expect(textoAporteE09).not.toContain('Em conciliação');
  expect(await lerTextoVisivelNormalizado(cartaoGarantia)).toContain(
    `Saldo da garantia: ${formatarDinheiro(e09.guarantee_remaining)}`,
  );

  // E10: aceite documental do banco não aumenta recebido
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E10');

  const textoAporteE10 = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(textoAporteE10).toContain(ROTULO_STATUS_FINANCEIRO[e10.financial_status]);
  expect(textoAporteE10).toContain(
    `Recebido: ${formatarDinheiro(e10.benefit_received)} de ${formatarDinheiro(e10.benefit_due)}`,
  );
  expect(textoAporteE10).toContain(
    `Pedido à garantia em curso: ${formatarDinheiro(e10.draw_pending)}`,
  );
  expect(textoAporteE10).not.toContain('Em conciliação');
  expect(await lerTextoVisivelNormalizado(cartaoGarantia)).toContain(
    `Saldo da garantia: ${formatarDinheiro(e10.guarantee_remaining)}`,
  );

  // E13: honra baixa a garantia e move o valor para conciliação, sem somar ao recebido
  await page.goto('/?v=2.0&evento=E13', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E13');

  const textoAporteE13 = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(textoAporteE13).toContain(ROTULO_STATUS_FINANCEIRO[e13.financial_status]);
  expect(textoAporteE13).toContain(
    `Recebido: ${formatarDinheiro(e13.benefit_received)} de ${formatarDinheiro(e13.benefit_due)}`,
  );
  expect(textoAporteE13).toContain(
    `Em conciliação: ${formatarDinheiro(e13.payment_in_reconciliation)}`,
  );
  expect(textoAporteE13).not.toContain('Pedido à garantia em curso');
  expect(await lerTextoVisivelNormalizado(cartaoGarantia)).toContain(
    `Saldo da garantia: ${formatarDinheiro(e13.guarantee_remaining)}`,
  );

  // E13B: confirmação da Fundação encerra conciliação, chega a US$ 500 mil sem duplicar e mantém saldo da garantia
  await botaoAvancar.click();
  await esperarPassoEvento(page, 'E13B');

  const textoAporteE13B = await lerTextoVisivelNormalizado(cartaoAporte);
  expect(textoAporteE13B).toContain(ROTULO_STATUS_FINANCEIRO[e13b.financial_status]);
  expect(textoAporteE13B).toContain(
    `Recebido: ${formatarDinheiro(e13b.benefit_received)} de ${formatarDinheiro(e13b.benefit_due)}`,
  );
  expect(textoAporteE13B).toContain(`Ainda devido: ${formatarDinheiro(e13b.benefit_open)}`);
  expect(textoAporteE13B).not.toContain('Em conciliação');
  expect(textoAporteE13B).not.toContain('Pedido à garantia em curso');
  expect(await lerTextoVisivelNormalizado(cartaoGarantia)).toContain(
    `Saldo da garantia: ${formatarDinheiro(e13b.guarantee_remaining)}`,
  );
});

test('Aceitação 8 — valor em pedido ou conciliação não gera segundo acionamento pela mesma parcela (roteiro §20.1 item 8)', async ({
  page,
}) => {
  const e08 = obterEstado('E08');
  expect(e08.financial_exposure_for_new_draw).toBeGreaterThan(0);

  const eventosExposicaoZero = ['E09', 'E10', 'E11', 'E12', 'E13', 'E13B'] as const;
  for (const idEvento of eventosExposicaoZero) {
    expect(obterEstado(idEvento).financial_exposure_for_new_draw).toBe(0);
  }

  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  // Em E08: exposição positiva das expectativas
  await page.goto('/?v=2.0&evento=E08', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E08');
  await expect(cartaoGarantia).toBeVisible();
  expect(await lerTextoVisivelNormalizado(cartaoGarantia)).toContain(
    `Exposição para novo pedido: ${formatarDinheiro(e08.financial_exposure_for_new_draw)}`,
  );

  // De E09 a E13B: exposição zerada em todos os eventos
  for (const idEvento of eventosExposicaoZero) {
    await botaoAvancar.click();
    await esperarPassoEvento(page, idEvento);
    const estado = obterEstado(idEvento);
    expect(
      await lerTextoVisivelNormalizado(cartaoGarantia),
      `em ${idEvento}, exposição para novo pedido deve ser US$ 0`,
    ).toContain(
      `Exposição para novo pedido: ${formatarDinheiro(estado.financial_exposure_for_new_draw)}`,
    );
  }
});

test('Aceitação 9 — plano recebido não encerra o achado de novembro nem comprova eficácia (roteiro §20.1 item 9)', async ({
  page,
}) => {
  const e11 = obterEstado('E11');
  const e12 = obterEstado('E12');
  const e14 = obterEstado('E14');
  const d12 = obterManifesto('D12');
  const d13 = obterManifesto('D13');

  expect(e11.water_procedure).toBe('plan_submitted');
  expect(e11.water.alert.status).toBe('above_rule');
  expect(e11.available_documents).toContain('D12');
  expect(e11.available_documents).not.toContain('D13');
  expect(e12.available_documents).toContain('D13');
  for (const idEvento of ['E12', 'E13', 'E13B', 'E14'] as const) {
    const estado = obterEstado(idEvento);
    expect(estado.water_procedure).toBe('implementation_pending');
    expect(estado.water.alert.status).toBe('above_rule');
  }

  const padraoProibidoCriterio9 =
    /(?<![\p{L}\p{N}_])(?:encerrado|encerrada|resolvido|resolvida|superado|superada|eficaz|eficácia comprovada)(?![\p{L}\p{N}_])/iu;

  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  // 1. De E08 a E14 (etapas 5 e 6): cartão "Água da rede" não aparece; cada etapa exibe só os seus cartões;
  //    E11 traz a fala e a D12; E12 traz a fala e a D13; de E11 a E14 nenhum texto visível fora do visor
  //    dá o achado por encerrado nem o plano por eficaz (ACEITACAO-01 item 9)
  await page.goto('/?v=2.0&evento=E08', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const eventosEtapas5e6 = ['E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E13B', 'E14'] as const;
  const eventosAposPlano: ReadonlySet<string> = new Set(['E11', 'E12', 'E13', 'E13B', 'E14']);

  for (const [indice, idEvento] of eventosEtapas5e6.entries()) {
    if (indice > 0) {
      await botaoAvancar.click();
    }
    await esperarPassoEvento(page, idEvento);
    await esperarFalaDaAnalista(page, obterFalaEsperada(idEvento), `Aceitação 9 (${idEvento})`);
    if (indice > 0) {
      await esperarAnuncioRegiaoViva(
        page,
        etapaDoEvento(idEvento),
        obterFalaEsperada(idEvento),
        `Aceitação 9 (${idEvento})`,
      );
    }

    await expect(
      page.getByRole('region', { name: 'Água da rede' }),
      `em ${idEvento}, o cartão "Água da rede" não deve aparecer`,
    ).toHaveCount(0);

    if (idEvento === 'E14') {
      await expect(page.getByRole('region', { name: 'Continuidade' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Garantia' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Aporte comunitário' })).toHaveCount(0);
    } else {
      await expect(page.getByRole('region', { name: 'Aporte comunitário' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Garantia' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Continuidade' })).toHaveCount(0);
    }

    if (idEvento === 'E11') {
      await expect
        .poll(async () => lerTextoVisivelNormalizado(guia), {
          message: 'em E11, a fala deve conter "não prova que ele funciona"',
        })
        .toContain('não prova que ele funciona');

      const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
      await expect(secaoEvidencias).toBeVisible();
      await expect(
        secaoEvidencias.getByRole('button', { name: nomeBotaoAbrir(d12), exact: true }),
        `em E11, "Evidências deste passo" deve listar "${nomeBotaoAbrir(d12)}"`,
      ).toBeVisible();
    }

    if (idEvento === 'E12') {
      await expect
        .poll(async () => lerTextoVisivelNormalizado(guia), {
          message: 'em E12, a fala deve conter "O achado continua acima da regra"',
        })
        .toContain('O achado continua acima da regra');
      await expect
        .poll(async () => lerTextoVisivelNormalizado(guia), {
          message: 'em E12, a fala deve conter "acompanhamos a implementação"',
        })
        .toContain('acompanhamos a implementação');

      const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
      await expect(secaoEvidencias).toBeVisible();
      await expect(
        secaoEvidencias.getByRole('button', { name: nomeBotaoAbrir(d13), exact: true }),
        `em E12, "Evidências deste passo" deve listar "${nomeBotaoAbrir(d13)}"`,
      ).toBeVisible();
    }

    if (eventosAposPlano.has(idEvento)) {
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect
        .poll(async () => lerTextoVisivelNormalizado(page.locator('body')), {
          message: `em ${idEvento}, o texto visível fora do visor não pode dar o achado por encerrado nem o plano por eficaz`,
        })
        .not.toMatch(padraoProibidoCriterio9);
    }
  }

  // 2. Resumo da Conclusão mantém "Procedimento: Implementação em acompanhamento" e janela de alerta "Acima da regra"
  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  const cartaoAguaConclusao = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAguaConclusao).toBeVisible();
  await expect
    .poll(async () => lerTextoVisivelNormalizado(cartaoAguaConclusao), {
      message: `resumo da Conclusão deve manter "Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e14.water_procedure]}"`,
    })
    .toContain(`Procedimento: ${ROTULO_PROCEDIMENTO_AGUA[e14.water_procedure]}`);
  await expect
    .poll(
      async () =>
        lerTextoVisivelNormalizado(
          cartaoAguaConclusao.getByRole('group', { name: 'Janela de alerta' }),
        ),
      {
        message: `resumo da Conclusão deve manter a janela de alerta "${ROTULO_STATUS_AGUA[e14.water.alert.status]}"`,
      },
    )
    .toContain(ROTULO_STATUS_AGUA[e14.water.alert.status]);
});

test('Aceitação 10 — em 17/12, recomposição até 21/12 está no prazo, transição pendente e antiga devedora mantida (roteiro §20.1 item 10)', async ({
  page,
}) => {
  const e14 = obterEstado('E14');
  expect(e14.replenishment_deadline).not.toBeNull();
  expect(e14.replenishment_overdue).toBe(false);
  expect(e14.transition).toBe('conditions_not_attested');
  expect(e14.debtor).toBe('Campus Horizonte LLC');

  const instanteE14 = formatarInstanteNy(e14.as_of);
  const prazoRecomposicao = formatarInstanteNy(e14.replenishment_deadline ?? '');

  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E14');

  const cabecalho = page.getByRole('banner');
  await expect
    .poll(async () => lerTextoVisivelNormalizado(cabecalho))
    .toContain(`Posição: ${instanteE14} (Nova York)`);

  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  await expect(cartaoGarantia).toBeVisible();
  const textoGarantia = await lerTextoVisivelNormalizado(cartaoGarantia);
  expect(textoGarantia).toContain(
    `Recomposição devida: ${formatarDinheiro(e14.guarantee_replenishment_due)}`,
  );
  expect(textoGarantia).toContain(`Prazo de recomposição: ${prazoRecomposicao}`);
  expect(textoGarantia).toContain('No prazo');
  expect(textoGarantia).not.toContain('Vencido');

  const cartaoContinuidade = page.getByRole('region', { name: 'Continuidade' });
  await expect(cartaoContinuidade).toBeVisible();
  const textoContinuidade = await lerTextoVisivelNormalizado(cartaoContinuidade);
  expect(textoContinuidade).toContain(`Transição: ${ROTULO_TRANSICAO[e14.transition]}`);
  expect(textoContinuidade).toContain(`Devedor vigente: ${e14.debtor}`);
});

test('Aceitação 11 — economia marcada como cenário, com implantação, retidos e sensibilidades acessíveis (roteiro §20.1 item 11)', async ({
  page,
}) => {
  const marcadoresExclusivosConta: readonly string[] = [
    'Hipótese do caso',
    'Ver sensibilidades',
    'Implantação: US$ 60 mil, uma vez',
    'Custos que o proprietário mantém: US$ 50 mil por ano, nos dois caminhos',
    'US$ 570 mil',
    'US$ 750 mil',
    'US$ 250 mil',
    'US$ 120 mil',
    'US$ 60 mil',
    'US$ 50 mil',
    'US$ 190 mil',
    'US$ 194,1 mil',
    'US$ 55,9 mil',
  ];

  const botaoVoltar = page.getByRole('button', { name: 'Voltar', exact: true });
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  const obterPasso = (id: string): PassoJornada => {
    const encontrado = PASSOS_JORNADA.find((p) => p.id === id);
    if (!encontrado) {
      throw new Error(`Passo da jornada ausente: ${id}`);
    }
    return encontrado;
  };

  const conferirAusenciaEconomiaAposTroca = async (idPasso: string): Promise<void> => {
    const passo = obterPasso(idPasso);
    await esperarPassoSincronizado(page, passo, `Aceitação 11 (${idPasso})`, true);

    const superficies = await coletarSuperficiesDeTexto(page);
    expect(
      superficies.regiaoViva.length,
      `região viva em ${idPasso} deve conter o anúncio após troca de passo`,
    ).toBeGreaterThan(0);

    for (const marcador of marcadoresExclusivosConta) {
      expect(
        superficies.corpoVisivel,
        `antes da etapa "A conta" (${idPasso}), "${marcador}" não pode aparecer no texto visível`,
      ).not.toContain(marcador);
      expect(
        superficies.atributos,
        `antes da etapa "A conta" (${idPasso}), "${marcador}" não pode aparecer em atributos`,
      ).not.toContain(marcador);
      expect(
        superficies.regiaoViva,
        `antes da etapa "A conta" (${idPasso}), "${marcador}" não pode aparecer na região viva`,
      ).not.toContain(marcador);
    }
  };

  const avancarEventos = async (destinos: readonly string[]): Promise<void> => {
    for (const idDestino of destinos) {
      await botaoAvancar.click();
      await expect.poll(() => new URL(page.url()).search).toBe(`?v=2.0&evento=${idDestino}`);
    }
  };

  // 1. Antes da etapa "A conta": Início (etapa 1) e um evento de cada etapa 2 a 6 (E00, E02, E05, E09, E14),
  //    todos alcançados por clique para que a região viva anuncie antes da verificação
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPassoEvento(page, 'E00');

  // Etapa 1 (Início) via clique em Voltar
  await botaoVoltar.click();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
  await conferirAusenciaEconomiaAposTroca('inicio');

  // Etapa 2 (E00) via clique em Começar caso
  await botaoComecar.click();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await conferirAusenciaEconomiaAposTroca('E00');

  // Etapa 3 (E02) via cliques em Avançar história
  await avancarEventos(['E01', 'E02']);
  await conferirAusenciaEconomiaAposTroca('E02');

  // Etapa 4 (E05) via cliques em Avançar história
  await avancarEventos(['E03', 'E04', 'E05']);
  await conferirAusenciaEconomiaAposTroca('E05');

  // Etapa 5 (E09) via cliques em Avançar história
  await avancarEventos(['E06', 'E07', 'E08', 'E09']);
  await conferirAusenciaEconomiaAposTroca('E09');

  // Etapa 6 (E14) via cliques em Avançar história
  await avancarEventos(['E10', 'E11', 'E12', 'E13', 'E13B', 'E14']);
  await conferirAusenciaEconomiaAposTroca('E14');

  // 2. Na etapa "A conta" (chegando por clique em Avançar história a partir de E14):
  //    selo "Hipótese do caso", premissas e diálogo de sensibilidades
  await botaoAvancar.click();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');
  await esperarPassoSincronizado(page, obterPasso('conta'), 'Aceitação 11 (conta)', true);

  const secaoHipotese = page.getByRole('region', { name: 'Hipótese do caso' });
  await expect(secaoHipotese).toBeVisible();
  await expect(secaoHipotese.getByText('Hipótese do caso', { exact: true }).first()).toBeVisible();
  expect(await lerTextoVisivelNormalizado(secaoHipotese)).toContain(TEXTO_HIPOTESE_CASO);

  const tabelaTresAnos = page.getByRole('table', { name: 'Comparação em três anos' });
  await tabelaTresAnos.scrollIntoViewIfNeeded();
  await expect(tabelaTresAnos).toBeVisible();
  const textoTabelaTresAnos = await lerTextoVisivelNormalizado(tabelaTresAnos);
  expect(textoTabelaTresAnos).toContain(formatarDinheiro(570_000));
  expect(textoTabelaTresAnos).toContain(formatarDinheiro(750_000));
  expect(textoTabelaTresAnos).toContain(formatarDiferenca(180_000));

  const listaPremissas = page.getByRole('list', { name: 'Premissas do cenário' });
  await listaPremissas.scrollIntoViewIfNeeded();
  await expect(listaPremissas).toBeVisible();
  const textoPremissas = await lerTextoVisivelNormalizado(listaPremissas);
  expect(textoPremissas).toContain('Implantação: US$ 60 mil, uma vez');
  expect(textoPremissas).toContain(
    'Custos que o proprietário mantém: US$ 50 mil por ano, nos dois caminhos',
  );

  // "Ver sensibilidades" abre o diálogo com as dez linhas na ordem da API-ECONOMIA, inclusive desconto de 10%
  const botaoSensibilidades = page.getByRole('button', {
    name: 'Ver sensibilidades',
    exact: true,
  });
  await botaoSensibilidades.scrollIntoViewIfNeeded();
  await expect(botaoSensibilidades).toBeVisible();
  await botaoSensibilidades.click();

  const dialogo = page.getByRole('dialog', { name: 'Sensibilidades do cenário', exact: true });
  await expect(dialogo).toBeVisible();

  const tabela = dialogo.getByRole('table', { name: 'Dez cenários' });
  await expect(tabela).toBeVisible();
  const linhas = tabela.locator('tbody tr');
  await expect(linhas).toHaveCount(SENSIBILIDADES_CONTRATO.length);

  for (const [indice, esperada] of SENSIBILIDADES_CONTRATO.entries()) {
    const linha = linhas.nth(indice);
    const thLinha = linha.locator('th[scope="row"]');
    await expect(thLinha).toHaveCount(1);
    expect(
      await lerTextoVisivelNormalizado(thLinha),
      `sensibilidade #${indice + 1} (${esperada.id}): rótulo fora da ordem da API-ECONOMIA`,
    ).toBe(esperada.rotulo);

    const celulas = linha.locator('td');
    await expect(celulas).toHaveCount(3);
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(0)),
      `sensibilidade ${esperada.id}: coluna Com Pactum`,
    ).toBe(formatarDinheiro(esperada.comPactumUsd));
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(1)),
      `sensibilidade ${esperada.id}: coluna Alternativa`,
    ).toBe(formatarDinheiro(esperada.alternativaUsd));
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(2)),
      `sensibilidade ${esperada.id}: coluna Diferença`,
    ).toBe(formatarDiferenca(esperada.diferencaUsd));
  }

  await dialogo.getByRole('button', { name: 'Fechar sensibilidades', exact: true }).click();
  await expect(dialogo).toBeHidden();
});

test('Aceitação 12 — documentos sintéticos, cabeçalho e analista fictícios, zero origem externa e sem simulação de ato real (roteiro §20.1 item 12)', async ({
  page,
  baseURL,
}) => {
  if (!baseURL) {
    throw new Error('URL base ausente no contexto do teste');
  }
  const origemLocal = new URL(baseURL).origin;
  const requisicoesExternas: string[] = [];
  let requisicoesLocais = 0;

  page.on('request', (requisicao) => {
    const urlReq = requisicao.url();
    if (urlReq.startsWith('data:') || urlReq.startsWith('blob:')) {
      return;
    }
    if (new URL(urlReq).origin === origemLocal) {
      requisicoesLocais += 1;
    } else {
      requisicoesExternas.push(urlReq);
    }
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const cabecalho = page.getByRole('banner');
  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });

  const documentosVerificados = new Set<string>();

  for (const passo of PASSOS_JORNADA) {
    await esperarPassoSincronizado(page, passo, `Aceitação 12 (${passo.id})`);

    // 1. Cabeçalho "Cenário fictício · 2035" em todos os passos
    await expect(
      cabecalho.getByText('Cenário fictício · 2035', { exact: true }),
      `cabeçalho em ${passo.id} deve mostrar "Cenário fictício · 2035"`,
    ).toBeVisible();

    // 2. Retrato da analista com "(personagem fictícia)"
    const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
    await expect(retrato, `retrato da analista deve estar visível em ${passo.id}`).toBeVisible();
    const altRetrato = (await retrato.getAttribute('alt')) ?? '';
    expect(
      altRetrato,
      `alt do retrato em ${passo.id} deve conter "(personagem fictícia)"`,
    ).toContain('(personagem fictícia)');

    // 3. Fora do visor: nenhum termo que simule assinatura, API, medição em tempo real ou aprovação real
    const superficies = await coletarSuperficiesDeTexto(page);
    expect(
      superficies.corpoVisivel,
      `texto visível fora do visor em ${passo.id} não pode simular ato real`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_12);
    expect(
      superficies.atributos,
      `atributos acessíveis fora do visor em ${passo.id} não podem simular ato real`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_12);
    expect(
      superficies.regiaoViva,
      `região viva em ${passo.id} não pode simular ato real`,
    ).not.toMatch(PADRAO_TERMOS_PROIBIDOS_CRITERIO_12);

    // 4. Em cada evento, abrir os documentos que ficam disponíveis nesse passo
    if (passo.evento !== null) {
      const eventoCanonico = obterEvento(passo.evento);
      const estado = obterEstado(passo.evento);
      const disponiveis = new Set(estado.available_documents);
      const docsDoPasso = eventoCanonico.documents
        .filter((idDoc) => disponiveis.has(idDoc))
        .map((idDoc) => obterManifesto(idDoc));

      for (const doc of docsDoPasso) {
        const visor = await abrirVisorDoPasso(
          page,
          doc,
          LINHA_CENARIO_SINTETICO,
          `Aceitação 12 (${passo.evento} / ${doc.document_id})`,
        );
        await expect(
          visor.getByText(SELO_DOCUMENTO_SINTETICO, { exact: false }),
          `visor de ${doc.document_id} deve exibir selo "${SELO_DOCUMENTO_SINTETICO}"`,
        ).toBeVisible();

        documentosVerificados.add(doc.document_id);
        await fecharVisor(visor);
      }
    }

    if (passo.id === 'inicio') {
      await botaoComecar.click();
    } else if (passo.id === 'conta') {
      await botaoIrConclusao.click();
    } else if (passo.id !== 'conclusao') {
      await botaoAvancar.click();
    }
  }

  // Todos os 23 documentos do manifesto foram abertos e conferidos no passo em que ficam disponíveis
  expect(
    documentosVerificados.size,
    `todos os ${manifesto.length} documentos do manifesto devem ser conferidos no visor`,
  ).toBe(manifesto.length);
  for (const doc of manifesto) {
    expect(
      documentosVerificados.has(doc.document_id),
      `documento ${doc.document_id} não foi verificado durante o percurso`,
    ).toBe(true);
  }

  // Monitor de rede ativo (ao menos uma requisição local) e zero requisições para fora da origem local
  expect(
    requisicoesLocais,
    'monitor de rede deve registrar ao menos uma requisição na origem local durante a jornada',
  ).toBeGreaterThan(0);
  expect(
    requisicoesExternas,
    'nenhuma requisição pode sair da origem local durante toda a jornada',
  ).toEqual([]);
});

test('FICHA-01 — linha Ficha técnica inteira na área visível, sem rolar, de E00 a E07 e na Conclusão (API-JORNADA v2.5)', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  const rotuloViewport = viewport ? `${viewport.width}×${viewport.height}` : 'viewport';
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const eventosComCartaoAgua = ['E00', 'E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07'] as const;

  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  for (const [indice, idEvento] of eventosComCartaoAgua.entries()) {
    if (indice > 0) {
      await expect(botaoAvancar).toBeVisible();
      await botaoAvancar.click();
      await expect.poll(() => new URL(page.url()).search).toBe(`?v=2.0&evento=${idEvento}`);
    }

    const contexto = `FICHA-01 (${idEvento}, ${rotuloViewport})`;
    await esperarPassoEvento(page, idEvento);
    await esperarFalaDaAnalista(page, obterFalaEsperada(idEvento), contexto);
    if (indice > 0) {
      await esperarAnuncioRegiaoViva(
        page,
        etapaDoEvento(idEvento),
        obterFalaEsperada(idEvento),
        contexto,
      );
    }

    const estado = obterEstado(idEvento);
    await conferirLinhaFichaTecnicaVisivelSemRolar(
      page,
      estado.routine_finding_issued,
      contexto,
    );
  }

  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  const contextoConclusao = `FICHA-01 (Conclusão, ${rotuloViewport})`;
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await esperarFalaDaAnalista(page, obterFalaEsperada('conclusao'), contextoConclusao);
  const estadoConclusao = obterEstado('E14');
  await conferirLinhaFichaTecnicaVisivelSemRolar(
    page,
    estadoConclusao.routine_finding_issued,
    contextoConclusao,
  );
});
