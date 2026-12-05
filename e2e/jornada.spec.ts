import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';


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

type AssuntoCartao = 'Água da rede' | 'Aporte comunitário' | 'Garantia' | 'Continuidade';

type DestaquePalco = 'campus' | 'UM-01' | 'Acordo';

type NumeroEtapa = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

type PoseAnalista =
  | 'boas_vindas'
  | 'sem_dados'
  | 'analisando'
  | 'atencao'
  | 'apresentando'
  | 'pensativa'
  | 'confirmacao';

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

interface DefinicaoEtapa {
  readonly numero: NumeroEtapa;
  readonly nome: string;
  readonly titulo: string;
  readonly eventos: readonly string[];
  readonly assuntos: readonly AssuntoCartao[];
  readonly destaquePalco: DestaquePalco;
}

interface DefinicaoAcontecimento {
  readonly evento: string;
  readonly descricaoRoteiro: string;
  readonly trechosSignificativos: readonly string[];
}

interface PassoJornada {
  readonly indice: number;
  readonly id: string;
  readonly etapa: DefinicaoEtapa;
  readonly evento: string | null;
  readonly numeroEvento: number | null;
  readonly fala: string;
  readonly pose: PoseAnalista;
}

interface EntradaSrcset {
  readonly url: string;
  readonly descritor: string;
}

interface RetanguloViewport {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

const estadosEsperados: readonly EstadoEsperado[] = JSON.parse(
  readFileSync(resolve('dados/canonico/estados_esperados.json'), 'utf8'),
) as EstadoEsperado[];

const TOTAL_EVENTOS = estadosEsperados.length;

const TODOS_ASSUNTOS: readonly AssuntoCartao[] = [
  'Água da rede',
  'Aporte comunitário',
  'Garantia',
  'Continuidade',
];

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

const ETAPAS: readonly DefinicaoEtapa[] = [
  {
    numero: 1,
    nome: 'Início',
    titulo: 'Um acordo que precisa ser acompanhado',
    eventos: [],
    assuntos: ['Água da rede', 'Aporte comunitário'],
    destaquePalco: 'campus',
  },
  {
    numero: 2,
    nome: 'Evidência incompleta',
    titulo: 'Fechamento incompleto',
    eventos: ['E00'],
    assuntos: ['Água da rede', 'Aporte comunitário'],
    destaquePalco: 'UM-01',
  },
  {
    numero: 3,
    nome: 'Registro recebido',
    titulo: 'A regra muda o teste',
    eventos: ['E01', 'E02', 'E03', 'E04'],
    assuntos: ['Água da rede', 'Aporte comunitário'],
    destaquePalco: 'UM-01',
  },
  {
    numero: 4,
    nome: 'Revisão',
    titulo: 'Contestar é parte do processo',
    eventos: ['E05', 'E06', 'E07'],
    assuntos: ['Água da rede'],
    destaquePalco: 'UM-01',
  },
  {
    numero: 5,
    nome: 'Garantia',
    titulo: 'Benefício e garantia',
    eventos: ['E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E13B'],
    assuntos: ['Aporte comunitário', 'Garantia'],
    destaquePalco: 'Acordo',
  },
  {
    numero: 6,
    nome: 'Continuidade',
    titulo: 'Mudança de proprietário',
    eventos: ['E14'],
    assuntos: ['Continuidade', 'Garantia'],
    destaquePalco: 'campus',
  },
  {
    numero: 7,
    nome: 'A conta',
    titulo: 'A conta para o proprietário',
    eventos: [],
    assuntos: [],
    destaquePalco: 'campus',
  },
  {
    numero: 8,
    nome: 'Conclusão',
    titulo: 'O que a Pactum entrega',
    eventos: [],
    assuntos: ['Água da rede', 'Aporte comunitário', 'Garantia', 'Continuidade'],
    destaquePalco: 'campus',
  },
];

// Falas exatas da analista Laura Narume (API-JORNADA §Falas da analista).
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

// Derivado da coluna "Ator e acontecimento" de docs/roteiro-v2.md §7, com "Pactum" no lugar de "Pacto" (API-JORNADA §Estrutura de cada tela; API-INTERFACE-REPLAY §Estrutura e nomes acessíveis).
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

const NOME_ANALISTA = 'Laura Narume';
const NOME_ACESSIVEL_RETRATO =
  'Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)';
const NOME_NAV_PROGRESSO = 'Etapas da jornada';
const NOME_REGIAO_PALCO = 'Mapa esquemático do campus';
const NOME_REGIAO_GUIA = 'Analista da Pactum';
const LEGENDA_PALCO = 'Representação esquemática';

// Tabela de poses da analista por passo (API-JORNADA §Complemento v2.2).
const POSES_ANALISTA: Readonly<Record<string, PoseAnalista>> = {
  inicio: 'boas_vindas',
  E00: 'sem_dados',
  E01: 'analisando',
  E02: 'atencao',
  E03: 'apresentando',
  E04: 'atencao',
  E05: 'pensativa',
  E06: 'analisando',
  E07: 'apresentando',
  E08: 'atencao',
  E09: 'pensativa',
  E10: 'atencao',
  E11: 'pensativa',
  E12: 'analisando',
  E13: 'atencao',
  E13B: 'confirmacao',
  E14: 'atencao',
  conta: 'analisando',
  conclusao: 'apresentando',
};

const AVISO_VERSAO_PREFIXO = 'Este link é de outra versão do cenário.';
const AVISO_EVENTO_PREFIXO = 'Este link aponta para um evento que não existe neste cenário.';
const AVISO_FOCO_PREFIXO = 'O destaque pedido no link não existe.';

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

function obterEtapaPorNumero(numero: NumeroEtapa): DefinicaoEtapa {
  const encontrada = ETAPAS.find((e) => e.numero === numero);
  if (!encontrada) {
    throw new Error(`Etapa ${numero} não definida`);
  }
  return encontrada;
}

function etapaDoEvento(idEvento: string): DefinicaoEtapa {
  const encontrada = ETAPAS.find((e) => e.eventos.includes(idEvento));
  if (!encontrada) {
    throw new Error(`Evento sem etapa definida: ${idEvento}`);
  }
  return encontrada;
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

function obterFalaEsperada(chave: string): string {
  const fala = FALAS_ANALISTA[chave];
  if (!fala) {
    throw new Error(`Fala da analista ausente para ${chave}`);
  }
  return normalizarEspacos(fala);
}

function obterPoseEsperada(chave: string): PoseAnalista {
  const pose = POSES_ANALISTA[chave];
  if (!pose) {
    throw new Error(`Pose da analista ausente para ${chave}`);
  }
  return pose;
}

function extrairEntradasSrcset(srcset: string): readonly EntradaSrcset[] {
  const entradas: EntradaSrcset[] = [];
  const padrao = /(?:^|,)\s*(\S+)\s+(\d+w)(?=\s*(?:,|$))/g;
  for (const match of srcset.matchAll(padrao)) {
    const url = match[1];
    const descritor = match[2];
    if (url && descritor) {
      entradas.push({ url, descritor });
    }
  }
  return entradas;
}

function extrairPrimeiraFrase(fala: string): string {
  const normalizada = normalizarEspacos(fala);
  const fimPrimeiraFrase = normalizada.indexOf('. ');
  if (fimPrimeiraFrase === -1) {
    return normalizada;
  }
  return normalizada.slice(0, fimPrimeiraFrase + 1);
}

const PASSOS_JORNADA: readonly PassoJornada[] = [
  {
    indice: 0,
    id: 'inicio',
    etapa: obterEtapaPorNumero(1),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('inicio'),
    pose: obterPoseEsperada('inicio'),
  },
  ...estadosEsperados.map((estado, idx): PassoJornada => ({
    indice: idx + 1,
    id: estado.through_event,
    etapa: etapaDoEvento(estado.through_event),
    evento: estado.through_event,
    numeroEvento: idx + 1,
    fala: obterFalaEsperada(estado.through_event),
    pose: obterPoseEsperada(estado.through_event),
  })),
  {
    indice: estadosEsperados.length + 1,
    id: 'conta',
    etapa: obterEtapaPorNumero(7),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('conta'),
    pose: obterPoseEsperada('conta'),
  },
  {
    indice: estadosEsperados.length + 2,
    id: 'conclusao',
    etapa: obterEtapaPorNumero(8),
    evento: null,
    numeroEvento: null,
    fala: obterFalaEsperada('conclusao'),
    pose: obterPoseEsperada('conclusao'),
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

async function conferirSemRolagemDoDocumento(page: Page, contexto: string): Promise<void> {
  const medidas = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    Math.abs(medidas.scrollHeight - medidas.innerHeight),
    `${contexto}: scrollHeight (${medidas.scrollHeight}) deve igualar innerHeight (${medidas.innerHeight}) com tolerância de 1 px`,
  ).toBeLessThanOrEqual(1);
  expect(
    medidas.scrollWidth,
    `${contexto}: scrollWidth (${medidas.scrollWidth}) não pode exceder innerWidth (${medidas.innerWidth})`,
  ).toBeLessThanOrEqual(medidas.innerWidth);
}

async function conferirProgressoAtivo(page: Page, etapaEsperada: DefinicaoEtapa): Promise<void> {
  const nav = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });
  await expect(nav).toBeVisible();

  const textoNav = await lerTextoVisivelNormalizado(nav);
  for (const etapa of ETAPAS) {
    expect(textoNav, `navegação de progresso deve conter "${etapa.nome}"`).toContain(etapa.nome);
  }

  const itemAtual = nav.locator('[aria-current="step"]');
  await expect(itemAtual).toHaveCount(1);
  expect(await lerTextoVisivelNormalizado(itemAtual)).toBe(etapaEsperada.nome);
}

async function conferirFalaDaAnalista(page: Page, falaEsperada: string, contexto: string): Promise<void> {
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
      { message: `fala exata da analista esperada em ${contexto}: "${esperado}"` },
    )
    .toBe(true);
}

async function conferirAcontecimentoDoEvento(
  page: Page,
  estado: EstadoEsperado,
  numeroEvento: number,
): Promise<void> {
  const acontecimento = obterAcontecimentoEsperado(estado.through_event);
  const instante = formatarInstanteNy(estado.as_of);

  await esperarPosicaoEvento(page, numeroEvento);
  const textoMain = await lerTextoVisivelNormalizado(page.getByRole('main'));
  const textoMainMinusculo = textoMain.toLowerCase();

  expect(
    textoMain,
    `conteúdo principal em ${estado.through_event} deve conter "Evento ${numeroEvento} de ${TOTAL_EVENTOS}"`,
  ).toContain(`Evento ${numeroEvento} de ${TOTAL_EVENTOS}`);
  expect(
    textoMain,
    `conteúdo principal em ${estado.through_event} deve conter o instante ${instante}`,
  ).toContain(instante);

  for (const trecho of acontecimento.trechosSignificativos) {
    expect(
      textoMainMinusculo,
      `acontecimento em ${estado.through_event} deve conter "${trecho}" (roteiro §7: "${acontecimento.descricaoRoteiro}")`,
    ).toContain(trecho.toLowerCase());
  }
}

async function conferirCartaoAgua(page: Page, estado: EstadoEsperado): Promise<void> {
  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  await expect(cartaoAgua).toBeVisible();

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
}

async function conferirCartaoAporte(page: Page, estado: EstadoEsperado): Promise<void> {
  const cartaoAporte = page.getByRole('region', { name: 'Aporte comunitário' });
  await expect(cartaoAporte).toBeVisible();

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
}

async function conferirCartaoGarantia(page: Page, estado: EstadoEsperado): Promise<void> {
  const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
  await expect(cartaoGarantia).toBeVisible();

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
}

async function conferirCartaoContinuidade(page: Page, estado: EstadoEsperado): Promise<void> {
  const cartaoContinuidade = page.getByRole('region', { name: 'Continuidade' });
  await expect(cartaoContinuidade).toBeVisible();

  const textoContinuidade = await lerTextoVisivelNormalizado(cartaoContinuidade);
  expect(textoContinuidade).toContain(`Transição: ${ROTULO_TRANSICAO[estado.transition]}`);
  expect(textoContinuidade).toContain(`Devedor vigente: ${estado.debtor}`);
}

