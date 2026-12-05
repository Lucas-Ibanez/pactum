import { test as base, expect, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';


import { selecionarPortugues } from './apoio/jornada';

// Fixture compartilhada pelos projetos Chromium.
// O runner fornece uma URL local exclusiva para cada execução.
const test = base.extend({
  baseURL: async ({ browserName }, use) => {
    if (browserName !== 'chromium') throw new Error('Navegador não previsto');
    const url = process.env.PACTUM_E2E_BASE_URL;
    if (!url || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) {
      throw new Error('URL local do runner não fornecida');
    }
    await use(url);
  },
});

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

  expect(transicaoZerada, `transitionDuration de ${rotulo} deve ser 0`).toBe(true);
  expect(animacaoZerada, `animationDuration de ${rotulo} deve ser 0`).toBe(true);
}

test('shell da jornada na etapa 1, identidade local, foco visível e diálogo do D01 por teclado (API-JORNADA §Estrutura de cada tela, §Visual e acessibilidade; DESIGN §4; ACCESSIBILITY §Teclado e foco; stack §8.6)', async ({
  page,
  baseURL,
}, testInfo) => {
  if (!baseURL) {
    throw new Error('URL base ausente no contexto do teste');
  }
  const externas: string[] = [];
  const origem = new URL(baseURL).origin;
  page.on('request', (req) => {
    if (!req.url().startsWith('data:') && new URL(req.url()).origin !== origem) {
      externas.push(req.url());
    }
  });

  await page.goto('/');
  await selecionarPortugues(page);

  const cabecalho = page.getByRole('banner');
  await expect(cabecalho).toBeVisible();
  await expect(cabecalho.getByText('Cenário fictício · 2035', { exact: true })).toBeVisible();
  await expect(cabecalho).not.toContainText('Posição:');
  await expect(page.getByRole('navigation', { name: 'Seções' })).toHaveCount(0);

  const logo = cabecalho.getByRole('img', { name: 'Pactum', exact: true });
  await expect(logo).toBeVisible();
  expect(
    await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
  ).toBe(true);

  const titulosPrincipais = page.getByRole('heading', { level: 1 });
  await expect(titulosPrincipais).toHaveCount(1);
  await expect(titulosPrincipais).toHaveText('Um acordo que precisa ser acompanhado');

  const fontes = await page.evaluate(async () => {
    await document.fonts.load('400 16px "IBM Plex Sans"');
    await document.fonts.load('400 12px "IBM Plex Mono"');
    await document.fonts.ready;
    return {
      sans: document.fonts.check('400 16px "IBM Plex Sans"'),
      mono: document.fonts.check('400 12px "IBM Plex Mono"'),
      carregadas: [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family),
    };
  });
  expect(fontes.sans && fontes.mono).toBe(true);
  expect(fontes.carregadas.join(' ')).toContain('IBM Plex Sans');
  expect(fontes.carregadas.join(' ')).toContain('IBM Plex Mono');

  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await page.locator('button[data-idioma="pt-BR"]').focus();
  // RF-09/RF-11 acrescentaram preferências no cabeçalho; o link deve continuar
  // alcançável por teclado, sem depender de uma quantidade antiga de controles.
  let encontrouPularPorTab = false;
  for (let passo = 0; passo < 20; passo += 1) {
    await page.keyboard.press('Shift+Tab');
    if (await pular.evaluate((el) => el === document.activeElement)) {
      encontrouPularPorTab = true;
      break;
    }
  }
  expect(encontrouPularPorTab).toBe(true);
  await expect(pular).toBeFocused();
  await expect(pular).toHaveAttribute('href', '#conteudo');
  await expect(page.getByRole('main')).toHaveAttribute('id', 'conteudo');
  expect(await temFocoVisivel(pular)).toBe(true);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  await expect(botaoComecar).toBeVisible();

  const botaoAcordo = page.getByRole('button', { name: 'Ler o acordo', exact: true });
  await expect(botaoAcordo).toBeVisible();
  let encontrouBotaoPorTab = false;
  for (let passo = 0; passo < 50; passo += 1) {
    await page.keyboard.press('Tab');
    if (await botaoAcordo.evaluate((el) => el === document.activeElement)) {
      encontrouBotaoPorTab = true;
      break;
    }
  }
  expect(encontrouBotaoPorTab).toBe(true);
  await expect(botaoAcordo).toBeFocused();
  expect(await temFocoVisivel(botaoAcordo)).toBe(true);

  await page.keyboard.press('Enter');
  const dialogo = page.getByRole('dialog');
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('table')).toBeVisible();
  await expect(
    dialogo.getByText('Tabela derivada do manifesto; não integra o extrato original.'),
  ).toBeVisible();
  await expect(dialogo.getByText('W1.', { exact: false })).toBeVisible();

  const a11yDialogo = await new AxeBuilder({ page }).analyze();
  expect(
    a11yDialogo.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);

  await page.screenshot({
    path: `test-results/${testInfo.project.name}-detalhe.png`,
    fullPage: true,
  });

  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(botaoAcordo).toBeFocused();

  const a11yPagina = await new AxeBuilder({ page }).analyze();
  expect(
    a11yPagina.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);

  await expect(page.locator('body')).not.toContainText('13.000');
  await expect(page.locator('body')).not.toContainText('580');
  const attrs = await page
    .locator('[aria-label],[alt],[title]')
    .evaluateAll((es) =>
      es.map((e) => ['aria-label', 'alt', 'title'].map((a) => e.getAttribute(a) ?? '').join(' ')).join(' '),
    );
  expect(attrs).not.toMatch(/13\.000|580/);

  const medidas = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(medidas.scrollWidth).toBeLessThanOrEqual(medidas.innerWidth);
  expect(Math.abs(medidas.scrollHeight - medidas.innerHeight)).toBeLessThanOrEqual(1);
  expect(externas).toEqual([]);

  await page.screenshot({
    path: `test-results/${testInfo.project.name}-abertura.png`,
    fullPage: true,
  });
});

test('preferência de movimento reduzido zera transições e animações na jornada (API-JORNADA §Visual e acessibilidade; MOTION §Redução de movimento; stack §8.6)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await selecionarPortugues(page);

  const botaoComecar = page.getByRole('button', { name: 'Começar caso', exact: true });
  const botaoAcordo = page.getByRole('button', { name: 'Ler o acordo', exact: true });

  await conferirMovimentoZerado(botaoComecar, 'Começar caso');
  await conferirMovimentoZerado(botaoAcordo, 'Ler o acordo');

  await botaoComecar.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fechamento incompleto');

  await conferirMovimentoZerado(
    page.getByRole('button', { name: 'Avançar história', exact: true }),
    'Avançar história',
  );
  await conferirMovimentoZerado(
    page.getByRole('button', { name: 'Voltar', exact: true }),
    'Voltar',
  );
  await conferirMovimentoZerado(
    page.getByRole('button', { name: 'Reiniciar caso', exact: true }),
    'Reiniciar caso',
  );
});
