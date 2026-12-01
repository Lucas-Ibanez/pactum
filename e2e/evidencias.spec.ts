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

type NumeroEtapa = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface EntradaManifesto {
  readonly document_id: string;
  readonly title: string;
  readonly issuer: string;
  readonly available_at: string;
  readonly path: string;
  readonly sha256: string;
  readonly synthetic: boolean;
}

interface EventoCanonico {
  readonly event_id: string;
  readonly recorded_at: string;
  readonly actor: string;
  readonly action: string;
  readonly documents: readonly string[];
  readonly synthetic: boolean;
}

interface EstadoEsperado {
  readonly through_event: string;
  readonly as_of: string;
  readonly available_documents: readonly string[];
}

interface DefinicaoEtapa {
  readonly numero: NumeroEtapa;
  readonly nome: string;
  readonly titulo: string;
  readonly eventos: readonly string[];
}

interface PassoEvento {
  readonly numeroEvento: number;
  readonly evento: EventoCanonico;
  readonly estado: EstadoEsperado;
  readonly etapa: DefinicaoEtapa;
  readonly documentosPasso: readonly EntradaManifesto[];
  readonly documentosIndisponiveis: readonly EntradaManifesto[];
}

interface TrechosDocumento {
  readonly primeiroParagrafo: string;
  readonly ultimaLinha: string;
  readonly linhasCorpo: readonly string[];
}

interface RetanguloViewport {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

interface RegistroRede {
  readonly url: string;
  readonly tipo: string;
  readonly corpo: string;
}

const NOME_SECAO_EVIDENCIAS = 'Evidências deste passo';
const ROTULO_FECHAR_DOCUMENTO = 'Fechar documento';
const SELO_DOCUMENTO_SINTETICO = 'Documento sintético';
const VERSAO_CENARIO = '2.0';

const manifesto: readonly EntradaManifesto[] = JSON.parse(
  readFileSync(resolve('dados/canonico/documentos_manifesto.json'), 'utf8'),
) as EntradaManifesto[];

const eventosCanonicos: readonly EventoCanonico[] = JSON.parse(
  readFileSync(resolve('dados/canonico/eventos.json'), 'utf8'),
) as EventoCanonico[];

const estadosEsperados: readonly EstadoEsperado[] = JSON.parse(
  readFileSync(resolve('dados/canonico/estados_esperados.json'), 'utf8'),
) as EstadoEsperado[];

const TOTAL_EVENTOS = eventosCanonicos.length;

const manifestoPorId: ReadonlyMap<string, EntradaManifesto> = new Map(
  manifesto.map((entrada) => [entrada.document_id, entrada]),
);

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
    nome: 'Conclusão',
    titulo: 'O que a Pactum entrega',
    eventos: [],
  },
];

// Correspondência aceita para o valor de "Emissor" no cabeçalho do visor,
// compatível tanto com o código `issuer` do manifesto quanto com o nome legível do ator no cenário.
const PADRAO_VALOR_EMISSOR: Readonly<Record<string, RegExp>> = {
  owner: /^(?:owner|.*(?:campus horizonte|propriet[aá]ri[oa])).*$/i,
  municipality: /^(?:municipality|.*(?:vale horizonte|munic[ií]pio|fiscal)).*$/i,
  expert: /^(?:expert|.*(?:verifica [aá]gua|especialista)).*$/i,
  supplier: /^(?:supplier|.*(?:savh|abastecimento|prestadora|fornecedor)).*$/i,
  bank: /^(?:bank|.*banco).*$/i,
  pacto: /^(?:pacto|.*pactum|.*pacto).*$/i,
  foundation: /^(?:foundation|.*funda[cç][aã]o).*$/i,
  operator: /^(?:operator|.*(?:horizonte opera[cç][oõ]es|operador)).*$/i,
};

const formatadorInstanteNy = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/New_York',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function normalizarEspacos(texto: string): string {
  return texto.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function decodificarEscapesUnicode(texto: string): string {
  return texto.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
    String.fromCodePoint(Number.parseInt(hex, 16)),
  );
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

function obterManifesto(idDocumento: string): EntradaManifesto {
  const encontrado = manifestoPorId.get(idDocumento);
  if (!encontrado) {
    throw new Error(`Documento ausente no manifesto: ${idDocumento}`);
  }
  return encontrado;
}

function nomeBotaoAbrir(doc: EntradaManifesto): string {
  return `Abrir ${doc.document_id} — ${doc.title}`;
}

function tituloDialogoDocumento(doc: EntradaManifesto): string {
  return `${doc.document_id} — ${doc.title}`;
}

function extrairTrechosCanonicos(doc: EntradaManifesto): TrechosDocumento {
  const caminhoArquivo = resolve('dados/canonico', doc.path);
  const bruto = readFileSync(caminhoArquivo, 'utf8');
  const linhas = bruto.replace(/\r\n/g, '\n').split('\n');

  const indiceBaseMonetaria = linhas.findIndex((linha) => linha.includes('Base monetária:'));
  let linhasAposCabecalho: readonly string[];

  if (indiceBaseMonetaria !== -1) {
    linhasAposCabecalho = linhas
      .slice(indiceBaseMonetaria + 1)
      .map((linha) => normalizarEspacos(linha))
      .filter((linha) => linha.length > 0);
  } else {
    linhasAposCabecalho = linhas
      .filter((linha) => {
        const limpa = normalizarEspacos(linha);
        return limpa.length > 0 && !limpa.startsWith('#') && !limpa.startsWith('**');
      })
      .map((linha) => normalizarEspacos(linha));
  }

  const primeiroParagrafo = linhasAposCabecalho[0];
  const ultimaLinha = linhasAposCabecalho[linhasAposCabecalho.length - 1];
  if (!primeiroParagrafo || !ultimaLinha) {
    throw new Error(`Não foi possível extrair corpo canônico de ${doc.document_id} (${doc.path})`);
  }

  return {
    primeiroParagrafo,
    ultimaLinha,
    linhasCorpo: linhasAposCabecalho,
  };
}

