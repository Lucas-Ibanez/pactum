import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Locator, type Page, type Route } from '@playwright/test';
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

type NumeroEtapa = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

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
const TEXTO_CARREGANDO_DOCUMENTO = 'Carregando o documento…';
const TEXTO_ERRO_DOCUMENTO = 'Não foi possível carregar o documento. Feche e tente novamente.';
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

// Correspondência estrita para o valor de "Emissor" no cabeçalho do visor:
// aceita o código `issuer` exato do manifesto ou o nome completo/canônico do mesmo ator,
// sem permitir que um ator case com o nome de outro (ex.: municipality vs supplier).
const PADRAO_VALOR_EMISSOR: Readonly<Record<string, RegExp>> = {
  owner: /^(?:owner|campus horizonte llc|propriet[aá]rio(?:\s*\(campus horizonte llc\))?)$/i,
  municipality:
    /^(?:municipality|munic[ií]pio(?:\s+fict[ií]cio)?\s+de\s+vale\s+horizonte|fiscal(?:\s+municipal)?(?:\s*\(munic[ií]pio(?:\s+fict[ií]cio)?\s+de\s+vale\s+horizonte\))?)$/i,
  expert:
    /^(?:expert|n[uú]cleo\s+verifica\s+[aá]gua|especialista(?:\s+(?:externo|t[eé]cnico))?(?:\s*\(n[uú]cleo\s+verifica\s+[aá]gua\))?)$/i,
  supplier:
    /^(?:supplier|savh|servi[cç]o\s+de\s+abastecimento\s+de\s+vale\s+horizonte(?:\s*\(savh\))?|prestadora(?:\s*\(savh\))?)$/i,
  bank: /^(?:bank|banco\s+demonstrativo\s+do\s+vale|banco)$/i,
  pacto: /^(?:pacto|pactum)$/i,
  foundation: /^(?:foundation|funda[cç][aã]o\s+horizonte\s+comunit[aá]rio|funda[cç][aã]o)$/i,
  operator:
    /^(?:operator|horizonte\s+opera[cç][oõ]es\s+llc|operador(?:\s*\(horizonte\s+opera[cç][oõ]es\s+llc\))?)$/i,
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

function decodificarEscapesTexto(texto: string): string {
  return texto
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/\\x([0-9a-fA-F]{2})/g, (_, hex: string) =>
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

async function obterRetanguloSemEsperarVisibilidade(alvo: Locator): Promise<RetanguloViewport> {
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

async function obterRetanguloViewport(alvo: Locator, descricao: string): Promise<RetanguloViewport> {
  await expect(alvo, `${descricao} deve estar visível`).toBeVisible();
  return obterRetanguloSemEsperarVisibilidade(alvo);
}

function estaInteiroNoViewport(
  rect: RetanguloViewport,
  viewport: { readonly width: number; readonly height: number },
): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.left >= -1 &&
    rect.right <= viewport.width + 1 &&
    rect.top >= -1 &&
    rect.bottom <= viewport.height + 1
  );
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

interface MedicaoRolagem {
  readonly scrollHeight: number;
  readonly clientHeight: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
  readonly excede: boolean;
  readonly tabindex: string | null;
}

type PosicaoFocoRelativa = 'antes' | 'proprio' | 'dentro' | 'depois' | 'fora';

async function medirConteinerRolavel(alvo: Locator): Promise<MedicaoRolagem> {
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

async function escolherConteinerRolavel(candidatos: Locator, contexto: string): Promise<Locator> {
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

async function lerPosicaoFocoRelativa(conteiner: Locator): Promise<PosicaoFocoRelativa> {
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

async function posicionarFocoNoInicioDaPagina(page: Page): Promise<void> {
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

async function conferirRegiaoRolavelA1NaPagina(
  page: Page,
  conteiner: Locator,
  contexto: string,
): Promise<boolean> {
  await expect(conteiner, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();

  await expect
    .poll(
      async () => {
        const m = await medirConteinerRolavel(conteiner);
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

  const medicao = await medirConteinerRolavel(conteiner);
  await posicionarFocoNoInicioDaPagina(page);

  let viuAntes = (await lerPosicaoFocoRelativa(conteiner)) === 'antes';

  if (!medicao.excede) {
    await expect(
      conteiner,
      `${contexto}: contêiner sem excesso não pode ter atributo tabindex`,
    ).not.toHaveAttribute('tabindex');

    let atravessouDireto = false;
    for (let passo = 0; passo < 60; passo += 1) {
      await page.keyboard.press('Tab');
      await expect
        .poll(async () => lerPosicaoFocoRelativa(conteiner), {
          message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
        })
        .not.toBe('fora');

      const pos = await lerPosicaoFocoRelativa(conteiner);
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
      .poll(async () => lerPosicaoFocoRelativa(conteiner), {
        message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
      })
      .not.toBe('fora');

    const pos = await lerPosicaoFocoRelativa(conteiner);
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
    .poll(async () => temFocoVisivel(conteiner), {
      message: `${contexto}: contêiner com excesso deve exibir foco visível quando alcançado por Tab`,
    })
    .toBe(true);

  return true;
}

async function conferirRegiaoRolavelA1NoDialogo(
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
        const m = await medirConteinerRolavel(conteiner);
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

  const medicao = await medirConteinerRolavel(conteiner);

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
    .poll(async () => temFocoVisivel(conteiner), {
      message: `${contexto}: contêiner com excesso deve exibir foco visível quando alcançado por Tab`,
    })
    .toBe(true);

  return true;
}

async function conferirSeloComIconeDecorativo(
  escopo: Locator,
  textoSelo: string,
  contexto: string,
): Promise<void> {
  const candidatos = escopo.getByText(textoSelo, { exact: true });
  await expect(
    candidatos.first(),
    `${contexto}: selo "${textoSelo}" deve estar visível`,
  ).toBeVisible();

  const resultado = await escopo.evaluate((raiz, textoEsperado) => {
    const normalizar = (t: string): string => t.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    const lerTexto = (el: Element): string =>
      normalizar(el instanceof HTMLElement ? el.innerText : (el.textContent ?? ''));
    const estaVisivel = (el: Element): boolean => {
      const estilo = getComputedStyle(el);
      if (
        estilo.display === 'none' ||
        estilo.visibility === 'hidden' ||
        estilo.visibility === 'collapse' ||
        Number.parseFloat(estilo.opacity) === 0
      ) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    };

    const estaOcultoParaLeitorDeTela = (grafico: Element, limite: Element): boolean => {
      if (
        grafico.tagName.toLowerCase() === 'img' &&
        grafico.hasAttribute('alt') &&
        grafico.getAttribute('alt') === ''
      ) {
        return true;
      }
      let atual: Element | null = grafico;
      while (atual) {
        if (atual.getAttribute('aria-hidden') === 'true') {
          return true;
        }
        if (atual === limite) {
          break;
        }
        atual = atual.parentElement;
      }
      return false;
    };

    const todos = [raiz, ...raiz.querySelectorAll('*')];
    const elementosComTextoExato = todos.filter(
      (el) => lerTexto(el) === textoEsperado && estaVisivel(el),
    );

    for (const candidato of elementosComTextoExato) {
      let containerSelo: Element = candidato;
      while (
        containerSelo !== raiz &&
        containerSelo.parentElement &&
        lerTexto(containerSelo.parentElement) === textoEsperado
      ) {
        containerSelo = containerSelo.parentElement;
      }

      const graficos = [...containerSelo.querySelectorAll('svg, img')];
      for (const grafico of graficos) {
        const estiloGrafico = getComputedStyle(grafico);
        const rectGrafico = grafico.getBoundingClientRect();
        const graficoVisivel =
          estiloGrafico.display !== 'none' &&
          estiloGrafico.visibility !== 'hidden' &&
          estiloGrafico.visibility !== 'collapse' &&
          Number.parseFloat(estiloGrafico.opacity) > 0 &&
          rectGrafico.width > 0 &&
          rectGrafico.height > 0 &&
          (!(grafico instanceof HTMLImageElement) ||
            (grafico.complete && grafico.naturalWidth > 0));

        if (graficoVisivel && estaOcultoParaLeitorDeTela(grafico, containerSelo)) {
          return {
            encontrouSelo: true,
            encontrouGraficoVisivelDecorativo: true,
          };
        }
      }
    }

    return {
      encontrouSelo: elementosComTextoExato.length > 0,
      encontrouGraficoVisivelDecorativo: false,
    };
  }, textoSelo);

  expect(
    resultado.encontrouSelo,
    `${contexto}: selo visível com texto "${textoSelo}" deve existir`,
  ).toBe(true);
  expect(
    resultado.encontrouGraficoVisivelDecorativo,
    `${contexto}: selo "${textoSelo}" deve conter elemento gráfico visível (svg ou img) oculto para leitores de tela (aria-hidden="true" ou alt vazio)`,
  ).toBe(true);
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
  readonly nomesBotoes: readonly string[];
}> {
  const bruto = await page.evaluate(() => {
    const corpoTexto = document.body.textContent ?? '';
    const corpoVisivel = document.body.innerText ?? '';
    const nomesAtributosFixos = new Set([
      'aria-label',
      'alt',
      'title',
      'aria-valuetext',
      'aria-description',
    ]);
    const valoresAtributos: string[] = [];
    for (const el of document.body.querySelectorAll('*')) {
      for (const attr of el.attributes) {
        if (nomesAtributosFixos.has(attr.name) || attr.name.startsWith('data-')) {
          if (attr.value) {
            valoresAtributos.push(attr.value);
          }
        }
      }
    }
    const atributos = valoresAtributos.join(' ');
    const regiaoViva = [...document.querySelectorAll('[role="status"], output')]
      .map((el) => el.textContent ?? '')
      .join(' ');
    const nomesBotoes = [...document.querySelectorAll('button, [role="button"]')].map((el) => {
      const ariaLabel = el.getAttribute('aria-label');
      return ariaLabel && ariaLabel.trim().length > 0 ? ariaLabel : (el.textContent ?? '');
    });
    return { corpoTexto, corpoVisivel, atributos, regiaoViva, nomesBotoes };
  });

  return {
    corpoTexto: normalizarEspacos(bruto.corpoTexto),
    corpoVisivel: normalizarEspacos(bruto.corpoVisivel),
    atributos: normalizarEspacos(bruto.atributos),
    regiaoViva: normalizarEspacos(bruto.regiaoViva),
    nomesBotoes: bruto.nomesBotoes.map((nome) => normalizarEspacos(nome)),
  };
}

function conferirCabecalhoEmissor(textoDialogo: string, doc: EntradaManifesto, contexto: string): void {
  const padraoEsperado = PADRAO_VALOR_EMISSOR[doc.issuer];
  if (!padraoEsperado) {
    throw new Error(`Emissor não mapeado no teste: ${doc.issuer} (${doc.document_id})`);
  }

  const padraoCaptura = new RegExp(
    `Emissor:?\\s+(?!fict[ií]cio)(.+?)(?=\\s+Dispon[ií]vel desde\\b|\\s+Vers[aã]o do cen[aá]rio\\b|\\s+${escaparRegex(SELO_DOCUMENTO_SINTETICO)}\\b|\\s+${escaparRegex(ROTULO_FECHAR_DOCUMENTO)}\\b|\\s+CEN[ÁA]RIO SINT[ÉE]TICO\\b|\\s+${escaparRegex(doc.document_id)}\\s+—|$)`,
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

async function conferirListaEvidenciasPasso(
  secao: Locator,
  passo: PassoEvento,
  contexto: string,
): Promise<void> {
  const quantidadeEsperada = passo.evento.event_id === 'E00' ? 8 : 1;
  expect(passo.documentosPasso).toHaveLength(quantidadeEsperada);

  const lista = secao.getByRole('list');
  await expect(
    lista,
    `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve conter uma lista semântica (role="list")`,
  ).toHaveCount(1);

  const itensLista = lista.getByRole('listitem');
  await expect(
    itensLista,
    `${contexto}: lista de "${NOME_SECAO_EVIDENCIAS}" deve conter exatamente ${quantidadeEsperada} item(ns) (role="listitem")`,
  ).toHaveCount(passo.documentosPasso.length);

  const botoes = secao.getByRole('button');
  await expect(
    botoes,
    `${contexto}: seção "${NOME_SECAO_EVIDENCIAS}" deve listar exatamente ${quantidadeEsperada} botão(ões)`,
  ).toHaveCount(passo.documentosPasso.length);

  for (const [indice, doc] of passo.documentosPasso.entries()) {
    const item = itensLista.nth(indice);
    const botaoItem = item.getByRole('button');
    await expect(
      botaoItem,
      `${contexto}: item ${indice} deve conter exatamente 1 botão`,
    ).toHaveCount(1);
    await expect(
      botaoItem,
      `${contexto}: botão na posição ${indice} deve ter nome acessível "${nomeBotaoAbrir(doc)}"`,
    ).toHaveAccessibleName(nomeBotaoAbrir(doc));

    const textoItem = await lerTextoVisivelNormalizado(item);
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
}

async function abrirVisorLeve(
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

  await expect
    .poll(async () => lerTextoVisivelNormalizado(dialogo), {
      message: `${contexto}: corpo de ${doc.document_id} deve carregar o primeiro parágrafo canônico`,
    })
    .toContain(obterTrechos(doc.document_id).primeiroParagrafo);

  return { dialogo, botaoAbrir };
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
  await conferirSeloComIconeDecorativo(dialogo, SELO_DOCUMENTO_SINTETICO, contexto);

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
          corpo: normalizarEspacos(decodificarEscapesTexto(corpoBruto)),
        };
      } catch (erro) {
        if (page.isClosed()) {
          return null;
        }
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        if (/target closed|protocol error|no resource with given identifier|evicted/i.test(mensagem)) {
          return null;
        }
        throw erro;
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

test('lista Evidências deste passo (ausente nas etapas 1 e 8; ordem canônica de E00 a E14; só D18 na etapa 7) e abertura de todos os 23 documentos com cabeçalho completo e texto integral do .md canônico, incluindo D07 com SIM-UM01-20351115 (API-EVIDENCIAS §Evidências do passo, §Visor, §Vazamento e integridade, §Complemento etapa A conta; API-JORNADA §Etapas, v2.3; API-ECONOMIA Parte B; roteiro §4.2; stack §8.5)', async ({
  page,
}) => {
  expect(TOTAL_EVENTOS).toBe(16);
  expect(manifesto).toHaveLength(23);

  const documentosVerificados = new Set<string>();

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
    const contextoPasso = `passo ${passo.evento.event_id} (etapa ${passo.etapa.numero})`;
    await esperarTituloEtapa(page, passo.etapa);
    await esperarPosicaoEvento(page, passo.numeroEvento);

    const urlAntes = new URL(page.url()).search;
    const secao = await obterSecaoEvidencias(page, contextoPasso);
    await conferirListaEvidenciasPasso(secao, passo, contextoPasso);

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
      await expect(
        dialogo,
        `${contextoDoc}: diálogo deve fechar após clicar em "${ROTULO_FECHAR_DOCUMENTO}"`,
      ).toBeHidden();

      // Abrir e fechar o visor não pode alterar o estado do caso
      expect(
        new URL(page.url()).search,
        `${contextoDoc}: URL não deve mudar ao abrir/fechar visor`,
      ).toBe(urlAntes);
      await esperarPosicaoEvento(page, passo.numeroEvento);

      documentosVerificados.add(doc.document_id);
    }

    await botaoAvancar.click();
  }

  // Etapa 7 (A conta): seção "Evidências deste passo" com somente o D18
  await esperarTituloEtapa(page, obterEtapaPorNumero(7));
  const docD18 = obterManifesto('D18');
  const urlConta = new URL(page.url()).search;
  const secaoConta = await obterSecaoEvidencias(page, 'etapa 7 (A conta)');
  await expect(secaoConta.getByRole('list')).toHaveCount(1);
  await expect(secaoConta.getByRole('listitem')).toHaveCount(1);
  await expect(secaoConta.getByRole('button')).toHaveCount(1);

  const itemD18 = secaoConta.getByRole('listitem').first();
  const textoItemD18 = await lerTextoVisivelNormalizado(itemD18);
  expect(textoItemD18).toContain(docD18.document_id);
  expect(textoItemD18).toContain(docD18.title);
  expect(textoItemD18).toContain(`Disponível desde ${formatarInstanteNy(docD18.available_at)}`);
  await expect(itemD18.getByRole('button')).toHaveAccessibleName(nomeBotaoAbrir(docD18));

  const { dialogo: dialogoD18 } = await abrirEConferirVisorDocumento(
    page,
    secaoConta,
    docD18,
    'etapa 7 (A conta) / D18',
  );
  await dialogoD18.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD18).toBeHidden();
  expect(
    new URL(page.url()).search,
    'etapa 7 / D18: URL não deve mudar ao abrir/fechar visor',
  ).toBe(urlConta);

  await page.getByRole('button', { name: 'Ir para a conclusão', exact: true }).click();

  // Etapa 8 (Conclusão): sem seção "Evidências deste passo"
  await esperarTituloEtapa(page, obterEtapaPorNumero(8));
  await expect(
    page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }),
    'etapa 8 não deve exibir a seção "Evidências deste passo"',
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /^Abrir D\d/ }),
    'etapa 8 não deve exibir botões de evidências do passo',
  ).toHaveCount(0);

  expect(
    documentosVerificados.size,
    'todos os 23 documentos do manifesto devem ser abertos e conferidos de E00 a E14',
  ).toBe(manifesto.length);
});

test('fechamento por botão e Escape com contenção e retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e fechamento na troca de passo pelo histórico na amostra E00 (D05, D21), E01 (D07) e E13 (D16) (API-EVIDENCIAS §Visor, §Acessibilidade e visual; API-JORNADA §Navegação, URL e teclado; ACCESSIBILITY §Teclado e foco; stack §8.2)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const secaoE00 = await obterSecaoEvidencias(page, 'E00');
  const docD05 = obterManifesto('D05');
  const docD21 = obterManifesto('D21');
  const docD07 = obterManifesto('D07');
  const docD16 = obterManifesto('D16');

  // 1. Fechar pelo botão "Fechar documento" devolve foco ao acionador (D21 em E00)
  const { dialogo: dialogoD21, botaoAbrir: botaoD21 } = await abrirVisorLeve(
    page,
    secaoE00,
    docD21,
    'E00 / D21 fechamento por botão',
  );
  await expect
    .poll(async () => dialogoD21.evaluate((el) => el.contains(document.activeElement)), {
      message: 'foco inicial deve estar contido dentro do diálogo de D21',
    })
    .toBe(true);

  await dialogoD21.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD21).toBeHidden();
  await expect(
    botaoD21,
    'foco deve retornar ao botão de D21 após fechar por "Fechar documento"',
  ).toBeFocused();

  // 2. Abrir por teclado (Tab + Enter), conferir contenção de foco por Tab e fechar por Escape devolvendo foco (D05 em E00)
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
  await expect
    .poll(async () => dialogoD05.evaluate((el) => el.contains(document.activeElement)), {
      message: 'foco inicial deve estar contido dentro do diálogo de D05',
    })
    .toBe(true);

  for (let passoTab = 0; passoTab < 5; passoTab += 1) {
    await page.keyboard.press('Tab');
    await expect
      .poll(async () => dialogoD05.evaluate((el) => el.contains(document.activeElement)), {
        message: `foco deve permanecer contido dentro do diálogo após Tab #${passoTab + 1}`,
      })
      .toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialogoD05).toBeHidden();
  await expect(
    botaoD05,
    'foco deve retornar ao botão de D05 após fechar por Escape',
  ).toBeFocused();

  // 3. Em E01 (D07): bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  const secaoE01 = await obterSecaoEvidencias(page, 'E01');
  const { dialogo: dialogoD07, botaoAbrir: botaoD07 } = await abrirVisorLeve(
    page,
    secaoE01,
    docD07,
    'E01 / D07 teclado bloqueado',
  );

  for (const tecla of ['ArrowRight', 'ArrowLeft', 'Home'] as const) {
    await page.keyboard.press(tecla);
    await expect(dialogoD07, `tecla ${tecla} não deve fechar o visor`).toBeVisible();
    expect(
      new URL(page.url()).search,
      `tecla ${tecla} com o visor aberto não pode alterar o passo da jornada`,
    ).toBe('?v=2.0&evento=E01');
    await esperarPosicaoEvento(page, 2);
  }

  await page.keyboard.press('Escape');
  await expect(dialogoD07).toBeHidden();
  await expect(botaoD07).toBeFocused();
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  // Após fechar o visor, ArrowRight volta a avançar normalmente para E02
  await page.keyboard.press('ArrowRight');
  await esperarPosicaoEvento(page, 3);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E02');

  // Volta a E01 pelo histórico para testar troca de passo com visor aberto (E01 <-> E00)
  await page.goBack();
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');

  const secaoE01Historico = await obterSecaoEvidencias(page, 'E01 histórico');
  const botaoD07Historico = secaoE01Historico.getByRole('button', {
    name: nomeBotaoAbrir(docD07),
    exact: true,
  });
  await botaoD07Historico.click();
  await expect(dialogoD07).toBeVisible();

  await page.goBack();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await expect(
    page.getByRole('dialog'),
    'visor de D07 deve fechar ao voltar de passo pelo histórico do navegador',
  ).toBeHidden();

  await page.goForward();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E01');
  await expect(
    page.getByRole('dialog'),
    'visor de D07 não pode reabrir sozinho ao retornar a E01 pelo histórico do navegador',
  ).toBeHidden();

  // Só reabre com novo clique
  await botaoD07Historico.click();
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

  // 4. Amostra na etapa 5 (E13 / D16): fechamento por Escape com retorno de foco
  await page.goto('/?v=2.0&evento=E13');
  await esperarTituloEtapa(page, obterEtapaPorNumero(5));
  await esperarPosicaoEvento(page, 14);

  const secaoE13 = await obterSecaoEvidencias(page, 'E13');
  const { dialogo: dialogoD16, botaoAbrir: botaoD16 } = await abrirVisorLeve(
    page,
    secaoE13,
    docD16,
    'E13 / D16 fechamento por Escape',
  );
  await page.keyboard.press('Escape');
  await expect(dialogoD16).toBeHidden();
  await expect(
    botaoD16,
    'foco deve retornar ao botão de D16 após fechar por Escape em E13',
  ).toBeFocused();
});

test('estados do visor em E01 / D07: role="status" durante carregamento lento e role="alert" em falha de rede sem alterar o estado do caso (API-EVIDENCIAS §Visor; COMPONENTS §Estados de interação, §Estados de conteúdo; CONTENT §Ausência e falha)', async ({
  page,
}) => {
  const docD07 = obterManifesto('D07');
  const tituloD07 = tituloDialogoDocumento(docD07);
  const trechosD07 = obterTrechos('D07');

  // 1. Estado de carregamento: atrasa somente a requisição disparada pelo clique em Abrir D07
  await page.goto('/?v=2.0&evento=E01');
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);

  const secaoCarregando = await obterSecaoEvidencias(page, 'E01 carregamento do visor');
  const botaoD07Carregando = secaoCarregando.getByRole('button', {
    name: nomeBotaoAbrir(docD07),
    exact: true,
  });

  let resolverBloqueio: () => void = () => undefined;
  const aguardarLiberacao = new Promise<void>((resolvePromessa) => {
    resolverBloqueio = resolvePromessa;
  });
  let requisicoesAtrasadas = 0;

  const tratadorAtraso = async (route: Route): Promise<void> => {
    const tipo = route.request().resourceType();
    if (tipo === 'image' || tipo === 'font' || tipo === 'stylesheet') {
      await route.continue();
      return;
    }
    requisicoesAtrasadas += 1;
    await aguardarLiberacao;
    await route.continue().catch(() => undefined);
  };

  await page.route('**/*', tratadorAtraso);
  try {
    await botaoD07Carregando.click();

    const dialogoCarregando = page.getByRole('dialog', { name: tituloD07, exact: true });
    await expect(
      dialogoCarregando,
      'diálogo de D07 deve abrir imediatamente enquanto o módulo carrega',
    ).toBeVisible();

    await expect
      .poll(() => requisicoesAtrasadas, {
        message: 'clicar em Abrir D07 em E01 deve disparar requisição sob demanda interceptável',
      })
      .toBeGreaterThanOrEqual(1);

    const statusCarregando = dialogoCarregando
      .getByRole('status')
      .filter({ hasText: TEXTO_CARREGANDO_DOCUMENTO });
    await expect(
      statusCarregando,
      `enquanto carrega, o visor deve exibir role="status" com "${TEXTO_CARREGANDO_DOCUMENTO}"`,
    ).toBeVisible();

    resolverBloqueio();

    await expect
      .poll(async () => lerTextoVisivelNormalizado(dialogoCarregando), {
        message: 'após liberar a rede, o corpo canônico de D07 deve ser exibido',
      })
      .toContain(trechosD07.primeiroParagrafo);
    await expect(statusCarregando).toHaveCount(0);

    await dialogoCarregando
      .getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true })
      .click();
    await expect(dialogoCarregando).toBeHidden();
  } finally {
    resolverBloqueio();
    await page.unroute('**/*', tratadorAtraso);
  }

  // 2. Estado de erro: recarrega página limpa em E01 (evitando cache do módulo ES) e faz falhar a requisição do clique
  await page.goto('/?v=2.0&evento=E01');
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);

  const secaoErro = await obterSecaoEvidencias(page, 'E01 falha do visor');
  const botaoD07Erro = secaoErro.getByRole('button', {
    name: nomeBotaoAbrir(docD07),
    exact: true,
  });

  const urlAntes = new URL(page.url()).search;
  const textoAguaAntes = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Água da rede' }),
  );
  const textoAporteAntes = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Aporte comunitário' }),
  );
  const textoGuiaAntes = await lerTextoVisivelNormalizado(
    page.getByRole('region', { name: 'Analista da Pactum' }),
  );

  let requisicoesAbortadas = 0;
  const tratadorErro = async (route: Route): Promise<void> => {
    const tipo = route.request().resourceType();
    if (tipo === 'image' || tipo === 'font' || tipo === 'stylesheet') {
      await route.continue();
      return;
    }
    requisicoesAbortadas += 1;
    await route.abort('failed');
  };

  await page.route('**/*', tratadorErro);
  try {
    await botaoD07Erro.click();

    const dialogoErro = page.getByRole('dialog', { name: tituloD07, exact: true });
    await expect(dialogoErro, 'diálogo de D07 deve permanecer aberto para mostrar o erro').toBeVisible();

    await expect
      .poll(() => requisicoesAbortadas, {
        message: 'clicar em Abrir D07 deve disparar a requisição sob demanda que será abortada',
      })
      .toBeGreaterThanOrEqual(1);

    const alertaErro = dialogoErro.getByRole('alert');
    await expect(
      alertaErro,
      `quando o carregamento falha, o visor deve exibir role="alert" com "${TEXTO_ERRO_DOCUMENTO}"`,
    ).toBeVisible();
    expect(await lerTextoVisivelNormalizado(alertaErro)).toContain(TEXTO_ERRO_DOCUMENTO);
    expect(await lerTextoVisivelNormalizado(dialogoErro)).not.toContain(trechosD07.primeiroParagrafo);

    await dialogoErro.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
    await expect(dialogoErro).toBeHidden();
    await expect(
      botaoD07Erro,
      'foco deve retornar ao botão de D07 ao fechar o visor após erro de carregamento',
    ).toBeFocused();
  } finally {
    await page.unroute('**/*', tratadorErro);
  }

  // O estado do caso não pode mudar por causa de falha no visor
  expect(new URL(page.url()).search, 'URL do caso não pode mudar após falha no visor').toBe(urlAntes);
  await esperarPosicaoEvento(page, 2);
  expect(
    await lerTextoVisivelNormalizado(page.getByRole('region', { name: 'Água da rede' })),
    'cartão Água da rede não pode mudar após falha no visor',
  ).toBe(textoAguaAntes);
  expect(
    await lerTextoVisivelNormalizado(page.getByRole('region', { name: 'Aporte comunitário' })),
    'cartão Aporte comunitário não pode mudar após falha no visor',
  ).toBe(textoAporteAntes);
  expect(
    await lerTextoVisivelNormalizado(page.getByRole('region', { name: 'Analista da Pactum' })),
    'fala da analista não pode mudar após falha no visor',
  ).toBe(textoGuiaAntes);
});

