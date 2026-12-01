import { test as base, expect, type Locator } from '@playwright/test';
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

async function temFocoVisivel(alvo: Locator): Promise<boolean> {
  return alvo.evaluate((el) => {
    const estilo = getComputedStyle(el);
    const temOutline =
      estilo.outlineStyle !== 'none' && Number.parseFloat(estilo.outlineWidth) > 0;
    const temSombra = estilo.boxShadow !== 'none';
    return temOutline || temSombra;
  });
}

test('shell da Visão geral, identidade local e extrato D01 acessível por teclado (contrato §Estrutura e nomes acessíveis, §Visual e acessibilidade)', async ({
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

  await expect(page.getByText('Cenário fictício · 2035', { exact: true })).toBeVisible();

  const titulosPrincipais = page.getByRole('heading', { level: 1 });
  await expect(titulosPrincipais).toHaveCount(1);
  await expect(titulosPrincipais).toHaveText('Visão geral do Campus Horizonte');

  const cabecalho = page.getByRole('banner');
  const logo = cabecalho.getByRole('img', { name: 'Pactum', exact: true });
  await expect(logo).toBeVisible();
  expect(
    await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
  ).toBe(true);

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
  await page.keyboard.press('Tab');
  await expect(pular).toBeFocused();
  await expect(pular).toHaveAttribute('href', '#conteudo');
  await expect(page.getByRole('main')).toHaveAttribute('id', 'conteudo');
  expect(await temFocoVisivel(pular)).toBe(true);

  const botao = page.getByRole('button', { name: 'Ler acordo e evidência', exact: true });
  await expect(botao).toBeVisible();
  let encontrouBotaoPorTab = false;
  for (let passo = 0; passo < 50; passo += 1) {
    await page.keyboard.press('Tab');
    if (await botao.evaluate((el) => el === document.activeElement)) {
      encontrouBotaoPorTab = true;
      break;
    }
  }
  expect(encontrouBotaoPorTab).toBe(true);
  await expect(botao).toBeFocused();
  expect(await temFocoVisivel(botao)).toBe(true);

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
  await expect(botao).toBeFocused();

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

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect(externas).toEqual([]);

  await page.screenshot({
    path: `test-results/${testInfo.project.name}-abertura.png`,
    fullPage: true,
  });
});

test('preferência de movimento reduzido desativa transições (contrato §Visual e acessibilidade; stack §8.6)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const controles = [
    page.getByRole('button', { name: 'Ler acordo e evidência', exact: true }),
    page.getByRole('button', { name: 'Avançar história', exact: true }),
  ];

  for (const controle of controles) {
    await expect(controle).toBeVisible();
    const duracao = await controle.evaluate((el) => getComputedStyle(el).transitionDuration);
    const todasZeradas = duracao
      .split(',')
      .every((parte) => Number.parseFloat(parte.trim()) === 0);
    expect(todasZeradas).toBe(true);
  }
});