const trechosPorId: ReadonlyMap<string, TrechosDocumento> = new Map(
  manifesto.map((entrada) => [entrada.document_id, extrairTrechosCanonicos(entrada)]),
);

function obterTrechos(idDocumento: string): TrechosDocumento {
  const encontrado = trechosPorId.get(idDocumento);
  if (!encontrado) {
    throw new Error(`Trechos canônicos ausentes para ${idDocumento}`);
  }
  return encontrado;
}

const PASSOS_EVENTOS: readonly PassoEvento[] = eventosCanonicos.map((evento, indice) => {
  const estado = estadosEsperados.find((item) => item.through_event === evento.event_id);
  if (!estado) {
    throw new Error(`Estado esperado ausente para ${evento.event_id}`);
  }
  const disponiveis = new Set(estado.available_documents);
  const documentosPasso = evento.documents
    .filter((idDoc) => disponiveis.has(idDoc))
    .map((idDoc) => obterManifesto(idDoc));
  const documentosIndisponiveis = manifesto.filter((doc) => !disponiveis.has(doc.document_id));

  return {
    numeroEvento: indice + 1,
    evento,
    estado,
    etapa: etapaDoEvento(evento.event_id),
    documentosPasso,
    documentosIndisponiveis,
  };
});

function obterPassoEvento(idEvento: string): PassoEvento {
  const encontrado = PASSOS_EVENTOS.find((passo) => passo.evento.event_id === idEvento);
  if (!encontrado) {
    throw new Error(`Passo de evento não encontrado: ${idEvento}`);
  }
  return encontrado;
}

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

async function obterSecaoEvidencias(page: Page, contexto: string): Promise<Locator> {
  const regioes = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS });
  await expect
    .poll(async () => regioes.count(), {
      message: `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve existir`,
    })
    .toBeGreaterThanOrEqual(1);

  const secao = regioes.first();
  await expect(secao, `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve estar visível`).toBeVisible();
  expect(
    await secao.evaluate((el) => el.tagName),
    `${contexto}: "${NOME_SECAO_EVIDENCIAS}" deve ser elemento section`,
  ).toBe('SECTION');
  return secao;
}

async function conferirSemRolagemDoDocumento(page: Page, contexto: string): Promise<void> {
  const medidas = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollY: window.scrollY,
    scrollX: window.scrollX,
  }));
  expect(
    Math.abs(medidas.scrollHeight - medidas.innerHeight),
    `${contexto}: scrollHeight (${medidas.scrollHeight}) deve igualar innerHeight (${medidas.innerHeight}) com tolerância de 1 px`,
  ).toBeLessThanOrEqual(1);
  expect(
    medidas.scrollWidth,
    `${contexto}: scrollWidth (${medidas.scrollWidth}) não pode exceder innerWidth (${medidas.innerWidth})`,
  ).toBeLessThanOrEqual(medidas.innerWidth);
  expect(medidas.scrollY, `${contexto}: página não pode rolar verticalmente`).toBe(0);
  expect(medidas.scrollX, `${contexto}: página não pode rolar horizontalmente`).toBe(0);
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

async function temFocoVisivel(alvo: Locator): Promise<boolean> {
  return alvo.evaluate((el) => {
    const estilo = getComputedStyle(el);
    const temOutline =
      estilo.outlineStyle !== 'none' && Number.parseFloat(estilo.outlineWidth) > 0;
    const temSombra = estilo.boxShadow !== 'none';
    return temOutline || temSombra;
  });
}

async function focarElementoPorTab(
  page: Page,
  alvo: Locator,
  maxPassos: number,
  descricao: string,
  exigirPressionamentoTab = false,
): Promise<void> {
  let encontrou = false;
  for (let i = 0; i < maxPassos; i += 1) {
    if (
      (!exigirPressionamentoTab || i > 0) &&
      (await alvo.evaluate((el) => el === document.activeElement))
    ) {
      encontrou = true;
      break;
    }
    await page.keyboard.press('Tab');
  }
  expect(encontrou, `${descricao} deve ser alcançável via teclado (Tab)`).toBe(true);
  await expect(alvo).toBeFocused();
}

