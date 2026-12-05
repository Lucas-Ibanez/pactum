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

interface LinhaEconomiaTresAnos {
  readonly year: number;
  readonly alternative_usd: number;
  readonly pacto_recurring_usd: number;
  readonly retained_usd: number;
  readonly setup_usd: number;
  readonly total_with_pacto_usd: number;
  readonly difference_usd: number;
}

interface LinhaSensibilidade {
  readonly scenario: string;
  readonly setup_usd: number;
  readonly annual_fee_usd: number;
  readonly retained_usd: number;
  readonly alternative_annual_usd: number;
  readonly years: number;
  readonly discount_rate: number;
  readonly extra_annual_usd: number;
  readonly annual_equivalent_usd: number;
  readonly difference_annual_equivalent_usd: number;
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

const ETAPAS_PROGRESSO: readonly string[] = [
  'Início',
  'Evidência incompleta',
  'Registro recebido',
  'Revisão',
  'Garantia',
  'Continuidade',
  'A conta',
  'Conclusão',
];

const TITULO_INICIO = 'Um acordo que precisa ser acompanhado';
const TITULO_EV_INCOMPLETA = 'Fechamento incompleto';
const TITULO_CONTINUIDADE = 'Mudança de proprietário';
const TITULO_CONTA = 'A conta para o proprietário';
const TITULO_CONCLUSAO = 'O que a Pactum entrega';

const NOME_NAV_PROGRESSO = 'Etapas da jornada';
const NOME_REGIAO_PALCO = 'Mapa esquemático do campus';
const NOME_REGIAO_GUIA = 'Analista da Pactum';
const NOME_ACESSIVEL_RETRATO =
  'Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)';
const NOME_SECAO_HIPOTESE = 'Hipótese do caso';
const NOME_LISTA_PREMISSAS = 'Premissas do cenário';
const NOME_SECAO_EVIDENCIAS = 'Evidências deste passo';
const NOME_REGIAO_CONTA = 'Conta do cenário';
const NOME_REGIAO_TABELA_SENSIBILIDADES = 'Tabela de sensibilidades';

const TEXTO_HIPOTESE =
  'Custos ilustrativos de escopo equivalente, em USD constantes de 2026. Sem cotação, estudo de tempos nem ganho medido.';
const CAPTION_TRES_ANOS = 'Comparação em três anos';
const ROTULO_VER_SENSIBILIDADES = 'Ver sensibilidades';
const TITULO_DIALOGO_SENSIBILIDADES = 'Sensibilidades do cenário';
const TEXTO_INTRO_SENSIBILIDADES =
  'Valores anuais equivalentes, em USD constantes de 2026. Cada linha muda só o que está indicado em relação à base; a última combina mudanças.';
const CAPTION_DEZ_CENARIOS = 'Dez cenários';
const NOTA_DESCONTO_SENSIBILIDADES =
  'No desconto, a implantação entra no início e os custos no fim de cada ano, com taxa real ilustrativa de 10% a.a.; não é taxa validada de financiamento.';
const NOTA_EMPATE_SENSIBILIDADES =
  'Com alternativa de US$ 190 mil há empate; abaixo disso, a Pactum custa mais. A Pactum não faz sentido para todo acordo.';
const ROTULO_FECHAR_SENSIBILIDADES = 'Fechar sensibilidades';
const ROTULO_FECHAR_DOCUMENTO = 'Fechar documento';
const SELO_DOCUMENTO_SINTETICO = 'Documento sintético';
const VERSAO_CENARIO = '2.0';

// Fala exata da analista Laura Narume na etapa 7 (API-ECONOMIA Parte B §Fala da analista).
const FALA_CONTA =
  'Falta a pergunta de quem paga. Neste cenário hipotético, acompanhar o acordo sem a Pactum custa US$ 250 mil por ano. Com a Pactum, são US$ 120 mil de assinatura e US$ 50 mil de custos que o proprietário mantém, mais US$ 60 mil de implantação no primeiro ano. Em três anos, US$ 570 mil contra US$ 750 mil: US$ 60 mil por ano de economia equivalente, sem desconto financeiro. Se a alternativa custar US$ 190 mil, empata; a Pactum não faz sentido para todo acordo.';

// Rótulos exatos da tabela de sensibilidades (API-ECONOMIA Parte B §Conteúdo da etapa 7).
const ROTULOS_SENSIBILIDADES: Readonly<Record<string, string>> = {
  base: 'Base: implantação US$ 60 mil, assinatura US$ 120 mil, retidos US$ 50 mil, 3 anos',
  alternativa190: 'Alternativa de US$ 190 mil',
  alternativa130: 'Alternativa de US$ 130 mil',
  retidos80: 'Retidos de US$ 80 mil',
  implantacao120: 'Implantação de US$ 120 mil',
  dois_anos: 'Horizonte de 2 anos',
  desconto10: 'Desconto de 10% a.a.',
  extra30: 'Extraordinários de US$ 30 mil por ano',
  preco150_retidos70: 'Assinatura de US$ 150 mil e retidos de US$ 70 mil',
  conjunto_desfavoravel:
    'Conjunto: retidos US$ 80 mil, implantação US$ 120 mil, alternativa US$ 220 mil',
};

const PADRAO_EMISSOR_OWNER =
  /^(?:owner|campus horizonte llc|propriet[aá]rio(?:\s*\(campus horizonte llc\))?)$/i;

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

const formatadorPercentual = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1,
});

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

function formatarMoeda(dolares: number): string {
  return normalizarEspacos(formatadorMoeda.format(dolares));
}

function formatarDiferenca(dolares: number): string {
  return normalizarEspacos(formatadorDiferenca.format(dolares));
}