async function conferirCartoesDaEtapa(page: Page, passo: PassoJornada): Promise<void> {
  for (const assunto of TODOS_ASSUNTOS) {
    if (!passo.etapa.assuntos.includes(assunto)) {
      await expect(
        page.getByRole('region', { name: assunto }),
        `cartão "${assunto}" não deve aparecer em destaque na etapa ${passo.etapa.numero} (${passo.id})`,
      ).toHaveCount(0);
    }
  }

  if (passo.id === 'inicio') {
    await expect(page.getByRole('region', { name: 'Água da rede' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Aporte comunitário' })).toBeVisible();
    return;
  }

  if (passo.id === 'conta') {
    await expect(page.getByRole('region', { name: 'Hipótese do caso' })).toBeVisible();
    return;
  }

  if (passo.id === 'conclusao') {
    const e14 = obterEstadoEsperado('E14');

    const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
    await expect(cartaoAgua).toBeVisible();
    const textoAgua = await lerTextoVisivelNormalizado(cartaoAgua);
    expect(textoAgua).toContain(ROTULO_STATUS_AGUA[e14.water.alert.status]);
    expect(textoAgua).toContain(ROTULO_PROCEDIMENTO_AGUA[e14.water_procedure]);

    const cartaoAporte = page.getByRole('region', { name: 'Aporte comunitário' });
    await expect(cartaoAporte).toBeVisible();
    const textoAporte = await lerTextoVisivelNormalizado(cartaoAporte);
    expect(textoAporte).toContain(ROTULO_STATUS_FINANCEIRO[e14.financial_status]);
    expect(textoAporte).toContain(formatarDinheiro(e14.benefit_received));

    const cartaoGarantia = page.getByRole('region', { name: 'Garantia' });
    await expect(cartaoGarantia).toBeVisible();
    const textoGarantia = await lerTextoVisivelNormalizado(cartaoGarantia);
    expect(textoGarantia).toContain(formatarDinheiro(e14.guarantee_remaining));
    expect(textoGarantia).toContain(formatarDinheiro(e14.guarantee_replenishment_due));
    expect(textoGarantia).toContain(e14.replenishment_overdue ? 'Vencido' : 'No prazo');

    const cartaoContinuidade = page.getByRole('region', { name: 'Continuidade' });
    await expect(cartaoContinuidade).toBeVisible();
    const textoContinuidade = await lerTextoVisivelNormalizado(cartaoContinuidade);
    expect(textoContinuidade).toContain(ROTULO_TRANSICAO[e14.transition]);
    expect(textoContinuidade).toContain(e14.debtor);
    return;
  }

  if (!passo.evento) {
    throw new Error(`Passo ${passo.id} sem evento esperado`);
  }
  const estado = obterEstadoEsperado(passo.evento);

  for (const assunto of passo.etapa.assuntos) {
    if (assunto === 'Água da rede') {
      await conferirCartaoAgua(page, estado);
    } else if (assunto === 'Aporte comunitário') {
      await conferirCartaoAporte(page, estado);
    } else if (assunto === 'Garantia') {
      await conferirCartaoGarantia(page, estado);
    } else {
      await conferirCartaoContinuidade(page, estado);
    }
  }
}

interface MarcadorTemporal {
  readonly texto: string;
  readonly primeiroPasso: number;
}

function derivarMarcadoresFuturos(): readonly MarcadorTemporal[] {
  const primeiraAparicao = new Map<string, number>();
  const registrar = (texto: string, passo: number): void => {
    const limpo = normalizarEspacos(texto);
    if (!limpo) {
      return;
    }
    const anterior = primeiraAparicao.get(limpo);
    if (anterior === undefined || passo < anterior) {
      primeiraAparicao.set(limpo, passo);
    }
  };

  for (const [indiceEvento, estado] of estadosEsperados.entries()) {
    const passo = indiceEvento + 1; // passo 0 = início; passo 1 = E00; ...; passo 16 = E14
    registrar(ROTULO_STATUS_AGUA[estado.water.normal.status], passo);
    registrar(ROTULO_STATUS_AGUA[estado.water.alert.status], passo);
    registrar(ROTULO_PROCEDIMENTO_AGUA[estado.water_procedure], passo);
    registrar(ROTULO_STATUS_FINANCEIRO[estado.financial_status], passo);
    registrar(ROTULO_TRANSICAO[estado.transition], passo);
    registrar(formatarPercentualRecebido(estado), passo);
    registrar(formatarVolume(estado.water.alert.observed_m3), passo);
    registrar(formatarVolume(estado.water.observed_total_m3), passo);
    registrar(
      `${estado.water.normal.observed_days + estado.water.alert.observed_days} de ${
        estado.water.normal.expected_days + estado.water.alert.expected_days
      } dias`,
      passo,
    );
    if (estado.water.full_month_total_m3 === null) {
      registrar('Total completo do mês: desconhecido', passo);
    } else {
      registrar(
        `Total completo do mês: ${formatarVolume(estado.water.full_month_total_m3)}`,
        passo,
      );
      registrar(formatadorVolume.format(estado.water.full_month_total_m3), passo);
    }
    registrar(
      `Recebido: ${formatarDinheiro(estado.benefit_received)} de ${formatarDinheiro(estado.benefit_due)}`,
      passo,
    );
    registrar(`Ainda devido: ${formatarDinheiro(estado.benefit_open)}`, passo);
    registrar(`Saldo da garantia: ${formatarDinheiro(estado.guarantee_remaining)}`, passo);
    registrar(
      `Exposição para novo pedido: ${formatarDinheiro(estado.financial_exposure_for_new_draw)}`,
      passo,
    );
    if (estado.draw_pending > 0) {
      registrar(`Pedido à garantia em curso: ${formatarDinheiro(estado.draw_pending)}`, passo);
    }
    if (estado.payment_in_reconciliation > 0) {
      registrar(
        `Em conciliação: ${formatarDinheiro(estado.payment_in_reconciliation)}`,
        passo,
      );
    }
    if (estado.guarantee_replenishment_due > 0) {
      registrar(
        `Recomposição devida: ${formatarDinheiro(estado.guarantee_replenishment_due)}`,
        passo,
      );
    }
    if (estado.replenishment_deadline !== null) {
      registrar(
        `Prazo de recomposição: ${formatarInstanteNy(estado.replenishment_deadline)}`,
        passo,
      );
      registrar(formatarInstanteNy(estado.replenishment_deadline), passo);
    }
  }

  for (const passo of PASSOS_JORNADA) {
    registrar(passo.fala, passo.indice);
    registrar(extrairPrimeiraFrase(passo.fala), passo.indice);
  }

  return [...primeiraAparicao.entries()]
    .filter(([, primeiroPasso]) => primeiroPasso > 0)
    .map(([texto, primeiroPasso]) => ({ texto, primeiroPasso }));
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

async function conferirEtapaFuturaNaoClicavel(
  page: Page,
  nav: Locator,
  etapaFutura: DefinicaoEtapa,
  tituloAtual: string,
): Promise<void> {
  await expect(
    nav.getByRole('link', { name: etapaFutura.nome, exact: true }),
    `etapa futura "${etapaFutura.nome}" não pode ser link`,
  ).toHaveCount(0);

  const botaoFuturo = nav.getByRole('button', { name: etapaFutura.nome, exact: true });
  const qtdBotao = await botaoFuturo.count();
  if (qtdBotao > 0) {
    await expect(
      botaoFuturo,
      `etapa futura "${etapaFutura.nome}" não pode ser botão habilitado`,
    ).toBeDisabled();
  } else {
    const itemTexto = nav.getByText(etapaFutura.nome, { exact: true });
    await expect(itemTexto).toBeVisible();
    const temAncestralInterativo = await itemTexto.evaluate(
      (el) => el.closest('a, button, [role="button"], [role="link"], [tabindex="0"]') !== null,
    );
    expect(
      temAncestralInterativo,
      `etapa futura "${etapaFutura.nome}" não pode estar dentro de controle interativo`,
    ).toBe(false);
    await itemTexto.click({ force: true });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(tituloAtual);
  }
}

async function auditarSvgDecorativoDoPalco(palco: Locator, contexto: string): Promise<void> {
  const auditoria = await palco.evaluate((secao) => {
    const svgs = [...secao.querySelectorAll('svg')];
    const padraoCorLiteral = /(?<!url\()#[0-9a-f]{3,8}\b|\brgba?\s*\(/i;

    let encontrouDesenhoPrincipal = false;
    const violacoes: string[] = [];

    for (const svg of svgs) {
      const elementosGraficos = svg.querySelectorAll(
        'polygon, path, rect, line, circle, ellipse, polyline',
      ).length;
      const viewBox = (svg.getAttribute('viewBox') ?? '').trim();
      const ariaHidden = svg.getAttribute('aria-hidden');
      const focusable = svg.getAttribute('focusable');

      if (viewBox.length > 0 && elementosGraficos >= 3) {
        encontrouDesenhoPrincipal = true;
        if (ariaHidden !== 'true') {
          violacoes.push(`SVG do palco sem aria-hidden="true" (atual: ${String(ariaHidden)})`);
        }
        if (focusable !== 'false') {
          violacoes.push(`SVG do palco sem focusable="false" (atual: ${String(focusable)})`);
        }
      }

      const elementosTexto = svg.querySelectorAll('text, tspan, textPath').length;
      if (elementosTexto > 0) {
        violacoes.push(`SVG contém ${elementosTexto} elemento(s) de texto`);
      }

      const elementosSmil = svg.querySelectorAll(
        'animate, animateTransform, animateMotion, set',
      ).length;
      if (elementosSmil > 0) {
        violacoes.push(`SVG contém ${elementosSmil} elemento(s) SMIL`);
      }

      const textoSvg = svg.textContent ?? '';
      if (textoSvg.trim().length > 0) {
        violacoes.push(`SVG contém texto interno: "${textoSvg.trim()}"`);
      }
      if (/\d/.test(textoSvg)) {
        violacoes.push(`SVG contém dígitos internos: "${textoSvg}"`);
      }

      const nos = [svg, ...svg.querySelectorAll('*')];
      for (const no of nos) {
        for (const attr of ['fill', 'stroke', 'style']) {
          const valor = no.getAttribute(attr);
          if (valor && padraoCorLiteral.test(valor)) {
            violacoes.push(`${no.tagName}[${attr}="${valor}"]`);
          }
        }
      }
    }

    return {
      quantidadeSvgs: svgs.length,
      encontrouDesenhoPrincipal,
      violacoes,
    };
  });

  expect(auditoria.quantidadeSvgs, `${contexto}: palco deve conter SVG`).toBeGreaterThanOrEqual(1);
  expect(
    auditoria.encontrouDesenhoPrincipal,
    `${contexto}: palco deve conter o SVG principal da cena com viewBox e formas geométricas`,
  ).toBe(true);
  expect(auditoria.violacoes, `${contexto}: violações no SVG do palco`).toEqual([]);
}

async function obterRetanguloViewport(alvo: Locator, descricao: string): Promise<RetanguloViewport> {
  await expect(alvo, `${descricao} deve estar visível`).toBeVisible();
  return alvo.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    };
  });
}

async function conferirConteudoInteiroNaAreaVisivel(alvo: Locator, contexto: string): Promise<void> {
  await expect(alvo, `${contexto}: elemento deve estar visível`).toBeVisible();
  await expect
    .poll(
      () => alvo.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const limite = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
        let ancestral = el.parentElement;
        while (ancestral) {
          const estilo = getComputedStyle(ancestral);
          const area = ancestral.getBoundingClientRect();
          if (/^(auto|scroll|hidden|clip)$/.test(estilo.overflowX)) {
            limite.left = Math.max(limite.left, area.left);
            limite.right = Math.min(limite.right, area.right);
          }
          if (/^(auto|scroll|hidden|clip)$/.test(estilo.overflowY)) {
            limite.top = Math.max(limite.top, area.top);
            limite.bottom = Math.min(limite.bottom, area.bottom);
          }
          ancestral = ancestral.parentElement;
        }
        return {
          inteiro: rect.width > 0 && rect.height > 0 &&
            rect.left >= limite.left - 1 && rect.right <= limite.right + 1 &&
            rect.top >= limite.top - 1 && rect.bottom <= limite.bottom + 1,
          semCorteInterno: el.scrollHeight <= el.clientHeight + 1 &&
            el.scrollWidth <= el.clientWidth + 1,
        };
      }),
      { message: `${contexto}: conteúdo deve caber inteiro na janela e nos ancestrais que recortam` },
    )
    .toEqual({ inteiro: true, semCorteInterno: true });
}

async function esperarMovimentoFinitoTerminar(area: Locator, contexto: string): Promise<void> {
  const infinitas = await area.evaluate((el) => el.getAnimations({ subtree: true }).filter(
    (animacao) => animacao.effect?.getTiming().iterations === Infinity,
  ).length);
  expect(infinitas, `${contexto}: a cena e a guia não devem manter animação infinita`).toBe(0);
  await expect.poll(
    () => area.evaluate((el) => el.getAnimations({ subtree: true }).filter(
      (animacao) => animacao.playState !== 'finished' && animacao.playState !== 'idle',
    ).length),
    { message: `${contexto}: enquadramento e ênfases finitas devem assentar` },
  ).toBe(0);
}

async function conferirGuiaSobrepostaSemBloquearPontos(page: Page, contexto: string): Promise<void> {
  const cartao = page.locator('.coluna-cena');
  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
  await esperarMovimentoFinitoTerminar(cartao, contexto);
  const rectCartao = await obterRetanguloViewport(cartao, `${contexto}: cartão único`);
  const rectGuia = await obterRetanguloViewport(guia, `${contexto}: guia`);
  const rectPalco = await obterRetanguloViewport(palco.locator('.cena-palco'), `${contexto}: área ilustrada`);
  const rectLegenda = await obterRetanguloViewport(palco.locator('.palco-cabecalho'), `${contexto}: título e legenda`);
  expect(rectGuia.left, `${contexto}: guia contida à esquerda`).toBeGreaterThanOrEqual(rectCartao.left - 1);
  expect(rectGuia.right, `${contexto}: guia contida à direita`).toBeLessThanOrEqual(rectCartao.right + 1);
  expect(rectGuia.top, `${contexto}: guia contida no topo`).toBeGreaterThanOrEqual(rectCartao.top - 1);
  expect(rectGuia.bottom, `${contexto}: guia contida na base`).toBeLessThanOrEqual(rectCartao.bottom + 1);
  expect(rectGuia.top, `${contexto}: guia não pode encobrir título ou legenda do campus`).toBeGreaterThanOrEqual(rectLegenda.bottom - 1);
  const intersecaoX = Math.min(rectGuia.right, rectPalco.right) - Math.max(rectGuia.left, rectPalco.left);
  const intersecaoY = Math.min(rectGuia.bottom, rectPalco.bottom) - Math.max(rectGuia.top, rectPalco.top);
  expect(intersecaoX, `${contexto}: guia sobreposta à área do palco`).toBeGreaterThan(0);
  expect(intersecaoY, `${contexto}: guia sobreposta à área do palco`).toBeGreaterThan(0);

  const pontos = palco.getByRole('button');
  for (let i = 0; i < await pontos.count(); i += 1) {
    const ponto = pontos.nth(i);
    await conferirConteudoInteiroNaAreaVisivel(ponto, `${contexto}: ponto ${i + 1}`);
    const rectPonto = await obterRetanguloViewport(ponto, `${contexto}: ponto ${i + 1}`);
    expect(rectPonto.width, `${contexto}: largura do alvo do ponto`).toBeGreaterThanOrEqual(44);
    expect(rectPonto.height, `${contexto}: altura do alvo do ponto`).toBeGreaterThanOrEqual(44);
    const sobrepoeX = Math.min(rectGuia.right, rectPonto.right) - Math.max(rectGuia.left, rectPonto.left);
    const sobrepoeY = Math.min(rectGuia.bottom, rectPonto.bottom) - Math.max(rectGuia.top, rectPonto.top);
    expect(sobrepoeX > 1 && sobrepoeY > 1, `${contexto}: Laura não pode encobrir o ponto`).toBe(false);
    expect(await ponto.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const alvo = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return alvo !== null && (alvo === el || el.contains(alvo));
    }), `${contexto}: centro do ponto deve receber ponteiro`).toBe(true);
  }
}

async function conferirPrecedenciaDom(
  anterior: Locator,
  posterior: Locator,
  descricao: string,
): Promise<void> {
  const handleAnterior = await anterior.elementHandle();
  const handlePosterior = await posterior.elementHandle();
  if (!handleAnterior || !handlePosterior) {
    throw new Error(`Elemento ausente ao conferir ordem do DOM: ${descricao}`);
  }
  try {
    const segue = await handleAnterior.evaluate((a, b) => {
      const pos = a.compareDocumentPosition(b);
      return (pos & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }, handlePosterior);
    expect(segue, `ordem do DOM deve respeitar ${descricao}`).toBe(true);
  } finally {
    await handleAnterior.dispose();
    await handlePosterior.dispose();
  }
}

async function esperarRetratoCarregado(
  retrato: Locator,
  contexto: string,
): Promise<{
  readonly currentSrc: string;
  readonly naturalWidth: number;
  readonly naturalHeight: number;
}> {
  await expect
    .poll(
      async () =>
        retrato.evaluate((el) => {
          if (!(el instanceof HTMLImageElement)) {
            return false;
          }
          return el.complete && el.naturalWidth > 0 && el.naturalHeight > 0;
        }),
      {
        message: `imagem do retrato deve carregar completamente (complete e naturalWidth > 0) em ${contexto}`,
      },
    )
    .toBe(true);

  return retrato.evaluate((el) => {
    if (!(el instanceof HTMLImageElement)) {
      throw new Error(`Retrato não é elemento img em ${contexto}`);
    }
    return {
      currentSrc: el.currentSrc,
      naturalWidth: el.naturalWidth,
      naturalHeight: el.naturalHeight,
    };
  });
}

async function conferirSemAvisoDeUrl(page: Page, url: string): Promise<void> {
  const statuses = page.getByRole('status');
  const textosStatus = await statuses.evaluateAll((els) => els.map((el) => el.textContent ?? ''));
  for (const texto of textosStatus) {
    expect(normalizarEspacos(texto), `nenhum role="status" deve exibir aviso em ${url}`).toBe('');
  }

  const textoCorpo = await lerTextoVisivelNormalizado(page.locator('body'));
  expect(textoCorpo, `${url} não pode exibir aviso de foco desconhecido`).not.toContain(
    AVISO_FOCO_PREFIXO,
  );
  expect(textoCorpo, `${url} não pode exibir aviso de versão diferente`).not.toContain(
    AVISO_VERSAO_PREFIXO,
  );
  expect(textoCorpo, `${url} não pode exibir aviso de evento desconhecido`).not.toContain(
    AVISO_EVENTO_PREFIXO,
  );
}

async function conferirRetratoSemAnimacaoAtiva(
  guia: Locator,
  retrato: Locator,
  contexto: string,
): Promise<void> {
  const diagnostico = await retrato.evaluate((el) => {
    const estilo = getComputedStyle(el);
    const ativasRetrato = el
      .getAnimations()
      .filter((animacao) => animacao.playState !== 'finished' && animacao.playState !== 'idle');
    return {
      transitionDuration: estilo.transitionDuration,
      animationDuration: estilo.animationDuration,
      ativasRetrato: ativasRetrato.length,
    };
  });

  const ativasGuia = await guia.evaluate(
    (el) =>
      el
        .getAnimations({ subtree: true })
        .filter((animacao) => animacao.playState !== 'finished' && animacao.playState !== 'idle')
        .length,
  );

  const transicaoZerada = diagnostico.transitionDuration
    .split(',')
    .every((parte) => Number.parseFloat(parte.trim()) === 0);
  const animacaoZerada = diagnostico.animationDuration
    .split(',')
    .every((parte) => Number.parseFloat(parte.trim()) === 0);

  expect(
    diagnostico.ativasRetrato,
    `retrato não pode ter animação ativa com movimento reduzido em ${contexto}`,
  ).toBe(0);
  expect(
    ativasGuia,
    `seção Analista da Pactum não pode ter animação ativa com movimento reduzido em ${contexto}`,
  ).toBe(0);
  expect(
    transicaoZerada,
    `transitionDuration do retrato deve ser 0 com movimento reduzido em ${contexto} (atual: ${diagnostico.transitionDuration})`,
  ).toBe(true);
  expect(
    animacaoZerada,
    `animationDuration do retrato deve ser 0 com movimento reduzido em ${contexto} (atual: ${diagnostico.animationDuration})`,
  ).toBe(true);
}

test('jornada inteira só com o botão primário (Início → E00..E14 → A conta → Conclusão), falas exatas, acontecimento, cartões derivados das expectativas e sem rolagem do documento (API-JORNADA §Princípios, §Etapas, §Estrutura de cada tela, §Falas da analista, v2.3; API-ECONOMIA Parte B; roteiro §4.1, §14, §20.1)', async ({
  page,
}) => {
  expect(TOTAL_EVENTOS).toBe(16);
  expect(PASSOS_JORNADA).toHaveLength(19);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const cabecalho = page.getByRole('banner');
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });
  const botaoReiniciar = page.getByRole('button', { name: 'Reiniciar caso', exact: true });

  for (const passo of PASSOS_JORNADA) {
    await esperarTituloEtapa(page, passo.etapa);
    await conferirProgressoAtivo(page, passo.etapa);
    await conferirFalaDaAnalista(page, passo.fala, passo.id);

    await expect(cabecalho.getByRole('img', { name: 'Pactum', exact: true })).toBeVisible();
    await expect(cabecalho.getByText('Cenário fictício · 2035', { exact: true })).toBeVisible();

    if (passo.evento !== null && passo.numeroEvento !== null) {
      const estado = obterEstadoEsperado(passo.evento);
      const instante = formatarInstanteNy(estado.as_of);
      await expect
        .poll(async () => lerTextoVisivelNormalizado(cabecalho))
        .toContain(`Posição: ${instante} (Nova York)`);

      await conferirAcontecimentoDoEvento(page, estado, passo.numeroEvento);
    } else {
      expect(await lerTextoVisivelNormalizado(cabecalho)).not.toContain('Posição:');
      expect(await lerTextoVisivelNormalizado(page.getByRole('main'))).not.toMatch(
        /Evento \d+ de 16/,
      );
    }

    await conferirCartoesDaEtapa(page, passo);

    expect(
      await lerTextoVisivelNormalizado(page.locator('body')),
      `corpo visível em ${passo.id} não pode conter "Pacto" isolada`,
    ).not.toMatch(/\bPacto\b/);

    await conferirSemRolagemDoDocumento(page, `passo ${passo.id} (etapa ${passo.etapa.numero})`);

    if (passo.id === 'inicio') {
      await expect(botaoComecar).toBeEnabled();
      await botaoComecar.click();
    } else if (passo.id === 'conta') {
      await expect(botaoIrConclusao).toBeEnabled();
      await botaoIrConclusao.click();
    } else if (passo.id !== 'conclusao') {
      await expect(botaoAvancar).toBeEnabled();
      await botaoAvancar.click();
    } else {
      await expect(botaoReiniciar).toBeVisible();
      await expect(botaoReiniciar).toBeEnabled();
      await expect(botaoAvancar).toHaveCount(0);
      await expect(botaoIrConclusao).toHaveCount(0);
      await expect(botaoComecar).toHaveCount(0);
    }
  }
});

