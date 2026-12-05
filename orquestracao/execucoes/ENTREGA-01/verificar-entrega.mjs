// Verificação reproduzível de entrega; não lê arquivos de autenticação/ambiente.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const raiz = process.cwd();
const destino = 'orquestracao/execucoes/ENTREGA-01';
const git = (...args) => execFileSync('git', args, { cwd: raiz, maxBuffer: 256 * 1024 * 1024 });
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const restrito = nome => /(?:^|\/)(?:\.env(?:\.|$)|\.dev\.vars(?:\.|$)|\.npmrc$|auth(?:\.|$)|credentials?(?:\.|$)|secrets?(?:\.|$)|tokens?\.(?:json|txt)$|cookies?\.(?:json|txt)$)|\.(?:pem|key|pfx|p12)$/i.test(nome);
const assinaturas = [
  ['chave-privada', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ['token-github', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['chave-api', /\bsk-(?:proj-|ant-api03-)[A-Za-z0-9_-]{30,}/],
  ['chave-aws', /\bAKIA[A-Z0-9]{16}\b/],
];
const achados = [];
let arquivosTexto = 0;
function conferirTexto(bytes, origem) {
  if (bytes.includes(0)) return;
  arquivosTexto++;
  const texto = bytes.toString('utf8');
  for (const [tipo, padrao] of assinaturas) if (padrao.test(texto)) achados.push({ tipo, origem });
}

const rastreados = git('ls-files', '-z').toString('utf8').split('\0').filter(Boolean);
const arquivosRestritos = rastreados.filter(nome => restrito(nome) && nome !== '.npmrc');
assert.deepEqual(arquivosRestritos, [], 'Arquivo sensível no índice (valores não lidos)');
for (const nome of rastreados) {
  if (restrito(nome) || !fs.existsSync(nome)) continue;
  conferirTexto(fs.readFileSync(nome), nome);
}

// Só blobs com caminho não restrito; os valores nunca são impressos ou salvos.
const objetos = git('rev-list', '--objects', '--all').toString('utf8').trim().split('\n');
const candidatos = new Map();
for (const linha of objetos) {
  const espaco = linha.indexOf(' ');
  if (espaco < 0) continue;
  const id = linha.slice(0, espaco), nome = linha.slice(espaco + 1);
  if (!restrito(nome)) candidatos.set(id, nome);
}
const lote = execFileSync('git', ['cat-file', '--batch'], {
  input: [...candidatos.keys()].join('\n') + '\n', maxBuffer: 256 * 1024 * 1024,
});
let deslocamento = 0, blobsHistoricos = 0;
while (deslocamento < lote.length) {
  const fim = lote.indexOf(10, deslocamento);
  const [id, tipo, tamanho] = lote.subarray(deslocamento, fim).toString('ascii').split(' ');
  const bytes = Number(tamanho);
  assert.ok(Number.isFinite(bytes), 'Resposta inesperada de git cat-file');
  deslocamento = fim + 1;
  if (tipo === 'blob') {
    blobsHistoricos++;
    conferirTexto(lote.subarray(deslocamento, deslocamento + bytes), `historico:${id}:${candidatos.get(id)}`);
  }
  deslocamento += bytes + 1;
}
assert.deepEqual(achados, [], 'Assinatura reconhecível encontrada; revisar apenas tipo/caminho');

const aliases = ['BOOT-build-ultimo.json', 'BOOT-completo-ultimo.json', 'BOOT-rapido-ultimo.json', 'BOOT-setup-ultimo.json', 'BOOT-orcamento.json'];
const preservacao = [];
for (const nome of aliases) {
  const original = git('show', `fc7ca3de6a4fc73f9d3a9b5277f09a16064d8897:orquestracao/execucoes/${nome}`);
  const copia = fs.readFileSync(`${destino}/aliases-historicos/${nome}`);
  assert.deepEqual(copia, original, `Alias histórico divergente: ${nome}`);
  preservacao.push({ arquivo: nome, sha256: hash(copia) });
}
const promptOriginal = git('show', 'fc7ca3de6a4fc73f9d3a9b5277f09a16064d8897:PACTUM_PROMPT_AUDITORIA_PRE_DESENVOLVIMENTO.md');
assert.deepEqual(fs.readFileSync('orquestracao/auditorias/prompt-pre-desenvolvimento.md'), promptOriginal);

let linksLocais = 0;
for (const nome of ['README.md', 'docs/README.md', 'docs/operacao.md', 'docs/entrega.md']) {
  const texto = fs.readFileSync(nome, 'utf8');
  for (const trecho of texto.matchAll(/\]\(([^)]+)\)/g)) {
    const alvo = trecho[1].split('#')[0];
    if (!alvo || /^(?:https?:|mailto:)/.test(alvo)) continue;
    assert.ok(fs.existsSync(path.resolve(path.dirname(nome), alvo)), `Link local ausente: ${nome} -> ${alvo}`);
    linksLocais++;
  }
}

