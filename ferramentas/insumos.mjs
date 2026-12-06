import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, listar, inventario, json, sha256, serializar, gravar, entrada } from './lib/arquivos.mjs';
import { conferirAnexos } from './conferir_anexos.mjs';

export const pacotes = {
  mvp: { pasta: 'pacto_mvp_pacote-completo_v3', ancoras: ['00_COMECE_AQUI.md','02_cenario_adotado/cenario.json','02_cenario_adotado/eventos.json','04_conferencia_e_rastreabilidade/manifesto_sha256.json'], manifesto:'04_conferencia_e_rastreabilidade/manifesto_sha256.json' },
  branding: { pasta:'pactum_branding-design_kit_v1.1', ancoras:['AGENT.md','MANIFEST.json','design/branding/README.md','design/branding/tokens/pactum.tokens.json','design/branding/assets/logos/manifest.json'], manifesto:'MANIFEST.json' }
};
export function resolver(base, pasta, ancoras) {
  const externo = seguro(base, pasta);
  const candidatos = [];
  function visitar(dir) {
    if (fs.lstatSync(dir).isSymbolicLink()) throw new Error('Symlink no pacote');
    if (ancoras.every(a => fs.existsSync(seguro(dir,a)) && fs.statSync(seguro(dir,a)).isFile())) candidatos.push(dir);
    for (const e of fs.readdirSync(dir,{withFileTypes:true})) {
      if (e.isSymbolicLink()) throw new Error('Symlink no pacote');
      if (e.isDirectory() && !['node_modules','.git'].includes(e.name)) visitar(path.join(dir,e.name));
    }
  }
  if (!fs.existsSync(externo)) throw new Error(`Pacote ausente: ${pasta}`);
  visitar(externo);
  if (!candidatos.length) throw new Error(`Nenhuma raiz com todas as âncoras: ${pasta}`);
  const classificados = candidatos.map(dir => ({dir, files:inventario(dir)})).sort((a,b) => a.dir.split(path.sep).length-b.dir.split(path.sep).length || (a.dir < b.dir ? -1 : 1));
  const hash = sha256(serializar(classificados[0].files));
  if (classificados.some(c => sha256(serializar(c.files)) !== hash)) throw new Error(`Raízes ambíguas: ${candidatos.map(c=>path.relative(base,c)).join(', ')}`);
  return { root: classificados[0].dir, duplicatas: classificados.slice(1).map(c=>path.relative(base,c.dir).split(path.sep).join('/')), hash, files:classificados[0].files };
}
export function conferirManifesto(root, manifesto) {
  const m = json(seguro(root,manifesto));
  if (!Array.isArray(m.files)) throw new Error(`Manifesto inválido: ${manifesto}`);
  const unicos = new Set();
  for (const e of m.files) {
    if (unicos.has(e.path)) throw new Error(`Entrada duplicada ${e.path}`);
    unicos.add(e.path);
    const file = seguro(root,e.path);
    if (!fs.existsSync(file)) throw new Error(`Arquivo ausente: ${e.path}`);
    const bytes = fs.readFileSync(file);
    if (bytes.length !== e.bytes || sha256(bytes) !== e.sha256) throw new Error(`Hash/tamanho divergente: ${e.path}`);
  }
  const extras = listar(root).filter(p => p !== manifesto && !unicos.has(p));
  if (extras.length) throw new Error(`Extras não manifestados (integração suspensa): ${extras.join(', ')}`);
  return { versao:m.version, arquivos:listar(root).length, entradas:m.files.length, manifesto, sha256:sha256(fs.readFileSync(seguro(root,manifesto))), extras };
}
export function sincronizar(base = raiz, verificar = false) {
  const anexos = conferirAnexos(base);
  const fontes = {};
  for (const [id,p] of Object.entries(pacotes)) {
    const resolvido = resolver(base,p.pasta,p.ancoras);
    fontes[id] = { ...resolvido, conferencia:conferirManifesto(resolvido.root,p.manifesto) };
  }
  const mapa = [];
  const registrar = (root,origem,destino) => {
    const bytes = fs.readFileSync(seguro(root,origem));
    // Nunca substitui alteração local: importação só cria ou confirma bytes iguais.
    gravar(seguro(base,destino),bytes,{conflito:true,verificar});
    mapa.push({ origem:path.relative(base,seguro(root,origem)).split(path.sep).join('/'), destino, bytes:bytes.length, sha256:sha256(bytes) });
  };
  for (const [root,origem,destino] of [[fontes.mvp.root,'02_cenario_adotado','dados/canonico'],[fontes.branding.root,'design/branding','design/branding']]) {
    const nomes = listar(seguro(root,origem));
    const extras = listar(seguro(base,destino)).filter(p=>!nomes.includes(p));
    if (extras.length) throw new Error(`Espelho com extras preservados: ${destino}: ${extras}`);
    // Preflight de toda a árvore antes de copiar qualquer arquivo.
    for (const p of nomes) {
      const d = seguro(base,`${destino}/${p}`);
      if (fs.existsSync(d) && !fs.readFileSync(d).equals(fs.readFileSync(seguro(root,`${origem}/${p}`)))) throw new Error(`Espelho divergente: ${destino}/${p}`);
    }
    for (const p of nomes) registrar(root,`${origem}/${p}`,`${destino}/${p}`);
  }
  registrar(fontes.mvp.root,'02_cenario_adotado/pacto_roteiro-mvp_consolidado_v2.md','docs/roteiro-v2.md');
  registrar(fontes.mvp.root,'01_referencia/pacto_tese_2035_v4.md','docs/tese-v4.md');
  registrar(fontes.mvp.root,'01_referencia/norte-compass_etapa-2-case.md','docs/case-norte-compass.md');
  registrar(fontes.branding.root,'AGENT.md','AGENT.md');
  const insumos = { schema:1, fontes:Object.fromEntries(Object.entries(fontes).map(([id,f])=>[id,{raiz:path.relative(base,f.root).split(path.sep).join('/'), duplicatas:f.duplicatas, hashArvore:f.hash, ...f.conferencia}])), versoes:{ pacote:fontes.mvp.conferencia.versao, cenario:json(seguro(fontes.mvp.root,'02_cenario_adotado/cenario.json')).version, roteiro:'2.1', branding:fontes.branding.conferencia.versao }, anexos };
  gravar(seguro(base,'orquestracao/insumos.json'),serializar(insumos),{conflito:true,verificar});
  gravar(seguro(base,'orquestracao/proveniencia/arquivos.json'),serializar({ algoritmo:'sha256', arquivos:mapa }),{conflito:true,verificar});
  return insumos;
}
if (entrada(import.meta.url)) console.log(serializar(sincronizar(raiz,process.argv.includes('--verificar'))));
