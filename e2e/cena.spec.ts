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
}

interface CaixaRetangulo {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface RetanguloDocumento {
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

const ROTULO_STATUS_AGUA: Record<StatusAgua, string> = {
  within_rule: 'Dentro da regra',
  above_rule: 'Acima da regra',
  insufficient_evidence: 'Evidência insuficiente',
  inconclusive: 'Inconclusivo',
};

const TITULO_REGIAO_CENA = 'Mapa esquemático do campus';
const LEGENDA_CENA = 'Representação esquemática';
const NOME_LISTA_PONTOS = 'Pontos do campus';
const NOME_PINO_ACORDO = 'Acordo · 2 obrigações';
const NOME_BOTAO_OCULTAR = 'Ocultar mapa do campus';
const NOME_BOTAO_MOSTRAR = 'Mostrar mapa do campus';
const NOME_BOTAO_LISTA_UM01 = 'Destacar UM-01 na lista';
const NOME_BOTAO_LISTA_ACORDO = 'Abrir o acordo pela lista';

function normalizarEspacos(texto: string): string {
  return texto.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
}

function nomePinoUm01(statusAlerta: StatusAgua): string {
  return `UM-01 — janela de alerta: ${ROTULO_STATUS_AGUA[statusAlerta]}`;
}

function obterEstadoEsperado(idEvento: string): EstadoEsperado {
  const encontrado = estadosEsperados.find((estado) => estado.through_event === idEvento);
  if (!encontrado) {
    throw new Error(`Estado esperado ausente para ${idEvento}`);
  }
  return encontrado;
}

async function lerTextoVisivelNormalizado(alvo: Locator): Promise<string> {
  return normalizarEspacos(await alvo.innerText());
}

async function esperarPosicao(page: Page, numeroEvento: number): Promise<void> {
  await expect
    .poll(async () => lerTextoVisivelNormalizado(page.locator('body')))
    .toContain(`Evento ${numeroEvento} de ${TOTAL_EVENTOS}`);
}

function obterRegiaoCena(page: Page): Locator {
  return page.getByRole('region', { name: TITULO_REGIAO_CENA });
}

function obterListaPontos(regiaoCena: Locator): Locator {
  return regiaoCena.getByRole('list', { name: NOME_LISTA_PONTOS });
}

function obterPinoUm01(regiaoCena: Locator, statusAlerta: StatusAgua): Locator {
  return regiaoCena.getByRole('button', { name: nomePinoUm01(statusAlerta), exact: true });
}

function obterPinoAcordo(regiaoCena: Locator): Locator {
  return regiaoCena.getByRole('button', { name: NOME_PINO_ACORDO, exact: true });
}

async function obterIdPainelControlado(botaoAlternar: Locator): Promise<string> {
  const idControlado = await botaoAlternar.getAttribute('aria-controls');
  if (!idControlado || idControlado.trim() === '') {
    throw new Error('Botão de recolher/mostrar mapa sem atributo aria-controls válido');
  }
  return idControlado.trim();
}

async function obterPainelMapa(regiaoCena: Locator): Promise<Locator> {
  const botaoAlternar = regiaoCena
    .getByRole('button', { name: NOME_BOTAO_OCULTAR, exact: true })
    .or(regiaoCena.getByRole('button', { name: NOME_BOTAO_MOSTRAR, exact: true }));
  await expect(botaoAlternar).toBeVisible();
  const idControlado = await obterIdPainelControlado(botaoAlternar);
  return regiaoCena.locator(`[id="${idControlado.replace(/"/g, '\\"')}"]`);
}

function localizarSvgDesenho(escopo: Locator): Locator {
  return escopo.locator(
    'xpath=.//*[local-name()="svg" and not(ancestor::*[local-name()="button" or local-name()="ul" or local-name()="h2"])]',
  );
}

async function obterBoundingBoxObrigatoria(alvo: Locator, descricao: string): Promise<CaixaRetangulo> {
  const box = await alvo.boundingBox();
  if (!box) {
    throw new Error(`Bounding box ausente para ${descricao}`);
  }
  return box;
}

async function obterRetanguloNoDocumento(alvo: Locator): Promise<RetanguloDocumento> {
  return alvo.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left + window.scrollX,
      right: rect.right + window.scrollX,
      top: rect.top + window.scrollY,
      bottom: rect.bottom + window.scrollY,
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

async function conferirPinosContidosNaCena(page: Page, statusAlerta: StatusAgua): Promise<void> {
  const regiaoCena = obterRegiaoCena(page);
  const painelMapa = await obterPainelMapa(regiaoCena);
  const svgDesenho = localizarSvgDesenho(painelMapa);
  const pinoUm01 = obterPinoUm01(regiaoCena, statusAlerta);
  const pinoAcordo = obterPinoAcordo(regiaoCena);

  await expect(svgDesenho).toHaveCount(1);
  await expect(svgDesenho).toBeVisible();
  await expect(pinoUm01).toBeVisible();
  await expect(pinoAcordo).toBeVisible();

  const boxRegiao = await obterBoundingBoxObrigatoria(regiaoCena, 'região da cena');
  const boxSvg = await obterBoundingBoxObrigatoria(svgDesenho, 'SVG do desenho da cena');

  for (const [nome, pino] of [
    ['UM-01', pinoUm01],
    ['Acordo', pinoAcordo],
  ] as const) {
    const boxPino = await obterBoundingBoxObrigatoria(pino, `pino ${nome}`);
    expect(boxPino.width, `largura do pino ${nome} deve ser positiva`).toBeGreaterThan(0);
    expect(boxPino.height, `altura do pino ${nome} deve ser positiva`).toBeGreaterThan(0);

    // Tolerância de 1 px para arredondamento de subpixel.
    expect(boxPino.x, `pino ${nome} não pode sair à esquerda da região da cena`).toBeGreaterThanOrEqual(
      boxRegiao.x - 1,
    );
    expect(boxPino.y, `pino ${nome} não pode sair acima da região da cena`).toBeGreaterThanOrEqual(
      boxRegiao.y - 1,
    );
    expect(
      boxPino.x + boxPino.width,
      `pino ${nome} não pode sair à direita da região da cena`,
    ).toBeLessThanOrEqual(boxRegiao.x + boxRegiao.width + 1);
    expect(
      boxPino.y + boxPino.height,
      `pino ${nome} não pode sair abaixo da região da cena`,
    ).toBeLessThanOrEqual(boxRegiao.y + boxRegiao.height + 1);

    const centroX = boxPino.x + boxPino.width / 2;
    const centroY = boxPino.y + boxPino.height / 2;
    expect(centroX, `centro horizontal do pino ${nome} deve ficar sobre o SVG`).toBeGreaterThanOrEqual(
      boxSvg.x,
    );
    expect(centroX, `centro horizontal do pino ${nome} deve ficar sobre o SVG`).toBeLessThanOrEqual(
      boxSvg.x + boxSvg.width,
    );
    expect(centroY, `centro vertical do pino ${nome} deve ficar sobre o SVG`).toBeGreaterThanOrEqual(
      boxSvg.y,
    );
    expect(centroY, `centro vertical do pino ${nome} deve ficar sobre o SVG`).toBeLessThanOrEqual(
      boxSvg.y + boxSvg.height,
    );
  }
}

async function coletarSuperficiesDaCena(regiaoCena: Locator): Promise<{
  readonly textoDom: string;
  readonly textoVisivel: string;
  readonly atributos: string;
}> {
  const bruto = await regiaoCena.evaluate((secao) => {
    const elementos = [secao, ...secao.querySelectorAll('*')];
    const atributos = elementos
      .map((el) =>
        ['aria-label', 'title', 'alt', 'aria-description', 'aria-valuetext']
          .map((attr) => el.getAttribute(attr) ?? '')
          .join(' '),
      )
      .join(' ');
    return {
      textoDom: secao.textContent ?? '',
      textoVisivel: secao instanceof HTMLElement ? secao.innerText : (secao.textContent ?? ''),
      atributos,
    };
  });

  return {
    textoDom: normalizarEspacos(bruto.textoDom),
    textoVisivel: normalizarEspacos(bruto.textoVisivel),
    atributos: normalizarEspacos(bruto.atributos),
  };
}

test('região da cena, legenda permanente, SVG decorativo sem texto nem cor literal e lista equivalente (API-CENA §Desenho, §Região, legenda e pinos; stack §8.3; DESIGN §8)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  await expect(regiaoCena).toBeVisible();

  const tituloCena = regiaoCena.getByRole('heading', {
    level: 2,
    name: TITULO_REGIAO_CENA,
    exact: true,
  });
  await expect(tituloCena).toBeVisible();

  const estruturaRegiao = await regiaoCena.evaluate((el) => {
    const idRotulo = el.getAttribute('aria-labelledby');
    const elementoRotulo = idRotulo ? document.getElementById(idRotulo) : null;
    return {
      tag: el.tagName.toLowerCase(),
      rotuloTag: elementoRotulo?.tagName.toLowerCase() ?? null,
      rotuloTexto: elementoRotulo?.textContent ?? '',
    };
  });
  expect(estruturaRegiao.tag).toBe('section');
  expect(estruturaRegiao.rotuloTag).toBe('h2');
  expect(normalizarEspacos(estruturaRegiao.rotuloTexto)).toBe(TITULO_REGIAO_CENA);

  await expect(regiaoCena.getByText(LEGENDA_CENA, { exact: false })).toBeVisible();

  const painelMapa = await obterPainelMapa(regiaoCena);
  await expect(painelMapa).toBeVisible();

  const svgDesenho = localizarSvgDesenho(painelMapa);
  await expect(svgDesenho).toHaveCount(1);
  await expect(svgDesenho).toBeVisible();
  await expect(svgDesenho).toHaveAttribute('aria-hidden', 'true');
  await expect(svgDesenho).toHaveAttribute('focusable', 'false');

  const auditoriaSvg = await svgDesenho.evaluate((svg) => {
    const viewBox = svg.getAttribute('viewBox') ?? '';
    const elementosGraficos = svg.querySelectorAll(
      'polygon, path, rect, line, circle, ellipse, polyline',
    ).length;
    const elementosTexto = svg.querySelectorAll('text, tspan, textPath').length;
    const elementosSmil = svg.querySelectorAll(
      'animate, animateTransform, animateMotion, set',
    ).length;
    const textoSvg = svg.textContent ?? '';
    const temDigito = /\d/.test(textoSvg);

    const padraoCorLiteral = /(?<!url\()#[0-9a-f]{3,8}\b|\brgba?\s*\(/i;
    const violacoesCor: string[] = [];
    const nos = [svg, ...svg.querySelectorAll('*')];
    for (const no of nos) {
      for (const attr of ['fill', 'stroke', 'style']) {
        const valor = no.getAttribute(attr);
        if (valor && padraoCorLiteral.test(valor)) {
          violacoesCor.push(`${no.tagName}[${attr}="${valor}"]`);
        }
      }
    }

    return {
      viewBox,
      elementosGraficos,
      elementosTexto,
      elementosSmil,
      temDigito,
      contemLegendaNoSvg: textoSvg.includes('Representação esquemática'),
      violacoesCor,
    };
  });

  expect(auditoriaSvg.viewBox.trim().length).toBeGreaterThan(0);
  expect(auditoriaSvg.elementosGraficos).toBeGreaterThan(0);
  expect(auditoriaSvg.elementosTexto).toBe(0);
  expect(auditoriaSvg.elementosSmil).toBe(0);
  expect(auditoriaSvg.temDigito).toBe(false);
  expect(auditoriaSvg.contemLegendaNoSvg).toBe(false);
  expect(auditoriaSvg.violacoesCor).toEqual([]);

  const listaPontos = obterListaPontos(regiaoCena);
  await expect(listaPontos).toBeVisible();
  const itens = listaPontos.getByRole('listitem');
  await expect(itens).toHaveCount(2);

  const rotuloE00 = ROTULO_STATUS_AGUA[e00.water.alert.status];
  const itemUm01 = itens.filter({
    has: page.getByRole('button', { name: NOME_BOTAO_LISTA_UM01, exact: true }),
  });
  const itemAcordo = itens.filter({
    has: page.getByRole('button', { name: NOME_BOTAO_LISTA_ACORDO, exact: true }),
  });
  await expect(itemUm01).toHaveCount(1);
  await expect(itemAcordo).toHaveCount(1);

  const textoItemUm01 = await lerTextoVisivelNormalizado(itemUm01);
  expect(textoItemUm01).toContain('UM-01');
  expect(textoItemUm01).toContain(rotuloE00);

  const textoItemAcordo = await lerTextoVisivelNormalizado(itemAcordo);
  expect(textoItemAcordo).toContain(NOME_PINO_ACORDO);
});

test('pino UM-01 acompanha water.alert.status de estados_esperados.json de E00 a E14 com Avançar história (API-CENA §Região, legenda e pinos; API-INTERFACE-REPLAY §Conteúdo dos cartões; roteiro §20.1 item 10)', async ({
  page,
}) => {
  expect(TOTAL_EVENTOS).toBe(16);
  const e00 = obterEstadoEsperado('E00');
  expect(ROTULO_STATUS_AGUA[e00.water.alert.status]).toBe('Evidência insuficiente');

  await page.goto('/');

  const regiaoCena = obterRegiaoCena(page);
  const listaPontos = obterListaPontos(regiaoCena);
  const botaoAvancar = page.getByRole('button', { name: 'Avançar história', exact: true });

  for (const [indice, estado] of estadosEsperados.entries()) {
    await esperarPosicao(page, indice + 1);

    const rotuloEsperado = ROTULO_STATUS_AGUA[estado.water.alert.status];
    const pinoUm01 = obterPinoUm01(regiaoCena, estado.water.alert.status);
    await expect(
      pinoUm01,
      `pino UM-01 em ${estado.through_event} deve ter nome "${nomePinoUm01(estado.water.alert.status)}"`,
    ).toBeVisible();

    const textoPino = await lerTextoVisivelNormalizado(pinoUm01);
    expect(textoPino, `texto visível do pino UM-01 em ${estado.through_event}`).toContain('UM-01');
    expect(textoPino, `rótulo visível do pino UM-01 em ${estado.through_event}`).toContain(
      rotuloEsperado,
    );

    const itemUm01 = listaPontos.getByRole('listitem').filter({
      has: page.getByRole('button', { name: NOME_BOTAO_LISTA_UM01, exact: true }),
    });
    const textoItem = await lerTextoVisivelNormalizado(itemUm01);
    expect(textoItem, `item UM-01 na lista em ${estado.through_event}`).toContain('UM-01');
    expect(textoItem, `rótulo do item UM-01 na lista em ${estado.through_event}`).toContain(
      rotuloEsperado,
    );

    if (indice < estadosEsperados.length - 1) {
      await botaoAvancar.click();
    }
  }
});

test('aria-pressed do pino UM-01, do botão na lista e de Destacar Água da rede ficam sincronizados com data-foco do cartão (API-CENA §Região, legenda e pinos; API-INTERFACE-REPLAY §Estrutura e nomes acessíveis; stack §5.2)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const listaPontos = obterListaPontos(regiaoCena);
  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });

