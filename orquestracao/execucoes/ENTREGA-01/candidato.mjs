import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const vercel = process.argv.includes('--vercel');
const nomes = [...new Set([...git('ls-files', '-z').split('\0'), ...git('ls-files', '--others', '--exclude-standard', '-z').split('\0')])]
  .filter(nome => nome && fs.existsSync(nome) && (
    /^(?:src|e2e|testes|ferramentas|public|dados|design|\.github)\//.test(nome) ||
    ['README.md','docs/README.md','docs/operacao.md','docs/entrega.md','package.json','package-lock.json','.gitignore','.gitattributes','.node-version','index.html','vite.config.ts','vitest.config.ts','playwright.config.ts','tsconfig.json','wrangler.jsonc', ...(vercel ? ['vercel.json','.vercelignore'] : [])].includes(nome)
  )).sort();
const arquivos = Object.fromEntries(nomes.map(nome => [nome, sha256(fs.readFileSync(nome))]));
const hash = sha256(JSON.stringify(arquivos));
const caminho = `orquestracao/execucoes/ENTREGA-01/candidato${vercel ? '-vercel' : ''}.json`;
if (process.argv.includes('--conferir')) {
  const esperado = JSON.parse(fs.readFileSync(caminho, 'utf8'));
  assert.deepEqual(arquivos, esperado.arquivos, 'Fontes/configuração divergiram do candidato validado');
  assert.equal(hash, esperado.hash);
  console.log(`Candidato conferido: ${hash} (${nomes.length} arquivos).`);
} else {
  assert.ok(!fs.existsSync(caminho), 'Snapshot existente; não sobrescrever uma evidência');
  fs.writeFileSync(caminho, JSON.stringify({ tarefa: 'ENTREGA-01', base: git('rev-parse', 'HEAD'), branch: git('branch', '--show-current'), dataUTC: new Date().toISOString(), hash, arquivos }, null, 2) + '\n');
  console.log(`Candidato capturado: ${hash} (${nomes.length} arquivos).`);
}
