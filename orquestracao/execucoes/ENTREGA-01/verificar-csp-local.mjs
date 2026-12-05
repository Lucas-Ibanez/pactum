// Serve somente dist/ em loopback com os cabeçalhos configurados; não simula Cloudflare.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = path.resolve('dist');
const headers = Object.fromEntries(fs.readFileSync('dist/_headers', 'utf8').split(/\r?\n/)
  .filter(linha => /^\s+\S[^:]+:/.test(linha))
  .map(linha => { const indice = linha.indexOf(':'); return [linha.slice(0, indice).trim(), linha.slice(indice + 1).trim()]; }));
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const relativo = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const arquivo = path.resolve(base, '.' + relativo);
  if (!arquivo.startsWith(base + path.sep) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile() || /(?:^|\/)\./.test(relativo) || relativo === '/_headers') {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { ...headers, 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' });
  res.end(fs.readFileSync(arquivo));
});
await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
const origem = `http://127.0.0.1:${servidor.address().port}`;
const navegador = await chromium.launch();
const resultados = [];
try {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
      const contexto = await navegador.newContext({ viewport: { width, height }, reducedMotion });
      const pagina = await contexto.newPage();
      const erros = [], violacoes = [], externos = [];
      pagina.on('pageerror', erro => erros.push(erro.message));
      pagina.on('request', req => { if (!req.url().startsWith(origem + '/') && !req.url().startsWith('data:')) externos.push(new URL(req.url()).origin); });
      await pagina.exposeFunction('registrarCsp', diretiva => violacoes.push(diretiva));
      await pagina.addInitScript(() => document.addEventListener('securitypolicyviolation', evento => window.registrarCsp(evento.effectiveDirective)));
      const resposta = await pagina.goto(origem + '/?v=2.0&evento=E14');
      assert.equal(resposta.status(), 200);
      assert.equal(resposta.headers()['content-security-policy'], headers['Content-Security-Policy']);
      const entrada = pagina.locator('.boas-vindas');
      await expect(entrada).toBeVisible();
      await entrada.locator('button[data-idioma="pt-BR"]').click();
      await entrada.locator('button[data-tema="dark"]').click();
      await entrada.getByRole('button', { name: 'Começar', exact: true }).click();
      await expect(entrada).toBeHidden();
      await expect(pagina.getByRole('main')).toBeFocused();
      await expect(pagina.getByRole('heading', { level: 1 })).toBeVisible();
      await pagina.getByRole('button', { name: 'Opções de navegação, idioma e aparência' }).click();
      const preferencias = pagina.locator('.preferencias-painel');
      await preferencias.locator('button[data-idioma="en"]').click();
      await expect(pagina.locator('html')).toHaveAttribute('lang', 'en');
      await preferencias.locator('button[data-tema="light"]').click();
      await pagina.keyboard.press('Escape');
      await expect(preferencias).toBeHidden();
      await expect(pagina.locator('.botao-preferencias')).toBeFocused();
      await pagina.evaluate(() => document.fonts.ready);
      assert.ok(await pagina.locator('img').evaluateAll(imagens => imagens.every(img => img.complete && img.naturalWidth > 0)), 'Imagem não carregada');
      assert.ok(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow horizontal');
      assert.deepEqual(erros, [], 'Erro de execução no browser');
      assert.deepEqual(violacoes, [], 'Violação de CSP local');
      assert.deepEqual(externos, [], 'Requisição externa inesperada');
      resultados.push({ width, height, reducedMotion, idiomas: ['pt-BR', 'en'], temas: ['dark', 'light'], erros, violacoes, externos });
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
  await new Promise(resolve => servidor.close(resolve));
}
fs.writeFileSync('orquestracao/execucoes/ENTREGA-01/csp-local.json', JSON.stringify({ codigo: 0, dataUTC: new Date().toISOString(), limite: 'Servidor local com _headers; não certifica interpretação dos cabeçalhos ou configuração da Cloudflare em produção.', resultados }, null, 2) + '\n');
console.log(`CSP local: ${resultados.length} combinações de resolução/movimento, dois idiomas e dois temas; sem violações, erros JS ou pedidos externos.`);