  const pinoUm01 = obterPinoUm01(regiaoCena, e00.water.alert.status);
  const botaoListaUm01 = listaPontos.getByRole('button', {
    name: NOME_BOTAO_LISTA_UM01,
    exact: true,
  });
  const botaoCartaoAgua = cartaoAgua.getByRole('button', {
    name: 'Destacar Água da rede',
    exact: true,
  });

  const conferirFocoAgua = async (ativo: boolean): Promise<void> => {
    const esperado = ativo ? 'true' : 'false';
    await expect(pinoUm01).toHaveAttribute('aria-pressed', esperado);
    await expect(botaoListaUm01).toHaveAttribute('aria-pressed', esperado);
    await expect(botaoCartaoAgua).toHaveAttribute('aria-pressed', esperado);
    if (ativo) {
      await expect(cartaoAgua).toHaveAttribute('data-foco', 'true');
    } else {
      await expect(cartaoAgua).not.toHaveAttribute('data-foco', 'true');
    }
  };

  await conferirFocoAgua(false);

  // Liga pelo pino UM-01
  await pinoUm01.click();
  await conferirFocoAgua(true);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00&foco=agua');

  // Desliga pelo pino UM-01
  await pinoUm01.click();
  await conferirFocoAgua(false);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  // Liga pelo botão da lista
  await botaoListaUm01.click();
  await conferirFocoAgua(true);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00&foco=agua');