function formatarPercentual(proporcao: number): string {
  return normalizarEspacos(formatadorPercentual.format(proporcao));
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

function extrairPrimeiraFrase(fala: string): string {
  const normalizada = normalizarEspacos(fala);
  const fimPrimeiraFrase = normalizada.indexOf('. ');
  if (fimPrimeiraFrase === -1) {
    return normalizada;
  }
  return normalizada.slice(0, fimPrimeiraFrase + 1);
}

function lerCsvSimples(caminhoRelativo: string): readonly Readonly<Record<string, string>>[] {
  const bruto = readFileSync(resolve(caminhoRelativo), 'utf8');
  const linhas = bruto
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const linhaCabecalho = linhas[0];
  if (!linhaCabecalho) {
    throw new Error(`CSV vazio: ${caminhoRelativo}`);
  }
  const cabecalhos = linhaCabecalho.split(',').map((c) => c.trim());
  const registros: Readonly<Record<string, string>>[] = [];
  for (const linha of linhas.slice(1)) {
    const valores = linha.split(',').map((v) => v.trim());
    if (valores.length !== cabecalhos.length) {
      throw new Error(`Linha malformada em ${caminhoRelativo}: ${linha}`);
    }
    const registro: Record<string, string> = {};
    for (let i = 0; i < cabecalhos.length; i += 1) {
      const chave = cabecalhos[i];
      const valor = valores[i];
      if (chave !== undefined && valor !== undefined) {
        registro[chave] = valor;
      }
    }
    registros.push(registro);
  }
  return registros;
}

function numeroCsv(registro: Readonly<Record<string, string>>, campo: string): number {
  const bruto = registro[campo];
  if (bruto === undefined || bruto.length === 0) {
    throw new Error(`Campo ausente no CSV: ${campo}`);
  }
  const valor = Number(bruto);
  if (!Number.isFinite(valor)) {
    throw new Error(`Valor numérico inválido em ${campo}: ${bruto}`);
  }
  return valor;
}

function textoCsv(registro: Readonly<Record<string, string>>, campo: string): string {
  const bruto = registro[campo];
  if (bruto === undefined || bruto.length === 0) {
    throw new Error(`Campo de texto ausente no CSV: ${campo}`);
  }
  return bruto;
}

const linhasTresAnos: readonly LinhaEconomiaTresAnos[] = lerCsvSimples(
  'dados/canonico/dados/economia_tres_anos.csv',
).map((reg) => ({
  year: numeroCsv(reg, 'year'),
  alternative_usd: numeroCsv(reg, 'alternative_usd'),
  pacto_recurring_usd: numeroCsv(reg, 'pacto_recurring_usd'),
  retained_usd: numeroCsv(reg, 'retained_usd'),
  setup_usd: numeroCsv(reg, 'setup_usd'),
  total_with_pacto_usd: numeroCsv(reg, 'total_with_pacto_usd'),
  difference_usd: numeroCsv(reg, 'difference_usd'),
}));

const linhasSensibilidades: readonly LinhaSensibilidade[] = lerCsvSimples(
  'dados/canonico/dados/sensibilidades.csv',
).map((reg) => ({
  scenario: textoCsv(reg, 'scenario'),
  setup_usd: numeroCsv(reg, 'setup_usd'),
  annual_fee_usd: numeroCsv(reg, 'annual_fee_usd'),
  retained_usd: numeroCsv(reg, 'retained_usd'),
  alternative_annual_usd: numeroCsv(reg, 'alternative_annual_usd'),
  years: numeroCsv(reg, 'years'),
  discount_rate: numeroCsv(reg, 'discount_rate'),
  extra_annual_usd: numeroCsv(reg, 'extra_annual_usd'),
  annual_equivalent_usd: numeroCsv(reg, 'annual_equivalent_usd'),
  difference_annual_equivalent_usd: numeroCsv(reg, 'difference_annual_equivalent_usd'),
}));

const cenarioBase = linhasSensibilidades.find((linha) => linha.scenario === 'base');
if (!cenarioBase) {
  throw new Error('Cenário "base" ausente em sensibilidades.csv');
}

const anoRecorrente = linhasTresAnos.find((linha) => linha.setup_usd === 0);
if (!anoRecorrente) {
  throw new Error('Ano recorrente (sem implantação) ausente em economia_tres_anos.csv');
}

const totalAlternativaTresAnos = linhasTresAnos.reduce(
  (acum, linha) => acum + linha.alternative_usd,
  0,
);
const totalComPactumTresAnos = linhasTresAnos.reduce(
  (acum, linha) => acum + linha.total_with_pacto_usd,
  0,
);
const diferencaTotalTresAnos = linhasTresAnos.reduce(
  (acum, linha) => acum + linha.difference_usd,
  0,
);
const percentualBase =
  cenarioBase.difference_annual_equivalent_usd / cenarioBase.alternative_annual_usd;

const TEXTO_DESTAQUE = `${formatarMoeda(cenarioBase.difference_annual_equivalent_usd)} por ano de economia equivalente neste cenário de três anos`;
const TEXTO_PERCENTUAL = `${formatarPercentual(percentualBase)} do custo alternativo · sem desconto financeiro`;
const TEXTO_RECORRENTE = `Depois da implantação, a economia recorrente é de ${formatarMoeda(anoRecorrente.difference_usd)} por ano. É outra medida: não se soma ao equivalente.`;

const PREMISSAS_ESPERADAS: readonly string[] = [
  `Implantação: ${formatarMoeda(cenarioBase.setup_usd)}, uma vez`,
  `Assinatura: ${formatarMoeda(cenarioBase.annual_fee_usd)} por ano`,
  `Custos que o proprietário mantém: ${formatarMoeda(cenarioBase.retained_usd)} por ano, nos dois caminhos`,
  `Alternativa sem a Pactum: ${formatarMoeda(cenarioBase.alternative_annual_usd)} por ano`,
];

const manifesto: readonly EntradaManifesto[] = JSON.parse(
  readFileSync(resolve('dados/canonico/documentos_manifesto.json'), 'utf8'),
) as EntradaManifesto[];

const docD18 = manifesto.find((entrada) => entrada.document_id === 'D18');
if (!docD18) {
  throw new Error('Documento D18 ausente em documentos_manifesto.json');
}

function extrairTrechosCanonicos(doc: EntradaManifesto): TrechosDocumento {
  const bruto = readFileSync(resolve('dados/canonico', doc.path), 'utf8');
  const linhas = bruto.replace(/\r\n/g, '\n').split('\n');
  const indiceBaseMonetaria = linhas.findIndex((linha) => linha.includes('Base monetária:'));
  const linhasAposCabecalho =
    indiceBaseMonetaria !== -1
      ? linhas
          .slice(indiceBaseMonetaria + 1)
          .map((linha) => normalizarEspacos(linha))
          .filter((linha) => linha.length > 0)
      : linhas
          .map((linha) => normalizarEspacos(linha))
          .filter((linha) => linha.length > 0 && !linha.startsWith('#') && !linha.startsWith('**'));

  const primeiroParagrafo = linhasAposCabecalho[0];
  const ultimaLinha = linhasAposCabecalho[linhasAposCabecalho.length - 1];
  if (!primeiroParagrafo || !ultimaLinha) {
    throw new Error(`Corpo canônico vazio em ${doc.document_id}`);
  }
  return {
    primeiroParagrafo,
    ultimaLinha,
    linhasCorpo: linhasAposCabecalho,
  };
}

const trechosD18 = extrairTrechosCanonicos(docD18);
const BOTAO_ABRIR_D18 = `Abrir ${docD18.document_id} — ${docD18.title}`;
const TITULO_VISOR_D18 = `${docD18.document_id} — ${docD18.title}`;
const INSTANTE_D18 = formatarInstanteNy(docD18.available_at);

function obterRotuloSensibilidade(id: string): string {
  const rotulo = ROTULOS_SENSIBILIDADES[id];
  if (!rotulo) {
    throw new Error(`Rótulo de sensibilidade não mapeado para "${id}"`);
  }
  return rotulo;
}

async function lerTextoVisivelNormalizado(alvo: Locator): Promise<string> {
  return normalizarEspacos(await alvo.innerText());
}

async function esperarH1(
  page: Page,
  titulo: string,
  opcoes?: { readonly incluirOcultos?: boolean },
): Promise<void> {
  const h1 = opcoes?.incluirOcultos
    ? page.getByRole('heading', { level: 1, includeHidden: true })
    : page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(titulo);
}

async function esperarPosicaoEvento(page: Page, numeroEvento: number): Promise<void> {
  await expect
    .poll(async () => lerTextoVisivelNormalizado(page.getByRole('main')))
    .toContain(`Evento ${numeroEvento} de 16`);
}

async function conferirProgressoOitoEtapas(page: Page, etapaAtual: string): Promise<void> {
  const nav = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });
  await expect(nav).toBeVisible();

  const textoNav = await lerTextoVisivelNormalizado(nav);
  let posicaoAnterior = -1;
  for (const nomeEtapa of ETAPAS_PROGRESSO) {
    const pos = textoNav.indexOf(nomeEtapa, posicaoAnterior + 1);
    expect(
      pos,
      `navegação de progresso deve listar "${nomeEtapa}" na ordem canônica das oito etapas (atual: "${textoNav}")`,
    ).toBeGreaterThan(posicaoAnterior);
    posicaoAnterior = pos;
  }

  const itemAtual = nav.locator('[aria-current="step"]');
  await expect(itemAtual).toHaveCount(1);
  expect(await lerTextoVisivelNormalizado(itemAtual)).toBe(etapaAtual);
}

