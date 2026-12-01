import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
// Exceção: o Playwright exige desestruturação de objeto no 1º argumento da fixture; `{}` não pode virar identificador.
// eslint-disable-next-line no-empty-pattern
const test=base.extend({baseURL:async({},use)=>{
  const url=process.env.PACTUM_E2E_BASE_URL;
  if(!url||!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw new Error('URL local do runner não fornecida');
  await use(url);
}});

test('shell, identidade local e detalhe acessível por teclado',async({page,baseURL},testInfo)=>{
  const externas:string[]=[];
  const origem=new URL(baseURL!).origin;
  page.on('request',req=>{if(!req.url().startsWith('data:')&&new URL(req.url()).origin!==origem)externas.push(req.url());});
  await page.goto('/');
  await expect(page.getByText('Cenário fictício · 2035',{exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{level:1})).toContainText('Um compromisso');
  const logo=page.getByRole('img',{name:'Pactum',exact:true});
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  const fontes=await page.evaluate(async()=>{await document.fonts.load('400 16px "IBM Plex Sans"');await document.fonts.load('400 12px "IBM Plex Mono"');await document.fonts.ready;return {sans:document.fonts.check('400 16px "IBM Plex Sans"'),mono:document.fonts.check('400 12px "IBM Plex Mono"'),carregadas:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)};});
  expect(fontes.sans&&fontes.mono).toBe(true);expect(fontes.carregadas.join(' ')).toContain('IBM Plex Sans');expect(fontes.carregadas.join(' ')).toContain('IBM Plex Mono');
  const botao=page.getByRole('button',{name:'Ler acordo e evidência'});
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Pular para o conteúdo'})).toBeFocused();
  await page.keyboard.press('Tab');await expect(botao).toBeFocused();
  expect(await botao.evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');
  await page.keyboard.press('Enter');
  const dialogo=page.getByRole('dialog');await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('table')).toBeVisible();
  await expect(dialogo.getByText('Tabela derivada do manifesto; não integra o extrato original.')).toBeVisible();
  await expect(dialogo.getByText('W1.',{exact:false})).toBeVisible();
  const a11y=await new AxeBuilder({page}).analyze();
  expect(a11y.violations.filter(v=>v.impact==='serious'||v.impact==='critical')).toEqual([]);
  await page.screenshot({path:`test-results/${testInfo.project.name}-detalhe.png`,fullPage:true});
  await page.keyboard.press('Escape');await expect(dialogo).toBeHidden();await expect(botao).toBeFocused();
  await expect(page.locator('body')).not.toContainText('13.000');
  await expect(page.locator('body')).not.toContainText('580');
  const attrs=await page.locator('[aria-label],[alt],[title]').evaluateAll(es=>es.map(e=>['aria-label','alt','title'].map(a=>e.getAttribute(a)??'').join(' ')).join(' '));
  expect(attrs).not.toMatch(/13\.000|580/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(externas).toEqual([]);
  await page.screenshot({path:`test-results/${testInfo.project.name}-abertura.png`,fullPage:true});
});

test('preferência de movimento reduzido desativa transições',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  expect(await page.getByRole('button',{name:'Ler acordo e evidência'}).evaluate(e=>getComputedStyle(e).transitionDuration)).toBe('0s');
});