test('vazamento temporal em todos os passos e após reiniciar: corpo, atributos aria-label/alt/title e região viva não revelam status, valor ou fala de passos posteriores (API-JORNADA §Princípios, §Falas da analista; roteiro §20.1 item 2; stack §6.3)', async ({
  page,
}) => {
  const marcadoresFuturos = derivarMarcadoresFuturos();
  expect(marcadoresFuturos.some((m) => m.texto === 'Aporte recebido')).toBe(true);
  expect(marcadoresFuturos.some((m) => m.texto === '100%')).toBe(true);
  expect(marcadoresFuturos.some((m) => m.texto === obterFalaEsperada('conta'))).toBe(true);
  expect(marcadoresFuturos.some((m) => m.texto === obterFalaEsperada('conclusao'))).toBe(true);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });
  const botaoReiniciar = page.getByRole('button', { name: 'Reiniciar caso', exact: true });

  for (const passo of PASSOS_JORNADA) {
    await esperarTituloEtapa(page, passo.etapa);
    if (passo.numeroEvento !== null) {
      await esperarPosicaoEvento(page, passo.numeroEvento);
    }
    await conferirFalaDaAnalista(page, passo.fala, passo.id);

    const superficies = await coletarSuperficiesDeTexto(page);

    if (passo.indice < 2) {
      for (const proibido of ['13.000', '580']) {
        expect(superficies.corpoTexto, `vazamento de ${proibido} no DOM em ${passo.id}`).not.toContain(
          proibido,
        );
        expect(
          superficies.corpoVisivel,
          `vazamento de ${proibido} no texto visível em ${passo.id}`,
        ).not.toContain(proibido);
        expect(
          superficies.atributos,
          `vazamento de ${proibido} em atributos em ${passo.id}`,
        ).not.toContain(proibido);
        expect(
          superficies.regiaoViva,
          `vazamento de ${proibido} na região viva em ${passo.id}`,
        ).not.toContain(proibido);
      }
    }

    for (const marcador of marcadoresFuturos) {
      if (passo.indice < marcador.primeiroPasso) {
        expect(
          superficies.corpoTexto,
          `"${marcador.texto}" não pode vazar no DOM em ${passo.id}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.corpoVisivel,
          `"${marcador.texto}" não pode vazar no texto visível em ${passo.id}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.atributos,
          `"${marcador.texto}" não pode vazar em atributos em ${passo.id}`,
        ).not.toContain(marcador.texto);
        expect(
          superficies.regiaoViva,
          `"${marcador.texto}" não pode vazar na região viva em ${passo.id}`,
        ).not.toContain(marcador.texto);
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

  // Reiniciar da Conclusão para o Início não pode deixar vestígios do futuro
  await botaoReiniciar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirFalaDaAnalista(page, obterFalaEsperada('inicio'), 'inicio após reiniciar');

  const superficiesInicioReiniciado = await coletarSuperficiesDeTexto(page);
  for (const proibido of [
    '12.420',
    '13.000',
    '580',
    'Evidência insuficiente',
    'Acima da regra',
    'Aporte recebido',
    '100%',
    'Condições de transição não atestadas',
    extrairPrimeiraFrase(obterFalaEsperada('E00')),
    extrairPrimeiraFrase(obterFalaEsperada('conta')),
    extrairPrimeiraFrase(obterFalaEsperada('conclusao')),
  ]) {
    expect(superficiesInicioReiniciado.corpoTexto).not.toContain(proibido);
    expect(superficiesInicioReiniciado.atributos).not.toContain(proibido);
    expect(superficiesInicioReiniciado.regiaoViva).not.toContain(proibido);
  }

  // Entrar em E00 após reiniciar também não pode vazar E01+
  await botaoComecar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const superficiesE00Reiniciado = await coletarSuperficiesDeTexto(page);
  for (const proibido of [
    '13.000',
    '580',
    'Acima da regra',
    'Aporte recebido',
    '100%',
    'Condições de transição não atestadas',
    extrairPrimeiraFrase(obterFalaEsperada('E01')),
    extrairPrimeiraFrase(obterFalaEsperada('E14')),
    extrairPrimeiraFrase(obterFalaEsperada('conta')),
  ]) {
    expect(superficiesE00Reiniciado.corpoTexto).not.toContain(proibido);
    expect(superficiesE00Reiniciado.atributos).not.toContain(proibido);
    expect(superficiesE00Reiniciado.regiaoViva).not.toContain(proibido);
  }
});

test('retrato da analista como img com alt do contrato, sem role redundante, nome e cargo visíveis e sem campo de chat (API-JORNADA §Princípios, §Estrutura de cada tela, §Falas da analista, §Visual e acessibilidade, §Complemento v2.2; roteiro §14)', async ({
  page,
}) => {
  const conferencias: readonly { readonly url: string; readonly etapa: DefinicaoEtapa }[] = [
    { url: '/', etapa: obterEtapaPorNumero(1) },
    { url: '/?v=2.0&evento=E00', etapa: obterEtapaPorNumero(2) },
    { url: '/?v=2.0&tela=conta', etapa: obterEtapaPorNumero(7) },
    { url: '/?v=2.0&tela=conclusao', etapa: obterEtapaPorNumero(8) },
  ];

  for (const item of conferencias) {
    await page.goto(item.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, item.etapa);

    const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
    await expect(guia).toBeVisible();

    const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
    await expect(retrato).toBeVisible();
    expect(
      await retrato.evaluate((el) => el.tagName),
      `retrato na etapa ${item.etapa.numero} deve ser elemento img`,
    ).toBe('IMG');
    await expect(retrato).toHaveAttribute('alt', NOME_ACESSIVEL_RETRATO);
    await expect(retrato).not.toHaveAttribute('role');
    await expect(retrato).not.toHaveAttribute('title');

    const caixaRetrato = await retrato.boundingBox();
    expect(caixaRetrato).not.toBeNull();
    if (caixaRetrato) {
      expect(caixaRetrato.width).toBeGreaterThan(0);
      expect(caixaRetrato.height).toBeGreaterThan(0);
    }

    const textoGuia = await lerTextoVisivelNormalizado(guia);
    expect(textoGuia, `nome "${NOME_ANALISTA}" deve estar visível na etapa ${item.etapa.numero}`).toContain(
      NOME_ANALISTA,
    );
    expect(
      textoGuia,
      `cargo "analista da Pactum" deve estar visível na etapa ${item.etapa.numero}`,
    ).toMatch(/analista da Pactum/i);

    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.locator('video, audio')).toHaveCount(0);
  }
});

test('região viva silenciosa no carregamento e anuncia "<título>. <fala>" depois de cada passo (API-JORNADA §Estrutura de cada tela, §Falas da analista; ACCESSIBILITY §Semântica; stack §8.2)', async ({
  page,
}) => {
  const conferirSilencioInicial = async (url: string, etapa: DefinicaoEtapa): Promise<void> => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, etapa);

    const regioesPolite = page.getByRole('status').and(page.locator('[aria-live="polite"]'));
    expect(await regioesPolite.count()).toBeGreaterThanOrEqual(1);

    const textosIniciais = await regioesPolite.evaluateAll((els) =>
      els.map((el) => el.textContent ?? ''),
    );
    for (const texto of textosIniciais) {
      expect(normalizarEspacos(texto), `região viva deve iniciar vazia em ${url}`).toBe('');
    }
  };

  await conferirSilencioInicial('/?v=2.0&evento=E09', obterEtapaPorNumero(5));
  await conferirSilencioInicial('/', obterEtapaPorNumero(1));

  const regioesPolite = page.getByRole('status').and(page.locator('[aria-live="polite"]'));
  const conferirAnuncio = async (etapa: DefinicaoEtapa, chaveFala: string): Promise<void> => {
    const esperado = `${etapa.titulo}. ${obterFalaEsperada(chaveFala)}`;
    await expect
      .poll(
        async () => {
          const textos = await regioesPolite.evaluateAll((els) =>
            els.map((el) => el.textContent ?? ''),
          );
          return textos.some((t) => normalizarEspacos(t) === esperado);
        },
        { message: `região viva deve anunciar "${esperado}"` },
      )
      .toBe(true);
  };

  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  await esperarPosicaoEvento(page, 1);
  await conferirAnuncio(obterEtapaPorNumero(2), 'E00');

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  await botaoAvancar.click();
  await esperarPosicaoEvento(page, 2);
  await conferirAnuncio(obterEtapaPorNumero(3), 'E01');

  await botaoAvancar.click();
  await esperarPosicaoEvento(page, 3);
  await conferirAnuncio(obterEtapaPorNumero(3), 'E02');

  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await esperarPosicaoEvento(page, 2);
  await conferirAnuncio(obterEtapaPorNumero(3), 'E01');

  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);
  await botaoAvancar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  await conferirAnuncio(obterEtapaPorNumero(7), 'conta');

  await page.getByRole('button', { name: 'Ir para a conclusão', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await conferirAnuncio(obterEtapaPorNumero(8), 'conclusao');

  await page.getByRole('button', { name: 'Reiniciar caso', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirAnuncio(obterEtapaPorNumero(1), 'inicio');
});

test('controles Voltar, Reiniciar caso e itens de progresso já visitados; etapas futuras não são clicáveis (API-JORNADA §Etapas, §Estrutura de cada tela; roteiro §4.2)', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  const nav = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });
  await expect(nav).toBeVisible();

  // Na etapa 1, etapas 2 a 8 são futuras e não clicáveis
  for (const etapaFutura of ETAPAS.slice(1)) {
    await conferirEtapaFuturaNaoClicavel(page, nav, etapaFutura, obterEtapaPorNumero(1).titulo);
  }

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoVoltar = page.getByRole('button', { name: 'Voltar', exact: true });
  const botaoReiniciar = page.getByRole('button', { name: 'Reiniciar caso', exact: true });

  await botaoComecar.click();
  await esperarPosicaoEvento(page, 1);
  await conferirProgressoAtivo(page, obterEtapaPorNumero(2));

  // Na etapa 2, etapas 3 a 8 ainda não são clicáveis
  for (const etapaFutura of ETAPAS.slice(2)) {
    await conferirEtapaFuturaNaoClicavel(page, nav, etapaFutura, obterEtapaPorNumero(2).titulo);
  }

  // Voltar em E00 leva à etapa 1
  await botaoVoltar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  // Avança até E14 (etapa 6) para visitar etapas 1 a 6
  await botaoComecar.click();
  for (let eventoAtual = 1; eventoAtual < TOTAL_EVENTOS; eventoAtual += 1) {
    await esperarPosicaoEvento(page, eventoAtual);
    await botaoAvancar.click();
  }
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);
  await conferirProgressoAtivo(page, obterEtapaPorNumero(6));

  // Etapas 7 (A conta) e 8 (Conclusão) ainda são futuras e não clicáveis
  for (const etapaFutura of ETAPAS.slice(6)) {
    await conferirEtapaFuturaNaoClicavel(
      page,
      nav,
      etapaFutura,
      obterEtapaPorNumero(6).titulo,
    );
  }

  // Voltar em E14 recua para E13B (Evento 15 de 16)
  await botaoVoltar.click();
  await esperarPosicaoEvento(page, TOTAL_EVENTOS - 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E13B');
  await botaoAvancar.click();
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);

  // Clicar nas etapas já visitadas leva ao início de cada etapa
  const saltosVisitados: readonly {
    readonly etapa: DefinicaoEtapa;
    readonly urlEsperada: string;
    readonly numeroEvento: number | null;
  }[] = [
    { etapa: obterEtapaPorNumero(5), urlEsperada: '?v=2.0&evento=E08', numeroEvento: 9 },
    { etapa: obterEtapaPorNumero(4), urlEsperada: '?v=2.0&evento=E05', numeroEvento: 6 },
    { etapa: obterEtapaPorNumero(3), urlEsperada: '?v=2.0&evento=E01', numeroEvento: 2 },
    { etapa: obterEtapaPorNumero(2), urlEsperada: '?v=2.0&evento=E00', numeroEvento: 1 },
    { etapa: obterEtapaPorNumero(1), urlEsperada: '?v=2.0&tela=inicio', numeroEvento: null },
  ];

  for (const salto of saltosVisitados) {
    const botaoEtapa = nav.getByRole('button', { name: salto.etapa.nome, exact: true });
    await expect(
      botaoEtapa,
      `etapa já visitada "${salto.etapa.nome}" deve ser botão clicável`,
    ).toBeEnabled();
    await botaoEtapa.click();

    await esperarTituloEtapa(page, salto.etapa);
    await conferirProgressoAtivo(page, salto.etapa);
    if (salto.numeroEvento !== null) {
      await esperarPosicaoEvento(page, salto.numeroEvento);
    }
    await expect.poll(() => new URL(page.url()).search).toBe(salto.urlEsperada);
  }

  // Reiniciar caso a partir de uma etapa intermediária e da Conclusão
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);
  await botaoReiniciar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await botaoReiniciar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
});