async function conferirEtapaFuturaNaoClicavel(
  page: Page,
  nav: Locator,
  nomeEtapaFutura: string,
  tituloAtual: string,
): Promise<void> {
  await expect(
    nav.getByRole('link', { name: nomeEtapaFutura, exact: true }),
    `etapa futura "${nomeEtapaFutura}" não pode ser link`,
  ).toHaveCount(0);

  const botaoFuturo = nav.getByRole('button', { name: nomeEtapaFutura, exact: true });
  if ((await botaoFuturo.count()) > 0) {
    await expect(
      botaoFuturo,
      `etapa futura "${nomeEtapaFutura}" não pode ser botão habilitado`,
    ).toBeDisabled();
  } else {
    const itemTexto = nav.getByText(nomeEtapaFutura, { exact: true });
    await expect(itemTexto).toBeVisible();
    const temAncestralInterativo = await itemTexto.evaluate(
      (el) => el.closest('a, button, [role="button"], [role="link"], [tabindex="0"]') !== null,
    );
    expect(
      temAncestralInterativo,
      `etapa futura "${nomeEtapaFutura}" não pode estar dentro de controle interativo`,
    ).toBe(false);
    await itemTexto.click({ force: true });
    await esperarH1(page, tituloAtual);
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
  expect(medidas.scrollY, `${contexto}: documento não pode rolar verticalmente`).toBe(0);
  expect(medidas.scrollX, `${contexto}: documento não pode rolar horizontalmente`).toBe(0);
}

async function conferirRolagemInternaEmRegiaoRotulada(
  page: Page,
  escopo: Page | Locator,
  elementoInterno: Locator,
  nomeRegiao: string,
  contexto: string,
  pararNoElemento?: Locator,
): Promise<void> {
  const handleInterno = await elementoInterno.elementHandle();
  if (!handleInterno) {
    throw new Error(`${contexto}: elemento interno ausente ao verificar rolagem`);
  }
  const handleLimite = pararNoElemento ? await pararNoElemento.elementHandle() : null;

  try {
    const handleRolavel = await handleInterno.evaluateHandle(
      (interno, { limite }): { readonly el: HTMLElement | null } => {
        let atual: HTMLElement | null = interno.parentElement;
        while (atual && atual !== document.body && atual !== document.documentElement) {
          const estilo = getComputedStyle(atual);
          const rolaVertical =
            (estilo.overflowY === 'auto' ||
              estilo.overflowY === 'scroll' ||
              estilo.overflowY === 'overlay') &&
            atual.scrollHeight > atual.clientHeight + 1;
          const rolaHorizontal =
            (estilo.overflowX === 'auto' ||
              estilo.overflowX === 'scroll' ||
              estilo.overflowX === 'overlay') &&
            atual.scrollWidth > atual.clientWidth + 1;
          if (rolaVertical || rolaHorizontal) {
            return { el: atual };
          }
          if (limite && atual === limite) {
            break;
          }
          atual = atual.parentElement;
        }
        return { el: null };
      },
      { limite: handleLimite },
    );

    try {
      const temRolagemInterna = await handleRolavel.evaluate((estado) => estado.el !== null);
      if (!temRolagemInterna) {
        return;
      }

      const regioes = escopo.getByRole('region', { name: nomeRegiao, exact: true });
      const totalRegioes = await regioes.count();
      expect(
        totalRegioes,
        `${contexto}: com rolagem interna, deve existir a região rotulada "${nomeRegiao}"`,
      ).toBeGreaterThanOrEqual(1);

      let correspondeARegiao = false;
      for (let i = 0; i < totalRegioes; i += 1) {
        const handleRegiao = await regioes.nth(i).elementHandle();
        if (handleRegiao) {
          try {
            const mesmoNo = await handleRolavel.evaluate(
              (estado, regiao) => estado.el === regiao,
              handleRegiao,
            );
            if (mesmoNo) {
              correspondeARegiao = true;
              break;
            }
          } finally {
            await handleRegiao.dispose();
          }
        }
      }

      expect(
        correspondeARegiao,
        `${contexto}: o contêiner que rola internamente deve ser a região rotulada "${nomeRegiao}"`,
      ).toBe(true);

      await handleRolavel.evaluate((estado) => {
        const el = estado.el;
        if (!el) {
          return;
        }
        if (el.scrollHeight > el.clientHeight + 1) {
          el.scrollTop = el.scrollHeight;
        }
        if (el.scrollWidth > el.clientWidth + 1) {
          el.scrollLeft = el.scrollWidth;
        }
      });
      await conferirSemRolagemDoDocumento(page, `${contexto} após rolar "${nomeRegiao}"`);
      await handleRolavel.evaluate((estado) => {
        const el = estado.el;
        if (!el) {
          return;
        }
        el.scrollTop = 0;
        el.scrollLeft = 0;
      });
    } finally {
      await handleRolavel.dispose();
    }
  } finally {
    await handleInterno.dispose();
    if (handleLimite) {
      await handleLimite.dispose();
    }
  }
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

async function conferirAlvo44px(alvo: Locator, descricao: string): Promise<void> {
  await alvo.scrollIntoViewIfNeeded();
  const rect = await obterRetanguloViewport(alvo, descricao);
  expect(
    rect.width,
    `${descricao} deve ter largura >= 44 px (atual: ${rect.width})`,
  ).toBeGreaterThanOrEqual(44);
  expect(
    rect.height,
    `${descricao} deve ter altura >= 44 px (atual: ${rect.height})`,
  ).toBeGreaterThanOrEqual(44);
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

async function conferirMovimentoZerado(controle: Locator, rotulo: string): Promise<void> {
  await controle.scrollIntoViewIfNeeded();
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
    `transitionDuration de ${rotulo} deve ser 0 em prefers-reduced-motion (atual: ${duracoes.transicao})`,
  ).toBe(true);
  expect(
    animacaoZerada,
    `animationDuration de ${rotulo} deve ser 0 em prefers-reduced-motion (atual: ${duracoes.animacao})`,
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
    const atributos = [
      ...document.querySelectorAll('[aria-label],[alt],[title],[aria-valuetext],[aria-description]'),
    ]
      .map((el) =>
        ['aria-label', 'alt', 'title', 'aria-valuetext', 'aria-description']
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

test('etapa 7 (A conta): chegada por Avançar história em E14 e por URL direta, cabeçalho sem Posição, progresso de 8 itens, fala e região viva, pose analisando, selo, destaque, tabela de 3 anos, premissas, recorrente, ordem do DOM e visor D18 (API-ECONOMIA Parte B; API-JORNADA v2.3; API-EVIDENCIAS; roteiro §11 e §18)', async ({
  page,
}) => {
  // Conferência de derivação dos CSVs contra os valores do roteiro §11 e §18.2
  expect(linhasTresAnos).toHaveLength(3);
  expect(linhasSensibilidades).toHaveLength(10);
  expect(formatarMoeda(totalComPactumTresAnos)).toBe('US$ 570 mil');
  expect(formatarMoeda(totalAlternativaTresAnos)).toBe('US$ 750 mil');
  expect(formatarDiferenca(diferencaTotalTresAnos)).toBe('+US$ 180 mil');
  expect(formatarPercentual(percentualBase)).toBe('24%');
  expect(formatarMoeda(anoRecorrente.difference_usd)).toBe('US$ 80 mil');

  // 1. Chegada por "Avançar história" em E14
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);

  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // Cabeçalho sem "Posição" e sem indicador "Evento n de 16"
  const cabecalho = page.getByRole('banner');
  await expect(cabecalho.getByRole('img', { name: 'Pactum', exact: true })).toBeVisible();
  await expect(cabecalho.getByText('Cenário fictício · 2035', { exact: true })).toBeVisible();
  expect(await lerTextoVisivelNormalizado(cabecalho)).not.toContain('Posição');

  const main = page.getByRole('main');
  const textoMain = await lerTextoVisivelNormalizado(main);
  expect(textoMain).not.toMatch(/Evento \d+ de 16/);
  expect(textoMain).not.toMatch(/\bPacto\b/);

  // Não mostra cartões de evento/assuntos de E00..E14 nem rótulo de destaque no palco
  for (const assunto of ['Água da rede', 'Aporte comunitário', 'Garantia', 'Continuidade']) {
    await expect(
      page.getByRole('region', { name: assunto }),
      `etapa 7 não deve mostrar cartão "${assunto}"`,
    ).toHaveCount(0);
  }
  const palco = page.getByRole('region', { name: NOME_REGIAO_PALCO });
  await expect(palco).toBeVisible();
  await expect(palco.getByText(/\bUM-01\b/)).toHaveCount(0);
  await expect(palco.getByText(/\bAcordo\b/)).toHaveCount(0);

  // Progresso com 8 itens na ordem, "A conta" com aria-current="step", "Conclusão" futura não clicável
  await conferirProgressoOitoEtapas(page, 'A conta');
  const navProgresso = page.getByRole('navigation', { name: NOME_NAV_PROGRESSO });
  await conferirEtapaFuturaNaoClicavel(page, navProgresso, 'Conclusão', TITULO_CONTA);

  // Guia: fala exata da analista e retrato com data-pose="analisando"
  const guia = page.getByRole('region', { name: NOME_REGIAO_GUIA });
  await expect(guia).toBeVisible();
  await expect
    .poll(async () => {
      const paragrafos = await guia
        .locator('p')
        .evaluateAll((ps) => ps.map((p) => p.textContent ?? ''));
      return paragrafos.some((p) => normalizarEspacos(p) === FALA_CONTA);
    })
    .toBe(true);

  const retrato = guia.getByRole('img', { name: NOME_ACESSIVEL_RETRATO, exact: true });
  await expect(retrato).toBeVisible();
  await expect(retrato).toHaveAttribute('data-pose', 'analisando');
  await expect(retrato).toHaveAttribute('alt', NOME_ACESSIVEL_RETRATO);
  await expect(retrato).not.toHaveAttribute('role');
  await expect(retrato).not.toHaveAttribute('title');
  await expect(page.locator('[data-pose]')).toHaveCount(1);
  await expect
    .poll(async () =>
      retrato.evaluate(
        (el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0,
      ),
    )
    .toBe(true);

  // Região viva anuncia "<título>. <fala>" depois do passo
  const anuncioEsperado = `${TITULO_CONTA}. ${FALA_CONTA}`;
  const regioesPolite = page.getByRole('status').and(page.locator('[aria-live="polite"]'));
  await expect
    .poll(
      async () => {
        const textos = await regioesPolite.evaluateAll((els) =>
          els.map((el) => el.textContent ?? ''),
        );
        return textos.some((t) => normalizarEspacos(t) === anuncioEsperado);
      },
      { message: `região viva deve anunciar "${anuncioEsperado}" ao chegar na etapa 7` },
    )
    .toBe(true);

  // Controles da etapa 7
  const botaoConclusao = page.getByRole('button', { name: 'Ir para a conclusão', exact: true });
  const botaoVoltar = page.getByRole('button', { name: 'Voltar', exact: true });
  const botaoReiniciar = page.getByRole('button', { name: 'Reiniciar caso', exact: true });
  await expect(botaoConclusao).toBeVisible();
  await expect(botaoConclusao).toBeEnabled();
  await expect(botaoVoltar).toBeVisible();
  await expect(botaoVoltar).toBeEnabled();
  await expect(botaoReiniciar).toBeVisible();
  await expect(botaoReiniciar).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Avançar história', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Começar caso', exact: true })).toHaveCount(0);

  // 1. Selo de hipótese
  const secaoHipotese = page.getByRole('region', { name: NOME_SECAO_HIPOTESE });
  await expect(secaoHipotese).toBeVisible();
  expect(await secaoHipotese.evaluate((el) => el.tagName)).toBe('SECTION');
  await expect(secaoHipotese.getByText(NOME_SECAO_HIPOTESE, { exact: true }).first()).toBeVisible();
  expect(await lerTextoVisivelNormalizado(secaoHipotese)).toContain(TEXTO_HIPOTESE);

  // 2. Destaque e linha do percentual
  expect(textoMain).toContain(TEXTO_DESTAQUE);
  expect(textoMain).toContain(TEXTO_PERCENTUAL);
  const elDestaque = main.getByText(/por ano de economia equivalente neste cenário de três anos/);
  const elPercentual = main.getByText(/do custo alternativo · sem desconto financeiro/);
  await elDestaque.scrollIntoViewIfNeeded();
  await expect(elDestaque).toBeVisible();
  await elPercentual.scrollIntoViewIfNeeded();
  await expect(elPercentual).toBeVisible();

  // 3. Tabela "Comparação em três anos" com caption, cabeçalhos de coluna e linha e 12 valores
  const tabelaTresAnos = page.getByRole('table', { name: CAPTION_TRES_ANOS });
  await tabelaTresAnos.scrollIntoViewIfNeeded();
  await expect(tabelaTresAnos).toBeVisible();

  const captionTresAnos = tabelaTresAnos.locator('caption');
  await expect(captionTresAnos).toHaveCount(1);
  expect(await lerTextoVisivelNormalizado(captionTresAnos)).toBe(CAPTION_TRES_ANOS);

  const celulasCabecalho = tabelaTresAnos.locator('thead tr').first().locator('th, td');
  await expect(celulasCabecalho).toHaveCount(5);
  const textoVisivelPrimeiraCelula = await celulasCabecalho.nth(0).evaluate((el) => {
    const filhosVisiveis = [...el.querySelectorAll('*')].filter((filho) => {
      const rect = filho.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    });
    if (filhosVisiveis.length === 0 && el.children.length > 0) {
      return '';
    }
    return (el.textContent ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
  });
  expect(textoVisivelPrimeiraCelula).toBe('');

  const colunasEsperadas = ['Ano 1', 'Ano 2', 'Ano 3', 'Três anos'] as const;
  for (const [idx, nomeColuna] of colunasEsperadas.entries()) {
    const celula = celulasCabecalho.nth(idx + 1);
    expect(await celula.evaluate((el) => el.tagName)).toBe('TH');
    expect(await lerTextoVisivelNormalizado(celula)).toBe(nomeColuna);
  }

  const linhasEsperadasTresAnos: readonly {
    readonly cabecalho: string;
    readonly valores: readonly string[];
  }[] = [
    {
      cabecalho: 'Alternativa equivalente',
      valores: [
        ...linhasTresAnos.map((l) => formatarMoeda(l.alternative_usd)),
        formatarMoeda(totalAlternativaTresAnos),
      ],
    },
    {
      cabecalho: 'Com Pactum, inclusive implantação',
      valores: [
        ...linhasTresAnos.map((l) => formatarMoeda(l.total_with_pacto_usd)),
        formatarMoeda(totalComPactumTresAnos),
      ],
    },
    {
      cabecalho: 'Diferença a favor da Pactum',
      valores: [
        ...linhasTresAnos.map((l) => formatarDiferenca(l.difference_usd)),
        formatarDiferenca(diferencaTotalTresAnos),
      ],
    },
  ];

  const linhasCorpoTresAnos = tabelaTresAnos.locator('tbody tr');
  await expect(linhasCorpoTresAnos).toHaveCount(3);
  for (const [idxLinha, esperada] of linhasEsperadasTresAnos.entries()) {
    const linha = linhasCorpoTresAnos.nth(idxLinha);
    const thLinha = linha.locator('th[scope="row"]');
    await expect(
      thLinha,
      `linha "${esperada.cabecalho}" deve usar th[scope="row"]`,
    ).toHaveCount(1);
    expect(await lerTextoVisivelNormalizado(thLinha)).toBe(esperada.cabecalho);

    const celulasDados = linha.locator('td');
    await expect(celulasDados).toHaveCount(4);
    for (const [idxCol, valorEsperado] of esperada.valores.entries()) {
      expect(
        await lerTextoVisivelNormalizado(celulasDados.nth(idxCol)),
        `tabela 3 anos (${esperada.cabecalho}, coluna ${idxCol + 1})`,
      ).toBe(valorEsperado);
    }
  }

  // 4. Lista "Premissas do cenário"
  const listaPremissas = page.getByRole('list', { name: NOME_LISTA_PREMISSAS });
  await listaPremissas.scrollIntoViewIfNeeded();
  await expect(listaPremissas).toBeVisible();
  const itensPremissas = listaPremissas.getByRole('listitem');
  await expect(itensPremissas).toHaveCount(PREMISSAS_ESPERADAS.length);
  for (const [idx, textoPremissa] of PREMISSAS_ESPERADAS.entries()) {
    expect(await lerTextoVisivelNormalizado(itensPremissas.nth(idx))).toBe(textoPremissa);
  }

  // 5. Frase da economia recorrente
  expect(textoMain).toContain(TEXTO_RECORRENTE);
  const elRecorrente = main.getByText(/Depois da implantação, a economia recorrente/);
  await elRecorrente.scrollIntoViewIfNeeded();
  await expect(elRecorrente).toBeVisible();

  // 6. Botão "Ver sensibilidades"
  const botaoSensibilidades = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await botaoSensibilidades.scrollIntoViewIfNeeded();
  await expect(botaoSensibilidades).toBeVisible();

  // 7. Seção "Evidências deste passo" com somente o D18
  const secaoEvidencias = page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }).first();
  await secaoEvidencias.scrollIntoViewIfNeeded();
  await expect(secaoEvidencias).toBeVisible();
  expect(await secaoEvidencias.evaluate((el) => el.tagName)).toBe('SECTION');
  await expect(secaoEvidencias.getByRole('list')).toHaveCount(1);
  await expect(secaoEvidencias.getByRole('listitem')).toHaveCount(1);
  await expect(secaoEvidencias.getByRole('button')).toHaveCount(1);

  const textoItemD18 = await lerTextoVisivelNormalizado(secaoEvidencias.getByRole('listitem'));
  expect(textoItemD18).toContain(docD18.document_id);
  expect(textoItemD18).toContain(docD18.title);
  expect(textoItemD18).toContain(`Disponível desde ${INSTANTE_D18}`);

  const botaoD18 = secaoEvidencias.getByRole('button', { name: BOTAO_ABRIR_D18, exact: true });
  await expect(botaoD18).toBeVisible();

  // Ordem do DOM na coluna direita, depois do guia (API-ECONOMIA Parte B §Conteúdo da etapa 7)
  const ordemDom: readonly { readonly nome: string; readonly locator: Locator }[] = [
    { nome: 'guia', locator: guia },
    { nome: 'selo de hipótese', locator: secaoHipotese },
    { nome: 'destaque', locator: elDestaque },
    { nome: 'linha do percentual', locator: elPercentual },
    { nome: 'tabela de três anos', locator: tabelaTresAnos },
    { nome: 'lista de premissas', locator: listaPremissas },
    { nome: 'economia recorrente', locator: elRecorrente },
    { nome: 'botão Ver sensibilidades', locator: botaoSensibilidades },
    { nome: 'evidências deste passo', locator: secaoEvidencias },
  ];
  for (let i = 0; i < ordemDom.length - 1; i += 1) {
    const atual = ordemDom[i];
    const proximo = ordemDom[i + 1];
    if (atual && proximo) {
      await conferirPrecedenciaDom(
        atual.locator,
        proximo.locator,
        `etapa 7: ${atual.nome} → ${proximo.nome}`,
      );
    }
  }

  // Não anuncia conta interna da própria Pactum fora do D18 (roteiro §11)
  expect(textoMain.toLowerCase()).not.toContain('custos diretos');
  expect(textoMain.toLowerCase()).not.toContain('contribuição');
  expect(textoMain).not.toContain('US$ 90 mil');

  // Visor do D18 abre o texto canônico completo e devolve foco ao botão
  await botaoD18.click();
  const visorD18 = page.getByRole('dialog', { name: TITULO_VISOR_D18, exact: true });
  await expect(visorD18).toBeVisible();
  await expect
    .poll(async () => lerTextoVisivelNormalizado(visorD18))
    .toContain(trechosD18.primeiroParagrafo);

  const textoVisorD18 = await lerTextoVisivelNormalizado(visorD18);
  const capturaEmissor = textoVisorD18.match(
    new RegExp(
      `Emissor:?\\s+(?!fict[ií]cio)(.+?)(?=\\s+Dispon[ií]vel desde\\b|\\s+Vers[aã]o do cen[aá]rio\\b|\\s+${escaparRegex(SELO_DOCUMENTO_SINTETICO)}\\b|\\s+${escaparRegex(ROTULO_FECHAR_DOCUMENTO)}\\b|$)`,
      'i',
    ),
  );
  expect(capturaEmissor).not.toBeNull();
  expect(capturaEmissor?.[1]?.trim() ?? '').toMatch(PADRAO_EMISSOR_OWNER);
  expect(textoVisorD18).toMatch(new RegExp(`Disponível desde:?\\s+${escaparRegex(INSTANTE_D18)}`));
  expect(textoVisorD18).toMatch(
    new RegExp(
      `Versão do cenário:?\\s+${escaparRegex(VERSAO_CENARIO)}\\s*·\\s*${escaparRegex(docD18.sha256.slice(0, 12))}`,
    ),
  );
  await expect(visorD18.getByText(SELO_DOCUMENTO_SINTETICO, { exact: false })).toBeVisible();

  for (const linhaCanonica of trechosD18.linhasCorpo) {
    expect(textoVisorD18).toContain(linhaCanonica);
  }

  await visorD18.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(visorD18).toBeHidden();
  await expect(botaoD18).toBeFocused();
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // 2. Chegada direta por URL ?v=2.0&tela=conta: região viva silenciosa no carregamento e reload mantém etapa 7
  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);
  await conferirProgressoOitoEtapas(page, 'A conta');

  const textosStatusIniciais = await regioesPolite.evaluateAll((els) =>
    els.map((el) => el.textContent ?? ''),
  );
  expect(
    textosStatusIniciais.length,
    'deve existir ao menos uma região viva polite montada em ?v=2.0&tela=conta',
  ).toBeGreaterThanOrEqual(1);
  for (const texto of textosStatusIniciais) {
    expect(normalizarEspacos(texto), 'região viva deve iniciar silenciosa em ?v=2.0&tela=conta').toBe(
      '',
    );
  }

  await page.reload({ waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conta');
});

test('diálogo Sensibilidades do cenário: texto, tabela Dez cenários na ordem com dez rótulos e valores do CSV, duas notas, contenção e retorno de foco (expect.poll), fechamento por botão e Escape, bloqueio de teclado da jornada e fechamento no histórico (API-ECONOMIA Parte B §Sensibilidades sob demanda; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  // Cria histórico E14 -> etapa 7 para testar fechamento pelo histórico
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);

  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  const botaoSensibilidades = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await botaoSensibilidades.scrollIntoViewIfNeeded();
  await expect(botaoSensibilidades).toBeVisible();

  // Abre por clique e valida todo o conteúdo do diálogo
  await botaoSensibilidades.click();
  const dialogo = page.getByRole('dialog', {
    name: TITULO_DIALOGO_SENSIBILIDADES,
    exact: true,
  });
  await expect(dialogo).toBeVisible();
  await expect(
    dialogo.getByRole('heading', { name: TITULO_DIALOGO_SENSIBILIDADES, exact: true }).first(),
  ).toBeVisible();

  const textoDialogo = await lerTextoVisivelNormalizado(dialogo);
  expect(textoDialogo).toContain(TEXTO_INTRO_SENSIBILIDADES);
  expect(textoDialogo).toContain(NOTA_DESCONTO_SENSIBILIDADES);
  expect(textoDialogo).toContain(NOTA_EMPATE_SENSIBILIDADES);

  // Tabela "Dez cenários" com caption, cabeçalhos de coluna e linha e 10 linhas na ordem do CSV
  const tabelaSensibilidades = dialogo.getByRole('table', { name: CAPTION_DEZ_CENARIOS });
  await expect(tabelaSensibilidades).toBeVisible();

  const captionDez = tabelaSensibilidades.locator('caption');
  await expect(captionDez).toHaveCount(1);
  expect(await lerTextoVisivelNormalizado(captionDez)).toBe(CAPTION_DEZ_CENARIOS);

  const cabecalhosColuna = tabelaSensibilidades.locator('thead tr').first().locator('th');
  await expect(cabecalhosColuna).toHaveCount(4);
  const colunasEsperadas = [
    'Cenário',
    'Com Pactum',
    'Alternativa',
    'Diferença a favor da Pactum',
  ] as const;
  for (const [idx, nomeColuna] of colunasEsperadas.entries()) {
    expect(await lerTextoVisivelNormalizado(cabecalhosColuna.nth(idx))).toBe(nomeColuna);
  }

  const linhasTabela = tabelaSensibilidades.locator('tbody tr');
  await expect(linhasTabela).toHaveCount(linhasSensibilidades.length);

  for (const [idx, linhaCsv] of linhasSensibilidades.entries()) {
    const tr = linhasTabela.nth(idx);
    const cabecalhoLinha = tr.getByRole('rowheader');
    await expect(
      cabecalhoLinha,
      `cenário "${linhaCsv.scenario}" deve usar cabeçalho de linha (rowheader)`,
    ).toHaveCount(1);
    expect(
      await lerTextoVisivelNormalizado(cabecalhoLinha),
      `rótulo do cenário #${idx + 1} (${linhaCsv.scenario})`,
    ).toBe(obterRotuloSensibilidade(linhaCsv.scenario));

    const celulas = tr.locator('td');
    await expect(celulas).toHaveCount(3);
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(0)),
      `Com Pactum de ${linhaCsv.scenario}`,
    ).toBe(formatarMoeda(linhaCsv.annual_equivalent_usd));
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(1)),
      `Alternativa de ${linhaCsv.scenario}`,
    ).toBe(formatarMoeda(linhaCsv.alternative_annual_usd));
    expect(
      await lerTextoVisivelNormalizado(celulas.nth(2)),
      `Diferença de ${linhaCsv.scenario}`,
    ).toBe(formatarDiferenca(linhaCsv.difference_annual_equivalent_usd));
  }

  // Foco inicial contido e contenção de foco por Tab usando expect.poll
  await expect
    .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
      message: 'foco inicial deve estar contido no diálogo de sensibilidades',
    })
    .toBe(true);

  const botaoFechar = dialogo.getByRole('button', {
    name: ROTULO_FECHAR_SENSIBILIDADES,
    exact: true,
  });
  await expect(botaoFechar).toBeVisible();

  let fechadorFocadoPorTab = false;
  for (let passoTab = 0; passoTab < 6; passoTab += 1) {
    await page.keyboard.press('Tab');
    await expect
      .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
        message: `foco deve permanecer contido no diálogo após Tab #${passoTab + 1}`,
      })
      .toBe(true);
    if (await botaoFechar.evaluate((el) => el === document.activeElement)) {
      fechadorFocadoPorTab = true;
    }
  }
  expect(fechadorFocadoPorTab, 'botão "Fechar sensibilidades" deve receber foco por Tab').toBe(true);

  // Teclas da jornada bloqueadas com o diálogo aberto
  for (const tecla of ['ArrowRight', 'ArrowLeft', 'Home'] as const) {
    await page.keyboard.press(tecla);
    await expect(dialogo, `tecla ${tecla} não pode fechar o diálogo`).toBeVisible();
    expect(
      new URL(page.url()).search,
      `tecla ${tecla} não pode navegar enquanto o diálogo de sensibilidades está aberto`,
    ).toBe('?v=2.0&tela=conta');
    await esperarH1(page, TITULO_CONTA, { incluirOcultos: true });
  }

  // Fechamento por "Fechar sensibilidades" devolve foco ao botão "Ver sensibilidades"
  await botaoFechar.click();
  await expect(dialogo).toBeHidden();
  await expect(
    botaoSensibilidades,
    'foco deve retornar ao botão "Ver sensibilidades" após fechar pelo botão',
  ).toBeFocused();

  // Reabre por teclado (Enter com botão focado) e fecha por Escape com retorno de foco visível
  await page.keyboard.press('Enter');
  await expect(dialogo).toBeVisible();
  await expect
    .poll(async () => dialogo.evaluate((el) => el.contains(document.activeElement)), {
      message: 'foco deve entrar no diálogo ao reabrir por teclado',
    })
    .toBe(true);

  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(
    botaoSensibilidades,
    'foco deve retornar ao botão "Ver sensibilidades" após fechar por Escape',
  ).toBeFocused();
  expect(
    await temFocoVisivel(botaoSensibilidades),
    'botão "Ver sensibilidades" deve exibir foco visível ao retomar foco via teclado',
  ).toBe(true);

  // Fechamento automático na troca de passo pelo histórico (goBack -> E14, goForward -> etapa 7)
  await botaoSensibilidades.click();
  await expect(dialogo).toBeVisible();

  await page.goBack();
  await expect(
    page.getByRole('dialog'),
    'diálogo de sensibilidades deve fechar ao voltar para E14 pelo histórico',
  ).toBeHidden();
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');

  await page.goForward();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');
  await expect(
    page.getByRole('dialog'),
    'diálogo de sensibilidades não pode reabrir sozinho ao retornar à etapa 7 pelo histórico',
  ).toBeHidden();
});

