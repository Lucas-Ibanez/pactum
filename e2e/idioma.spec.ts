import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { abrirPreferencias, documentoRevisadoPt, iniciarJornada } from './apoio/jornada';

const test = base.extend({
  baseURL: async ({ browserName }, use) => {
    if (browserName !== 'chromium') throw new Error('Navegador não previsto');
    const url = process.env.PACTUM_E2E_BASE_URL;
    if (!url || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) throw new Error('URL local ausente');
    await use(url);
  },
});

test('RF-12 — boas-vindas inicia EN/claro/guiado, contém teclado e entrega foco real ao conteúdo após Começar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  const entrada = page.getByRole('dialog');
  await expect(entrada).toBeVisible();
  await expect(entrada).toHaveAccessibleName('Before we start, a few preferences');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-pactum-theme', 'light');
  await expect(entrada.getByRole('button', { name: 'Guided', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(entrada.getByRole('button', { name: 'Free', exact: true })).toHaveAttribute('aria-pressed', 'false');
  const url = page.url();
  for (let indice = 0; indice < 10; indice += 1) {
    await page.keyboard.press('Tab');
    await expect.poll(() => entrada.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  for (let indice = 0; indice < 10; indice += 1) {
    await page.keyboard.press('Shift+Tab');
    await expect.poll(() => entrada.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  const focado = entrada.locator(':focus');
  await expect(focado).toHaveCount(1);
  expect(await focado.evaluate((el) => {
    const estilo = getComputedStyle(el);
    return (estilo.outlineStyle !== 'none' && Number.parseFloat(estilo.outlineWidth) > 0) || estilo.boxShadow !== 'none';
  })).toBe(true);
  const a11yEntrada = await new AxeBuilder({ page }).analyze();
  expect(a11yEntrada.violations.filter((violacao) => violacao.impact === 'serious' || violacao.impact === 'critical')).toEqual([]);
  await page.keyboard.press('ArrowRight');
  expect(page.url()).toBe(url);
  await entrada.getByRole('button', { name: 'Get started', exact: true }).click();
  await expect(entrada).toBeHidden();
  // Não usa o helper legado nem focus() programático: verifica a transferência real.
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('An incomplete close');
  expect(page.url()).toBe(url);
});

test('RF-09/RF-11 — preferências PT/escuro/livre permitem E14 e retorno guiado retoma E00 sem evidência futura; reload restaura padrões', async ({ page }) => {
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  const entrada = page.getByRole('dialog');
  await entrada.locator('button[data-idioma="pt-BR"]').click();
  await entrada.getByRole('button', { name: 'Modo escuro', exact: true }).click();
  await entrada.getByRole('button', { name: 'Livre', exact: true }).click();
  await entrada.getByRole('button', { name: 'Começar', exact: true }).click();
  await expect(entrada).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('html')).toHaveAttribute('data-pactum-theme', 'dark');

  const livre = page.getByRole('region', { name: 'Exploração livre', exact: true });
  await expect(livre).toBeVisible();
  await expect(livre.getByRole('combobox', { name: 'Ir para', exact: true })).toHaveValue('E00');
  await livre.getByRole('combobox', { name: 'Ir para', exact: true }).selectOption('E14');
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E14');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mudança de proprietário');
  const evidencias = page.getByRole('region', { name: 'Evidências deste passo', exact: true });
  await expect(evidencias.getByRole('button')).toHaveCount(1);
  await expect(evidencias.getByRole('button', {
    name: `Abrir D17 — ${documentoRevisadoPt('D17').titulo}`,
    exact: true,
  })).toBeVisible();
  // A lista é do passo atual: o crédito D22 é apresentado em E13B, não em E14.
  await livre.getByRole('combobox', { name: 'Ir para', exact: true }).selectOption('E13B');
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E13B');
  const tituloD22 = `D22 — ${documentoRevisadoPt('D22').titulo}`;
  const abrirD22 = evidencias.getByRole('button', { name: `Abrir ${tituloD22}`, exact: true });
  await expect(abrirD22).toBeVisible();
  await abrirD22.click();
  const visorD22 = page.getByRole('dialog', { name: tituloD22, exact: true });
  await expect(visorD22).toBeVisible();
  await expect(visorD22).toContainText('CENÁRIO SINTÉTICO');
  await visorD22.getByRole('button', { name: 'Fechar documento', exact: true }).click();
  await expect(visorD22).toBeHidden();

  await abrirPreferencias(page);
  await page.locator('.preferencias-painel').getByRole('button', { name: 'Guiado', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(livre).toHaveCount(0);
  await expect.poll(() => new URL(page.url()).search).toBe('?v=2.0&evento=E00');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fechamento incompleto');
  await expect(page.locator('.guia-fala')).toContainText('12.420 m³');
  await expect(page.locator('body')).not.toContainText('D22');
  await expect(page.locator('body')).not.toContainText('13.000');
  await expect(page.locator('body')).not.toContainText('580');
  await expect(page.getByRole('navigation', { name: 'Etapas da jornada' }).getByRole('button', { name: 'Continuidade', exact: true })).toHaveCount(0);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(entrada).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-pactum-theme', 'light');
  await expect(entrada.getByRole('button', { name: 'Guided', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(entrada.getByRole('button', { name: 'Free', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(entrada.getByRole('button', { name: 'Light mode', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(new URL(page.url()).search).toBe('?v=2.0&evento=E00');
});

test('RF-06 — EN abre por padrão, seletor troca por teclado sem reiniciar evento ou URL e recarregar volta a EN', async ({ page }) => {
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  await iniciarJornada(page);
  await abrirPreferencias(page);
  const en = page.locator('.preferencias-painel button[data-idioma="en"]');
  const pt = page.locator('.preferencias-painel button[data-idioma="pt-BR"]');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(en).toHaveAttribute('aria-pressed', 'true');
  await expect(pt).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('An incomplete close');
  await expect(page.locator('.palco-conexoes').getByRole('button', { name: 'Public water', exact: true })).toBeVisible();
  await expect(page.locator('.guia-fala')).toContainText('12,420 m³');
  await expect(page.locator('.guia-fala')).not.toContainText('13,000');
  const url = page.url();
  const camera = await page.locator('.cena-camera').getAttribute('style');
  await pt.focus();
  await page.keyboard.press('Enter');
  await expect(pt).toBeFocused();
  await expect(pt).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fechamento incompleto');
  await expect(page.locator('.palco-conexoes').getByRole('button', { name: 'Água da rede', exact: true })).toBeVisible();
  await expect(page.locator('.guia-fala')).toContainText('12.420 m³');
  expect(page.url()).toBe(url);
  expect(await page.locator('.cena-camera').getAttribute('style')).toBe(camera);
  await en.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(page.url()).toBe(url);
  await pt.click();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await iniciarJornada(page);
  await abrirPreferencias(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(en).toHaveAttribute('aria-pressed', 'true');
  expect(page.url()).toBe(url);
  await page.keyboard.press('Escape');
  // Depois de navegar, a região viva também precisa acompanhar a troca de idioma.
  await page.getByRole('button', { name: 'Advance story', exact: true }).click();
  const anuncio = page.getByRole('status');
  await expect(anuncio).toContainText('The rule changes the test');
  await expect(anuncio).toContainText('The missing reading');
  const urlNavegada = page.url();
  await abrirPreferencias(page);
  await pt.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(anuncio).toContainText('A regra muda o teste');
  await expect(anuncio).toContainText('Chegou a leitura que faltava');
  await expect(anuncio).not.toContainText('The missing reading');
  expect(page.url()).toBe(urlNavegada);
  await expect(anuncio).toHaveText(
    `${await page.getByRole('heading', { level: 1 }).innerText()}. ${await page.locator('.guia-fala').innerText()}`,
  );
});

test('RF-06 — progresso conecta oito marcos, preserva futuro não acionável e reduz movimento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?v=2.0&evento=E08', { waitUntil: 'domcontentloaded' });
  await iniciarJornada(page);
  const nav = page.getByRole('navigation', { name: 'Journey stages' });
  await expect(nav.locator('li')).toHaveCount(8);
  await expect(nav.locator('[aria-current="step"]')).toHaveText('Guarantee');
  await expect(nav.locator('li').nth(5).getByRole('button')).toHaveCount(0);
  const connections = await nav.locator('li').evaluateAll((items) => items.slice(0, -1).map((item) => {
    const style = getComputedStyle(item, '::after');
    return { present: style.content !== 'none' && style.content !== 'normal', height: Number.parseFloat(style.height),
      animation: style.animationName, transition: style.transitionDuration };
  }));
  expect(connections).toHaveLength(7);
  expect(connections.every((item) => item.present && item.height >= 2)).toBe(true);
  expect(connections.every((item) => item.animation === 'none' && item.transition.split(',').every((v) => Number.parseFloat(v) === 0))).toBe(true);
  await nav.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(nav.locator('[aria-current="step"]')).toHaveText('Start');
  await expect(nav.getByRole('button', { name: 'Guarantee', exact: true })).toBeVisible();
  expect(await nav.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length)).toBe(0);
});