test('vazamento temporal no DOM, atributos (ARIA e data-*), botões, região viva e rede: nenhum documento fora de available_documents aparece ou tem seu módulo requisitado antes do passo (API-EVIDENCIAS §Vazamento e integridade; roteiro §4.2, §20.1 item 2; stack §6.3)', async ({
  page,
}) => {
  const coletarRespostasRede = instalarMonitorDeRede(page);

  const conferirSuperficiesSemVazamento = (
    superficies: Awaited<ReturnType<typeof coletarSuperficiesDeTexto>>,
    indisponiveis: readonly EntradaManifesto[],
    contexto: string,
  ): void => {
    const botoesJuntos = superficies.nomesBotoes.join(' | ');
    for (const doc of indisponiveis) {
      const regexId = new RegExp(`\\b${escaparRegex(doc.document_id)}\\b`);
      const tituloNormalizado = normalizarEspacos(doc.title);

      expect(
        superficies.nomesBotoes,
        `${contexto}: botão de documento indisponível ${doc.document_id} não pode existir`,
      ).not.toContain(nomeBotaoAbrir(doc));
      expect(
        botoesJuntos,
        `${contexto}: nenhum botão pode referenciar ${doc.document_id}`,
      ).not.toMatch(regexId);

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
  };

  await page.goto('/');
  await esperarTituloEtapa(page, obterEtapaPorNumero(1));

  // Etapa 1 (Início): nenhum documento além de D01 pode vazar no DOM, atributos, botões, região viva ou rede
  const indisponiveisInicio = manifesto.filter((doc) => doc.document_id !== 'D01');
  conferirSuperficiesSemVazamento(
    await coletarSuperficiesDeTexto(page),
    indisponiveisInicio,
    'etapa 1 (Início)',
  );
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

    conferirSuperficiesSemVazamento(
      await coletarSuperficiesDeTexto(page),
      passo.documentosIndisponiveis,
      contexto,
    );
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

test('carregamento sob demanda na rede na amostra E00 (D05), E01 (D07) e E13B (D22): nenhum módulo é requisitado antes do clique e nenhum documento futuro é carregado (API-EVIDENCIAS §Visor, §Vazamento e integridade; stack §6.3, §8.6)', async ({
  page,
}) => {
  const coletarRespostasRede = instalarMonitorDeRede(page);

  const passoE00 = obterPassoEvento('E00');
  const passoE01 = obterPassoEvento('E01');
  const passoE13B = obterPassoEvento('E13B');
  const docD05 = obterManifesto('D05');
  const docD07 = obterManifesto('D07');
  const docD22 = obterManifesto('D22');

  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, passoE00.etapa);
  await esperarPosicaoEvento(page, passoE00.numeroEvento);

  const secaoE00 = await obterSecaoEvidencias(page, 'E00 rede sob demanda');

  // Antes do clique em E00: nem D05 nem qualquer documento futuro pode ter sido requisitado pela rede
  const respostasAntesD05 = await coletarRespostasRede();
  expect(
    respostasAntesD05.some((reg) => reg.corpo.includes(obterTrechos('D05').primeiroParagrafo)),
    'D05 não pode ser requisitado pela rede antes do clique em "Abrir D05" em E00',
  ).toBe(false);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAntesD05,
    passoE00.documentosIndisponiveis,
    'E00 antes de abrir visor',
  );

  // Abrir D05 em E00 carrega D05 sob demanda sem requisitar nenhum documento de E01..E14
  const { dialogo: dialogoD05 } = await abrirVisorLeve(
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

  // Avança para E01: D07 ainda não foi requisitado antes do clique
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, passoE01.etapa);
  await esperarPosicaoEvento(page, passoE01.numeroEvento);

  const secaoE01 = await obterSecaoEvidencias(page, 'E01 rede sob demanda');
  const respostasAntesD07 = await coletarRespostasRede();
  expect(
    respostasAntesD07.some((reg) => reg.corpo.includes(obterTrechos('D07').primeiroParagrafo)),
    'D07 não pode ser requisitado pela rede antes do clique em "Abrir D07" em E01',
  ).toBe(false);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAntesD07,
    passoE01.documentosIndisponiveis,
    'E01 antes de abrir D07',
  );

  const { dialogo: dialogoD07 } = await abrirVisorLeve(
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

  // Fronteira E13B -> E14: em E13B, D22 só carrega ao clicar e D17 (de E14) continua ausente da rede
  await page.goto('/?v=2.0&evento=E13B');
  await esperarTituloEtapa(page, passoE13B.etapa);
  await esperarPosicaoEvento(page, passoE13B.numeroEvento);

  const secaoE13B = await obterSecaoEvidencias(page, 'E13B rede sob demanda');
  const respostasAntesD22 = await coletarRespostasRede();
  expect(
    respostasAntesD22.some((reg) => reg.corpo.includes(obterTrechos('D22').primeiroParagrafo)),
    'D22 não pode ser requisitado pela rede antes do clique em "Abrir D22" em E13B',
  ).toBe(false);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAntesD22,
    passoE13B.documentosIndisponiveis,
    'E13B antes de abrir D22',
  );

  const { dialogo: dialogoD22 } = await abrirVisorLeve(
    page,
    secaoE13B,
    docD22,
    'E13B / D22 sob demanda',
  );
  const respostasAposD22 = await coletarRespostasRede();
  expect(
    respostasAposD22.some((reg) => reg.corpo.includes(obterTrechos('D22').primeiroParagrafo)),
    'abrir D22 em E13B deve carregar o módulo de D22 pela rede',
  ).toBe(true);
  conferirNenhumDocumentoIndisponivelNaRede(
    respostasAposD22,
    passoE13B.documentosIndisponiveis,
    'E13B após abrir D22 (D17 de E14 não pode ser requisitado)',
  );
  await dialogoD22.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD22).toBeHidden();
});

