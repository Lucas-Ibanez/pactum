import path from 'node:path';
import { spawn } from 'node:child_process';
import { raiz, gravar, serializar, entrada } from './lib/arquivos.mjs';

export const aprovadas = {
  typescript:'7.0.2', vite:'8.4.0', '@vitejs/plugin-react':'6.3.0', react:'19.3.1', 'react-dom':'19.3.1',
  tailwindcss:'4.3.5', '@tailwindcss/vite':'4.3.5', '@base-ui/react':'1.9.0', shadcn:'4.23.1', zod:'4.6.7',
  'react-markdown':'10.1.0', 'remark-gfm':'4.0.1', 'lucide-react':'1.84.0', vitest:'5.1.2',
  '@playwright/test':'1.65.1', '@axe-core/playwright':'4.14.1', oxlint:'1.95.0', wrangler:'4.169.1'
};
export const npmCli = path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
export function executar(cmd, args, options = {}) {
  return new Promise(resolve => {
    const inicio = performance.now();
    let stdout = '', stderr = '', encerrado = false;
    const child = spawn(cmd, args, { cwd: raiz, shell: false, windowsHide: true, ...options });
    child.stdout?.on('data', b => { stdout += b; });
    child.stderr?.on('data', b => { stderr += b; });
    child.on('error', err => { if (!encerrado) { encerrado = true; resolve({ codigo: null, stdout, stderr: err.code ?? err.message, duracaoMs: Math.round(performance.now()-inicio) }); } });
    child.on('close', codigo => { if (!encerrado) { encerrado = true; resolve({ codigo, stdout, stderr, duracaoMs: Math.round(performance.now()-inicio) }); } });
  });
}
if (entrada(import.meta.url)) {
  const resultados = await Promise.all(Object.entries(aprovadas).map(async ([pacote, versao]) => {
    const resultado = await executar(process.execPath, [npmCli, 'view', `${pacote}@${versao}`, 'version', 'engines', 'peerDependencies', 'peerDependenciesMeta', '--json', '--fetch-retries=0', '--fetch-timeout=15000', '--cache', '.cache/npm']);
    let metadata; try { metadata = JSON.parse(resultado.stdout); } catch { metadata = null; }
    console.log(pacote, versao, resultado.codigo);
    return { pacote, versao, ...resultado, metadata };
  }));
  const tipos = {};
  for (const [nome, faixa] of [['@types/react','19'],['@types/react-dom','19'],['@types/node','26']]) {
    const r = await executar(process.execPath, [npmCli,'view',`${nome}@${faixa}`,'version','engines','peerDependencies','--json','--fetch-retries=0','--fetch-timeout=15000','--cache','.cache/npm']);
    tipos[nome] = r;
  }
  const clis = {};
  for (const cmd of ['claude','codex','agy']) clis[cmd] = await executar(cmd, ['--version'], { timeout: 10000 });
  const relatorio = { node: process.versions.node, npm: '11.19.0', plataforma: process.platform, arquitetura: process.arch, shell: 'PowerShell', nodeAprovado: process.versions.node.startsWith('26.'), pacotes: resultados, tipos, clis };
  gravar(path.join(raiz,'orquestracao/execucoes/BOOT-ambiente.json'),serializar(relatorio));
  console.log('Diagnóstico registrado; sem chamada de modelos.');
}