  // Desliga pelo botão do cartão
  await botaoCartaoAgua.click();
  await conferirFocoAgua(false);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');

  // Liga pelo botão do cartão e troca foco para outro cartão
  await botaoCartaoAgua.click();
  await conferirFocoAgua(true);
  await page.getByRole('button', { name: 'Destacar Garantia', exact: true }).click();
  await conferirFocoAgua(false);
  await expect(page.getByRole('region', { name: 'Garantia' })).toHaveAttribute('data-foco', 'true');

  // Foco vindo direto da URL
  const e02 = obterEstadoEsperado('E02');
  await page.goto('/?v=2.0&evento=E02&foco=agua');
  await esperarPosicao(page, 3);
  const pinoUm01E02 = obterPinoUm01(regiaoCena, e02.water.alert.status);
  await expect(pinoUm01E02).toHaveAttribute('aria-pressed', 'true');
  await expect(botaoListaUm01).toHaveAttribute('aria-pressed', 'true');
  await expect(botaoCartaoAgua).toHaveAttribute('aria-pressed', 'true');
  await expect(cartaoAgua).toHaveAttribute('data-foco', 'true');
});

test('pino Acordo e Abrir o acordo pela lista abrem o diálogo do D01 e Escape devolve o foco ao acionador (API-CENA §Região, legenda e pinos; ACCESSIBILITY §Teclado e foco; COMPONENTS §Diálogo)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const listaPontos = obterListaPontos(regiaoCena);
  const pinoAcordo = obterPinoAcordo(regiaoCena);
  const botaoListaAcordo = listaPontos.getByRole('button', {
    name: NOME_BOTAO_LISTA_ACORDO,
    exact: true,
  });
  const botaoLerAcordo = page.getByRole('button', {
    name: 'Ler acordo e evidência',
    exact: true,
  });
  const dialogo = page.getByRole('dialog');

  await expect(pinoAcordo).toBeVisible();
  expect(await lerTextoVisivelNormalizado(pinoAcordo)).toBe(NOME_PINO_ACORDO);

  const conferirAberturaEFechamento = async (acionador: Locator, rotulo: string): Promise<void> => {
    await expect(acionador, `${rotulo} deve estar visível`).toBeVisible();
    await acionador.click();

    await expect(dialogo, `diálogo do D01 deve abrir via ${rotulo}`).toBeVisible();
    await expect(dialogo.getByRole('table')).toBeVisible();
    await expect(dialogo.getByText('W1.', { exact: false })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialogo, `diálogo do D01 deve fechar com Escape (${rotulo})`).toBeHidden();
    await expect(acionador, `Escape deve devolver foco para ${rotulo}`).toBeFocused();
  };

  await conferirAberturaEFechamento(pinoAcordo, 'pino Acordo');
  await conferirAberturaEFechamento(botaoListaAcordo, 'Abrir o acordo pela lista');
  await conferirAberturaEFechamento(botaoLerAcordo, 'Ler acordo e evidência');
});