test('teclado ArrowRight, ArrowLeft, Home, exclusão de Alt+ArrowRight e diálogo aberto, e ArrowRight sem efeito na etapa 8 (API-JORNADA §Navegação, URL e teclado, v2.3; API-ECONOMIA Parte B; stack §8.2)', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // Modificadores não navegam
  await page.keyboard.press('Alt+ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await page.keyboard.press('Alt+ArrowLeft');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // Diálogo aberto bloqueia atalhos de navegação
  await page.getByRole('button', { name: 'Ler o acordo', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // ArrowRight executa a ação primária na etapa 1 e nas etapas 2 a 6
  await page.keyboard.press('ArrowRight');
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  await page.keyboard.press('ArrowRight');
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  await page.keyboard.press('ArrowRight');
  await esperarPosicaoEvento(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  // Alt+ArrowRight e Alt+ArrowLeft sem efeito no meio da jornada
  await page.keyboard.press('Alt+ArrowRight');
  await esperarPosicaoEvento(page, 3);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.keyboard.press('Alt+ArrowLeft');
  await esperarPosicaoEvento(page, 3);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  // ArrowLeft volta um passo
  await page.keyboard.press('ArrowLeft');
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  // Home volta à etapa 1
  await page.keyboard.press('Home');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  // Em E14, ArrowRight leva à etapa 7 (A conta); na etapa 7, ArrowRight leva à etapa 8 (Conclusão); na etapa 8, ArrowRight não tem efeito
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);
  await page.keyboard.press('ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  await page.keyboard.press('ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conclusao');

  await page.keyboard.press('ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conclusao');

  // ArrowLeft na etapa 8 volta para a etapa 7; ArrowLeft na etapa 7 volta para E14; Home na etapa 8 volta à etapa 1
  await page.keyboard.press('ArrowLeft');
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  await page.keyboard.press('ArrowLeft');
  await esperarPosicaoEvento(page, TOTAL_EVENTOS);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');

  await page.keyboard.press('ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  await page.keyboard.press('ArrowRight');
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await page.keyboard.press('Home');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
});

test('URL direta (?v=2.0&tela=inicio, ?v=2.0&tela=conclusao, ?v=2.0&evento=E09), recarregar mantendo passo, voltar do navegador no mesmo documento e avisos abrindo etapa 1 (API-JORNADA §Navegação, URL e teclado; API-INTERFACE-REPLAY §Estrutura e nomes acessíveis; stack §8.2, §13.2)', async ({
  page,
}) => {
  // ?v=2.0&tela=inicio
  await page.goto('/?v=2.0&tela=inicio', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await conferirFalaDaAnalista(page, obterFalaEsperada('inicio'), '?v=2.0&tela=inicio');

  // ?v=2.0&tela=conclusao + reload
  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(8));
  await conferirFalaDaAnalista(page, obterFalaEsperada('conclusao'), '?v=2.0&tela=conclusao');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conclusao');

  // ?v=2.0&evento=E09 abre a etapa 5 em E09 + reload mantém o passo
  const passoE09 = PASSOS_JORNADA.find((p) => p.id === 'E09');
  if (!passoE09 || passoE09.numeroEvento === null) {
    throw new Error('Passo E09 não encontrado');
  }
  await page.goto('/?v=2.0&evento=E09', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(5));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(5));
  await conferirFalaDaAnalista(page, passoE09.fala, '?v=2.0&evento=E09');
  await conferirAcontecimentoDoEvento(page, obterEstadoEsperado('E09'), passoE09.numeroEvento);
  await conferirCartoesDaEtapa(page, passoE09);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(5));
  await esperarPosicaoEvento(page, passoE09.numeroEvento);
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E09');

  // Voltar do navegador volta um passo no mesmo documento (sentinela em window)
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  await botaoAvancar.click();
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  await botaoAvancar.click();
  await esperarPosicaoEvento(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  await page.evaluate(() => {
    (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento =
      'sem-recarregar';
  });

  await page.goBack();
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');
  expect(
    await page.evaluate(
      () => (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento,
    ),
  ).toBe('sem-recarregar');

  await page.goBack();
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  expect(
    await page.evaluate(
      () => (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento,
    ),
  ).toBe('sem-recarregar');

  await page.goBack();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  expect(['', '?v=2.0&tela=inicio']).toContain(new URL(page.url()).search);
  expect(
    await page.evaluate(
      () => (window as Window & { __pactumMesmoDocumento?: string }).__pactumMesmoDocumento,
    ),
  ).toBe('sem-recarregar');

  // Aviso de versão diferente abre a etapa 1
  await page.goto('/?v=1.0&evento=E10', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await expect(
    page.getByRole('status').filter({ hasText: AVISO_VERSAO_PREFIXO }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
  expect(await lerTextoVisivelNormalizado(page.locator('body'))).not.toContain(
    'Documentos aceitos pelo banco, sem recebimento',
  );

  // Aviso de evento desconhecido abre a etapa 1
  await page.goto('/?v=2.0&evento=E99', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await expect(
    page.getByRole('status').filter({ hasText: AVISO_EVENTO_PREFIXO }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  // Aviso de tela desconhecida mostra aviso de evento desconhecido e abre a etapa 1
  await page.goto('/?v=2.0&tela=desconhecida', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await expect(
    page.getByRole('status').filter({ hasText: AVISO_EVENTO_PREFIXO }),
  ).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
});

test('RF-02 — palco com legenda, SVG decorativo seguro e pontos HTML de exploração apenas no contexto disponível; sem animação infinita (RF-02 §Composição; API-CENA §Desenho)', async ({
  page,
}) => {
  const verificacoes: readonly {
    readonly url: string;
    readonly etapa: DefinicaoEtapa;
    readonly rotuloDestaque: 'UM-01' | 'Acordo' | null;
  }[] = [
    { url: '/?v=2.0&tela=inicio', etapa: obterEtapaPorNumero(1), rotuloDestaque: null },
    { url: '/?v=2.0&evento=E00', etapa: obterEtapaPorNumero(2), rotuloDestaque: 'UM-01' },
    { url: '/?v=2.0&evento=E01', etapa: obterEtapaPorNumero(3), rotuloDestaque: 'UM-01' },
    { url: '/?v=2.0&evento=E05', etapa: obterEtapaPorNumero(4), rotuloDestaque: 'UM-01' },
    { url: '/?v=2.0&evento=E08', etapa: obterEtapaPorNumero(5), rotuloDestaque: 'Acordo' },
    { url: '/?v=2.0&evento=E14', etapa: obterEtapaPorNumero(6), rotuloDestaque: null },
    { url: '/?v=2.0&tela=conta', etapa: obterEtapaPorNumero(7), rotuloDestaque: null },
    { url: '/?v=2.0&tela=conclusao', etapa: obterEtapaPorNumero(8), rotuloDestaque: null },
  ];

  for (const item of verificacoes) {
    await page.goto(item.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, item.etapa);

    const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
    await expect(palco).toBeVisible();
    await expect(palco.getByText(LEGENDA_PALCO, { exact: false })).toBeVisible();

    await auditarSvgDecorativoDoPalco(palco, `etapa ${item.etapa.numero} (${item.url})`);

    // RF-03 mantém o pino físico do RF-02 e acrescenta vínculos somente para os
    // assuntos já visíveis nesta etapa, com nomes iguais aos dos cartões.
    await expect(palco.locator('.rotulo-palco')).toHaveCount(item.rotuloDestaque === null ? 0 : 1);
    const conexoes = palco.locator('.palco-conexoes').getByRole('button');
    await expect(conexoes).toHaveCount(item.etapa.assuntos.length);
    for (const assunto of TODOS_ASSUNTOS) {
      await expect(conexoes.filter({ hasText: assunto })).toHaveCount(item.etapa.assuntos.includes(assunto) ? 1 : 0);
    }
    await expect(palco.getByRole('list', { name: 'Pontos do campus' })).toHaveCount(0);

    if (item.rotuloDestaque !== null) {
      await expect(
        palco.getByText(item.rotuloDestaque, { exact: false }),
        `destaque "${item.rotuloDestaque}" deve aparecer em HTML no palco na etapa ${item.etapa.numero}`,
      ).toBeVisible();
      await expect(palco.getByRole('button', { name: item.rotuloDestaque, exact: true })).toHaveCount(1);
    }
    await esperarMovimentoFinitoTerminar(page.locator('.coluna-cena'), `etapa ${item.etapa.numero}`);
  }
});

test('RF-02 — pontos UM-01 e Acordo exploram o assunto conhecido com clique, Enter e Espaço sem mudar evento, dados ou URL (RF-02 §Exploração; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const casos: readonly {
    readonly evento: string;
    readonly ponto: 'UM-01' | 'Acordo';
    readonly assunto: AssuntoCartao;
    readonly tecla?: 'Enter' | 'Space';
  }[] = [
    { evento: 'E00', ponto: 'UM-01', assunto: 'Água da rede' },
    { evento: 'E05', ponto: 'UM-01', assunto: 'Água da rede', tecla: 'Space' },
    { evento: 'E08', ponto: 'Acordo', assunto: 'Aporte comunitário' },
    { evento: 'E13', ponto: 'Acordo', assunto: 'Aporte comunitário' },
    { evento: 'E13B', ponto: 'Acordo', assunto: 'Aporte comunitário', tecla: 'Enter' },
  ];

  for (const caso of casos) {
    const passo = PASSOS_JORNADA.find((item) => item.id === caso.evento);
    if (!passo || passo.numeroEvento === null) throw new Error(`Passo esperado ausente: ${caso.evento}`);
    await page.goto(`/?v=2.0&evento=${caso.evento}`, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);
    await conferirGuiaSobrepostaSemBloquearPontos(page, `${caso.evento}: antes de explorar`);

    if (caso.evento === 'E13' || caso.evento === 'E13B') {
      // A honra ainda é um marco do banco; apenas a confirmação marca a Fundação.
      // Comparamos o efeito com os objetos desenhados, sem importar suas coordenadas.
      const efeito = page.locator('.cena-efeitos .cena-fx-marcador');
      await expect(efeito).toHaveCount(1);
      const alvoMaisProximo = await efeito.evaluate((el) => {
        if (!(el instanceof SVGGraphicsElement)) throw new Error('Marcador precisa ser gráfico SVG');
        const svg = el.ownerSVGElement;
        const banco = svg?.querySelector('.cena-obj.cena-alvo-garantia');
        const fundacao = svg?.querySelector('.cena-obj.cena-alvo-aporte');
        if (!(banco instanceof SVGGraphicsElement) || !(fundacao instanceof SVGGraphicsElement)) {
          throw new Error('Banco e Fundação precisam estar representados');
        }
        const marcador = el.getBBox();
        const cx = marcador.x + marcador.width / 2;
        const cy = marcador.y + marcador.height / 2;
        const distancia = (objeto: SVGGraphicsElement) => {
          const rect = objeto.getBBox();
          return Math.hypot(cx - rect.x - rect.width / 2, cy - rect.y - rect.height / 2);
        };
        return distancia(banco) < distancia(fundacao) ? 'banco' : 'fundacao';
      });
      expect(alvoMaisProximo, `${caso.evento}: efeito não antecipa crédito da beneficiária`).toBe(caso.evento === 'E13' ? 'banco' : 'fundacao');
      if (caso.evento === 'E13') await expect(page.locator('.cena-efeitos .cena-fx-cometa')).toHaveCount(0);
      await conferirCartaoAporte(page, obterEstadoEsperado(caso.evento));
    }

    const ponto = page.getByRole('region', { name: NOME_REGIAO_PALCO })
      .getByRole('button', { name: caso.ponto, exact: true });
    const tituloAssunto = page.getByRole('heading', { name: caso.assunto, exact: true });
    const urlAntes = page.url();
    const narrativaAntes = normalizarEspacos(await page.locator('.coluna-narrativa').innerText());
    const falaAntes = normalizarEspacos(await page.locator('.guia-fala').innerText());

    if (caso.tecla) {
      await ponto.focus();
      await expect(ponto, `${caso.evento}: ponto deve receber foco de teclado`).toBeFocused();
      await page.keyboard.press(caso.tecla);
    } else {
      await ponto.click();
    }

    await expect(tituloAssunto, `${caso.evento}: exploração deve levar o foco ao assunto equivalente`).toBeFocused();
    await expect(tituloAssunto, `${caso.evento}: destino programático não cria parada extra de Tab`).toHaveAttribute('tabindex', '-1');
    await conferirConteudoInteiroNaAreaVisivel(tituloAssunto, `${caso.evento}: assunto explorado`);
    expect(page.url(), `${caso.evento}: explorar não navega nem troca a versão`).toBe(urlAntes);
    await esperarPosicaoEvento(page, passo.numeroEvento);
    expect(normalizarEspacos(await page.locator('.coluna-narrativa').innerText()), `${caso.evento}: explorar não altera fatos ou dados do painel`).toBe(narrativaAntes);
    expect(normalizarEspacos(await page.locator('.guia-fala').innerText()), `${caso.evento}: explorar não altera a fala do passo`).toBe(falaAntes);
    await conferirSemRolagemDoDocumento(page, `${caso.evento}: após explorar por ${caso.tecla ?? 'clique'}`);
  }
});

test('RF-02 — leitura por ponteiro e foco realça a cena sem alterar dados; foco prevalece e os realces não sobrevivem ao passo ou reinício (RF-02 §Realce bidirecional)', async ({
  page,
}) => {
  // Aqui não exercitamos coreografia: reduzir o movimento permite conferir a interação
  // e seu estilo final sem esperar novamente por todos os efeitos narrativos do passo.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const casos: readonly {
    readonly evento: string;
    readonly assunto: AssuntoCartao;
    readonly id: 'agua' | 'aporte' | 'garantia' | 'transicao';
    readonly outro: AssuntoCartao;
    readonly outroId: 'aporte' | 'garantia';
    readonly alvo: string;
    readonly outroAlvo: string;
  }[] = [
    { evento: 'E00', assunto: 'Água da rede', id: 'agua', outro: 'Aporte comunitário', outroId: 'aporte', alvo: '.cena-obj.cena-alvo-agua', outroAlvo: '.cena-obj.cena-alvo-aporte' },
    { evento: 'E08', assunto: 'Aporte comunitário', id: 'aporte', outro: 'Garantia', outroId: 'garantia', alvo: '.cena-obj.cena-alvo-aporte', outroAlvo: '.cena-obj.cena-alvo-garantia' },
    { evento: 'E08', assunto: 'Garantia', id: 'garantia', outro: 'Aporte comunitário', outroId: 'aporte', alvo: '.cena-obj.cena-alvo-garantia', outroAlvo: '.cena-obj.cena-alvo-campus' },
    { evento: 'E14', assunto: 'Continuidade', id: 'transicao', outro: 'Garantia', outroId: 'garantia', alvo: '.cena-obj.cena-alvo-transicao', outroAlvo: '.cena-obj.cena-alvo-garantia' },
  ];
  const cena = page.locator('.cena-svg');
  const fora = page.getByRole('heading', { level: 1 });
  const acaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const caso of casos) {
    await page.goto(`/?v=2.0&evento=${caso.evento}`, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    const passo = PASSOS_JORNADA.find((item) => item.id === caso.evento);
    if (!passo || passo.numeroEvento === null) throw new Error(`Passo ausente: ${caso.evento}`);
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);
    await fora.hover();
    const titulo = page.getByRole('heading', { name: caso.assunto, exact: true });
    const outroTitulo = page.getByRole('heading', { name: caso.outro, exact: true });
    const urlAntes = page.url();
    const textoAntes = normalizarEspacos(await page.locator('.coluna-narrativa').innerText());

    await titulo.hover();
    await expect(cena).toHaveAttribute('data-realce', caso.id);
    const destaque = await cena.evaluate((svg, seletores) => {
      const alvo = svg.querySelector(seletores.alvo);
      const secundario = svg.querySelector(seletores.outroAlvo);
      if (!alvo || !secundario) throw new Error('Alvos de realce devem existir no SVG');
      return { alvo: Number(getComputedStyle(alvo).opacity), secundario: Number(getComputedStyle(secundario).opacity) };
    }, { alvo: caso.alvo, outroAlvo: caso.outroAlvo });
    expect(destaque.alvo, `${caso.id}: o alvo precisa ficar mais evidente que os demais objetos`).toBeGreaterThan(destaque.secundario);

    await titulo.focus();
    await fora.hover();
    await expect(titulo).toBeFocused();
    await expect(cena, `${caso.id}: sair com ponteiro mantém o assunto do foco`).toHaveAttribute('data-realce', caso.id);
    await outroTitulo.hover();
    await expect(cena, `${caso.id}: foco prevalece sobre outro cartão sob o ponteiro`).toHaveAttribute('data-realce', caso.id);
    await acaoAvancar.focus();
    await expect(cena, `${caso.id}: ao perder foco, restaura o assunto sob o ponteiro`).toHaveAttribute('data-realce', caso.outroId);
    await fora.hover();
    await expect(cena, `${caso.id}: sem foco ou ponteiro em cartão, realce termina`).not.toHaveAttribute('data-realce');
    expect(page.url()).toBe(urlAntes);
    expect(normalizarEspacos(await page.locator('.coluna-narrativa').innerText())).toBe(textoAntes);

    // Um realce ativo de teclado não pode deixar atributos do passo anterior.
    await titulo.focus();
    await expect(cena).toHaveAttribute('data-realce', caso.id);
    if (caso.evento === 'E14') {
      await page.getByRole('button', { name: 'Reiniciar caso', exact: true }).click();
      await esperarTituloEtapa(page, obterEtapaPorNumero(1));
      await expect(page.locator('[data-assunto-explorado]')).toHaveCount(0);
    } else {
      await page.keyboard.press('ArrowRight');
      await esperarPosicaoEvento(page, passo.numeroEvento + 1);
    }
    await expect(cena, `${caso.id}: mudança do cursor elimina o realce da visita anterior`).not.toHaveAttribute('data-realce');
    await conferirSemRolagemDoDocumento(page, `${caso.id}: realce bidirecional`);
  }
});

test('RF-03 — vínculos disponíveis ligam campus e cartão por ponteiro e teclado, sem navegar nem alterar os fatos (RF-03 §Conexão)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const casos: readonly {
    readonly evento: string;
    readonly assunto: AssuntoCartao;
    readonly id: 'agua' | 'aporte' | 'garantia' | 'transicao';
    readonly tecla?: 'Enter' | 'Space';
  }[] = [
    { evento: 'E00', assunto: 'Água da rede', id: 'agua' },
    { evento: 'E00', assunto: 'Aporte comunitário', id: 'aporte', tecla: 'Enter' },
    { evento: 'E08', assunto: 'Garantia', id: 'garantia', tecla: 'Space' },
    { evento: 'E13', assunto: 'Aporte comunitário', id: 'aporte', tecla: 'Enter' },
    { evento: 'E13B', assunto: 'Aporte comunitário', id: 'aporte' },
    { evento: 'E14', assunto: 'Continuidade', id: 'transicao', tecla: 'Space' },
  ];

  for (const caso of casos) {
    await page.goto(`/?v=2.0&evento=${caso.evento}`, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    const passo = PASSOS_JORNADA.find((item) => item.id === caso.evento);
    if (!passo || passo.numeroEvento === null) throw new Error(`Passo esperado ausente: ${caso.evento}`);
    await esperarTituloEtapa(page, passo.etapa);
    const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
    const vinculo = palco.locator('.palco-conexoes').getByRole('button', { name: caso.assunto, exact: true });
    const titulo = page.getByRole('heading', { name: caso.assunto, exact: true });
    const urlAntes = page.url();
    const textoAntes = normalizarEspacos(await page.locator('.coluna-narrativa').innerText());
    const falaAntes = normalizarEspacos(await page.locator('.guia-fala').innerText());
    const cameraAntes = await palco.locator('.cena-camera').evaluate((el) => getComputedStyle(el).transform);

    await conferirGuiaSobrepostaSemBloquearPontos(page, `${caso.evento}/${caso.id}: controles disponíveis`);
    await vinculo.hover();
    await expect(page.locator('.cena-svg')).toHaveAttribute('data-realce', caso.id);
    await expect(page.locator('.assuntos-regiao')).toHaveAttribute('data-assunto-realce', caso.id);
    await expect(vinculo).toHaveAttribute('data-ativo', 'true');
    const realceCartao = await page.getByRole('region', { name: caso.assunto, exact: true }).evaluate((el) => {
      const estilo = getComputedStyle(el);
      const titulo = getComputedStyle(el.querySelector('h2') ?? el);
      return { filete: estilo.boxShadow.includes('inset') && estilo.boxShadow.includes('3px'),
        superficie: estilo.backgroundImage.includes('linear-gradient'),
        tituloDestacado: titulo.color === getComputedStyle(document.documentElement).getPropertyValue('--p-primary').trim()
          || titulo.color !== getComputedStyle(el.querySelector('p') ?? el).color };
    });
    expect(realceCartao, `${caso.id}: vínculo usa filete, superfície e título destacado no cartão equivalente`).toEqual({ filete: true, superficie: true, tituloDestacado: true });
    expect(await palco.locator('.cena-camera').evaluate((el) => getComputedStyle(el).transform), `${caso.id}: hover preserva o enquadramento`).toBe(cameraAntes);

    await vinculo.focus();
    await page.getByRole('heading', { level: 1 }).hover();
    await expect(vinculo).toBeFocused();
    await expect(page.locator('.cena-svg'), `${caso.id}: foco mantém vínculo ao sair com ponteiro`).toHaveAttribute('data-realce', caso.id);
    await expect(vinculo).toHaveAttribute('aria-controls', `titulo-${caso.id}`);
    if (caso.tecla) await page.keyboard.press(caso.tecla);
    else await vinculo.click();

    await expect(titulo, `${caso.id}: ativação conduz ao título correto na direita`).toBeFocused();
    await conferirConteudoInteiroNaAreaVisivel(titulo, `${caso.id}: cartão destino alcançável`);
    await expect(palco.locator('.palco-vinculo')).toHaveText(caso.assunto);
    await expect(palco.locator('.palco-vinculo')).toHaveAttribute('aria-controls', `titulo-${caso.id}`);
    await conferirGuiaSobrepostaSemBloquearPontos(page, `${caso.evento}/${caso.id}: enquadramento escolhido`);
    expect(page.url()).toBe(urlAntes);
    expect(normalizarEspacos(await page.locator('.coluna-narrativa').innerText())).toBe(textoAntes);
    expect(normalizarEspacos(await page.locator('.guia-fala').innerText())).toBe(falaAntes);
    if (caso.evento === 'E00') {
      await conferirCartaoAgua(page, obterEstadoEsperado('E00'));
      expect(await page.locator('.coluna-narrativa').innerText()).not.toMatch(/13[.\s]?000|580/);
    }
    if (caso.evento === 'E13' || caso.evento === 'E13B') await conferirCartaoAporte(page, obterEstadoEsperado(caso.evento));
    await conferirSemRolagemDoDocumento(page, `${caso.id}: vínculo RF-03 reduzido`);
    expect(await palco.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length)).toBe(0);
  }
});

test('RF-03 — falas longas da Laura permanecem integrais e podem ser lidas até o fim por teclado sem rolar o documento (RF-03 §Laura; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const casos = [
    { url: '/', id: 'inicio' },
    { url: '/?v=2.0&tela=conta', id: 'conta' },
    { url: '/?v=2.0&tela=conclusao', id: 'conclusao' },
  ];
  for (const caso of casos) {
    await page.goto(caso.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await conferirFalaDaAnalista(page, obterFalaEsperada(caso.id), caso.id);
    const conteudo = page.locator('.guia-conteudo');
    const rolavel = await conferirRegiaoRolavelA1NaPaginaJornada(page, conteudo, `${caso.id}: fala da Laura`);
    if (rolavel) {
      await expect(conteudo).toBeFocused();
      await page.keyboard.press('End');
      await expect.poll(() => conteudo.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop), {
        message: `${caso.id}: End deve alcançar a última linha da fala`,
      }).toBeLessThanOrEqual(1);
      const finalVisivel = await conteudo.evaluate((el) => {
        const texto = el.querySelector('.guia-fala')?.firstChild;
        if (!texto || !texto.textContent) return false;
        const faixa = document.createRange();
        faixa.setStart(texto, texto.textContent.length - 1);
        faixa.setEnd(texto, texto.textContent.length);
        const fim = faixa.getBoundingClientRect();
        const area = el.getBoundingClientRect();
        return fim.top >= area.top - 1 && fim.bottom <= area.bottom + 1;
      });
      expect(finalVisivel, `${caso.id}: último caractere da fala precisa ficar visível`).toBe(true);
      await page.keyboard.press('Home');
      await expect.poll(() => conteudo.evaluate((el) => el.scrollTop)).toBeLessThanOrEqual(1);
      await page.keyboard.press('Tab');
      await expect(conteudo, `${caso.id}: leitura não prende o foco`).not.toBeFocused();
    } else {
      await conferirConteudoInteiroNaAreaVisivel(conteudo.locator('.guia-fala'), `${caso.id}: fala integral sem excesso`);
    }
    await conferirGuiaSobrepostaSemBloquearPontos(page, `${caso.id}: balão horizontal`);
    await conferirSemRolagemDoDocumento(page, `${caso.id}: leitura da fala`);
  }
});

test('RF-02 — oito etapas variam o enquadramento de acordo com o contexto e mantêm o mesmo estado final sem movimento quando reduzido (RF-02 §Câmera e redução)', async ({
  page,
}) => {
  // Expectativas de apresentação derivadas dos capítulos do roteiro, sem importar roteiroVisual().
  const capitulos: readonly {
    readonly url: string;
    readonly etapa: NumeroEtapa;
    readonly foco: 'panorama' | 'agua' | 'acordo' | 'perimetro' | 'economia';
  }[] = [
    { url: '/?v=2.0&tela=inicio', etapa: 1, foco: 'panorama' },
    { url: '/?v=2.0&evento=E00', etapa: 2, foco: 'agua' },
    { url: '/?v=2.0&evento=E01', etapa: 3, foco: 'agua' },
    { url: '/?v=2.0&evento=E05', etapa: 4, foco: 'agua' },
    { url: '/?v=2.0&evento=E08', etapa: 5, foco: 'acordo' },
    { url: '/?v=2.0&evento=E14', etapa: 6, foco: 'perimetro' },
    { url: '/?v=2.0&tela=conta', etapa: 7, foco: 'economia' },
    { url: '/?v=2.0&tela=conclusao', etapa: 8, foco: 'panorama' },
  ];
  const enquadramentos = new Map<NumeroEtapa, string>();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const capitulo of capitulos) {
    await page.goto(capitulo.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, obterEtapaPorNumero(capitulo.etapa));
    await page.evaluate(() => document.fonts.ready);
    await esperarMovimentoFinitoTerminar(page.locator('.coluna-cena'), `etapa ${capitulo.etapa}: movimento normal`);
    const camera = page.locator('.cena-camera');
    await expect(camera).toHaveAttribute('data-camera', capitulo.foco);
    const transform = await camera.evaluate((el) => getComputedStyle(el).transform);
    expect(transform, `etapa ${capitulo.etapa}: câmera deve produzir enquadramento`).not.toBe('none');
    const anterior = enquadramentos.get((capitulo.etapa - 1) as NumeroEtapa);
    if (anterior) expect(transform, `etapa ${capitulo.etapa}: enquadramento deve responder à mudança de capítulo`).not.toBe(anterior);
    enquadramentos.set(capitulo.etapa, transform);
  }
  expect(new Set(enquadramentos.values()).size, 'contextos distintos precisam de enquadramentos visivelmente distintos').toBeGreaterThanOrEqual(5);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const capitulo of capitulos) {
    await page.goto(capitulo.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, obterEtapaPorNumero(capitulo.etapa));
    await page.evaluate(() => document.fonts.ready);
    const diagnostico = await page.locator('.coluna-cena').evaluate((el) => {
      const camera = el.querySelector('.cena-camera');
      const guia = el.querySelector('.guia-analista');
      if (!camera || !guia) throw new Error('Câmera e guia precisam existir com movimento reduzido');
      const duracoes = [camera, guia].flatMap((alvo) => {
        const estilo = getComputedStyle(alvo);
        return [...estilo.transitionDuration.split(','), ...estilo.animationDuration.split(',')]
          .map((duracao) => Number.parseFloat(duracao.trim()));
      });
      return {
        transform: getComputedStyle(camera).transform,
        duracoes,
        ativas: el.getAnimations({ subtree: true }).filter((animacao) =>
          animacao.playState !== 'finished' && animacao.playState !== 'idle',
        ).length,
      };
    });
    expect(diagnostico.transform, `etapa ${capitulo.etapa}: reduzir movimento preserva o enquadramento final`).toBe(enquadramentos.get(capitulo.etapa));
    expect(diagnostico.duracoes.every((duracao) => duracao === 0), `etapa ${capitulo.etapa}: câmera e guia sem transição ou animação`).toBe(true);
    expect(diagnostico.ativas, `etapa ${capitulo.etapa}: nenhum movimento ativo na cena reduzida`).toBe(0);
    await conferirGuiaSobrepostaSemBloquearPontos(page, `etapa ${capitulo.etapa}: movimento reduzido`);
    await conferirSemRolagemDoDocumento(page, `etapa ${capitulo.etapa}: movimento reduzido`);
  }
});

test('RF-02 — palco único com guia sobreposta na esquerda e leitura/ações na direita, com ordem DOM e teclado coerentes (RF-02 §Composição; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const conferirComposicao = async (opcoes: {
    readonly url: string;
    readonly etapa: DefinicaoEtapa;
    readonly numeroEvento: number | null;
    readonly primeiroAssunto: AssuntoCartao;
    readonly botaoPrimario: string;
  }): Promise<void> => {
    await page.goto(opcoes.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, opcoes.etapa);
    if (opcoes.numeroEvento !== null) {
      await esperarPosicaoEvento(page, opcoes.numeroEvento);
    }

    const cabecalho = page.getByRole('banner');
    const logo = cabecalho.getByRole('img', { name: 'Pactum', exact: true });
    const progresso = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });
    const titulo = page.getByRole('heading', { level: 1 });
    const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
    const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
    const assuntos = page.getByRole('region', { name: opcoes.primeiroAssunto });
    const controles = page.getByRole('button', { name: opcoes.botaoPrimario, exact: true });
    const cartaoCena = page.locator('.coluna-cena');
    const painelLeitura = page.locator('.coluna-narrativa');

    await esperarMovimentoFinitoTerminar(cartaoCena, `${opcoes.url}: composição`);

    const sequenciaDom: { readonly nome: string; readonly locator: Locator }[] = [
      { nome: 'cabeçalho (logo)', locator: logo },
      { nome: 'progresso', locator: progresso },
      { nome: 'palco', locator: palco },
      { nome: 'guia', locator: guia },
      { nome: 'título', locator: titulo },
    ];

    let acontecimento: Locator | null = null;
    if (opcoes.numeroEvento !== null) {
      acontecimento = page
        .getByRole('main')
        .getByText(`Evento ${opcoes.numeroEvento} de ${TOTAL_EVENTOS}`, { exact: false });
      sequenciaDom.push({ nome: 'acontecimento', locator: acontecimento });
    }

    sequenciaDom.push(
      { nome: 'assuntos', locator: assuntos },
      { nome: 'controles', locator: controles },
    );

    // 1. Ordem estrita no DOM
    await conferirPrecedenciaDom(cabecalho, titulo, `${opcoes.url}: cabeçalho → título`);
    for (let i = 0; i < sequenciaDom.length - 1; i += 1) {
      const atual = sequenciaDom[i];
      const proximo = sequenciaDom[i + 1];
      if (!atual || !proximo) {
        continue;
      }
      await conferirPrecedenciaDom(
        atual.locator,
        proximo.locator,
        `${opcoes.url}: ${atual.nome} → ${proximo.nome}`,
      );
    }

    // 2. Ordem visual pelas coordenadas no viewport
    const rectCabecalho = await obterRetanguloViewport(cabecalho, 'cabeçalho');
    const rectProgresso = await obterRetanguloViewport(progresso, 'progresso');
    const rectTitulo = await obterRetanguloViewport(titulo, 'título');
    const rectPalco = await obterRetanguloViewport(palco, 'palco');
    const rectGuia = await obterRetanguloViewport(guia, 'guia');
    const rectAssuntos = await obterRetanguloViewport(assuntos, 'assuntos');
    const rectControles = await obterRetanguloViewport(controles, 'controles');
    const rectCartaoCena = await obterRetanguloViewport(cartaoCena, 'cartão único da cena');
    const rectPainelLeitura = await obterRetanguloViewport(painelLeitura, 'painel direito');
    const rectGrupoAcoes = await obterRetanguloViewport(page.locator('.controles-jornada'), 'grupo das ações');
    const alturaViewport = await page.evaluate(() => window.innerHeight);

    expect(
      rectCabecalho.bottom,
      `${opcoes.url}: cabeçalho deve ficar acima do palco`,
    ).toBeLessThanOrEqual(rectPalco.top + 1);
    expect(
      rectCabecalho.bottom,
      `${opcoes.url}: cabeçalho deve ficar acima do guia`,
    ).toBeLessThanOrEqual(rectGuia.top + 1);

    expect(
      rectProgresso.top,
      `${opcoes.url}: progresso deve ficar visível no topo sem sair do viewport`,
    ).toBeGreaterThanOrEqual(-1);
    expect(
      rectProgresso.bottom,
      `${opcoes.url}: progresso deve ficar contido na altura do viewport`,
    ).toBeLessThanOrEqual(alturaViewport + 1);
    expect(
      rectProgresso.top,
      `${opcoes.url}: progresso não pode ficar abaixo do título`,
    ).toBeLessThanOrEqual(rectTitulo.top + 1);

    // RF-02 libera toda a altura à esquerda e contém Laura como sobreposição.
    await conferirGuiaSobrepostaSemBloquearPontos(page, `${opcoes.url}: sobreposição`);
    expect(
      rectCartaoCena.bottom,
      `${opcoes.url}: cartão esquerdo ocupa também a altura da faixa de ações`,
    ).toBeGreaterThanOrEqual(rectGrupoAcoes.bottom - 1);
    expect(
      rectGrupoAcoes.left,
      `${opcoes.url}: ações devem ficar inteiramente na coluna direita`,
    ).toBeGreaterThanOrEqual(rectPainelLeitura.left - 1);
    expect(
      Math.max(rectPalco.right, rectGuia.right),
      `${opcoes.url}: cena e guia não podem invadir o painel de leitura`,
    ).toBeLessThanOrEqual(Math.min(rectTitulo.left, rectAssuntos.left) + 1);
    expect(
      rectProgresso.bottom,
      `${opcoes.url}: progresso deve terminar antes das duas áreas de conteúdo`,
    ).toBeLessThanOrEqual(Math.min(rectPalco.top, rectTitulo.top) + 1);
    expect(
      rectTitulo.bottom,
      `${opcoes.url}: título deve preceder os assuntos no painel`,
    ).toBeLessThanOrEqual(rectAssuntos.top + 1);

    const inicioSobreposicaoY = Math.max(rectPalco.top, rectTitulo.top);
    const fimSobreposicaoY = Math.min(rectGuia.bottom, rectAssuntos.bottom);
    expect(
      fimSobreposicaoY,
      `${opcoes.url}: palco e coluna direita devem estar lado a lado`,
    ).toBeGreaterThan(inicioSobreposicaoY);

    if (acontecimento !== null) {
      const rectAcontecimento = await obterRetanguloViewport(acontecimento, 'acontecimento');
      expect(
        rectPalco.right,
        `${opcoes.url}: acontecimento deve ficar à direita do palco`,
      ).toBeLessThanOrEqual(rectAcontecimento.left + 1);
      expect(
        rectTitulo.bottom,
        `${opcoes.url}: título deve ficar acima do acontecimento`,
      ).toBeLessThanOrEqual(rectAcontecimento.top + 1);
      expect(
        rectAcontecimento.bottom,
        `${opcoes.url}: acontecimento deve ficar acima dos assuntos`,
      ).toBeLessThanOrEqual(rectAssuntos.top + 1);
    }

    expect(
      rectCartaoCena.right,
      `${opcoes.url}: cartão da cena não pode invadir a faixa de ações`,
    ).toBeLessThanOrEqual(rectGrupoAcoes.left + 1);
    expect(
      rectAssuntos.top,
      `${opcoes.url}: assuntos devem começar acima dos controles`,
    ).toBeLessThan(rectControles.top);
    expect(
      rectControles.top,
      `${opcoes.url}: controles devem estar visíveis dentro do viewport`,
    ).toBeGreaterThanOrEqual(0);
    expect(
      rectControles.bottom,
      `${opcoes.url}: controles devem permanecer sempre visíveis no viewport`,
    ).toBeLessThanOrEqual(alturaViewport + 1);

    // Todas as ações ficam à direita; Tab e Shift+Tab seguem a ordem visual.
    const acoes = page.locator('.controles-jornada').getByRole('button');
    await expect(acoes.last()).toHaveText(opcoes.botaoPrimario);
    await acoes.first().focus();
    for (let i = 0; i < await acoes.count(); i += 1) {
      const acao = acoes.nth(i);
      const rectAcao = await obterRetanguloViewport(acao, 'ação à direita');
      expect(rectAcao.left, `${opcoes.url}: cada ação deve começar na coluna direita`).toBeGreaterThanOrEqual(rectPainelLeitura.left - 1);
      expect(rectAcao.right, `${opcoes.url}: cada ação deve terminar dentro da janela`).toBeLessThanOrEqual(rectPainelLeitura.right + 1);
      if (i > 0) {
        const anterior = await obterRetanguloViewport(acoes.nth(i - 1), 'ação anterior');
        const atual = await obterRetanguloViewport(acao, 'ação atual');
        expect(anterior.right, `${opcoes.url}: ações devem seguir a ordem de leitura horizontal`).toBeLessThanOrEqual(atual.left + 1);
        await page.keyboard.press('Tab');
      }
      await expect(acao, `${opcoes.url}: Tab deve acompanhar a ordem visual das ações`).toBeFocused();
    }
    for (let i = await acoes.count() - 2; i >= 0; i -= 1) {
      await page.keyboard.press('Shift+Tab');
      await expect(acoes.nth(i), `${opcoes.url}: Shift+Tab deve percorrer as ações na ordem inversa`).toBeFocused();
    }
  };

  await conferirComposicao({
    url: '/?v=2.0&tela=inicio',
    etapa: obterEtapaPorNumero(1),
    numeroEvento: null,
    primeiroAssunto: 'Água da rede',
    botaoPrimario: 'Começar caso',
  });

  await conferirComposicao({
    url: '/?v=2.0&evento=E00',
    etapa: obterEtapaPorNumero(2),
    numeroEvento: 1,
    primeiroAssunto: 'Água da rede',
    botaoPrimario: 'Avançar história',
  });

  await conferirComposicao({
    url: '/?v=2.0&evento=E09',
    etapa: obterEtapaPorNumero(5),
    numeroEvento: 10,
    primeiroAssunto: 'Aporte comunitário',
    botaoPrimario: 'Avançar história',
  });
});