test('controles Ir para a conclusão, Voltar e Reiniciar caso com pushState/popstate no mesmo documento e teclado ArrowRight, ArrowLeft e Home na etapa 7 (API-ECONOMIA Parte B §Etapas; API-JORNADA v2.3)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&evento=E14', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);

  // Instala sentinela para garantir pushState/popstate sem recarregar o documento
  await page.evaluate(() => {
    (window as Window & { __pactumEconomiaMesmoDoc?: string }).__pactumEconomiaMesmoDoc =
      'sem-recarregar';
  });

  // E14 -> etapa 7 (pushState)
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // Etapa 7 -> etapa 8 Conclusão via "Ir para a conclusão" (pushState)
  await page.getByRole('button', { name: 'Ir para a conclusão', exact: true }).click();
  await esperarH1(page, TITULO_CONCLUSAO);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conclusao');

  // popstate: Conclusão -> etapa 7 -> E14 -> etapa 7 no mesmo documento
  await page.goBack();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');
  expect(
    await page.evaluate(
      () => (window as Window & { __pactumEconomiaMesmoDoc?: string }).__pactumEconomiaMesmoDoc,
    ),
  ).toBe('sem-recarregar');

  await page.goBack();
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');
  expect(
    await page.evaluate(
      () => (window as Window & { __pactumEconomiaMesmoDoc?: string }).__pactumEconomiaMesmoDoc,
    ),
  ).toBe('sem-recarregar');

  await page.goForward();
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // Botão "Voltar" na etapa 7 leva a E14
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');

  // Teclado: E14 -> etapa 7 -> Conclusão -> etapa 7 -> E14 -> etapa 7 -> etapa 1
  await page.keyboard.press('ArrowRight');
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // Modificadores não navegam
  await page.keyboard.press('Alt+ArrowRight');
  await esperarH1(page, TITULO_CONTA);
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conta');
  await page.keyboard.press('Alt+ArrowLeft');
  await esperarH1(page, TITULO_CONTA);
  expect(new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // ArrowRight na etapa 7 leva à Conclusão
  await page.keyboard.press('ArrowRight');
  await esperarH1(page, TITULO_CONCLUSAO);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conclusao');

  // ArrowLeft na Conclusão volta à etapa 7
  await page.keyboard.press('ArrowLeft');
  await esperarH1(page, TITULO_CONTA);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=conta');

  // ArrowLeft na etapa 7 volta a E14
  await page.keyboard.press('ArrowLeft');
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');

  // Volta à etapa 7 e Home leva à etapa 1
  await page.keyboard.press('ArrowRight');
  await esperarH1(page, TITULO_CONTA);
  await page.keyboard.press('Home');
  await esperarH1(page, TITULO_INICIO);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');

  // Botão "Reiniciar caso" na etapa 7 leva à etapa 1
  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);
  await page.getByRole('button', { name: 'Reiniciar caso', exact: true }).click();
  await esperarH1(page, TITULO_INICIO);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&tela=inicio');
});