test('recolher e mostrar mapa do campus usa aria-expanded e aria-controls, esconde desenho e pinos e mantém lista Pontos do campus visível (API-CENA §Região, legenda e pinos; DESIGN §5; SCREEN_BLUEPRINTS §Campus)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const botaoOcultar = regiaoCena.getByRole('button', { name: NOME_BOTAO_OCULTAR, exact: true });
  const botaoMostrar = regiaoCena.getByRole('button', { name: NOME_BOTAO_MOSTRAR, exact: true });
  const listaPontos = obterListaPontos(regiaoCena);
  const pinoUm01 = obterPinoUm01(regiaoCena, e00.water.alert.status);
  const pinoAcordo = obterPinoAcordo(regiaoCena);
  const botaoListaUm01 = listaPontos.getByRole('button', {
    name: NOME_BOTAO_LISTA_UM01,
    exact: true,
  });
  const botaoListaAcordo = listaPontos.getByRole('button', {
    name: NOME_BOTAO_LISTA_ACORDO,
    exact: true,
  });

  // Começa expandido em todas as larguras
  await expect(botaoOcultar).toBeVisible();
  await expect(botaoOcultar).toHaveAttribute('aria-expanded', 'true');
  const idControlado = await obterIdPainelControlado(botaoOcultar);
  const painelMapa = regiaoCena.locator(`[id="${idControlado.replace(/"/g, '\\"')}"]`);
  const svgDesenho = localizarSvgDesenho(painelMapa);

  await expect(painelMapa).toBeVisible();
  await expect(svgDesenho).toBeVisible();
  await expect(pinoUm01).toBeVisible();
  await expect(pinoAcordo).toBeVisible();
  await expect(listaPontos).toBeVisible();

  // Recolhe o mapa: esconde desenho e pinos, mantém lista visível e funcional
  await botaoOcultar.click();

  await expect(botaoMostrar).toBeVisible();
  await expect(botaoMostrar).toHaveAttribute('aria-expanded', 'false');
  await expect(botaoMostrar).toHaveAttribute('aria-controls', idControlado);
  await expect(svgDesenho).toBeHidden();
  await expect(pinoUm01).toBeHidden();
  await expect(pinoAcordo).toBeHidden();

  await expect(listaPontos).toBeVisible();
  await expect(botaoListaUm01).toBeVisible();
  await expect(botaoListaAcordo).toBeVisible();

  // A lista segue operacional mesmo com o desenho recolhido
  await botaoListaUm01.click();
  await expect(botaoListaUm01).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Água da rede' })).toHaveAttribute(
    'data-foco',
    'true',
  );

  await botaoListaAcordo.click();
  const dialogo = page.getByRole('dialog');
  await expect(dialogo).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(botaoListaAcordo).toBeFocused();

  // Reexpande o mapa: desenho e pinos reaparecem sincronizados
  await botaoMostrar.click();

  await expect(botaoOcultar).toBeVisible();
  await expect(botaoOcultar).toHaveAttribute('aria-expanded', 'true');
  await expect(svgDesenho).toBeVisible();
  await expect(pinoUm01).toBeVisible();
  await expect(pinoAcordo).toBeVisible();
  await expect(pinoUm01).toHaveAttribute('aria-pressed', 'true');
});