const arquivosDist = [];
function visitar(pasta, prefixo = '') {
  for (const item of fs.readdirSync(pasta, { withFileTypes: true })) {
    const nome = prefixo + item.name;
    if (item.isDirectory()) visitar(path.join(pasta, item.name), nome + '/');
    else {
      assert.ok(!item.isSymbolicLink(), `Alias no artefato: ${nome}`);
      assert.ok(nome === 'index.html' || nome === '_headers' || nome === '.vite/manifest.json' || /^(?:assets|branding)\//.test(nome), `Arquivo inesperado no deploy: ${nome}`);
      assert.ok(!/\.(?:map|ts|tsx|mjs|md|csv|pem|key|pfx|p12)$/.test(nome), `Fonte/arquivo interno no deploy: ${nome}`);
      assert.ok(!restrito(nome), `Nome sensível no deploy: ${nome}`);
      const bytes = fs.readFileSync(path.join(pasta, item.name));
      conferirTexto(bytes, `dist/${nome}`);
      arquivosDist.push({ caminho: nome, bytes: bytes.length, sha256: hash(bytes) });
    }
  }
}
visitar('dist');
assert.deepEqual(achados, [], 'Assinatura reconhecível encontrada no artefato');
assert.deepEqual(fs.readFileSync('dist/_headers'), fs.readFileSync('public/_headers'));
const headers = fs.readFileSync('dist/_headers', 'utf8');
for (const esperado of ["script-src 'self'", "object-src 'none'", "frame-ancestors 'none'", 'X-Content-Type-Options: nosniff', 'Referrer-Policy: no-referrer', 'X-Frame-Options: DENY']) assert.ok(headers.includes(esperado), `Cabeçalho ausente: ${esperado}`);
assert.ok(!headers.includes('unsafe-eval'));
const audit = JSON.parse(fs.readFileSync('.cache/auditoria-npm-final.json', 'utf8'));
assert.equal(audit.metadata.vulnerabilities.total, 0);

const resultado = {
  tarefa: 'ENTREGA-01', dataUTC: new Date().toISOString(), codigo: 0,
  arquivosTextoConferidos: arquivosTexto, blobsHistoricos, assinaturasReconheciveis: achados,
  limites: 'Não lê autenticação/ambiente/.npmrc. Assinaturas selecionadas não detectam todo segredo. Cabeçalhos locais não certificam produção.',
  linksLocais, preservacao, promptSha256: hash(promptOriginal),
  npmAudit: audit.metadata, arquivosDist,
};
fs.writeFileSync(`${destino}/verificacao-estatica.json`, JSON.stringify(resultado, null, 2) + '\n');
console.log(JSON.stringify({ codigo: 0, arquivosTexto, blobsHistoricos, linksLocais, arquivosDist: arquivosDist.length, vulnerabilidades: 0 }));