test('RF-01 — estados essenciais de E00, E02, E08 e E14 aparecem inteiros na primeira vista, sem rolagem prévia (RF-01 §Critérios de pronto)', async ({
  page,
}) => {
  const checkpoints: readonly {
    readonly evento: string;
    readonly etapa: NumeroEtapa;
    readonly assunto: AssuntoCartao;
  }[] = [
    { evento: 'E00', etapa: 2, assunto: 'Água da rede' },
    { evento: 'E02', etapa: 3, assunto: 'Água da rede' },
    { evento: 'E08', etapa: 5, assunto: 'Aporte comunitário' },
    { evento: 'E14', etapa: 6, assunto: 'Continuidade' },
  ];

  for (const checkpoint of checkpoints) {
    await page.goto(`/?v=2.0&evento=${checkpoint.evento}`, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, obterEtapaPorNumero(checkpoint.etapa));
    await page.evaluate(() => document.fonts.ready);

    const cartao = page.getByRole('region', { name: checkpoint.assunto, exact: true });
    const painel = page.locator('.assuntos-regiao');
    expect(await painel.evaluate((el) => el.scrollTop), `${checkpoint.evento}: painel deve iniciar no topo`).toBe(0);

    await conferirConteudoInteiroNaAreaVisivel(
      cartao.getByRole('heading', { name: checkpoint.assunto, exact: true }),
      `${checkpoint.evento}: cabeçalho do primeiro assunto`,
    );
    if (checkpoint.assunto === 'Água da rede') {
      await conferirConteudoInteiroNaAreaVisivel(
        cartao.getByText(/^Ficha técnica:/),
        `${checkpoint.evento}: linha Ficha técnica`,
      );
      const estadosBlocos = cartao.locator('.bloco-agua .selo-estado');
      await expect(estadosBlocos).toHaveCount(2);
      for (let i = 0; i < 2; i += 1) {
        await conferirConteudoInteiroNaAreaVisivel(
          estadosBlocos.nth(i),
          `${checkpoint.evento}: estado do bloco de água ${i + 1}`,
        );
      }
    } else {
      await conferirConteudoInteiroNaAreaVisivel(
        cartao.locator('.selo-estado').first(),
        `${checkpoint.evento}: estado atual do primeiro assunto`,
      );
    }
    await conferirSemRolagemDoDocumento(page, `${checkpoint.evento}: estados na primeira vista`);
  }
});