test('pinos permanecem contidos na caixa da cena em 390, 1280 e 1440 px e com posição relativa estável entre 1280 e 1440 px (API-CENA §Desenho, §Região, legenda e pinos; stack §8.3; SCREEN_BLUEPRINTS §Campus)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  // Confere contenção no viewport do projeto em execução (390, 1280 ou 1440).
  await conferirPinosContidosNaCena(page, e00.water.alert.status);

  const medirRelativo = async (largura: number, altura: number) => {
    await page.setViewportSize({ width: largura, height: altura });
    await conferirPinosContidosNaCena(page, e00.water.alert.status);

    const regiaoCena = obterRegiaoCena(page);
    const painelMapa = await obterPainelMapa(regiaoCena);
    const svgDesenho = localizarSvgDesenho(painelMapa);
    const pinoUm01 = obterPinoUm01(regiaoCena, e00.water.alert.status);
    const pinoAcordo = obterPinoAcordo(regiaoCena);

    const boxSvg = await obterBoundingBoxObrigatoria(svgDesenho, `SVG em ${largura}px`);
    const boxUm01 = await obterBoundingBoxObrigatoria(pinoUm01, `Pino UM-01 em ${largura}px`);
    const boxAcordo = await obterBoundingBoxObrigatoria(pinoAcordo, `Pino Acordo em ${largura}px`);

    const calcularRazoes = (boxPino: CaixaRetangulo) => ({
      esquerdaX: (boxPino.x - boxSvg.x) / boxSvg.width,
      centroX: (boxPino.x + boxPino.width / 2 - boxSvg.x) / boxSvg.width,
      topoY: (boxPino.y - boxSvg.y) / boxSvg.height,
      centroY: (boxPino.y + boxPino.height / 2 - boxSvg.y) / boxSvg.height,
      baseY: (boxPino.y + boxPino.height - boxSvg.y) / boxSvg.height,
    });

    return {
      proporcaoSvg: boxSvg.width / boxSvg.height,
      um01: calcularRazoes(boxUm01),
      acordo: calcularRazoes(boxAcordo),
    };
  };

  const medida1280 = await medirRelativo(1280, 800);
  const medida1440 = await medirRelativo(1440, 900);

  const variacaoProporcao =
    Math.abs(medida1440.proporcaoSvg - medida1280.proporcaoSvg) / medida1280.proporcaoSvg;
  expect(variacaoProporcao, 'aspect-ratio do SVG deve ser estável entre 1280 e 1440').toBeLessThanOrEqual(
    0.01,
  );

  for (const [nome, m1280, m1440] of [
    ['UM-01', medida1280.um01, medida1440.um01],
    ['Acordo', medida1280.acordo, medida1440.acordo],
  ] as const) {
    const diffX = Math.min(
      Math.abs(m1440.centroX - m1280.centroX),
      Math.abs(m1440.esquerdaX - m1280.esquerdaX),
    );
    const diffY = Math.min(
      Math.abs(m1440.centroY - m1280.centroY),
      Math.abs(m1440.topoY - m1280.topoY),
      Math.abs(m1440.baseY - m1280.baseY),
    );
    expect(
      diffX,
      `razão horizontal do pino ${nome} deve variar no máximo 1% entre 1280 e 1440`,
    ).toBeLessThanOrEqual(0.01);
    expect(
      diffY,
      `razão vertical do pino ${nome} deve variar no máximo 1% entre 1280 e 1440`,
    ).toBeLessThanOrEqual(0.01);
  }
});