test('sem rolagem do documento, axe sem violação séria/crítica na etapa 7 e com diálogo aberto, alvos >= 44 px, movimento reduzido e ausência de vazamento da etapa 7 em E00 e E14 (API-ECONOMIA Parte B §Visual, acessibilidade e vazamento; ACCESSIBILITY; stack §6.3, §13.2)', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloViewport = `${viewport.width}×${viewport.height}`;

  // 1. Rolagem, axe e alvos de 44 px na etapa 7 e no diálogo de sensibilidades
  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);
  await conferirSemRolagemDoDocumento(page, `etapa 7 em ${rotuloViewport}`);

  // Se a coluna da direita tiver rolagem interna, o contêiner que rola deve ser a região rotulada "Conta do cenário"
  await conferirRolagemInternaEmRegiaoRotulada(
    page,
    page,
    page.getByRole('region', { name: NOME_SECAO_HIPOTESE }),
    NOME_REGIAO_CONTA,
    `etapa 7 (hipótese) em ${rotuloViewport}`,
  );
  await conferirRolagemInternaEmRegiaoRotulada(
    page,
    page,
    page.getByRole('list', { name: NOME_LISTA_PREMISSAS }),
    NOME_REGIAO_CONTA,
    `etapa 7 (premissas) em ${rotuloViewport}`,
  );

  const axeEtapa = await new AxeBuilder({ page }).analyze();
  expect(
    axeEtapa.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    `violações axe sérias/críticas na etapa 7 em ${rotuloViewport}`,
  ).toEqual([]);

  await conferirAlvo44px(
    page.getByRole('button', { name: 'Ir para a conclusão', exact: true }),
    `botão "Ir para a conclusão" em ${rotuloViewport}`,
  );
  await conferirAlvo44px(
    page.getByRole('button', { name: 'Voltar', exact: true }),
    `botão "Voltar" em ${rotuloViewport}`,
  );
  await conferirAlvo44px(
    page.getByRole('button', { name: 'Reiniciar caso', exact: true }),
    `botão "Reiniciar caso" em ${rotuloViewport}`,
  );

  const botaoSensibilidades = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await conferirAlvo44px(botaoSensibilidades, `botão "${ROTULO_VER_SENSIBILIDADES}" em ${rotuloViewport}`);

  const botaoD18 = page
    .getByRole('region', { name: NOME_SECAO_EVIDENCIAS })
    .first()
    .getByRole('button', { name: BOTAO_ABRIR_D18, exact: true });
  await conferirAlvo44px(botaoD18, `botão "${BOTAO_ABRIR_D18}" em ${rotuloViewport}`);

  // Abre diálogo de sensibilidades: sem rolagem do documento, axe limpo e alvo >= 44 px
  await botaoSensibilidades.click();
  const dialogo = page.getByRole('dialog', {
    name: TITULO_DIALOGO_SENSIBILIDADES,
    exact: true,
  });
  await expect(dialogo).toBeVisible();
  await conferirSemRolagemDoDocumento(page, `diálogo de sensibilidades em ${rotuloViewport}`);

  // Se a tabela de sensibilidades tiver rolagem interna, o contêiner que rola deve ser a região rotulada "Tabela de sensibilidades"
  const tabelaSensibilidades = dialogo.getByRole('table', { name: CAPTION_DEZ_CENARIOS });
  await expect(tabelaSensibilidades).toBeVisible();
  await conferirRolagemInternaEmRegiaoRotulada(
    page,
    dialogo,
    tabelaSensibilidades,
    NOME_REGIAO_TABELA_SENSIBILIDADES,
    `diálogo de sensibilidades em ${rotuloViewport}`,
    dialogo,
  );

  const axeDialogo = await new AxeBuilder({ page }).analyze();
  expect(
    axeDialogo.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    `violações axe sérias/críticas com diálogo de sensibilidades aberto em ${rotuloViewport}`,
  ).toEqual([]);

  const botaoFechar = dialogo.getByRole('button', {
    name: ROTULO_FECHAR_SENSIBILIDADES,
    exact: true,
  });
  await conferirAlvo44px(botaoFechar, `botão "${ROTULO_FECHAR_SENSIBILIDADES}" em ${rotuloViewport}`);

  await botaoFechar.click();
  await expect(dialogo).toBeHidden();

  // 2. prefers-reduced-motion: sem transições nem animações contínuas
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);

  await conferirMovimentoZerado(
    page.getByRole('button', { name: 'Ir para a conclusão', exact: true }),
    'Ir para a conclusão',
  );
  const botaoSensReduzido = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await conferirMovimentoZerado(botaoSensReduzido, ROTULO_VER_SENSIBILIDADES);
  await botaoSensReduzido.click();
  const dialogoReduzido = page.getByRole('dialog', {
    name: TITULO_DIALOGO_SENSIBILIDADES,
    exact: true,
  });
  await expect(dialogoReduzido).toBeVisible();
  await conferirMovimentoZerado(
    dialogoReduzido.getByRole('button', { name: ROTULO_FECHAR_SENSIBILIDADES, exact: true }),
    ROTULO_FECHAR_SENSIBILIDADES,
  );
  const animacoesAtivas = await dialogoReduzido.evaluate(
    (el) =>
      el
        .getAnimations({ subtree: true })
        .filter((anim) => anim.playState !== 'finished' && anim.playState !== 'idle').length,
  );
  expect(animacoesAtivas, 'diálogo de sensibilidades não deve ter animação contínua ativa').toBe(0);
  await page.keyboard.press('Escape');
  await expect(dialogoReduzido).toBeHidden();

  // 3. Vazamento temporal: fala, destaque e rótulos da etapa 7 ausentes em E00 e E14
  const proibidosAntesDaEtapa7: readonly string[] = [
    FALA_CONTA,
    extrairPrimeiraFrase(FALA_CONTA),
    TITULO_CONTA,
    NOME_SECAO_HIPOTESE,
    TEXTO_HIPOTESE,
    TEXTO_DESTAQUE,
    TEXTO_PERCENTUAL,
    CAPTION_TRES_ANOS,
    'Alternativa equivalente',
    'Com Pactum, inclusive implantação',
    'Diferença a favor da Pactum',
    NOME_LISTA_PREMISSAS,
    ...PREMISSAS_ESPERADAS,
    TEXTO_RECORRENTE,
    ROTULO_VER_SENSIBILIDADES,
    TITULO_DIALOGO_SENSIBILIDADES,
    CAPTION_DEZ_CENARIOS,
    ...Object.values(ROTULOS_SENSIBILIDADES),
  ];

  const passosAnteriores: readonly {
    readonly url: string;
    readonly titulo: string;
    readonly numeroEvento: number;
    readonly nome: string;
  }[] = [
    { url: '/?v=2.0&evento=E00', titulo: TITULO_EV_INCOMPLETA, numeroEvento: 1, nome: 'E00' },
    { url: '/?v=2.0&evento=E14', titulo: TITULO_CONTINUIDADE, numeroEvento: 16, nome: 'E14' },
  ];

  for (const passo of passosAnteriores) {
    await page.goto(passo.url, { waitUntil: 'domcontentloaded' });
    await selecionarPortugues(page);
    await esperarH1(page, passo.titulo);
    await esperarPosicaoEvento(page, passo.numeroEvento);

    const superficies = await coletarSuperficiesDeTexto(page);
    for (const proibido of proibidosAntesDaEtapa7) {
      expect(
        superficies.corpoTexto,
        `vazamento de "${proibido}" no DOM em ${passo.nome}`,
      ).not.toContain(proibido);
      expect(
        superficies.corpoVisivel,
        `vazamento de "${proibido}" no texto visível em ${passo.nome}`,
      ).not.toContain(proibido);
      expect(
        superficies.atributos,
        `vazamento de "${proibido}" em atributos acessíveis em ${passo.nome}`,
      ).not.toContain(proibido);
      expect(
        superficies.regiaoViva,
        `vazamento de "${proibido}" na região viva em ${passo.nome}`,
      ).not.toContain(proibido);
    }
  }

  // Também garante que voltar da etapa 7 para E14 limpa qualquer vestígio da etapa 7 (inclusive região viva)
  await page.getByRole('button', { name: 'Avançar história', exact: true }).click();
  await esperarH1(page, TITULO_CONTA);
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await esperarH1(page, TITULO_CONTINUIDADE);
  await esperarPosicaoEvento(page, 16);

  const superficiesAposVoltar = await coletarSuperficiesDeTexto(page);
  for (const proibido of [
    extrairPrimeiraFrase(FALA_CONTA),
    TITULO_CONTA,
    TEXTO_DESTAQUE,
    CAPTION_TRES_ANOS,
    ROTULO_VER_SENSIBILIDADES,
  ]) {
    expect(superficiesAposVoltar.corpoTexto).not.toContain(proibido);
    expect(superficiesAposVoltar.atributos).not.toContain(proibido);
    expect(superficiesAposVoltar.regiaoViva).not.toContain(proibido);
  }
});