test('acessibilidade axe sem violação séria ou crítica e sem rolagem do documento nas oito etapas (API-JORNADA §Princípios, §Etapas, §Visual e acessibilidade, v2.3; API-ECONOMIA Parte B; ACCESSIBILITY; stack §13.2)', async ({
  page,
}) => {
  const oitoEtapas: readonly {
    readonly url: string;
    readonly etapa: DefinicaoEtapa;
    readonly numeroEvento: number | null;
  }[] = [
    { url: '/?v=2.0&tela=inicio', etapa: obterEtapaPorNumero(1), numeroEvento: null },
    { url: '/?v=2.0&evento=E00', etapa: obterEtapaPorNumero(2), numeroEvento: 1 },
    { url: '/?v=2.0&evento=E02', etapa: obterEtapaPorNumero(3), numeroEvento: 3 },
    { url: '/?v=2.0&evento=E06', etapa: obterEtapaPorNumero(4), numeroEvento: 7 },
    { url: '/?v=2.0&evento=E13', etapa: obterEtapaPorNumero(5), numeroEvento: 14 },
    { url: '/?v=2.0&evento=E14', etapa: obterEtapaPorNumero(6), numeroEvento: 16 },
    { url: '/?v=2.0&tela=conta', etapa: obterEtapaPorNumero(7), numeroEvento: null },
    { url: '/?v=2.0&tela=conclusao', etapa: obterEtapaPorNumero(8), numeroEvento: null },
  ];

  for (const item of oitoEtapas) {
    await page.goto(item.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, item.etapa);
    await conferirProgressoAtivo(page, item.etapa);
    if (item.numeroEvento !== null) {
      await esperarPosicaoEvento(page, item.numeroEvento);
    }

    const resultado = await new AxeBuilder({ page }).analyze();
    expect(
      resultado.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      `violações axe sérias/críticas na etapa ${item.etapa.numero} (${item.url})`,
    ).toEqual([]);

    await conferirSemRolagemDoDocumento(page, `axe etapa ${item.etapa.numero} (${item.url})`);
  }
});

test('Complemento v2.2 e RF-03 — retrato maior e fala integral da analista nos 19 passos, com leitura alcançável; alt, pose, carga, srcset, sizes e proporção preservados, sem pose futura no DOM (API-JORNADA §Complemento v2.2, v2.3; RF-03 §Critérios)', async ({
  page,
}) => {
  expect(PASSOS_JORNADA).toHaveLength(19);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });

  for (const passo of PASSOS_JORNADA) {
    await esperarTituloEtapa(page, passo.etapa);
    if (passo.numeroEvento !== null) {
      await esperarPosicaoEvento(page, passo.numeroEvento);
    }
    await conferirFalaDaAnalista(page, passo.fala, passo.id);

    const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
    await expect(guia).toBeVisible();

    // Só uma imagem de retrato renderizada por passo e nenhuma pose de passo posterior no DOM
    await expect(
      guia.locator('img'),
      `seção Analista da Pactum deve renderizar exatamente um img em ${passo.id}`,
    ).toHaveCount(1);
    await expect(
      page.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true }),
      `só um retrato acessível da analista pode existir no DOM em ${passo.id}`,
    ).toHaveCount(1);
    await expect(
      page.locator('[data-pose]'),
      `nenhuma pose de passo posterior pode existir no DOM em ${passo.id}`,
    ).toHaveCount(1);

    const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
    await expect(retrato).toBeVisible();
    expect(
      await retrato.evaluate((el) => el.tagName),
      `retrato em ${passo.id} deve ser elemento img`,
    ).toBe('IMG');
    await expect(retrato).toHaveAttribute('alt', NOME_ACESSIVEL_RETRATO);
    await expect(retrato).toHaveAttribute('data-pose', passo.pose);
    await expect(retrato).not.toHaveAttribute('title');
    await expect(retrato).not.toHaveAttribute('role');

    const infoImagem = await esperarRetratoCarregado(retrato, `${passo.id} (${passo.pose})`);
    expect(
      infoImagem.naturalWidth,
      `naturalWidth do retrato deve ser maior que zero em ${passo.id}`,
    ).toBeGreaterThan(0);

    const srcset = await retrato.getAttribute('srcset');
    expect(srcset, `retrato em ${passo.id} deve declarar srcset`).toBeTruthy();
    const entradasSrcset = extrairEntradasSrcset(srcset ?? '');
    expect(
      entradasSrcset.some((entrada) => entrada.descritor === '512w'),
      `srcset do retrato em ${passo.id} deve conter descritor 512w (atual: "${String(srcset)}")`,
    ).toBe(true);
    expect(
      entradasSrcset.some((entrada) => entrada.descritor === '1024w'),
      `srcset do retrato em ${passo.id} deve conter descritor 1024w (atual: "${String(srcset)}")`,
    ).toBe(true);

    const sizes = await retrato.getAttribute('sizes');
    expect(
      (sizes ?? '').trim().length,
      `retrato em ${passo.id} deve declarar atributo sizes presente`,
    ).toBeGreaterThan(0);

    const widthAttr = (await retrato.getAttribute('width'))?.trim() ?? '';
    const heightAttr = (await retrato.getAttribute('height'))?.trim() ?? '';
    expect(
      widthAttr,
      `retrato em ${passo.id} deve declarar atributo width explícito e positivo (atual: "${widthAttr}")`,
    ).toMatch(/^[1-9]\d*$/);
    expect(
      heightAttr,
      `retrato em ${passo.id} deve declarar atributo height explícito e positivo (atual: "${heightAttr}")`,
    ).toMatch(/^[1-9]\d*$/);
    expect(
      Number(widthAttr),
      `atributos width (${widthAttr}) e height (${heightAttr}) do retrato em ${passo.id} devem ser iguais`,
    ).toBe(Number(heightAttr));

    const rectRetrato = await obterRetanguloViewport(retrato, `retrato em ${passo.id}`);
    expect(Math.round(rectRetrato.width), `RF-03: largura do retrato identificável em ${passo.id}`).toBeGreaterThanOrEqual(96);
    expect(Math.round(rectRetrato.height), `RF-03: altura do retrato identificável em ${passo.id}`).toBeGreaterThanOrEqual(96);
    expect(
      Math.abs(rectRetrato.width - rectRetrato.height),
      `retrato em ${passo.id} deve ter proporção 1:1 com tolerância de 1 px (atual: ${rectRetrato.width} × ${rectRetrato.height})`,
    ).toBeLessThanOrEqual(1);

    // A guia sobreposta precisa caber inclusive nas falas longas e não encobrir
    // os pontos de exploração do passo, independentemente da sua posição no cartão.
    await conferirGuiaSobrepostaSemBloquearPontos(page, `${passo.id}: sobreposição íntegra`);
    await conferirConteudoInteiroNaAreaVisivel(guia, `${passo.id}: região da guia`);
    const fala = guia.locator('.guia-fala');
    const conteudo = guia.locator('.guia-conteudo');
    const rectFala = await obterRetanguloViewport(conteudo, `${passo.id}: área de leitura`);
    expect(rectFala.left, `${passo.id}: referência horizontal deixa a fala à direita do retrato`).toBeGreaterThanOrEqual(rectRetrato.right);
    await expect(fala, `${passo.id}: fala canônica integral, inclusive trecho fora da dobra do balão`).toHaveText(passo.fala);
    await expect.poll(() => conteudo.evaluate((el) => ({
      semCorteHorizontal: el.scrollWidth <= el.clientWidth + 1,
      rolavel: el.scrollHeight > el.clientHeight + 1,
      tabulavel: el.getAttribute('tabindex') === '0',
      noInicio: el.scrollTop <= 1,
    }))).toMatchObject({ semCorteHorizontal: true, noInicio: true });
    const medidasFala = await conteudo.evaluate((el) => ({
      rolavel: el.scrollHeight > el.clientHeight + 1,
      tabulavel: el.getAttribute('tabindex') === '0',
    }));
    expect(medidasFala.tabulavel, `${passo.id}: fala entra no Tab somente quando precisa de rolagem`).toBe(medidasFala.rolavel);
    if (!medidasFala.rolavel) {
      await conferirConteudoInteiroNaAreaVisivel(fala, `${passo.id}: fala sem excesso deve caber inteira`);
    }
    await conferirConteudoInteiroNaAreaVisivel(retrato, `${passo.id}: retrato`);

    if (passo.id === 'inicio') {
      await botaoComecar.click();
    } else if (passo.id === 'conta') {
      await botaoIrConclusao.click();
    } else if (passo.id !== 'conclusao') {
      await botaoAvancar.click();
    }
  }
});