test('alvos dos pinos e dos botões da lista têm pelo menos 44 × 44 px e foco visível por teclado (API-CENA §Região, legenda e pinos; ACCESSIBILITY §Alvos e dispositivos de toque, §Teclado e foco)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const listaPontos = obterListaPontos(regiaoCena);

  const alvos: readonly { readonly nome: string; readonly locator: Locator }[] = [
    { nome: 'Pino UM-01', locator: obterPinoUm01(regiaoCena, e00.water.alert.status) },
    { nome: 'Pino Acordo', locator: obterPinoAcordo(regiaoCena) },
    {
      nome: NOME_BOTAO_LISTA_UM01,
      locator: listaPontos.getByRole('button', { name: NOME_BOTAO_LISTA_UM01, exact: true }),
    },
    {
      nome: NOME_BOTAO_LISTA_ACORDO,
      locator: listaPontos.getByRole('button', { name: NOME_BOTAO_LISTA_ACORDO, exact: true }),
    },
  ];

  for (const alvo of alvos) {
    await expect(alvo.locator, `${alvo.nome} deve estar visível`).toBeVisible();
    const box = await obterBoundingBoxObrigatoria(alvo.locator, alvo.nome);
    expect(box.width, `largura de ${alvo.nome} deve ser >= 44 px`).toBeGreaterThanOrEqual(44);
    expect(box.height, `altura de ${alvo.nome} deve ser >= 44 px`).toBeGreaterThanOrEqual(44);
  }

  const visitados = new Set<string>();
  for (let passo = 0; passo < 80 && visitados.size < alvos.length; passo += 1) {
    await page.keyboard.press('Tab');
    for (const alvo of alvos) {
      if (visitados.has(alvo.nome)) {
        continue;
      }
      const estaFocado = await alvo.locator.evaluate((el) => el === document.activeElement);
      if (estaFocado) {
        visitados.add(alvo.nome);
        expect(await temFocoVisivel(alvo.locator), `${alvo.nome} deve ter foco visível`).toBe(true);
      }
    }
  }

  for (const alvo of alvos) {
    expect(visitados.has(alvo.nome), `${alvo.nome} deve ser alcançável via Tab`).toBe(true);
  }
});