interface MedicaoRolagemEconomia {
  readonly scrollHeight: number;
  readonly clientHeight: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
  readonly excede: boolean;
  readonly tabindex: string | null;
}

type PosicaoFocoRelativaEconomia = 'antes' | 'proprio' | 'dentro' | 'depois' | 'fora';

async function medirConteinerRolavelEconomia(alvo: Locator): Promise<MedicaoRolagemEconomia> {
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

async function escolherConteinerRolavelEconomia(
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

async function lerPosicaoFocoRelativaEconomia(
  conteiner: Locator,
): Promise<PosicaoFocoRelativaEconomia> {
  return conteiner.evaluate((el): PosicaoFocoRelativaEconomia => {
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

async function posicionarFocoNoInicioDaPaginaEconomia(page: Page): Promise<void> {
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

async function focarControlePorTabEconomia(
  page: Page,
  alvo: Locator,
  maxPassos: number,
  descricao: string,
): Promise<void> {
  await posicionarFocoNoInicioDaPaginaEconomia(page);
  let encontrou = false;
  for (let passo = 0; passo < maxPassos; passo += 1) {
    await page.keyboard.press('Tab');
    const estaFocado = await alvo.evaluate((el) => el === document.activeElement);
    if (estaFocado) {
      encontrou = true;
      break;
    }
  }
  expect(encontrou, `${descricao} deve ser alcançável por teclado (Tab)`).toBe(true);
  await expect
    .poll(async () => alvo.evaluate((el) => el === document.activeElement), {
      message: `${descricao} deve permanecer focado após Tab`,
    })
    .toBe(true);
}

async function conferirRegiaoRolavelA1NaPaginaEconomia(
  page: Page,
  conteiner: Locator,
  contexto: string,
): Promise<boolean> {
  await expect(conteiner, `${contexto}: contêiner rolável deve estar visível`).toBeVisible();

  await expect
    .poll(
      async () => {
        const m = await medirConteinerRolavelEconomia(conteiner);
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

  const medicao = await medirConteinerRolavelEconomia(conteiner);
  await posicionarFocoNoInicioDaPaginaEconomia(page);

  let viuAntes = (await lerPosicaoFocoRelativaEconomia(conteiner)) === 'antes';

  if (!medicao.excede) {
    await expect(
      conteiner,
      `${contexto}: contêiner sem excesso não pode ter atributo tabindex`,
    ).not.toHaveAttribute('tabindex');

    let atravessouDireto = false;
    for (let passo = 0; passo < 60; passo += 1) {
      await page.keyboard.press('Tab');
      await expect
        .poll(async () => lerPosicaoFocoRelativaEconomia(conteiner), {
          message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
        })
        .not.toBe('fora');

      const pos = await lerPosicaoFocoRelativaEconomia(conteiner);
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
      .poll(async () => lerPosicaoFocoRelativaEconomia(conteiner), {
        message: `${contexto}: foco após Tab #${passo + 1} deve permanecer em controle da página`,
      })
      .not.toBe('fora');

    const pos = await lerPosicaoFocoRelativaEconomia(conteiner);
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

async function conferirRegiaoRolavelA1NoDialogoEconomia(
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
        const m = await medirConteinerRolavelEconomia(conteiner);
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

  const medicao = await medirConteinerRolavelEconomia(conteiner);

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

async function conferirSeloComIconeDecorativoEconomia(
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

async function conferirCelulasNumericasTabelaEconomia(
  tabela: Locator,
  quantidadeEsperada: number,
  contexto: string,
): Promise<void> {
  const celulas = tabela.locator('tbody td');
  await expect(
    celulas,
    `${contexto}: tabela deve conter ${quantidadeEsperada} células numéricas em tbody td`,
  ).toHaveCount(quantidadeEsperada);

  const estilos = await celulas.evaluateAll((tds) =>
    tds.map((td, indice) => {
      const estilo = getComputedStyle(td);
      return {
        indice,
        texto: (td.textContent ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim(),
        textAlign: estilo.textAlign.toLowerCase(),
        fontVariantNumeric: estilo.fontVariantNumeric.toLowerCase(),
      };
    }),
  );

  for (const item of estilos) {
    expect(
      ['right', 'end'].includes(item.textAlign),
      `${contexto}: célula #${item.indice + 1} ("${item.texto}") deve ter text-align right ou end (atual: "${item.textAlign}")`,
    ).toBe(true);
    expect(
      item.fontVariantNumeric.split(/\s+/).includes('tabular-nums'),
      `${contexto}: célula #${item.indice + 1} ("${item.texto}") deve ter font-variant-numeric com tabular-nums (atual: "${item.fontVariantNumeric}")`,
    ).toBe(true);
  }
}

test('ACABAMENTO-01 A1 — regiões roláveis da etapa 7 (Conta do cenário, Evidências deste passo e Tabela de sensibilidades) só entram na ordem de Tab quando o conteúdo excede a área visível, inclusive ao redimensionar (ACABAMENTO-01 §A1; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const viewportInicial = page.viewportSize();
  if (!viewportInicial) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloInicial = `${viewportInicial.width}×${viewportInicial.height}`;

  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);

  const conferirEtapa7NoViewportAtual = async (rotulo: string): Promise<void> => {
    const regiaoConta = await escolherConteinerRolavelEconomia(
      page.getByRole('region', { name: NOME_REGIAO_CONTA, exact: true }),
      `etapa 7 "${NOME_REGIAO_CONTA}" em ${rotulo}`,
    );
    await conferirRegiaoRolavelA1NaPaginaEconomia(
      page,
      regiaoConta,
      `etapa 7 "${NOME_REGIAO_CONTA}" em ${rotulo}`,
    );

    const regiaoEvidencias = await escolherConteinerRolavelEconomia(
      page.getByRole('region', { name: NOME_SECAO_EVIDENCIAS }),
      `etapa 7 "${NOME_SECAO_EVIDENCIAS}" em ${rotulo}`,
    );
    await conferirRegiaoRolavelA1NaPaginaEconomia(
      page,
      regiaoEvidencias,
      `etapa 7 "${NOME_SECAO_EVIDENCIAS}" em ${rotulo}`,
    );

    const botaoSensibilidades = page.getByRole('button', {
      name: ROTULO_VER_SENSIBILIDADES,
      exact: true,
    });
    await botaoSensibilidades.scrollIntoViewIfNeeded();
    await botaoSensibilidades.click();

    const dialogo = page.getByRole('dialog', {
      name: TITULO_DIALOGO_SENSIBILIDADES,
      exact: true,
    });
    await expect(dialogo).toBeVisible();

    const regiaoTabela = await escolherConteinerRolavelEconomia(
      dialogo.getByRole('region', { name: NOME_REGIAO_TABELA_SENSIBILIDADES, exact: true }),
      `diálogo sensibilidades "${NOME_REGIAO_TABELA_SENSIBILIDADES}" em ${rotulo}`,
    );
    await conferirRegiaoRolavelA1NoDialogoEconomia(
      page,
      dialogo,
      regiaoTabela,
      `diálogo sensibilidades "${NOME_REGIAO_TABELA_SENSIBILIDADES}" em ${rotulo}`,
    );

    await dialogo.getByRole('button', { name: ROTULO_FECHAR_SENSIBILIDADES, exact: true }).click();
    await expect(dialogo).toBeHidden();
  };

  // 1. Viewport atual do projeto
  await conferirEtapa7NoViewportAtual(rotuloInicial);

  // 2. Redimensionamento para 1280 × 720 (onde Conta do cenário tende a ter excesso)
  const vpAntes1280 = page.viewportSize();
  if (!vpAntes1280 || vpAntes1280.width !== 1280 || vpAntes1280.height !== 720) {
    await page.setViewportSize({ width: 1280, height: 720 });
    await conferirEtapa7NoViewportAtual('1280×720 após redimensionar');
  }

  // 3. Redimensionamento para 1920 × 1080 (reavaliação ao ampliar)
  const vpAntes1920 = page.viewportSize();
  if (!vpAntes1920 || vpAntes1920.width !== 1920 || vpAntes1920.height !== 1080) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await conferirEtapa7NoViewportAtual('1920×1080 após redimensionar');
  }
});

test('ACABAMENTO-01 A2 — contorno de foco do botão Ver sensibilidades focado por teclado cabe inteiro dentro do retângulo visível da região rolável que o contém (ACABAMENTO-01 §A2; COMPONENTS §Estados de interação; ACCESSIBILITY §Teclado e foco)', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport atual do projeto Playwright não definido');
  }
  const rotuloViewport = `${viewport.width}×${viewport.height}`;

  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);

  const botaoSensibilidades = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await expect(botaoSensibilidades).toBeVisible();

  await focarControlePorTabEconomia(
    page,
    botaoSensibilidades,
    50,
    `botão "${ROTULO_VER_SENSIBILIDADES}" em ${rotuloViewport}`,
  );

  await expect
    .poll(
      async () =>
        botaoSensibilidades.evaluate((botao, nomeRegiao) => {
          const focado = document.activeElement === botao;
          const estiloBotao = getComputedStyle(botao);
          const outlineStyle = estiloBotao.outlineStyle;
          const outlineWidth = Number.parseFloat(estiloBotao.outlineWidth) || 0;
          const outlineOffset = Number.parseFloat(estiloBotao.outlineOffset) || 0;
          const temOutline = outlineStyle !== 'none' && outlineWidth > 0;
          const expansao = temOutline ? outlineWidth + outlineOffset : 0;

          const rectBotao = botao.getBoundingClientRect();
          const foco = {
            left: rectBotao.left - expansao,
            right: rectBotao.right + expansao,
            top: rectBotao.top - expansao,
            bottom: rectBotao.bottom + expansao,
          };

          let clipLeft = 0;
          let clipTop = 0;
          let clipRight = window.innerWidth;
          let clipBottom = window.innerHeight;
          let encontrouRegiao = false;

          let atual: HTMLElement | null = botao.parentElement;
          while (atual && atual !== document.body && atual !== document.documentElement) {
            const estilo = getComputedStyle(atual);
            const recortaX = estilo.overflowX !== 'visible';
            const recortaY = estilo.overflowY !== 'visible';

            const ariaLabel = (atual.getAttribute('aria-label') ?? '')
              .replace(/[\s\u00a0\u202f]+/g, ' ')
              .trim();
            const labelId = atual.getAttribute('aria-labelledby');
            const textoLabelledBy = labelId
              ? labelId
                  .trim()
                  .split(/\s+/)
                  .map((id) => document.getElementById(id)?.textContent ?? '')
                  .join(' ')
                  .replace(/[\s\u00a0\u202f]+/g, ' ')
                  .trim()
              : '';
            const temPapelRegiao =
              atual.getAttribute('role') === 'region' || atual.tagName === 'SECTION';
            const ehRegiaoConta =
              temPapelRegiao && (ariaLabel === nomeRegiao || textoLabelledBy === nomeRegiao);

            if (ehRegiaoConta) {
              encontrouRegiao = true;
            }

            if (recortaX || recortaY || ehRegiaoConta) {
              const rect = atual.getBoundingClientRect();
              const borderLeft = Number.parseFloat(estilo.borderLeftWidth) || 0;
              const borderTop = Number.parseFloat(estilo.borderTopWidth) || 0;
              const visLeft = rect.left + borderLeft;
              const visTop = rect.top + borderTop;
              const visRight = visLeft + atual.clientWidth;
              const visBottom = visTop + atual.clientHeight;

              if (recortaX || ehRegiaoConta) {
                clipLeft = Math.max(clipLeft, visLeft);
                clipRight = Math.min(clipRight, visRight);
              }
              if (recortaY || ehRegiaoConta) {
                clipTop = Math.max(clipTop, visTop);
                clipBottom = Math.min(clipBottom, visBottom);
              }
            }
            atual = atual.parentElement;
          }

          const tolerancia = 0.5;
          const cabeInteiro =
            focado &&
            temOutline &&
            encontrouRegiao &&
            foco.left >= clipLeft - tolerancia &&
            foco.right <= clipRight + tolerancia &&
            foco.top >= clipTop - tolerancia &&
            foco.bottom <= clipBottom + tolerancia;

          return {
            focado,
            encontrouRegiao,
            temOutline,
            outlineStyle,
            outlineWidth,
            outlineOffset,
            expansao,
            foco,
            clip: { left: clipLeft, right: clipRight, top: clipTop, bottom: clipBottom },
            cabeInteiro,
          };
        }, NOME_REGIAO_CONTA),
      {
        message: `etapa 7 em ${rotuloViewport}: retângulo do contorno de foco de "${ROTULO_VER_SENSIBILIDADES}" deve caber inteiro dentro do retângulo visível de "${NOME_REGIAO_CONTA}"`,
      },
    )
    .toMatchObject({
      focado: true,
      encontrouRegiao: true,
      temOutline: true,
      cabeInteiro: true,
    });
});

test('ACABAMENTO-01 A3 — selos Hipótese do caso e Documento sintético contêm elemento gráfico visível oculto para leitores de tela; células numéricas de Comparação em três anos e Dez cenários usam text-align right/end e tabular-nums (ACABAMENTO-01 §A3; API-ECONOMIA Parte B; API-EVIDENCIAS §Acessibilidade e visual; COMPONENTS)', async ({
  page,
}) => {
  await page.goto('/?v=2.0&tela=conta', { waitUntil: 'domcontentloaded' });
  await selecionarPortugues(page);
  await esperarH1(page, TITULO_CONTA);

  // 1. Selo "Hipótese do caso" na etapa 7
  const secaoHipotese = page.getByRole('region', { name: NOME_SECAO_HIPOTESE });
  await expect(secaoHipotese).toBeVisible();
  await conferirSeloComIconeDecorativoEconomia(
    secaoHipotese,
    NOME_SECAO_HIPOTESE,
    'etapa 7 selo Hipótese do caso',
  );

  // 2. Células numéricas da tabela "Comparação em três anos" (3 linhas × 4 colunas = 12 células)
  const tabelaTresAnos = page.getByRole('table', { name: CAPTION_TRES_ANOS });
  await tabelaTresAnos.scrollIntoViewIfNeeded();
  await expect(tabelaTresAnos).toBeVisible();
  await conferirCelulasNumericasTabelaEconomia(
    tabelaTresAnos,
    12,
    `tabela "${CAPTION_TRES_ANOS}"`,
  );

  // 3. Células numéricas da tabela "Dez cenários" no diálogo de sensibilidades (10 linhas × 3 colunas = 30 células)
  const botaoSensibilidades = page.getByRole('button', {
    name: ROTULO_VER_SENSIBILIDADES,
    exact: true,
  });
  await botaoSensibilidades.scrollIntoViewIfNeeded();
  await botaoSensibilidades.click();

  const dialogoSensibilidades = page.getByRole('dialog', {
    name: TITULO_DIALOGO_SENSIBILIDADES,
    exact: true,
  });
  await expect(dialogoSensibilidades).toBeVisible();

  const tabelaDezCenarios = dialogoSensibilidades.getByRole('table', {
    name: CAPTION_DEZ_CENARIOS,
  });
  await expect(tabelaDezCenarios).toBeVisible();
  await conferirCelulasNumericasTabelaEconomia(
    tabelaDezCenarios,
    30,
    `tabela "${CAPTION_DEZ_CENARIOS}"`,
  );

  await dialogoSensibilidades
    .getByRole('button', { name: ROTULO_FECHAR_SENSIBILIDADES, exact: true })
    .click();
  await expect(dialogoSensibilidades).toBeHidden();

  // 4. Selo "Documento sintético" no visor do D18
  const botaoD18 = page
    .getByRole('region', { name: NOME_SECAO_EVIDENCIAS })
    .first()
    .getByRole('button', { name: BOTAO_ABRIR_D18, exact: true });
  await botaoD18.scrollIntoViewIfNeeded();
  await botaoD18.click();

  const visorD18 = page.getByRole('dialog', { name: TITULO_VISOR_D18, exact: true });
  await expect(visorD18).toBeVisible();
  await expect
    .poll(async () => lerTextoVisivelNormalizado(visorD18))
    .toContain(trechosD18.primeiroParagrafo);

  await conferirSeloComIconeDecorativoEconomia(
    visorD18,
    SELO_DOCUMENTO_SINTETICO,
    'etapa 7 visor D18 selo Documento sintético',
  );

  await visorD18.getByRole('button', { name: ROTULO_FECHAR_DOCUMENTO, exact: true }).click();
  await expect(visorD18).toBeHidden();
});
