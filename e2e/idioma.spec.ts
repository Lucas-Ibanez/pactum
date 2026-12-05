import { test as base, expect } from '@playwright/test';

const test = base.extend({
  baseURL: async ({ browserName }, use) => {
    if (browserName !== 'chromium') throw new Error('Navegador não previsto');
    const url = process.env.PACTUM_E2E_BASE_URL;
    if (!url || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) throw new Error('URL local ausente');
    await use(url);
  },
});

test('RF-06 — EN abre por padrão, seletor troca por teclado sem reiniciar evento ou URL e recarregar volta a EN', async ({ page }) => {
  await page.goto('/?v=2.0&evento=E00', { waitUntil: 'domcontentloaded' });
  const en = page.locator('button[data-idioma="en"]');
  const pt = page.locator('button[data-idioma="pt-BR"]');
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
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(en).toHaveAttribute('aria-pressed', 'true');
  expect(page.url()).toBe(url);
  // Depois de navegar, a região viva também precisa acompanhar a troca de idioma.
  await page.getByRole('button', { name: 'Advance story', exact: true }).click();
  const anuncio = page.getByRole('status');
  await expect(anuncio).toContainText('The rule changes the test');
  await expect(anuncio).toContainText('The missing reading');
  const urlNavegada = page.url();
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