test('composição da Visão geral em desktop (1280 e 1440 px) e celular (390 px) sem rolagem horizontal (API-CENA §Composição da Visão geral; DESIGN §5; SCREEN_BLUEPRINTS §Responsividade)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const larguraViewport = page.viewportSize()?.width ?? 1280;
  const regiaoCena = obterRegiaoCena(page);
  const painelMapa = await obterPainelMapa(regiaoCena);
  const svgDesenho = localizarSvgDesenho(painelMapa);
  const listaPontos = obterListaPontos(regiaoCena);
  const cartaoAgua = page.getByRole('region', { name: 'Água da rede' });
  const navCapitulos = page.getByRole('navigation', { name: 'Capítulos da história' });

  await expect(regiaoCena).toBeVisible();
  await expect(cartaoAgua).toBeVisible();
  await expect(navCapitulos).toBeVisible();

  const rectCena = await obterRetanguloNoDocumento(regiaoCena);
  const rectCartaoAgua = await obterRetanguloNoDocumento(cartaoAgua);
  const rectCapitulos = await obterRetanguloNoDocumento(navCapitulos);

  if (larguraViewport >= 1024) {
    // Desktop (1280 e 1440): cena à esquerda e cartões à direita, com sobreposição vertical.
    expect(rectCena.left, 'cena deve começar à esquerda do cartão Água da rede').toBeLessThan(
      rectCartaoAgua.left,
    );
    expect(
      rectCena.right,
      'retângulo da cena deve terminar antes do início do cartão Água da rede',
    ).toBeLessThanOrEqual(rectCartaoAgua.left + 1);

    const inicioSobreposicaoY = Math.max(rectCena.top, rectCartaoAgua.top);
    const fimSobreposicaoY = Math.min(rectCena.bottom, rectCartaoAgua.bottom);
    expect(
      fimSobreposicaoY,
      'cena e cartão Água da rede devem se sobrepor verticalmente no desktop',
    ).toBeGreaterThan(inicioSobreposicaoY);

    expect(
      rectCapitulos.top,
      'faixa de capítulos deve ficar abaixo da cena no desktop',
    ).toBeGreaterThanOrEqual(rectCena.bottom - 1);
  } else {
    // Celular (390): cartões antes da cena e cena antes da faixa de capítulos no fluxo do documento.
    for (const tituloCartao of ['Água da rede', 'Aporte comunitário', 'Garantia', 'Continuidade']) {
      const rectCartao = await obterRetanguloNoDocumento(
        page.getByRole('region', { name: tituloCartao }),
      );
      expect(
        rectCartao.bottom,
        `cartão "${tituloCartao}" deve preceder a cena em 390 px`,
      ).toBeLessThanOrEqual(rectCena.top + 1);
    }

    const rectSvg = await obterRetanguloNoDocumento(svgDesenho);
    const rectLista = await obterRetanguloNoDocumento(listaPontos);
    expect(
      rectSvg.bottom,
      'desenho da cena deve preceder a lista Pontos do campus em 390 px',
    ).toBeLessThanOrEqual(rectLista.top + 1);

    expect(
      rectCena.bottom,
      'cena deve preceder a faixa de capítulos em 390 px',
    ).toBeLessThanOrEqual(rectCapitulos.top + 1);
    expect(
      rectLista.bottom,
      'lista Pontos do campus deve preceder a faixa de capítulos em 390 px',
    ).toBeLessThanOrEqual(rectCapitulos.top + 1);
  }

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('vazamento temporal em E00 e após reiniciar: nada em pino, lista, title ou aria-label revela futuro (API-CENA §Região, legenda e pinos; stack §6.3; roteiro §20.1 item 2)', async ({
  page,
}) => {
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const proibidosE00 = ['Acima da regra', '13.000', '580'] as const;

  const conferirSemVazamentoNaCena = async (contexto: string): Promise<void> => {
    const superficies = await coletarSuperficiesDaCena(regiaoCena);
    for (const proibido of proibidosE00) {
      expect(
        superficies.textoDom,
        `${contexto}: "${proibido}" não pode vazar no DOM da cena`,
      ).not.toContain(proibido);
      expect(
        superficies.textoVisivel,
        `${contexto}: "${proibido}" não pode vazar no texto visível da cena`,
      ).not.toContain(proibido);
      expect(
        superficies.atributos,
        `${contexto}: "${proibido}" não pode vazar em title/aria-label da cena`,
      ).not.toContain(proibido);
    }
  };

  await conferirSemVazamentoNaCena('E00 inicial');

  // Avança até E14 (onde "Acima da regra" é legítimo) e reinicia para E00
  await page.goto('/?v=2.0&evento=E14');
  await esperarPosicao(page, TOTAL_EVENTOS);
  await expect(obterPinoUm01(regiaoCena, 'above_rule')).toBeVisible();

  await page.getByRole('button', { name: 'Reiniciar história', exact: true }).click();
  await esperarPosicao(page, 1);
  await expect(obterPinoUm01(regiaoCena, 'insufficient_evidence')).toBeVisible();

  await conferirSemVazamentoNaCena('E00 após reiniciar de E14');
});

test('cena não mantém animação contínua após 1 s parada (API-CENA §Desenho, §Movimento; MOTION §Cenário e integridade; stack §8.3)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  await expect(regiaoCena).toBeVisible();

  await page.waitForTimeout(1000);
  const animacoesIniciais = await regiaoCena.evaluate(
    (el) => el.getAnimations({ subtree: true }).length,
  );
  expect(animacoesIniciais).toBe(0);

  // Selecionar o pino pode fazer transição curta (<= 180 ms), mas nunca loop contínuo
  await obterPinoUm01(regiaoCena, e00.water.alert.status).click();
  await page.waitForTimeout(1000);
  const animacoesAposSelecao = await regiaoCena.evaluate(
    (el) => el.getAnimations({ subtree: true }).length,
  );
  expect(animacoesAposSelecao).toBe(0);
});