test('Complemento v2.2 — imagem do retrato da analista vem da mesma origem da página e não cria requisição a outra origem nos 19 passos (API-JORNADA §Complemento v2.2, v2.3; API-ECONOMIA Parte B)', async ({
  page,
  baseURL,
}) => {
  if (!baseURL) {
    throw new Error('URL base ausente no contexto do teste');
  }
  const origemPagina = new URL(baseURL).origin;
  const requisicoesOutraOrigem: string[] = [];

  page.on('request', (req) => {
    const urlReq = req.url();
    if (urlReq.startsWith('data:') || urlReq.startsWith('blob:')) {
      return;
    }
    if (new URL(urlReq).origin !== origemPagina) {
      requisicoesOutraOrigem.push(urlReq);
    }
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });
  const botaoIrConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });

  for (const passo of PASSOS_JORNADA) {
    await esperarTituloEtapa(page, passo.etapa);
    if (passo.numeroEvento !== null) {
      await esperarPosicaoEvento(page, passo.numeroEvento);
    }
    await conferirFalaDaAnalista(page, passo.fala, passo.id);

    const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
    const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
    await expect(retrato).toHaveAttribute('data-pose', passo.pose);

    const infoImagem = await esperarRetratoCarregado(retrato, `${passo.id} (${passo.pose})`);
    expect(
      infoImagem.currentSrc.length,
      `currentSrc do retrato não pode ser vazio em ${passo.id}`,
    ).toBeGreaterThan(0);
    expect(
      new URL(infoImagem.currentSrc).origin,
      `currentSrc do retrato em ${passo.id} deve ter a mesma origem da página`,
    ).toBe(origemPagina);

    const srcset = await retrato.getAttribute('srcset');
    expect(srcset, `srcset ausente no retrato em ${passo.id}`).toBeTruthy();
    const entradasSrcset = extrairEntradasSrcset(srcset ?? '');
    expect(
      entradasSrcset.length,
      `srcset do retrato em ${passo.id} deve conter as candidatas 512w e 1024w`,
    ).toBeGreaterThanOrEqual(2);
    for (const entrada of entradasSrcset) {
      expect(
        new URL(entrada.url, page.url()).origin,
        `URL "${entrada.url}" do srcset em ${passo.id} deve pertencer à mesma origem da página`,
      ).toBe(origemPagina);
    }

    if (passo.id === 'inicio') {
      await botaoComecar.click();
    } else if (passo.id === 'conta') {
      await botaoIrConclusao.click();
    } else if (passo.id !== 'conclusao') {
      await botaoAvancar.click();
    }
  }

  expect(
    requisicoesOutraOrigem,
    'o retrato não pode criar nenhuma requisição a outra origem',
  ).toEqual([]);
});

test('Complemento v2.2 — diálogo do D01 fecha ao sair da etapa 1 pelo histórico e não reabre sozinho ao voltar pelo histórico ou por Home (API-JORNADA §Complemento v2.2)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&tela=inicio', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  const botaoAcordo = page.getByRole('button', { name: 'Ler o acordo', exact: true });
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const dialogo = page.getByRole('dialog');

  // 1. Cria histórico navegando da etapa 1 para E00 com Começar caso e voltando à etapa 1 com page.goBack()
  await botaoComecar.click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  await page.goBack();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  // 2. Abre o diálogo com Ler o acordo e confere que está visível
  await botaoAcordo.click();
  await expect(dialogo).toBeVisible();

  // 3. Com o diálogo aberto, sai da etapa 1 pelo histórico do navegador (page.goForward())
  await page.goForward();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await expect(
    dialogo,
    'diálogo do D01 deve fechar ao sair da etapa 1 pelo histórico do navegador',
  ).toBeHidden();

  // 4. Volta à etapa 1 pelo histórico (page.goBack()) e confere que o diálogo não reabre sozinho
  await page.goBack();
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
  await expect(
    dialogo,
    'diálogo do D01 não pode reabrir sozinho ao voltar à etapa 1 pelo histórico do navegador',
  ).toBeHidden();

  // Só abre de novo com novo clique em Ler o acordo
  await botaoAcordo.click();
  await expect(dialogo).toBeVisible();

  // 5. Repete a saída pelo histórico com o diálogo aberto e volta à etapa 1 com a tecla Home
  await page.goForward();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await expect(
    dialogo,
    'diálogo do D01 deve fechar ao sair novamente da etapa 1 pelo histórico do navegador',
  ).toBeHidden();

  await page.keyboard.press('Home');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
  await expect(
    dialogo,
    'diálogo do D01 não pode reabrir sozinho ao voltar à etapa 1 com a tecla Home',
  ).toBeHidden();

  // Só abre de novo com novo clique em Ler o acordo
  await botaoAcordo.click();
  await expect(dialogo).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
});

