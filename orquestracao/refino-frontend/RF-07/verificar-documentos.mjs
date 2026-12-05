import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createServer } from 'vite';

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const ler = (p) => fs.readFileSync(p, 'utf8');
const ids = fs.readdirSync('src/gerado/documentos').filter((p) => /^D\d+\w?\.ts$/.test(p)).map((p) => p.slice(0, -3)).sort();
const numeros = (s) => s.match(/\d+(?:[.,:/-]\d+)*/g) ?? [];
const referencias = (s) => s.match(/\b(?:D\d+[A-Z]?|SIM-[A-Z\d-]+|UM-01|HZ-[\d-]+)\b/g) ?? [];
const normalizar = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/Pacto\b/g, 'Pactum').replace(/\s/g, '');
const metadados = JSON.parse(ler('src/textos/documentos/metadados.json'));
const documentos = [];
const servidor = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
const { carregarEdicaoDocumento, metadadosDocumento } = await servidor.ssrLoadModule('/src/textos/documentos.ts');
const { default: DocumentoMarkdown } = await servidor.ssrLoadModule('/src/ui/DocumentoMarkdown.tsx');
await servidor.ssrLoadModule('/src/ui/VisorDocumento.tsx');
await servidor.ssrLoadModule('/src/ui/EvidenciasPasso.tsx');
await servidor.ssrLoadModule('/src/ui/DocumentoAbertura.tsx');
for (const id of ids) {
  const fonte = ler(`src/gerado/documentos/${id}.ts`);
  const original = JSON.parse(fonte.slice(fonte.indexOf('export default ') + 15).trim().replace(/;$/, ''));
  const edicoes = JSON.parse(ler(`src/textos/documentos/${id}.json`));
  const { pt, en } = edicoes;
  assert.equal(pt.conteudo.trim().split(/\n\s*\n/).length, en.conteudo.trim().split(/\n\s*\n/).length, `${id}: blocos integrais PT/EN`);
  assert.deepEqual(numeros(pt.conteudo), numeros(original), `${id}: números original/PT`);
  const numerosEn = numeros(en.conteudo).map((s) => s.replace(/,/g, '@').replace(/\./g, ',').replace(/@/g, '.'));
  assert.deepEqual(numerosEn, numeros(pt.conteudo), `${id}: números PT/EN (separadores localizados)`);
  assert.deepEqual(referencias(pt.conteudo), referencias(original), `${id}: referências original/PT`);
  assert.deepEqual(referencias(en.conteudo), referencias(pt.conteudo), `${id}: referências PT/EN`);
  for (const [idioma, doc] of Object.entries(edicoes)) {
    const escolha = idioma === 'pt' ? 'pt-BR' : 'en';
    assert.deepEqual(await carregarEdicaoDocumento(id, escolha), doc, `${id}/${idioma}: carregador real deve retornar a edição integral exata`);
    assert.deepEqual(metadadosDocumento(id, escolha), metadados[id][idioma]);
    assert.ok(doc.titulo && doc.emissor && doc.conteudo.startsWith(`# ${id} — `));
    assert.ok(!/\bPacto\b/.test(JSON.stringify(doc)), `${id}/${idioma}: marca antiga`);
    assert.ok(!doc.conteudo.includes('\uFFFD'), `${id}/${idioma}: caractere inválido`);
    assert.deepEqual(metadados[id][idioma], { titulo: doc.titulo, emissor: doc.emissor });
    const html = renderToStaticMarkup(React.createElement(Markdown, { remarkPlugins: [remarkGfm], skipHtml: true, urlTransform: () => '' }, doc.conteudo));
    assert.ok(html.length > doc.conteudo.length / 2, `${id}/${idioma}: renderização vazia`);
    assert.ok(html.includes(doc.titulo.replaceAll('&', '&amp;')), `${id}/${idioma}: título renderizado`);
    const htmlReal = renderToStaticMarkup(React.createElement(DocumentoMarkdown, { conteudo: doc.conteudo, rotuloArtigo: doc.titulo }));
    assert.equal(htmlReal.replace(/<[^>]*>/g, ''), html.replace(/<[^>]*>/g, ''), `${id}/${idioma}: texto integral no componente real`);
  }
  documentos.push({ id, origemSha256: hash(fonte), ptSha256: hash(pt.conteudo), enSha256: hash(en.conteudo), originalPtApenasAcentosMarcaEspacos: normalizar(original) === normalizar(pt.conteudo), paragrafos: [pt, en].map((d) => d.conteudo.trim().split(/\n\s*\n/).length) });
}
assert.equal(ids.length, 23);
assert.equal(Object.keys(metadados).length, 23);
const relatorio = { lote: 'RF-07', documentos: documentos.length, edicoes: documentos.length * 2, verificacao: 'Conteúdo integral, números, datas, IDs, metadados, marca e renderização Markdown; revisão semântica humana/IA documentada separadamente.', documentosConferidos: documentos };
fs.writeFileSync('orquestracao/refino-frontend/RF-07/conferencia.json', JSON.stringify(relatorio, null, 2) + '\n');
console.log(`${ids.length} documentos / ${ids.length * 2} edições conferidos.`);
} finally {
  await servidor.close();
}