test('prefers-reduced-motion zera transições e animações dos pinos e botões da lista (API-CENA §Movimento; MOTION §Redução de movimento; stack §8.6)', async ({
  page,
}) => {
  const e00 = obterEstadoEsperado('E00');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await esperarPosicao(page, 1);

  const regiaoCena = obterRegiaoCena(page);
  const listaPontos = obterListaPontos(regiaoCena);

  const controles: readonly { readonly nome: string; readonly locator: Locator }[] = [
    { nome: 'Pino UM-01', locator: obterPinoUm01(regiaoCena, e00.water.alert.status) },
    { nome: 'Pino Acordo', locator: obterPinoAcordo(regiaoCena) },
    {
      nome: NOME_BOTAO_LISTA_UM01,
      locator: listaPontos.getByRole('button', { name: NOME_BOTAO_LISTA_UM01, exact: true }),
    },
    {
      nome: NOME_BOTAO_LISTA_ACORDO,
      locator: listaPontos.getByRole('button', { name: NOME_BOTAO_LISTA_ACORDO, exact: true }),
    },
  ];

  for (const controle of controles) {
    await expect(controle.locator).toBeVisible();
    const duracoes = await controle.locator.evaluate((el) => {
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

    expect(transicaoZerada, `transitionDuration de ${controle.nome} deve ser 0`).toBe(true);
    expect(animacaoZerada, `animationDuration de ${controle.nome} deve ser 0`).toBe(true);
  }
});

test('acessibilidade axe sem violação séria ou crítica com a cena em E00 e E14 e sem rolagem horizontal (API-CENA §Composição da Visão geral; ACCESSIBILITY; stack §13.2)', async ({
  page,
}) => {
  const marcos: readonly {
    readonly url: string;
    readonly posicao: number;
    readonly statusAlerta: StatusAgua;
  }[] = [
    { url: '/', posicao: 1, statusAlerta: obterEstadoEsperado('E00').water.alert.status },
    {
      url: '/?v=2.0&evento=E14',
      posicao: TOTAL_EVENTOS,
      statusAlerta: obterEstadoEsperado('E14').water.alert.status,
    },
  ];

  for (const marco of marcos) {
    await page.goto(marco.url);
    await esperarPosicao(page, marco.posicao);

    const regiaoCena = obterRegiaoCena(page);
    await expect(regiaoCena).toBeVisible();
    await expect(obterPinoUm01(regiaoCena, marco.statusAlerta)).toBeVisible();

    const resultado = await new AxeBuilder({ page }).analyze();
    expect(
      resultado.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
});