async function conferirMovimentoZerado(controle: Locator, rotulo: string): Promise<void> {
  await expect(controle, `${rotulo} deve estar visível`).toBeVisible();
  const duracoes = await controle.evaluate((el) => {
    const estilo = getComputedStyle(el);
    return {
      transicao: estilo.transitionDuration,
      animacao: estilo.animationDuration,
    };
  });
  const transicaoZerada = duracoes.transicao
    .split(',')
    .every((parte) => Number.parseFloat(parte.trim()) === 0);
  const animacaoZerada = duracoes.animacao
    .split(',')
    .every((parte) => Number.parseFloat(parte.trim()) === 0);

  expect(
    transicaoZerada,
    `transitionDuration de ${rotulo} deve ser 0 (atual: ${duracoes.transicao})`,
  ).toBe(true);
  expect(
    animacaoZerada,
    `animationDuration de ${rotulo} deve ser 0 (atual: ${duracoes.animacao})`,
  ).toBe(true);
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
    const nomesAtributos = ['aria-label', 'alt', 'title', 'aria-valuetext', 'aria-description'];
    const seletorAtributos = nomesAtributos.map((attr) => `[${attr}]`).join(',');
    const atributos = [...document.querySelectorAll(seletorAtributos)]
      .map((el) => nomesAtributos.map((attr) => el.getAttribute(attr) ?? '').join(' '))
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

function conferirCabecalhoEmissor(textoDialogo: string, doc: EntradaManifesto, contexto: string): void {
  const padraoEsperado = PADRAO_VALOR_EMISSOR[doc.issuer];
  if (!padraoEsperado) {
    throw new Error(`Emissor não mapeado no teste: ${doc.issuer} (${doc.document_id})`);
  }

  const padraoCaptura = new RegExp(
    `Emissor:?\\s+(?!fict[ií]cio)(.+?)(?=\\s+Dispon[ií]vel desde\\b|\\s+Vers[aã]o do cen[aá]rio\\b|\\s+${escaparRegex(SELO_DOCUMENTO_SINTETICO)}\\b|\\s+CEN[ÁA]RIO SINT[ÉE]TICO\\b|\\s+${escaparRegex(doc.document_id)}\\s+—|$)`,
    'i',
  );
  const captura = textoDialogo.match(padraoCaptura);
  expect(
    captura,
    `${contexto}: cabeçalho do visor deve exibir "Emissor" com o emissor de ${doc.document_id}`,
  ).not.toBeNull();

  const valorEmissor = captura?.[1]?.trim() ?? '';
  expect(
    valorEmissor,
    `${contexto}: valor de Emissor ("${valorEmissor}") deve corresponder a "${doc.issuer}" (${doc.document_id})`,
  ).toMatch(padraoEsperado);
}

async function abrirEConferirVisorDocumento(
  page: Page,
  secaoEvidencias: Locator,
  doc: EntradaManifesto,
  contexto: string,
): Promise<{ readonly dialogo: Locator; readonly botaoAbrir: Locator }> {
  const botaoAbrir = secaoEvidencias.getByRole('button', {
    name: nomeBotaoAbrir(doc),
    exact: true,
  });
  await botaoAbrir.scrollIntoViewIfNeeded();
  await expect(botaoAbrir, `${contexto}: botão "${nomeBotaoAbrir(doc)}" deve estar visível`).toBeVisible();
  await botaoAbrir.click();

  const tituloEsperado = tituloDialogoDocumento(doc);
  const dialogo = page.getByRole('dialog', { name: tituloEsperado, exact: true });
  await expect(
    dialogo,
    `${contexto}: diálogo modal deve abrir com título acessível "${tituloEsperado}"`,
  ).toBeVisible();

  await expect(
    dialogo.getByRole('heading', { name: tituloEsperado, exact: true }).first(),
    `${contexto}: título visível "${tituloEsperado}" deve aparecer no diálogo`,
  ).toBeVisible();

  const trechos = obterTrechos(doc.document_id);

  // Aguarda carregamento sob demanda do módulo do documento
  await expect
    .poll(async () => lerTextoVisivelNormalizado(dialogo), {
      message: `${contexto}: corpo de ${doc.document_id} deve carregar o primeiro parágrafo canônico`,
    })
    .toContain(trechos.primeiroParagrafo);

  await expect(
    dialogo.getByRole('alert'),
    `${contexto}: não pode haver erro de carregamento no visor de ${doc.document_id}`,
  ).toHaveCount(0);

  const textoDialogo = await lerTextoVisivelNormalizado(dialogo);
  const instanteDisponivel = formatarInstanteNy(doc.available_at);
  const sha12 = doc.sha256.slice(0, 12);

  conferirCabecalhoEmissor(textoDialogo, doc, contexto);

  expect(
    textoDialogo,
    `${contexto}: cabeçalho deve conter "Disponível desde" com "${instanteDisponivel}"`,
  ).toMatch(new RegExp(`Disponível desde:?\\s+${escaparRegex(instanteDisponivel)}`));

  expect(
    textoDialogo,
    `${contexto}: cabeçalho deve conter "Versão do cenário" com "${VERSAO_CENARIO} · ${sha12}"`,
  ).toMatch(
    new RegExp(
      `Versão do cenário:?\\s+${escaparRegex(VERSAO_CENARIO)}\\s*·\\s*${escaparRegex(sha12)}`,
    ),
  );

  await expect(
    dialogo.getByText(SELO_DOCUMENTO_SINTETICO, { exact: false }),
    `${contexto}: selo "${SELO_DOCUMENTO_SINTETICO}" deve estar visível no visor`,
  ).toBeVisible();

  expect(
    textoDialogo,
    `${contexto}: corpo deve conter a última linha do .md canônico de ${doc.document_id}`,
  ).toContain(trechos.ultimaLinha);

  for (const linhaCorpo of trechos.linhasCorpo) {
    expect(
      textoDialogo,
      `${contexto}: corpo de ${doc.document_id} deve preservar integralmente a linha canônica`,
    ).toContain(linhaCorpo);
  }

  // Regras seguras de renderização Markdown (API-EVIDENCIAS §Visor: sem imagens nem links ativos)
  await expect(
    dialogo.locator('img'),
    `${contexto}: corpo renderizado de ${doc.document_id} não deve conter imagens`,
  ).toHaveCount(0);
  await expect(
    dialogo.getByRole('link'),
    `${contexto}: corpo renderizado de ${doc.document_id} não deve conter links clicáveis`,
  ).toHaveCount(0);

  if (doc.document_id === 'D07') {
    expect(
      textoDialogo,
      `${contexto}: D07 deve apresentar o registro SIM-UM01-20351115`,
    ).toContain('SIM-UM01-20351115');
    expect(textoDialogo, `${contexto}: D07 deve conter 580 m3`).toContain('580 m3');
  }

  return { dialogo, botaoAbrir };
}

function instalarMonitorDeRede(page: Page): () => Promise<readonly RegistroRede[]> {
  const promessas: Promise<RegistroRede | null>[] = [];

  page.on('request', (req) => {
    const url = req.url();
    const tipo = req.resourceType();
    if (
      url.startsWith('data:') ||
      url.startsWith('blob:') ||
      tipo === 'image' ||
      tipo === 'font' ||
      tipo === 'stylesheet'
    ) {
      return;
    }

    const leitura = (async (): Promise<RegistroRede | null> => {
      try {
        const res = await req.response();
        if (!res) {
          return null;
        }
        const contentType = (res.headers()['content-type'] ?? '').toLowerCase();
        if (
          !contentType.includes('javascript') &&
          !contentType.includes('ecmascript') &&
          !contentType.includes('text/') &&
          !contentType.includes('json')
        ) {
          return null;
        }
        const corpoBruto = await res.text();
        return {
          url,
          tipo,
          corpo: normalizarEspacos(decodificarEscapesUnicode(corpoBruto)),
        };
      } catch {
        return null;
      }
    })();

    promessas.push(leitura);
  });

  return async (): Promise<readonly RegistroRede[]> => {
    const resolvidas = await Promise.all(promessas);
    return resolvidas.filter((item): item is RegistroRede => item !== null);
  };
}

function conferirNenhumDocumentoIndisponivelNaRede(
  respostas: readonly RegistroRede[],
  documentosIndisponiveis: readonly EntradaManifesto[],
  contexto: string,
): void {
  for (const doc of documentosIndisponiveis) {
    const trechos = obterTrechos(doc.document_id);
    for (const reg of respostas) {
      expect(
        reg.corpo,
        `${contexto}: requisição ${reg.url} (${reg.tipo}) não pode carregar o módulo de ${doc.document_id} antes do passo`,
      ).not.toContain(trechos.primeiroParagrafo);
    }
  }
}

test('seção Evidências deste passo lista exatamente os documentos de cada evento (E00 a E14) na ordem canônica e não existe nas etapas 1 e 7 (API-EVIDENCIAS §Evidências do passo; API-JORNADA §Etapas; roteiro §4.2)', async ({
  page,
}) => {
  expect(TOTAL_EVENTOS).toBe(16);
  expect(manifesto).toHaveLength(23);

  await page.goto('/');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // Etapa 1: sem seção "Evidências deste passo", mantém "Ler o acordo"
  await expect(
    page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }),
    'etapa 1 não deve exibir a seção "Evidências deste passo"',
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /^Abrir D\d/ }),
    'etapa 1 não deve exibir botões de evidências do passo',
  ).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ler o acordo', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const passo of PASSOS_EVENTOS) {
    const contexto = `passo ${passo.evento.event_id} (etapa ${passo.etapa.numero})`;
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);

    const secao = await obterSecaoEvidencias(page, contexto);
    const botoes = secao.getByRole('button');

    const quantidadeEsperada = passo.evento.event_id === 'E00' ? 8 : 1;
    expect(passo.documentosPasso).toHaveLength(quantidadeEsperada);
    await expect(
      botoes,
      `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve listar exatamente ${quantidadeEsperada} botão(ões)`,
    ).toHaveCount(passo.documentosPasso.length);

    const itensLista = secao.getByRole('listitem');
    const usarListItems = (await itensLista.count()) === passo.documentosPasso.length;

    for (const [indice, doc] of passo.documentosPasso.entries()) {
      const botao = botoes.nth(indice);
      await expect(
        botao,
        `${contexto}: botão na posição ${indice} deve ter nome acessível "${nomeBotaoAbrir(doc)}"`,
      ).toHaveAccessibleName(nomeBotaoAbrir(doc));

      const containerItem = usarListItems ? itensLista.nth(indice) : botao;
      const textoItem = await lerTextoVisivelNormalizado(containerItem);
      const instanteEsperado = formatarInstanteNy(doc.available_at);

      expect(
        textoItem,
        `${contexto}: item ${indice} deve mostrar a referência "${doc.document_id}"`,
      ).toContain(doc.document_id);
      expect(
        textoItem,
        `${contexto}: item ${indice} deve mostrar o título intacto do manifesto "${doc.title}"`,
      ).toContain(doc.title);
      expect(
        textoItem,
        `${contexto}: item ${indice} deve mostrar "Disponível desde ${instanteEsperado}"`,
      ).toContain(`Disponível desde ${instanteEsperado}`);
    }

    await botaoAvancar.click();
  }

  // Etapa 7 (Conclusão): sem seção "Evidências deste passo"
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  await expect(
    page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }),
    'etapa 7 não deve exibir a seção "Evidências deste passo"',
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /^Abrir D\d/ }),
    'etapa 7 não deve exibir botões de evidências do passo',
  ).toHaveCount(0);
});