test('Complemento v2.2 — parâmetro foco na URL é ignorado sem aviso em ?v=2.0&foco=agua, ?v=2.0&foco=invalido e ?v=2.0&evento=E05&foco=invalido (API-JORNADA §Complemento v2.2)', async ({
  page,
}) => {
  // ?v=2.0&foco=agua abre a etapa 1 sem aviso
  await page.goto('/?v=2.0&foco=agua', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await conferirFalaDaAnalista(page, obterFalaEsperada('inicio'), '?v=2.0&foco=agua');
  await conferirSemAvisoDeUrl(page, '/?v=2.0&foco=agua');

  // ?v=2.0&foco=invalido abre a etapa 1 sem aviso
  await page.goto('/?v=2.0&foco=invalido', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await conferirProgressoAtivo(page, obterEtapaPorNumero(1));
  await conferirFalaDaAnalista(page, obterFalaEsperada('inicio'), '?v=2.0&foco=invalido');
  await conferirSemAvisoDeUrl(page, '/?v=2.0&foco=invalido');

  // ?v=2.0&evento=E05&foco=invalido abre o passo E05 sem aviso
  const passoE05 = PASSOS_JORNADA.find((p) => p.id === 'E05');
  if (!passoE05 || passoE05.numeroEvento === null) {
    throw new Error('Passo E05 não encontrado na definição da jornada');
  }

  await page.goto('/?v=2.0&evento=E05&foco=invalido', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, passoE05.etapa);
  await conferirProgressoAtivo(page, passoE05.etapa);
  await conferirFalaDaAnalista(page, passoE05.fala, '?v=2.0&evento=E05&foco=invalido');
  await conferirAcontecimentoDoEvento(page, obterEstadoEsperado('E05'), passoE05.numeroEvento);
  await conferirCartoesDaEtapa(page, passoE05);
  await conferirSemAvisoDeUrl(page, '/?v=2.0&evento=E05&foco=invalido');
});

test('Complemento v2.2 — palco omite o rótulo de destaque UM-01 ou Acordo nas etapas 1, 6, 7 e 8 e exibe nas etapas 2 a 5 (API-JORNADA §Complemento v2.2, v2.3; API-ECONOMIA Parte B)', async ({
  page,
}) => {
  const etapasPalco: readonly {
    readonly url: string;
    readonly etapa: DefinicaoEtapa;
    readonly rotuloEsperado: 'UM-01' | 'Acordo' | null;
  }[] = [
    { url: '/?v=2.0&tela=inicio', etapa: obterEtapaPorNumero(1), rotuloEsperado: null },
    { url: '/?v=2.0&evento=E00', etapa: obterEtapaPorNumero(2), rotuloEsperado: 'UM-01' },
    { url: '/?v=2.0&evento=E01', etapa: obterEtapaPorNumero(3), rotuloEsperado: 'UM-01' },
    { url: '/?v=2.0&evento=E05', etapa: obterEtapaPorNumero(4), rotuloEsperado: 'UM-01' },
    { url: '/?v=2.0&evento=E08', etapa: obterEtapaPorNumero(5), rotuloEsperado: 'Acordo' },
    { url: '/?v=2.0&evento=E14', etapa: obterEtapaPorNumero(6), rotuloEsperado: null },
    { url: '/?v=2.0&tela=conta', etapa: obterEtapaPorNumero(7), rotuloEsperado: null },
    { url: '/?v=2.0&tela=conclusao', etapa: obterEtapaPorNumero(8), rotuloEsperado: null },
  ];

  for (const item of etapasPalco) {
    await page.goto(item.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, item.etapa);

    const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
    await expect(palco).toBeVisible();
    const textoPalco = await lerTextoVisivelNormalizado(palco);

    if (item.rotuloEsperado === null) {
      await expect(
        palco.getByText(/\bUM-01\b/),
        `rótulo "UM-01" não deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toHaveCount(0);
      await expect(
        palco.getByText(/\bAcordo\b/),
        `rótulo "Acordo" não deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toHaveCount(0);
      expect(
        textoPalco,
        `texto do palco na etapa ${item.etapa.numero} não deve conter "UM-01"`,
      ).not.toMatch(/\bUM-01\b/);
      expect(
        textoPalco,
        `texto do palco na etapa ${item.etapa.numero} não deve conter "Acordo"`,
      ).not.toMatch(/\bAcordo\b/);
    } else if (item.rotuloEsperado === 'UM-01') {
      await expect(
        palco.getByText('UM-01', { exact: false }),
        `rótulo "UM-01" deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toBeVisible();
      await expect(
        palco.getByText(/\bAcordo\b/),
        `rótulo "Acordo" não deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toHaveCount(0);
    } else {
      await expect(
        palco.getByText('Acordo', { exact: false }),
        `rótulo "Acordo" deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toBeVisible();
      await expect(
        palco.getByText(/\bUM-01\b/),
        `rótulo "UM-01" não deve aparecer no palco na etapa ${item.etapa.numero}`,
      ).toHaveCount(0);
    }
  }
});

test('Complemento v2.2 — composição com cabeçalho terminando antes do progresso (tolerância de 1 px) e controles da etapa com alvo mínimo de 44 × 44 px (API-JORNADA §Complemento v2.2; ACCESSIBILITY §Alvos e dispositivos de toque)', async ({
  page,
}) => {
  const verificacoesEtapas: readonly {
    readonly url: string;
    readonly etapa: DefinicaoEtapa;
    readonly numeroEvento: number | null;
    readonly controles: readonly string[];
  }[] = [
    {
      url: '/?v=2.0&tela=inicio',
      etapa: obterEtapaPorNumero(1),
      numeroEvento: null,
      controles: ['Começar caso', 'Ler o acordo'],
    },
    {
      url: '/?v=2.0&evento=E00',
      etapa: obterEtapaPorNumero(2),
      numeroEvento: 1,
      controles: ['Avançar história', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&evento=E01',
      etapa: obterEtapaPorNumero(3),
      numeroEvento: 2,
      controles: ['Avançar história', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&evento=E05',
      etapa: obterEtapaPorNumero(4),
      numeroEvento: 6,
      controles: ['Avançar história', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&evento=E08',
      etapa: obterEtapaPorNumero(5),
      numeroEvento: 9,
      controles: ['Avançar história', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&evento=E14',
      etapa: obterEtapaPorNumero(6),
      numeroEvento: 16,
      controles: ['Avançar história', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&tela=conta',
      etapa: obterEtapaPorNumero(7),
      numeroEvento: null,
      controles: ['Ir para a conclusão', 'Voltar', 'Reiniciar caso'],
    },
    {
      url: '/?v=2.0&tela=conclusao',
      etapa: obterEtapaPorNumero(8),
      numeroEvento: null,
      controles: ['Reiniciar caso'],
    },
  ];

  for (const item of verificacoesEtapas) {
    await page.goto(item.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarTituloEtapa(page, item.etapa);
    if (item.numeroEvento !== null) {
      await esperarPosicaoEvento(page, item.numeroEvento);
    }

    const cabecalho = page.getByRole('banner');
    const progresso = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });

    const rectCabecalho = await obterRetanguloViewport(cabecalho, `cabeçalho em ${item.url}`);
    const rectProgresso = await obterRetanguloViewport(progresso, `progresso em ${item.url}`);

    expect(
      rectCabecalho.bottom,
      `${item.url}: cabeçalho (bottom=${rectCabecalho.bottom}) deve terminar antes do início do progresso (top=${rectProgresso.top}) com tolerância de 1 px`,
    ).toBeLessThanOrEqual(rectProgresso.top + 1);

    for (const nomeControle of item.controles) {
      const botao = page.getByRole('button', { name: nomeControle, exact: true });
      const rectBotao = await obterRetanguloViewport(
        botao,
        `botão "${nomeControle}" em ${item.url}`,
      );
      expect(
        rectBotao.width,
        `${item.url}: botão "${nomeControle}" deve ter largura de pelo menos 44 px (atual: ${rectBotao.width})`,
      ).toBeGreaterThanOrEqual(44);
      expect(
        rectBotao.height,
        `${item.url}: botão "${nomeControle}" deve ter altura de pelo menos 44 px (atual: ${rectBotao.height})`,
      ).toBeGreaterThanOrEqual(44);
    }
  }
});

test('Complemento v2.2 — com prefers-reduced-motion, a troca de passo não deixa animação ativa no retrato (API-JORNADA §Complemento v2.2; MOTION §Redução de movimento)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);

  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  // Passo inicial (boas_vindas)
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));
  await expect(retrato).toHaveAttribute('data-pose', obterPoseEsperada('inicio'));
  await esperarRetratoCarregado(retrato, 'inicio com movimento reduzido');
  await conferirRetratoSemAnimacaoAtiva(guia, retrato, 'inicio');

  // Sequência de trocas de passo com mudança efetiva de pose (boas_vindas → sem_dados → analisando → atencao → apresentando)
  const transicoes: readonly {
    readonly evento: string;
    readonly numeroEvento: number;
    readonly etapa: DefinicaoEtapa;
    readonly pose: PoseAnalista;
    readonly usarComecar: boolean;
  }[] = [
    {
      evento: 'E00',
      numeroEvento: 1,
      etapa: obterEtapaPorNumero(2),
      pose: obterPoseEsperada('E00'),
      usarComecar: true,
    },
    {
      evento: 'E01',
      numeroEvento: 2,
      etapa: obterEtapaPorNumero(3),
      pose: obterPoseEsperada('E01'),
      usarComecar: false,
    },
    {
      evento: 'E02',
      numeroEvento: 3,
      etapa: obterEtapaPorNumero(3),
      pose: obterPoseEsperada('E02'),
      usarComecar: false,
    },
    {
      evento: 'E03',
      numeroEvento: 4,
      etapa: obterEtapaPorNumero(3),
      pose: obterPoseEsperada('E03'),
      usarComecar: false,
    },
  ];

  for (const transicao of transicoes) {
    if (transicao.usarComecar) {
      await botaoComecar.click();
    } else {
      await botaoAvancar.click();
    }

    await expect(retrato).toHaveAttribute('data-pose', transicao.pose);
    await conferirRetratoSemAnimacaoAtiva(guia, retrato, `${transicao.evento} (${transicao.pose})`);
    await esperarTituloEtapa(page, transicao.etapa);
    await esperarPosicaoEvento(page, transicao.numeroEvento);
  }
});

interface MedicaoRolagem {
  readonly scrollHeight: number;
  readonly clientHeight: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
  readonly excede: boolean;
  readonly tabindex: string | null;
}

type PosicaoFocoRelativa = 'antes' | 'proprio' | 'dentro' | 'depois' | 'fora';

async function temFocoVisivelJornada(alvo: Locator): Promise<boolean> {
  return alvo.evaluate((el) => {
    const estilo = getComputedStyle(el);
    const temOutline =
      estilo.outlineStyle !== 'none' && Number.parseFloat(estilo.outlineWidth) > 0;
    const temSombra = estilo.boxShadow !== 'none';
    return temOutline || temSombra;
  });
}

async function medirConteinerRolavelJornada(alvo: Locator): Promise<MedicaoRolagem> {
  return alvo.evaluate((el) => {
    const excedeVertical = el.scrollHeight - el.clientHeight > 1;
    const excedeHorizontal = el.scrollWidth - el.clientWidth > 1;
    return {
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      excede: excedeVertical || excedeHorizontal,
      tabindex: el.getAttribute('tabindex'),
    };
  });
}

async function escolherConteinerRolavelJornada(
  candidatos: Locator,
  contexto: string,
): Promise<Locator> {
  await expect
    .poll(async () => candidatos.count(), {
      message: `${contexto}: contêiner rolável deve existir`,
    })
    .toBeGreaterThanOrEqual(1);

  const total = await candidatos.count();
  if (total === 1) {
    const unico = candidatos.first();
    await expect(unico, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();
    return unico;
  }

  for (let i = 0; i < total; i += 1) {
    const candidato = candidatos.nth(i);
    const permiteRolagem = await candidato.evaluate((el) => {
      const estilo = getComputedStyle(el);
      return (
        estilo.overflowY === 'auto' ||
        estilo.overflowY === 'scroll' ||
        estilo.overflowY === 'overlay' ||
        estilo.overflowX === 'auto' ||
        estilo.overflowX === 'scroll' ||
        estilo.overflowX === 'overlay'
      );
    });
    if (permiteRolagem) {
      await expect(candidato, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();
      return candidato;
    }
  }

  const primeiro = candidatos.first();
  await expect(primeiro, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();
  return primeiro;
}

async function lerPosicaoFocoRelativaJornada(conteiner: Locator): Promise<PosicaoFocoRelativa> {
  return conteiner.evaluate((el): PosicaoFocoRelativa => {
    const ativo = document.activeElement;
    if (!ativo || ativo === document.body || ativo === document.documentElement) {
      return 'fora';
    }
    if (ativo === el) {
      return 'proprio';
    }
    if (el.contains(ativo)) {
      return 'dentro';
    }
    const rel = el.compareDocumentPosition(ativo);
    if ((rel & Node.DOCUMENT_POSITION_PRECEDING) !== 0) {
      return 'antes';
    }
    if ((rel & Node.DOCUMENT_POSITION_FOLLOWING) !== 0) {
      return 'depois';
    }
    return 'fora';
  });
}

async function posicionarFocoNoInicioDaPaginaJornada(page: Page): Promise<void> {
  await page.evaluate(() => {
    const linkPular = [...document.querySelectorAll('a')].find((a) =>
      (a.textContent ?? '').includes('Pular para o conteúdo'),
    );
    if (linkPular instanceof HTMLElement) {
      linkPular.focus();
      return;
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
}

async function conferirRegiaoRolavelA1NaPaginaJornada(
  page: Page,
  conteiner: Locator,
  contexto: string,
): Promise<boolean> {
  await expect(conteiner, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();

  await expect
    .poll(
      async () => {
        const m = await medirConteinerRolavelJornada(conteiner);
        return {
          scrollHeight: m.scrollHeight,
          clientHeight: m.clientHeight,
          scrollWidth: m.scrollWidth,
          clientWidth: m.clientWidth,
          excede: m.excede,
          tabindex: m.tabindex,
          valido: m.excede ? m.tabindex === '0' : m.tabindex === null,
        };
      },
      {
        message: `${contexto}: tabindex deve ser "0" somente quando o conteúdo exceder a área visível (> 1 px)`,
      },
    )
    .toMatchObject({ valido: true });

  const medicao = await medirConteinerRolavelJornada(conteiner);
  await posicionarFocoNoInicioDaPaginaJornada(page);

  let viuAntes = (await lerPosicaoFocoRelativaJornada(conteiner)) === 'antes';

  if (!medicao.excede) {
    await expect(
      conteiner,
      `${contexto}: contêiner sem excesso não pode ter atributo tabindex`,
    ).not.toHaveAttribute('tabindex');

    let atravessouDireto = false;
    for (let passo = 0; passo < 60; passo += 1) {
      await page.keyboard.press('Tab');
      await expect
        .poll(async () => lerPosicaoFocoRelativaJornada(conteiner), {
          message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
        })
        .not.toBe('fora');

      const pos = await lerPosicaoFocoRelativaJornada(conteiner);
      expect(
        pos,
        `${contexto}: contêiner sem excesso não pode receber foco por Tab (passo #${passo + 1})`,
      ).not.toBe('proprio');

      if (pos === 'antes') {
        viuAntes = true;
      } else if (pos === 'dentro' || pos === 'depois') {
        expect(
          viuAntes,
          `${contexto}: deve existir controle focável anterior ao contêiner na sequência de Tab`,
        ).toBe(true);
        atravessouDireto = true;
        break;
      }
    }

    expect(
      atravessouDireto,
      `${contexto}: sequência de Tab deve passar do controle anterior ao seguinte sem parar no contêiner`,
    ).toBe(true);

    return false;
  }

  await expect(
    conteiner,
    `${contexto}: contêiner com excesso deve ter tabindex="0"`,
  ).toHaveAttribute('tabindex', '0');

  let alcancouPorTab = false;
  for (let passo = 0; passo < 60; passo += 1) {
    await page.keyboard.press('Tab');
    await expect
      .poll(async () => lerPosicaoFocoRelativaJornada(conteiner), {
        message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
      })
      .not.toBe('fora');

    const pos = await lerPosicaoFocoRelativaJornada(conteiner);
    if (pos === 'proprio') {
      alcancouPorTab = true;
      break;
    }
    if (pos === 'dentro' || pos === 'depois') {
      break;
    }
  }

  expect(
    alcancouPorTab,
    `${contexto}: contêiner com excesso deve receber foco por Tab`,
  ).toBe(true);

  await expect
    .poll(async () => temFocoVisivelJornada(conteiner), {
      message: `${contexto}: contêiner com excesso deve exibir foco visível quando alcançado por Tab`,
    })
    .toBe(true);

  return true;
}

async function conferirRegiaoRolavelA1NoDialogoJornada(
  page: Page,
  dialogo: Locator,
  conteiner: Locator,
  contexto: string,
): Promise<boolean> {
  await expect(dialogo, `${contexto}: diálogo deve estar visível`).toBeVisible();
  await expect(conteiner, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();

  await expect
    .poll(
      async () => {
        const m = await medirConteinerRolavelJornada(conteiner);
        return {
          scrollHeight: m.scrollHeight,
          clientHeight: m.clientHeight,
          scrollWidth: m.scrollWidth,
          clientWidth: m.clientWidth,
          excede: m.excede,
          tabindex: m.tabindex,
          valido: m.excede ? m.tabindex === '0' : m.tabindex === null,
        };
      },
      {
        message: `${contexto}: tabindex deve ser "0" somente quando o conteúdo exceder a área visível (> 1 px)`,
      },
    )
    .toMatchObject({ valido: true });

  const medicao = await medirConteinerRolavelJornada(conteiner);

  await expect
    .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
      message: `${contexto}: foco deve estar contido no diálogo`,
    })
    .toBe(true);

  if (!medicao.excede) {
    await expect(
      conteiner,
      `${contexto}: contêiner sem excesso não pode ter atributo tabindex`,
    ).not.toHaveAttribute('tabindex');

    const totalFocaveisDialogo = await dialogo.evaluate(
      (el) =>
        el.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ).length,
    );
    const passosTab = Math.max(6, totalFocaveisDialogo + 3);

    for (let passo = 0; passo < passosTab; passo += 1) {
      await page.keyboard.press('Tab');
      await expect
        .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
          message: `${contexto}: foco deve permanecer dentro do diálogo após Tab #${passo + 1}`,
        })
        .toBe(true);

      const parouNoConteiner = await conteiner.evaluate((el) => el === document.activeElement);
      expect(
        parouNoConteiner,
        `${contexto}: contêiner sem excesso não pode receber foco por Tab (passo #${passo + 1})`,
      ).toBe(false);
    }

    return false;
  }

  await expect(
    conteiner,
    `${contexto}: contêiner com excesso deve ter tabindex="0"`,
  ).toHaveAttribute('tabindex', '0');

  let alcancouPorTab = false;
  for (let passo = 0; passo < 25; passo += 1) {
    await page.keyboard.press('Tab');
    await expect
      .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
        message: `${contexto}: foco deve permanecer dentro do diálogo após Tab #${passo + 1}`,
      })
      .toBe(true);

    if (await conteiner.evaluate((el) => el === document.activeElement)) {
      alcancouPorTab = true;
      break;
    }
  }

  expect(
    alcancouPorTab,
    `${contexto}: contêiner com excesso deve ser alcançável por Tab dentro do diálogo`,
  ).toBe(true);

  await expect
    .poll(async () => temFocoVisivelJornada(conteiner), {
      message: `${contexto}: contêiner com excesso deve exibir foco visível quando alcançado por Tab`,
    })
    .toBe(true);

  return true;
}

test('ACABAMENTO-01 A1 e RF-01 — regiões roláveis só entram no Tab quando há excesso; pista de continuação acompanha o excesso de assuntos sem interceptar interação, inclusive ao trocar de passo e redimensionar (ACABAMENTO-01 §A1; RF-01 §Critérios; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const viewportInicial = page.viewportSize();
  if (!viewportInicial) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloInicial = `${viewportInicial.width}×${viewportInicial.height}`;
  const estadosDaPista = new Set<boolean>();

  const conferirPainelEPista = async (painel: Locator, contexto: string): Promise<void> => {
    const excede = await conferirRegiaoRolavelA1NaPaginaJornada(page, painel, contexto);
    estadosDaPista.add(excede);
    const pista = page.locator('.coluna-narrativa > .indicador-rolagem');
    await expect(pista, `${contexto}: painel deve ter uma pista de continuação`).toHaveCount(1);
    await expect(pista).toHaveAttribute('aria-hidden', 'true');
    await expect(pista).toHaveAttribute('focusable', 'false');
    await expect(pista).not.toHaveAttribute('tabindex');
    if (!excede) {
      await expect(pista, `${contexto}: sem conteúdo excedente a pista deve ficar oculta`).toBeHidden();
      return;
    }

    await expect(pista, `${contexto}: conteúdo excedente deve ter pista visível`).toBeVisible();
    await expect(pista, `${contexto}: pista não pode ser recortada`).toBeInViewport({ ratio: 1 });
    const hitNaPista = await pista.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const alvo = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return alvo !== null && (alvo === el || el.contains(alvo));
    });
    expect(hitNaPista, `${contexto}: pista decorativa não pode interceptar o ponteiro`).toBe(false);
    const rectPista = await obterRetanguloViewport(pista, 'pista de continuação');
    const rectPainel = await obterRetanguloViewport(painel, 'painel de leitura');
    expect(
      rectPista.right <= rectPainel.left + 1 || rectPista.left >= rectPainel.right - 1 ||
        rectPista.bottom <= rectPainel.top + 1 || rectPista.top >= rectPainel.bottom - 1,
      `${contexto}: pista deve ficar fora da área de conteúdo e do foco rolável`,
    ).toBe(true);
  };

  // 1. Etapa 1 (Início): .assuntos-regiao e "Metadados do documento" no diálogo do D01
  await page.goto('/?v=2.0&tela=inicio', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  const assuntosInicio = page.locator('.assuntos-regiao');
  await expect(assuntosInicio).toHaveCount(1);
  await conferirPainelEPista(
    assuntosInicio,
    `Início .assuntos-regiao em ${rotuloInicial}`,
  );

  await page.getByRole('button', { name: 'Ler o acordo', exact: true }).click();
  const dialogoD01 = page.getByRole('dialog');
  await expect(dialogoD01).toBeVisible();

  const candidatosMetadados = dialogoD01
    .getByRole('region', { name: 'Metadados do documento', exact: true })
    .or(dialogoD01.getByRole('group', { name: 'Metadados do documento', exact: true }))
    .or(dialogoD01.locator('[aria-label="Metadados do documento"]'));
  const metadadosD01 = await escolherConteinerRolavelJornada(
    candidatosMetadados,
    `diálogo D01 Metadados do documento em ${rotuloInicial}`,
  );
  await conferirRegiaoRolavelA1NoDialogoJornada(
    page,
    dialogoD01,
    metadadosD01,
    `diálogo D01 Metadados do documento em ${rotuloInicial}`,
  );

  await page.keyboard.press('Escape');
  await expect(dialogoD01).toBeHidden();

  // 2. Troca de passo Início -> E00 -> E01 e medição de .assuntos-regiao
  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const assuntosE00 = page.locator('.assuntos-regiao');
  await expect(assuntosE00).toHaveCount(1);
  await conferirPainelEPista(
    assuntosE00,
    `E00 .assuntos-regiao em ${rotuloInicial}`,
  );

  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);

  const assuntosE01 = page.locator('.assuntos-regiao');
  await expect(assuntosE01).toHaveCount(1);
  await conferirPainelEPista(
    assuntosE01,
    `E01 .assuntos-regiao em ${rotuloInicial}`,
  );

  // 3. Redimensionamento em E01 para 1920 × 1080 (reavaliação ao redimensionar)
  if (viewportInicial.width !== 1920 || viewportInicial.height !== 1080) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await conferirPainelEPista(
      assuntosE01,
      'E01 .assuntos-regiao após redimensionar para 1920×1080',
    );
  }

  // 4. Etapa 8 (Conclusão, quatro cartões de assuntos) em 1280 × 720
  await page.goto('/?v=2.0&tela=conclusao', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));

  const viewportAtualConclusao = page.viewportSize();
  if (
    !viewportAtualConclusao ||
    viewportAtualConclusao.width !== 1280 ||
    viewportAtualConclusao.height !== 720
  ) {
    await page.setViewportSize({ width: 1280, height: 720 });
  }
  const assuntosConclusao = page.locator('.assuntos-regiao');
  await expect(assuntosConclusao).toHaveCount(1);
  await conferirPainelEPista(
    assuntosConclusao,
    'Conclusão .assuntos-regiao em 1280×720',
  );
  expect(estadosDaPista.has(false), 'percurso deve conferir painel sem excesso e pista oculta').toBe(true);
  expect(estadosDaPista.has(true), 'percurso deve conferir painel com excesso e pista visível').toBe(true);
});