test('sem rolagem do documento no viewport atual em E00 com os oito documentos alcançáveis na janela ou via rolagem interna da região Evidências deste passo (API-EVIDENCIAS §Evidências do passo; API-JORNADA §Princípios, §Visual e acessibilidade; roteiro §4.2)', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloViewport = `${viewport.width}×${viewport.height}`;

  const passoE00 = obterPassoEvento('E00');
  const primeiroDocE00 = passoE00.documentosPasso[0];
  const ultimoDocE00 = passoE00.documentosPasso[passoE00.documentosPasso.length - 1];
  if (!primeiroDocE00 || !ultimoDocE00) {
    throw new Error('Lista de documentos de E00 está vazia');
  }

  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, passoE00.etapa);
  await esperarPosicaoEvento(page, passoE00.numeroEvento);

  await conferirSemRolagemDoDocumento(page, `E00 inicial em ${rotuloViewport}`);

  const secao = await obterSecaoEvidencias(page, `E00 em ${rotuloViewport}`);
  await expect(secao.getByRole('list')).toHaveCount(1);
  await expect(secao.getByRole('listitem')).toHaveCount(8);
  await expect(secao.getByRole('button')).toHaveCount(8);

  const rectSecao = await obterRetanguloViewport(
    secao,
    `seção "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
  );
  expect(rectSecao.width, `seção deve ter largura positiva em ${rotuloViewport}`).toBeGreaterThan(0);
  expect(rectSecao.height, `seção deve ter altura positiva em ${rotuloViewport}`).toBeGreaterThan(0);
  expect(
    rectSecao.left,
    `seção não pode vazar à esquerda do viewport em ${rotuloViewport}`,
  ).toBeGreaterThanOrEqual(-1);
  expect(
    rectSecao.right,
    `seção não pode vazar à direita do viewport em ${rotuloViewport}`,
  ).toBeLessThanOrEqual(viewport.width + 1);

  const botaoPrimeiro = secao.getByRole('button', {
    name: nomeBotaoAbrir(primeiroDocE00),
    exact: true,
  });
  const botaoUltimo = secao.getByRole('button', {
    name: nomeBotaoAbrir(ultimoDocE00),
    exact: true,
  });

  const rectPrimeiroInicial = await obterRetanguloSemEsperarVisibilidade(botaoPrimeiro);
  const rectUltimoInicial = await obterRetanguloSemEsperarVisibilidade(botaoUltimo);
  const listaInteiraNaJanela =
    estaInteiroNoViewport(rectPrimeiroInicial, viewport) &&
    estaInteiroNoViewport(rectUltimoInicial, viewport) &&
    rectUltimoInicial.bottom <= rectSecao.bottom + 1;

  if (listaInteiraNaJanela) {
    await expect(botaoPrimeiro).toBeVisible();
    await expect(botaoUltimo).toBeVisible();
    expect(
      rectUltimoInicial.bottom,
      `último botão (${ultimoDocE00.document_id}) deve terminar dentro da seção "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
    ).toBeLessThanOrEqual(rectSecao.bottom + 1);
    await conferirSemRolagemDoDocumento(page, `E00 lista inteira na janela em ${rotuloViewport}`);
    return;
  }

  // Quando a lista de 8 itens não cabe inteira na janela, deve rolar dentro de uma região rotulada "Evidências deste passo"
  const regioesEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS });
  const totalRegioes = await regioesEvidencias.count();
  let regiaoRolavel: Locator | null = null;

  for (let i = 0; i < totalRegioes; i += 1) {
    const candidata = regioesEvidencias.nth(i);
    const temRolagemInterna = await candidata.evaluate((el) => {
      const estilo = getComputedStyle(el);
      const permiteRolar = estilo.overflowY === 'auto' || estilo.overflowY === 'scroll';
      return permiteRolar && el.scrollHeight > el.clientHeight + 1;
    });
    if (temRolagemInterna) {
      regiaoRolavel = candidata;
      break;
    }
  }

  expect(
    regiaoRolavel,
    `E00 em ${rotuloViewport}: lista que não cabe inteira na janela deve estar numa região rotulada "${NOME_SECAO_EVIDENCIAS}" com rolagem interna`,
  ).not.toBeNull();
  if (!regiaoRolavel) {
    throw new Error(`Região rolável "${NOME_SECAO_EVIDENCIAS}" não encontrada em ${rotuloViewport}`);
  }

  const rectRegiao = await obterRetanguloViewport(
    regiaoRolavel,
    `região rolável "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
  );
  expect(
    rectRegiao.top,
    `início da região "${NOME_SECAO_EVIDENCIAS}" deve estar visível dentro da janela em ${rotuloViewport}`,
  ).toBeGreaterThanOrEqual(-1);
  expect(
    rectRegiao.top,
    `início da região "${NOME_SECAO_EVIDENCIAS}" deve aparecer antes do fim da janela em ${rotuloViewport}`,
  ).toBeLessThan(viewport.height);

  await expect(
    botaoPrimeiro,
    `primeiro botão (${primeiroDocE00.document_id}) deve estar visível no início da região em ${rotuloViewport}`,
  ).toBeVisible();
  expect(
    rectPrimeiroInicial.top,
    `primeiro botão (${primeiroDocE00.document_id}) deve iniciar dentro da área visível da região em ${rotuloViewport}`,
  ).toBeGreaterThanOrEqual(Math.max(0, rectRegiao.top) - 1);
  expect(
    rectPrimeiroInicial.bottom,
    `primeiro botão (${primeiroDocE00.document_id}) deve caber na área visível inicial da região em ${rotuloViewport}`,
  ).toBeLessThanOrEqual(Math.min(viewport.height, rectRegiao.bottom) + 1);

  // Rola somente a região "Evidências deste passo" e confere que o último botão fica visível sem rolar o documento
  const scrollTopApos = await regiaoRolavel.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    return el.scrollTop;
  });
  expect(
    scrollTopApos,
    `rolar a região "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport} deve deslocar scrollTop`,
  ).toBeGreaterThan(0);

  await expect(
    botaoUltimo,
    `último botão (${ultimoDocE00.document_id}) deve ficar visível após rolar só a região "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
  ).toBeVisible();
  const rectUltimoApos = await obterRetanguloViewport(
    botaoUltimo,
    `último botão (${ultimoDocE00.document_id}) após rolagem interna em ${rotuloViewport}`,
  );
  expect(
    rectUltimoApos.top,
    `último botão (${ultimoDocE00.document_id}) deve estar dentro da área visível superior após rolagem interna em ${rotuloViewport}`,
  ).toBeGreaterThanOrEqual(Math.max(0, rectRegiao.top) - 1);
  expect(
    rectUltimoApos.bottom,
    `último botão (${ultimoDocE00.document_id}) deve estar dentro da janela após rolagem interna em ${rotuloViewport}`,
  ).toBeLessThanOrEqual(Math.min(viewport.height, rectRegiao.bottom) + 1);

  await conferirSemRolagemDoDocumento(
    page,
    `E00 após rolar somente a região "${NOME_SECAO_EVIDENCIAS}" em ${rotuloViewport}`,
  );
});

test('acessibilidade do visor e da lista na amostra E00 (D05, D21) e E13 (D16): axe sem violação séria ou crítica com o visor aberto, alvos >= 44 × 44 px, foco visível e prefers-reduced-motion (API-EVIDENCIAS §Acessibilidade e visual; ACCESSIBILITY §Alvos e dispositivos de toque, §Teclado e foco, §Movimento; stack §8.5, §8.6, §13.2)', async ({
  page,
}) => {
  const conferirBotoesVisor44px = async (dialogo: Locator, contexto: string): Promise<void> => {
    const botoesVisor = dialogo.getByRole('button');
    const qtdBotoes = await botoesVisor.count();
    expect(qtdBotoes, `${contexto}: visor deve conter o botão "${ROTULO_FECHAR_DOCUMENTO}"`).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < qtdBotoes; i += 1) {
      const botaoVisor = botoesVisor.nth(i);
      const rect = await obterRetanguloViewport(botaoVisor, `${contexto}: botão #${i} do visor`);
      expect(
        rect.width,
        `${contexto}: botão #${i} do visor deve ter largura >= 44 px (atual: ${rect.width})`,
      ).toBeGreaterThanOrEqual(44);
      expect(
        rect.height,
        `${contexto}: botão #${i} do visor deve ter altura >= 44 px (atual: ${rect.height})`,
      ).toBeGreaterThanOrEqual(44);
    }
  };

  // 1. E00: alvos >= 44 px nos oito botões da lista + axe, alvos e foco visível com D05 aberto
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const passoE00 = obterPassoEvento('E00');
  const secaoE00 = await obterSecaoEvidencias(page, 'acessibilidade E00');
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

  const docD05 = obterManifesto('D05');
  const { dialogo: dialogoE00 } = await abrirVisorLeve(page, secaoE00, docD05, 'axe/alvos E00 / D05');

  const resultadoAxeE00 = await new AxeBuilder({ page }).analyze();
  expect(
    resultadoAxeE00.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    'E00 / D05: violações axe sérias ou críticas com o visor aberto',
  ).toEqual([]);

  await conferirBotoesVisor44px(dialogoE00, 'E00 / D05');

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

  // 2. E13: alvo >= 44 px no botão da lista (D16) + axe e alvos com D16 aberto
  await page.goto('/?v=2.0&evento=E13');
  await esperarTituloEtapa(page, obterEtapaPorNumero(5));
  await esperarPosicaoEvento(page, 14);

  const secaoE13 = await obterSecaoEvidencias(page, 'acessibilidade E13');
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

  const { dialogo: dialogoE13 } = await abrirVisorLeve(page, secaoE13, docD16, 'axe/alvos E13 / D16');

  const resultadoAxeE13 = await new AxeBuilder({ page }).analyze();
  expect(
    resultadoAxeE13.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    'E13 / D16: violações axe sérias ou críticas com o visor aberto',
  ).toEqual([]);

  await conferirBotoesVisor44px(dialogoE13, 'E13 / D16');
  await dialogoE13.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoE13).toBeHidden();

  // 3. prefers-reduced-motion em E00 com D21: sem transições ou animações contínuas
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const secaoReduzida = await obterSecaoEvidencias(page, 'E00 movimento reduzido');
  const docD21 = obterManifesto('D21');
  const botaoD21 = secaoReduzida.getByRole('button', {
    name: nomeBotaoAbrir(docD21),
    exact: true,
  });
  await botaoD21.scrollIntoViewIfNeeded();
  await conferirMovimentoZerado(botaoD21, `botão ${nomeBotaoAbrir(docD21)}`);

  const { dialogo: dialogoReduzido } = await abrirVisorLeve(
    page,
    secaoReduzida,
    docD21,
    'E00 / D21 movimento reduzido',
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

test('ACABAMENTO-01 A1 — região rolável Evidências deste passo (e eventual tabela no visor) só entra na ordem de Tab quando o conteúdo excede a área visível, inclusive ao trocar de passo e redimensionar (ACABAMENTO-01 §A1; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const viewportInicial = page.viewportSize();
  if (!viewportInicial) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloInicial = `${viewportInicial.width}×${viewportInicial.height}`;

  const obterRegiaoRolavelEvidencias = async (contexto: string): Promise<Locator> =>
    escolherConteinerRolavel(
      page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }),
      contexto,
    );

  // 1. Montagem em E00 (oito documentos) no viewport atual do projeto
  await page.goto('/?v=2.0&evento=E00');
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const regiaoE00Inicial = await obterRegiaoRolavelEvidencias(
    `E00 Evidências deste passo em ${rotuloInicial}`,
  );
  await conferirRegiaoRolavelA1NaPagina(
    page,
    regiaoE00Inicial,
    `E00 Evidências deste passo em ${rotuloInicial}`,
  );

  // 2. Troca de passo para E01 (um documento): reavaliação da condição na troca de passo
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(3));
  await esperarPosicaoEvento(page, 2);

  const regiaoE01Inicial = await obterRegiaoRolavelEvidencias(
    `E01 Evidências deste passo em ${rotuloInicial}`,
  );
  await conferirRegiaoRolavelA1NaPagina(
    page,
    regiaoE01Inicial,
    `E01 Evidências deste passo em ${rotuloInicial}`,
  );

  // 3. Redimensionamento para 1920 × 1080 em E01 (reavaliação ao redimensionar)
  if (viewportInicial.width !== 1920 || viewportInicial.height !== 1080) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    const regiaoE01Grande = await obterRegiaoRolavelEvidencias(
      'E01 Evidências deste passo após redimensionar para 1920×1080',
    );
    await conferirRegiaoRolavelA1NaPagina(
      page,
      regiaoE01Grande,
      'E01 Evidências deste passo após redimensionar para 1920×1080',
    );
  }

  // 4. Volta para E00 e redimensiona para 1280 × 720 (reavaliação ao trocar de passo e redimensionar)
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await esperarTituloEtapa(page, obterEtapaPorNumero(2));
  await esperarPosicaoEvento(page, 1);

  const viewportAtualAntesE00 = page.viewportSize();
  if (!viewportAtualAntesE00 || viewportAtualAntesE00.width !== 1280 || viewportAtualAntesE00.height !== 720) {
    await page.setViewportSize({ width: 1280, height: 720 });
  }
  const regiaoE00Compacto = await obterRegiaoRolavelEvidencias(
    'E00 Evidências deste passo em 1280×720',
  );
  await conferirRegiaoRolavelA1NaPagina(
    page,
    regiaoE00Compacto,
    'E00 Evidências deste passo em 1280×720',
  );

  // 5. Visor de documento: se o corpo renderizar tabela em região rolável, confere a regra A1 nela
  const secaoE00 = await obterSecaoEvidencias(page, 'E00 visor A1');
  const docD01 = obterManifesto('D01');
  const { dialogo: dialogoD01 } = await abrirVisorLeve(page, secaoE00, docD01, 'E00 / D01 A1');

  const regioesComTabela = dialogoD01.getByRole('region').filter({ has: dialogoD01.locator('table') });
  const totalRegioesTabela = await regioesComTabela.count();
  for (let i = 0; i < totalRegioesTabela; i += 1) {
    await conferirRegiaoRolavelA1NoDialogo(
      page,
      dialogoD01,
      regioesComTabela.nth(i),
      `visor D01 tabela rolável #${i + 1}`,
    );
  }

  await dialogoD01.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(dialogoD01).toBeHidden();
});