test('abrir cada um dos 23 documentos de E00 a E14 exibe cabeçalho completo (título, Emissor, Disponível desde, Versão do cenário 2.0 · sha12, selo Documento sintético) e texto integral do .md canônico, incluindo D07 com SIM-UM01-20351115 (API-EVIDENCIAS §Visor, §Vazamento e integridade; roteiro §4.2; stack §8.5)', async ({
  page,
}) => {
  const documentosVerificados = new Set<string>();

  await page.goto('/?v=2.0&evento=E00');
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const passo of PASSOS_EVENTOS) {
    const contextoPasso = `passo ${passo.evento.event_id}`;
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);

    const urlAntes = new URL(page.url()).search;
    const secao = await obterSecaoEvidencias(page, contextoPasso);

    for (const doc of passo.documentosPasso) {
      const contextoDoc = `${contextoPasso} / ${doc.document_id}`;
      const { dialogo } = await abrirEConferirVisorDocumento(page, secao, doc, contextoDoc);

      const botaoFechar = dialogo.getByRole('button', {
        name: ROTULO_FECHAR_DOCUMENTO,
        exact: true,
      });
      await expect(
        botaoFechar,
        `${contextoDoc}: botão "${ROTULO_FECHAR_DOCUMENTO}" deve estar visível`,
      ).toBeVisible();
      await botaoFechar.click();
      await expect(dialogo, `${contextoDoc}: diálogo deve fechar após clicar em "${ROTULO_FECHAR_DOCUMENTO}"`).toBeHidden();

      // Abrir e fechar o visor não pode alterar o estado do caso
      expect(new URL(page.url()).search, `${contextoDoc}: URL não deve mudar ao abrir/fechar visor`).toBe(
        urlAntes,
      );
      await esperarPosicaoEvento(page, passo.numeroEvento);

      documentosVerificados.add(doc.document_id);
    }

    if (passo.evento.event_id !== 'E14') {
      await botaoAvancar.click();
    }
  }

  expect(
    documentosVerificados.size,
    'todos os 23 documentos do manifesto devem ser abertos e conferidos de E00 a E14',
  ).toBe(manifesto.length);
});

