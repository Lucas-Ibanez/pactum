// Captura a jornada do MVP passo a passo, em computador, com e sem redução de movimento.
// Adaptado do capturar.mjs da landing (pactum.ai, d26420a) pela ARQ-07.
// Uso: node .agents/skills/visual-review/scripts/capturar.mjs [url] [pasta-saida] [larguras]
// Ex.: node .agents/skills/visual-review/scripts/capturar.mjs http://127.0.0.1:4173/ .cache/capturas/RF-01-antes 1280,1440
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4173/';
const carimbo = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const saida = process.argv[3] ?? `.cache/capturas/${carimbo}`;
// JORNADA-01: só computador, nas mesmas larguras dos projetos do Playwright.
const alturas = { 1280: 720, 1440: 900, 1920: 1080 };
const larguras = (process.argv[4] ?? '1280,1440,1920').split(',').map((v) => Number(v.trim()));
for (const l of larguras) {
  if (!Object.hasOwn(alturas, l)) throw new Error(`Largura não suportada: ${l}. Use 1280, 1440 ou 1920.`);
}
const relativa = path.relative(process.cwd(), path.resolve(saida)).split(path.sep).join('/');
if (relativa === 'design' || relativa.startsWith('design/')) {
  throw new Error('design/ é protegida pela baseline; grave as capturas em .cache/capturas/.');
}

const modos = [
  { nome: 'movimento', reducedMotion: 'no-preference' },
  { nome: 'reduzido', reducedMotion: 'reduce' },
];
const LIMITE_PASSOS = 40;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function rotulo(endereco) {
  const p = new URL(endereco).searchParams;
  return p.get('tela') ?? p.get('evento') ?? 'inicio';
}

async function esperarMudancaDeUrl(pagina, anterior, limiteMs = 5000) {
  const fim = Date.now() + limiteMs;
  while (Date.now() < fim) {
    if (pagina.url() !== anterior) return true;
    await esperar(50);
  }
  return false;
}

await mkdir(saida, { recursive: true });
const navegador = await chromium.launch();
const indice = [];

try {
  for (const largura of larguras) {
    for (const modo of modos) {
      const contexto = await navegador.newContext({
        viewport: { width: largura, height: alturas[largura] },
        reducedMotion: modo.reducedMotion,
        deviceScaleFactor: 1,
      });
      const pagina = await contexto.newPage();
      await pagina.goto(base, { waitUntil: 'networkidle' });
      await pagina.evaluate(() => document.fonts.ready);
      // A landing (pactum.ai) também serve em 127.0.0.1:4173: recusa capturar outra aplicação.
      const ehMvp = await pagina
        .locator('.controles-jornada')
        .first()
        .waitFor({ state: 'visible', timeout: 10000 })
        .then(() => true)
        .catch(() => false);
      const idioma = await pagina.evaluate(() => document.documentElement.lang);
      if (!ehMvp || idioma !== 'pt-BR') {
        throw new Error(
          `${base} não é o MVP Pactum (sem controles da jornada ou lang=${idioma}). A porta pode estar com a landing; sirva o MVP em outra porta (veja a skill visual-review).`,
        );
      }
      const pasta = `${saida}/${largura}-${modo.nome}`;
      await mkdir(pasta, { recursive: true });

      let passos = 0;
      for (let n = 1; n <= LIMITE_PASSOS; n++) {
        // Deixa a troca de etapa assentar (teto de 280 ms no kit) antes de capturar.
        await esperar(modo.nome === 'movimento' ? 450 : 100);
        const endereco = pagina.url();
        const nome = `${String(n).padStart(2, '0')}-${rotulo(endereco)}`;
        const h1 = (await pagina.locator('h1').first().textContent().catch(() => null))?.trim() ?? null;
        await pagina.screenshot({ path: `${pasta}/${nome}.png` });
        await pagina.screenshot({ path: `${pasta}/${nome}-inteira.png`, fullPage: true });
        indice.push({
          largura,
          modo: modo.nome,
          passo: n,
          url: new URL(endereco).search || '/',
          h1,
          arquivo: `${largura}-${modo.nome}/${nome}.png`,
        });
        passos = n;
        if (new URL(endereco).searchParams.get('tela') === 'conclusao') break;

        // Botão principal da etapa: "Começar o caso" no início, "Avançar história" nos eventos e na conta.
        const principal = pagina.locator('.controles-jornada button.botao:not(.secundario)').first();
        if (!(await principal.isVisible().catch(() => false))) {
          console.warn(`${largura}/${modo.nome}: botão principal ausente no passo ${n}; captura encerrada.`);
          break;
        }
        await principal.click();
        if (!(await esperarMudancaDeUrl(pagina, endereco))) {
          console.warn(`${largura}/${modo.nome}: a URL não mudou depois do passo ${n}; captura encerrada.`);
          break;
        }
      }
      console.log(`${largura}/${modo.nome}: ${passos} passos`);
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
}

await writeFile(`${saida}/indice.json`, `${JSON.stringify(indice, null, 2)}\n`);
console.log(`Capturas em ${saida}`);