test('Fechar documento e Escape fecham o visor com contenção e retorno de foco ao acionador; troca de passo pelo histórico fecha o visor sem reabrir ao voltar (API-EVIDENCIAS §Visor, §Acessibilidade e visual; API-JORNADA §Navegação, URL e teclado; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const secaoE00 = await obterSecaoEvidencias(page, 'E00');
  const docD01 = obterManifesto('D01');
  const docD05 = obterManifesto('D05');
  const docD07 = obterManifesto('D07');

  // 1. Fechar pelo botão "Fechar documento" devolve foco ao botão que abriu (D01)
  const { dialogo: dialogoD01, botaoAbrir: botaoD01 } = await abrirEConferirVisorDocumento(
    page,
    secaoE00,
    docD01,
    'E00 / D01 fechamento por botão',
  );
  await expect
    .poll(async () => dialogoD01.evaluate((el) => el.contains(document.activeElement)), {
      message: 'foco inicial deve estar contido dentro do diálogo de D01',
    })
    .toBe(true);

  await dialogoD01.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD01).toBeHidden();
  await expect(
    botaoD01,
    'foco deve retornar ao botão de D01 após fechar por "Fechar documento"',
  ).toBeFocused();

  // 2. Abrir por teclado, conferir contenção de foco por Tab e fechar por Escape devolvendo foco (D05)
  const botaoD05 = secaoE00.getByRole('button', { name: nomeBotaoAbrir(docD05), exact: true });
  await botaoD05.scrollIntoViewIfNeeded();
  await focarElementoPorTab(page, botaoD05, 80, `botão ${nomeBotaoAbrir(docD05)}`);
  expect(
    await temFocoVisivel(botaoD05),
    `botão "${nomeBotaoAbrir(docD05)}" deve ter foco visível ao navegar por teclado`,
  ).toBe(true);

  await page.keyboard.press('Enter');
  const dialogoD05 = page.getByRole('dialog', { name: tituloDialogoDocumento(docD05), exact: true });
  await expect(dialogoD05).toBeVisible();
  await expect
    .poll(async () => lerTextoVisivelNormalizado(dialogoD05))
    .toContain(obterTrechos('D05').primeiroParagrafo);

  for (let passoTab = 0; passoTab < 5; passoTab += 1) {
    await page.keyboard.press('Tab');
    expect(
      await dialogoD05.evaluate((el) => el.contains(document.activeElement)),
      `foco deve permanecer contido dentro do diálogo após Tab #${passoTab + 1}`,
    ).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialogoD05).toBeHidden();
  await expect(
    botaoD05,
    'foco deve retornar ao botão de D05 após fechar por Escape',
  ).toBeFocused();

  // 3. Troca de passo pelo histórico do navegador com o visor aberto fecha e não reabre ao voltar
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  const secaoE01 = await obterSecaoEvidencias(page, 'E01');
  const { dialogo: dialogoD07, botaoAbrir: botaoD07 } = await abrirEConferirVisorDocumento(
    page,
    secaoE01,
    docD07,
    'E01 / D07 fechamento por Escape',
  );

  // Confere Escape em E01 antes do teste de histórico
  await page.keyboard.press('Escape');
  await expect(dialogoD07).toBeHidden();
  await expect(botaoD07).toBeFocused();

  // Reabre D07 e volta no histórico do navegador (E01 → E00)
  await botaoD07.click();
  await expect(dialogoD07).toBeVisible();

  await page.goBack();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await expect(
    page.getByRole('dialog'),
    'visor de D07 deve fechar ao voltar de passo pelo histórico do navegador',
  ).toBeHidden();

  // Avança de volta para E01 pelo histórico e confere que não reabre sozinho
  await page.goForward();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');
  await expect(
    page.getByRole('dialog'),
    'visor de D07 não pode reabrir sozinho ao retornar a E01 pelo histórico do navegador',
  ).toBeHidden();

  // Só reabre com novo clique
  await botaoD07.click();
  await expect(dialogoD07).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogoD07).toBeHidden();

  // Caminho inverso: abre D05 em E00 e avança para E01 por goForward
  await page.goBack();
  await esperarPosicaoEvento(page, 1);
  const secaoE00Novamente = await obterSecaoEvidencias(page, 'E00 após goBack');
  await secaoE00Novamente.getByRole('button', { name: nomeBotaoAbrir(docD05), exact: true }).click();
  await expect(dialogoD05).toBeVisible();

  await page.goForward();
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');
  await expect(
    page.getByRole('dialog'),
    'visor de D05 deve fechar ao avançar de passo pelo histórico do navegador',
  ).toBeHidden();

  await page.goBack();
  await esperarPosicaoEvento(page, 1);
  await expect(
    page.getByRole('dialog'),
    'visor de D05 não pode reabrir sozinho ao voltar a E00 pelo histórico do navegador',
  ).toBeHidden();
});

test('com o visor aberto, ArrowRight (e ArrowLeft/Home) não navega na jornada; ao fechar, o teclado volta a navegar (API-EVIDENCIAS §Visor; API-JORNADA §Navegação, URL e teclado; stack §8.2)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&evento=E01');
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);

  const secaoE01 = await obterSecaoEvidencias(page, 'E01');
  const docD07 = obterManifesto('D07');
  const { dialogo, botaoAbrir } = await abrirEConferirVisorDocumento(
    page,
    secaoE01,
    docD07,
    'E01 / D07 teclado bloqueado',
  );

  for (const tecla of ['ArrowRight', 'ArrowLeft', 'Home'] as const) {
    await page.keyboard.press(tecla);
    await expect(dialogo, `tecla ${tecla} não deve fechar o visor`).toBeVisible();
    expect(
      new URL(page.url()).search,
      `tecla ${tecla} com o visor aberto não pode alterar o passo da jornada`,
    ).toBe('?v=2.0&evento=E01');
    await esperarPosicaoEvento(page, 2);
  }

  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(botaoAbrir).toBeFocused();
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  // Após fechar o visor, ArrowRight volta a avançar normalmente para E02
  await page.keyboard.press('ArrowRight');
  await esperarPosicaoEvento(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');
});

test('vazamento temporal no DOM, atributos, região viva e rede: nenhum documento fora de available_documents aparece ou tem seu módulo requisitado antes do passo (API-EVIDENCIAS §Vazamento e integridade; roteiro §4.2, §20.1 item 2; stack §6.3)', async ({
  page,
}) => {
  const coletarRespostasRede = instalarMonitorDeRede(page);

  await page.goto('/');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // Na etapa 1 (Início), nenhum documento além de D01 pode vazar no DOM ou na rede
  const indisponiveisInicio = manifesto.filter((doc) => doc.document_id !== 'D01');
  const superficiesInicio = await coletarSuperficiesDeTexto(page);
  for (const doc of indisponiveisInicio) {
    const regexId = new RegExp(`\\b${escaparRegex(doc.document_id)}\\b`);
    expect(superficiesInicio.corpoTexto, `etapa 1 não pode vazar referência ${doc.document_id} no DOM`).not.toMatch(regexId);
    expect(superficiesInicio.corpoTexto, `etapa 1 não pode vazar título de ${doc.document_id} no DOM`).not.toContain(doc.title);
    expect(superficiesInicio.atributos, `etapa 1 não pode vazar referência ${doc.document_id} em atributos`).not.toMatch(regexId);
    expect(superficiesInicio.atributos, `etapa 1 não pode vazar título de ${doc.document_id} em atributos`).not.toContain(doc.title);
    expect(superficiesInicio.regiaoViva, `etapa 1 não pode vazar ${doc.document_id} na região viva`).not.toMatch(regexId);
  }
  conferirNenhumDocumentoIndisponivelNaRede(
    await coletarRespostasRede(),
    indisponiveisInicio,
    'etapa 1 (Início)',
  );

  await page.getByRole('button', { name: 'Começar caso', exact: true }).click();
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const passo of PASSOS_EVENTOS) {
    const contexto = `passo ${passo.evento.event_id}`;
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);
    await obterSecaoEvidencias(page, contexto);

    const superficies = await coletarSuperficiesDeTexto(page);

    for (const doc of passo.documentosIndisponiveis) {
      const regexId = new RegExp(`\\b${escaparRegex(doc.document_id)}\\b`);
      const tituloNormalizado = normalizarEspacos(doc.title);

      await expect(
        page.getByRole('button', { name: nomeBotaoAbrir(doc), exact: true }),
        `${contexto}: botão de documento indisponível ${doc.document_id} não pode existir`,
      ).toHaveCount(0);

      expect(
        superficies.corpoTexto,
        `${contexto}: referência ${doc.document_id} não pode vazar no DOM`,
      ).not.toMatch(regexId);
      expect(
        superficies.corpoVisivel,
        `${contexto}: referência ${doc.document_id} não pode vazar no texto visível`,
      ).not.toMatch(regexId);
      expect(
        superficies.atributos,
        `${contexto}: referência ${doc.document_id} não pode vazar em atributos`,
      ).not.toMatch(regexId);
      expect(
        superficies.regiaoViva,
        `${contexto}: referência ${doc.document_id} não pode vazar na região viva`,
      ).not.toMatch(regexId);

      expect(
        superficies.corpoTexto,
        `${contexto}: título "${tituloNormalizado}" (${doc.document_id}) não pode vazar no DOM`,
      ).not.toContain(tituloNormalizado);
      expect(
        superficies.corpoVisivel,
        `${contexto}: título "${tituloNormalizado}" (${doc.document_id}) não pode vazar no texto visível`,
      ).not.toContain(tituloNormalizado);
      expect(
        superficies.atributos,
        `${contexto}: título "${tituloNormalizado}" (${doc.document_id}) não pode vazar em atributos`,
      ).not.toContain(tituloNormalizado);
      expect(
        superficies.regiaoViva,
        `${contexto}: título "${tituloNormalizado}" (${doc.document_id}) não pode vazar na região viva`,
      ).not.toContain(tituloNormalizado);
    }

    // Conferência de rede: nenhum módulo de documento indisponível foi requisitado até este passo
    conferirNenhumDocumentoIndisponivelNaRede(
      await coletarRespostasRede(),
      passo.documentosIndisponiveis,
      contexto,
    );

    if (passo.evento.event_id !== 'E14') {
      await botaoAvancar.click();
    }
  }
});

test('carregamento sob demanda na rede: abrir documento em E00 ou E01 requisita apenas o módulo solicitado e nunca documento futuro (API-EVIDENCIAS §Visor, §Vazamento e integridade; stack §6.3, §8.6)', async ({
  page,
}) => {
  const coletarRespostasRede = instalarMonitorDeRede(page);

  const passoE00 = obterPassoEvento('E00');
  const passoE01 = obterPassoEvento('E01');
  const docD05 = obterManifesto('D05');
  const docD07 = obterManifesto('D07');

  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, passoE00.etapa);
  await esperarPosicaoEvento(page, passoE00.numeroEvento);

  const secaoE00 = await obterSecaoEvidencias(page, 'E00 rede sob demanda');

  // Antes de abrir qualquer documento em E00, nenhum documento indisponível foi carregado
  conferirNenhumDocumentoIndisponivelNaRede(
    await coletarRespostasRede(),
    passoE00.documentosIndisponiveis,
    'E00 antes de abrir visor',
  );

  // Abrir D05 em E00 carrega D05 sem requisitar nenhum documento de E01..E14
  const { dialogo: dialogoD05 } = await abrirEConferirVisorDocumento(
    page,
    secaoE00,
    docD05,
    'E00 / D05 sob demanda',
  );
  const respostasAposD05 = await coletarRespostasRede();
  expect(
    respostasAposD05.some((reg) => reg.corpo.includes(obterTrechos('D05').primeiroParagrafo)),
    'abrir D05 em E00 deve carregar o módulo de D05 pela rede',
  ).toBe(true);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAposD05,
    passoE00.documentosIndisponiveis,
    'E00 após abrir D05',
  );
  await dialogoD05.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD05).toBeHidden();

  // Avança para E01 e abre D07: carrega D07 sob demanda e ainda não requisita E02..E14
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, passoE01.etapa);
  await esperarPosicaoEvento(page, passoE01.numeroEvento);

  const secaoE01 = await obterSecaoEvidencias(page, 'E01 rede sob demanda');
  const { dialogo: dialogoD07 } = await abrirEConferirVisorDocumento(
    page,
    secaoE01,
    docD07,
    'E01 / D07 sob demanda',
  );
  const respostasAposD07 = await coletarRespostasRede();
  expect(
    respostasAposD07.some((reg) => reg.corpo.includes(obterTrechos('D07').primeiroParagrafo)),
    'abrir D07 em E01 deve carregar o módulo de D07 pela rede',
  ).toBe(true);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAposD07,
    passoE01.documentosIndisponiveis,
    'E01 após abrir D07',
  );
  await dialogoD07.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD07).toBeHidden();
});

test('sem rolagem do documento em 1280×720, 1440×900 e 1920×1080 em E00 com os oito documentos visíveis (API-EVIDENCIAS §Evidências do passo; API-JORNADA §Princípios, §Visual e acessibilidade; roteiro §4.2)', async ({
  page,
}) => {
  const viewports: readonly { readonly width: number; readonly height: number }[] = [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ];

  const passoE00 = obterPassoEvento('E00');
  const ultimoDocE00 = passoE00.documentosPasso[passoE00.documentosPasso.length - 1];
  if (!ultimoDocE00) {
    throw new Error('Lista de documentos de E00 está vazia');
  }

  for (const viewport of viewports) {
    const rotuloViewport = `${viewport.width}×${viewport.height}`;
    await page.setViewportSize(viewport);
    await page.goto('/?v=2.0&evento=E00');
    await esperarTituloEtapa(page, passoE00.etapa);
    await esperarPosicaoEvento(page, passoE00.numeroEvento);

    const secao = await obterSecaoEvidencias(page, `E00 em ${rotuloViewport}`);
    await expect(secao.getByRole('button')).toHaveCount(8);

    const rectSecao = await obterRetanguloViewport(
      secao,
      `seção "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
    );
    expect(rectSecao.width, `seção deve ter largura positiva em ${rotuloViewport}`).toBeGreaterThan(0);
    expect(rectSecao.height, `seção deve ter altura positiva em ${rotuloViewport}`).toBeGreaterThan(0);
    expect(
      rectSecao.top,
      `seção não pode ficar acima do viewport em ${rotuloViewport}`,
    ).toBeGreaterThanOrEqual(-1);
    expect(
      rectSecao.bottom,
      `seção deve caber dentro do viewport em ${rotuloViewport}`,
    ).toBeLessThanOrEqual(viewport.height + 1);

    await conferirSemRolagemDoDocumento(page, `E00 inicial em ${rotuloViewport}`);

    // Alcançar o oitavo documento (rolando internamente se necessário) mantém o documento sem rolagem
    const botaoUltimo = secao.getByRole('button', {
      name: nomeBotaoAbrir(ultimoDocE00),
      exact: true,
    });
    await botaoUltimo.scrollIntoViewIfNeeded();
    await expect(botaoUltimo).toBeVisible();
    await conferirSemRolagemDoDocumento(
      page,
      `E00 após alcançar ${ultimoDocE00.document_id} em ${rotuloViewport}`,
    );
  }
});

test('axe sem violação séria ou crítica com o visor aberto em E00 e E13 e respeito a prefers-reduced-motion (API-EVIDENCIAS §Acessibilidade e visual; ACCESSIBILITY; stack §8.5, §8.6, §13.2)', async ({
  page,
}) => {
  const conferencias: readonly {
    readonly eventoId: string;
    readonly documentoId: string;
    readonly numeroEvento: number;
    readonly etapa: DefinicaoEtapa;
  }[] = [
    {
      eventoId: 'E00',
      documentoId: 'D05',
      numeroEvento: 1,
      etapa: obterEtapaPorNumero(2),
    },
    {
      eventoId: 'E13',
      documentoId: 'D16',
      numeroEvento: 14,
      etapa: obterEtapaPorNumero(5),
    },
  ];

  for (const item of conferencias) {
    const contexto = `axe ${item.eventoId} / ${item.documentoId}`;
    await page.goto(`/?v=2.0&evento=${item.eventoId}`);
    await esperarTituloEtapa(page, item.etapa);
    await esperarPosicaoEvento(page, item.numeroEvento);

    const secao = await obterSecaoEvidencias(page, contexto);
    const doc = obterManifesto(item.documentoId);
    const { dialogo } = await abrirEConferirVisorDocumento(page, secao, doc, contexto);

    const resultado = await new AxeBuilder({ page }).analyze();
    expect(
      resultado.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      `${contexto}: violações axe sérias ou críticas com o visor aberto`,
    ).toEqual([]);

    await dialogo.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
    await expect(dialogo).toBeHidden();
  }

  // Com prefers-reduced-motion, botões da lista e do visor não mantêm transições ou animações ativas
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const secaoReduzida = await obterSecaoEvidencias(page, 'E00 movimento reduzido');
  const docD01 = obterManifesto('D01');
  const botaoD01 = secaoReduzida.getByRole('button', {
    name: nomeBotaoAbrir(docD01),
    exact: true,
  });
  await conferirMovimentoZerado(botaoD01, `botão ${nomeBotaoAbrir(docD01)}`);

  const { dialogo: dialogoReduzido } = await abrirEConferirVisorDocumento(
    page,
    secaoReduzida,
    docD01,
    'E00 / D01 movimento reduzido',
  );
  const botaoFecharReduzido = dialogoReduzido.getByRole('button', {
    name: ROTULO_FECHAR_DOCUMENTO,
    exact: true,
  });
  await conferirMovimentoZerado(botaoFecharReduzido, `botão ${ROTULO_FECHAR_DOCUMENTO}`);

  const animacoesAtivasDialogo = await dialogoReduzido.evaluate(
    (el) =>
      el
        .getAnimations({ subtree: true })
        .filter((anim) => anim.playState !== 'finished' && anim.playState !== 'idle').length,
  );
  expect(
    animacoesAtivasDialogo,
    'diálogo do visor não deve manter animação contínua ativa em prefers-reduced-motion',
  ).toBe(0);

  await botaoFecharReduzido.click();
  await expect(dialogoReduzido).toBeHidden();
});

test('alvos mínimos de 44 × 44 px e foco visível nos botões da lista Evidências deste passo e do visor (API-EVIDENCIAS §Acessibilidade e visual; ACCESSIBILITY §Alvos e dispositivos de toque, §Teclado e foco; stack §8.6)', async ({
  page,
}) => {
  // 1. E00: todos os oito botões da lista + botões do visor
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const passoE00 = obterPassoEvento('E00');
  const secaoE00 = await obterSecaoEvidencias(page, 'alvos E00');
  await expect(secaoE00.getByRole('button')).toHaveCount(8);

  for (const doc of passoE00.documentosPasso) {
    const botao = secaoE00.getByRole('button', { name: nomeBotaoAbrir(doc), exact: true });
    await botao.scrollIntoViewIfNeeded();
    const rect = await obterRetanguloViewport(botao, `E00 botão "${nomeBotaoAbrir(doc)}"`);
    expect(
      rect.width,
      `E00: botão "${nomeBotaoAbrir(doc)}" deve ter largura >= 44 px (atual: ${rect.width})`,
    ).toBeGreaterThanOrEqual(44);
    expect(
      rect.height,
      `E00: botão "${nomeBotaoAbrir(doc)}" deve ter altura >= 44 px (atual: ${rect.height})`,
    ).toBeGreaterThanOrEqual(44);
  }

  const docD01 = obterManifesto('D01');
  const { dialogo: dialogoE00 } = await abrirEConferirVisorDocumento(
    page,
    secaoE00,
    docD01,
    'alvos visor E00 / D01',
  );

  const botoesVisorE00 = dialogoE00.getByRole('button');
  const qtdBotoesVisorE00 = await botoesVisorE00.count();
  expect(qtdBotoesVisorE00, 'visor em E00 deve conter o botão "Fechar documento"').toBeGreaterThanOrEqual(1);
  for (let i = 0; i < qtdBotoesVisorE00; i += 1) {
    const botaoVisor = botoesVisorE00.nth(i);
    const rect = await obterRetanguloViewport(botaoVisor, `botão #${i} do visor em E00`);
    expect(
      rect.width,
      `E00: botão #${i} do visor deve ter largura >= 44 px (atual: ${rect.width})`,
    ).toBeGreaterThanOrEqual(44);
    expect(
      rect.height,
      `E00: botão #${i} do visor deve ter altura >= 44 px (atual: ${rect.height})`,
    ).toBeGreaterThanOrEqual(44);
  }

  const botaoFecharE00 = dialogoE00.getByRole('button', {
    name: ROTULO_FECHAR_DOCUMENTO,
    exact: true,
  });
  await focarElementoPorTab(
    page,
    botaoFecharE00,
    20,
    `botão "${ROTULO_FECHAR_DOCUMENTO}" em E00`,
    true,
  );
  expect(
    await temFocoVisivel(botaoFecharE00),
    `botão "${ROTULO_FECHAR_DOCUMENTO}" deve apresentar foco visível ao navegar por teclado`,
  ).toBe(true);

  await botaoFecharE00.click();
  await expect(dialogoE00).toBeHidden();

  // 2. E13: botão da lista (D16) + botões do visor
  await page.goto('/?v=2.0&evento=E13');
  await esperarTituloEtapa(page, obterEtapaPorNumero(5));
  await esperarPosicaoEvento(page, 14);

  const secaoE13 = await obterSecaoEvidencias(page, 'alvos E13');
  const docD16 = obterManifesto('D16');
  const botaoD16 = secaoE13.getByRole('button', { name: nomeBotaoAbrir(docD16), exact: true });
  const rectD16 = await obterRetanguloViewport(botaoD16, `E13 botão "${nomeBotaoAbrir(docD16)}"`);
  expect(
    rectD16.width,
    `E13: botão "${nomeBotaoAbrir(docD16)}" deve ter largura >= 44 px (atual: ${rectD16.width})`,
  ).toBeGreaterThanOrEqual(44);
  expect(
    rectD16.height,
    `E13: botão "${nomeBotaoAbrir(docD16)}" deve ter altura >= 44 px (atual: ${rectD16.height})`,
  ).toBeGreaterThanOrEqual(44);

  const { dialogo: dialogoE13 } = await abrirEConferirVisorDocumento(
    page,
    secaoE13,
    docD16,
    'alvos visor E13 / D16',
  );
  const botoesVisorE13 = dialogoE13.getByRole('button');
  const qtdBotoesVisorE13 = await botoesVisorE13.count();
  expect(qtdBotoesVisorE13, 'visor em E13 deve conter o botão "Fechar documento"').toBeGreaterThanOrEqual(1);
  for (let i = 0; i < qtdBotoesVisorE13; i += 1) {
    const botaoVisor = botoesVisorE13.nth(i);
    const rect = await obterRetanguloViewport(botaoVisor, `botão #${i} do visor em E13`);
    expect(
      rect.width,
      `E13: botão #${i} do visor deve ter largura >= 44 px (atual: ${rect.width})`,
    ).toBeGreaterThanOrEqual(44);
    expect(
      rect.height,
      `E13: botão #${i} do visor deve ter altura >= 44 px (atual: ${rect.height})`,
    ).toBeGreaterThanOrEqual(44);
  }

  await dialogoE13.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoE13).toBeHidden();
});
