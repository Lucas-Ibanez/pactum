import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { raiz, sha256, serializar, seguro, json } from '../ferramentas/lib/arquivos.mjs';
import { resolver, conferirManifesto } from '../ferramentas/insumos.mjs';
import { capturar, validarDiff, prepararCopia, baselineIgual } from '../ferramentas/agentes/integridade.mjs';
import { sincronizarSkills } from '../ferramentas/agentes/sincronizar_skills.mjs';
import { temporario } from './apoio/temporario.mjs';
function temp(){return temporario('.cache/integridade-');}
function arquivo(base,p,txt='teste'){const f=seguro(base,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,txt);}
test('resolve raízes rasas e internas, rejeita ambiguidade e escolhe duplicata idêntica',()=>{
  for(const prefixo of ['','interna/']){const dir=temp();arquivo(dir,`mvp/${prefixo}a`);arquivo(dir,`mvp/${prefixo}b`);assert.equal(resolver(dir,'mvp',['a','b']).root,path.resolve(dir,'mvp',prefixo));}
  const dir=temp();for(const p of ['mvp/um/a','mvp/um/b','mvp/dois/a','mvp/dois/b'])arquivo(dir,p);
  const primeiro=resolver(dir,'mvp',['a','b']);assert.equal(primeiro.duplicatas.length,1);
  arquivo(dir,'mvp/dois/b','divergente');assert.throws(()=>resolver(dir,'mvp',['a','b']),/ambíguas/);
  assert.throws(()=>resolver(dir,'ausente',['a']),/ausente/);
});
test('não segue junction/symlink de pacote nem escape de caminho',()=>{
  const dir=temp();arquivo(dir,'fora/a');fs.mkdirSync(path.join(dir,'mvp'));
  fs.symlinkSync(path.join(dir,'fora'),path.join(dir,'mvp','escape'),process.platform==='win32'?'junction':'dir');
  assert.throws(()=>resolver(dir,'mvp',['a']),/Symlink/);
  assert.throws(()=>seguro(dir,'../fora/a'),/recusado/);
});
test('detecta hash/tamanho alterado e ausência sem reescrever fonte/manifesto',()=>{
  const dir=temp(),txt='original';arquivo(dir,'a',txt);
  const manifesto=serializar({files:[{path:'a',bytes:Buffer.byteLength(txt),sha256:sha256(txt)}]});arquivo(dir,'manifesto.json',manifesto);
  conferirManifesto(dir,'manifesto.json');arquivo(dir,'a','mudado');
  assert.throws(()=>conferirManifesto(dir,'manifesto.json'),/divergente/);assert.equal(fs.readFileSync(path.join(dir,'manifesto.json'),'utf8'),manifesto);
  fs.unlinkSync(path.join(dir,'a'));assert.throws(()=>conferirManifesto(dir,'manifesto.json'),/ausente/);
});
test('inventário detecta exclusão, renome, ignorado relevante, symlink e baseline concorrente',()=>{
  const dir=temp();arquivo(dir,'src/a.ts');arquivo(dir,'.ignorado-relevante');arquivo(dir,'.gitignore','.ignorado-relevante');const antes=capturar(dir);
  fs.renameSync(path.join(dir,'src/a.ts'),path.join(dir,'src/b.ts'));
  assert.throws(()=>validarDiff(antes,capturar(dir),['src/b.ts']),/escopo/);
  assert.throws(()=>baselineIgual(dir,antes),/mudou/);
  arquivo(dir,'src/a.ts');arquivo(dir,'.ignorado-relevante','alterado');assert.throws(()=>validarDiff(antes,capturar(dir),['src/b.ts']),/escopo/);
  fs.symlinkSync(path.join(dir,'src'),path.join(dir,'atalho'),process.platform==='win32'?'junction':'dir');
  assert.throws(()=>validarDiff(capturar(dir),{arquivos:{}},[]),/escopo/);
  const semLink={...capturar(dir),arquivos:{...capturar(dir).arquivos}};delete semLink.arquivos.atalho;
  assert.throws(()=>validarDiff(semLink,capturar(dir),['atalho']),/escopo/);
});
test('contexto do oráculo não copia fórmulas nem segredos',()=>{
  const dir=temp();arquivo(dir,'src/dominio/tipos.ts','contratos');arquivo(dir,'src/dominio/agua.ts','formula vedada');arquivo(dir,'.env','fixture de segredo');
  const destino=path.join(dir,'copia');prepararCopia(dir,destino,['src/dominio/tipos.ts'],['testes/novo.test.ts']);
  assert.equal(fs.readFileSync(path.join(destino,'src/dominio/tipos.ts'),'utf8'),'contratos');assert.equal(fs.existsSync(path.join(destino,'src/dominio/agua.ts')),false);assert.equal(fs.existsSync(path.join(destino,'.env')),false);
});
test('skills portáteis iguais e skill sem aprovação não é ativada',()=>{
  sincronizarSkills(raiz,true);
  const dir=temp();arquivo(dir,'orquestracao/skills.json',serializar({proprias:['autorizada']}));arquivo(dir,'.claude/skills/invasora/SKILL.md','não aprovada');
  assert.throws(()=>sincronizarSkills(dir),/não aprovada/);assert.equal(fs.existsSync(path.join(dir,'.agents/skills/invasora')),false);
});

test('inventário não lê aliases e cópia de contexto recusa hardlinks',()=>{
  const dir=temp();arquivo(dir,'fonte/arquivo.txt','canário');
  fs.linkSync(path.join(dir,'fonte/arquivo.txt'),path.join(dir,'alias.txt'));
  const snap=capturar(dir);
  assert.equal(snap.arquivos['fonte/arquivo.txt'].tipo,'hardlink');
  assert.equal(snap.arquivos['fonte/arquivo.txt'].sha256,undefined);
  assert.throws(()=>baselineIgual(dir,snap),/Baseline com alias/);
  assert.throws(()=>validarDiff({arquivos:{}},snap,['fonte/arquivo.txt','alias.txt']),/escopo/);
  assert.throws(()=>prepararCopia(dir,path.join(dir,'copia'),['fonte/arquivo.txt']),/inseguro/);
});

test('cópia materializa só o stream principal sem transportar ADS',{skip:process.platform!=='win32'},()=>{
  const dir=temp();arquivo(dir,'fonte/arquivo.txt','principal');
  fs.writeFileSync(path.join(dir,'fonte/arquivo.txt:oculto'),'não deve acompanhar');
  const destino=path.join(dir,'copia');prepararCopia(dir,destino,['fonte/arquivo.txt']);
  assert.equal(fs.readFileSync(path.join(destino,'fonte/arquivo.txt'),'utf8'),'principal');
  assert.equal(fs.existsSync(path.join(destino,'fonte/arquivo.txt:oculto')),false);
  assert.equal(fs.readFileSync(path.join(dir,'fonte/arquivo.txt:oculto'),'utf8'),'não deve acompanhar');
});

// SKILL-01: externas aprovadas publicadas só como Markdown e licença, com hash da revisão.
import { arquivosExternos } from '../ferramentas/agentes/sincronizar_skills.mjs';
test('skill externa publica Markdown e licença, sem scripts nem instruções de repositório',()=>{
  const revisao=json(seguro(raiz,'orquestracao/preparacao-skills/apple-design/REVISAO.json'));
  const pub=arquivosExternos(revisao).map(a=>a.publicado);
  assert.ok(pub.includes('SKILL.md'));assert.ok(pub.includes('LICENSE'));
  for(const proibido of ['scripts/pull-hig.mjs','AGENTS.md','GEMINI.md','README.md'])assert.ok(!pub.includes(proibido),proibido);
  const shadcn=arquivosExternos(json(seguro(raiz,'orquestracao/preparacao-skills/shadcn/REVISAO.json'))).map(a=>a.publicado);
  assert.ok(shadcn.every(p=>p.endsWith('.md')||/^licen/i.test(p)));assert.ok(!shadcn.some(p=>/^(?:scripts|evals|agents|assets)\//.test(p)||p==='mcp.md'));
  const falsa={nome:'x',arquivos:[{path:'skills/x/SKILL.md'},{path:'skills/x/run.sh'},{path:'skills/x/AGENTS.md'},{path:'outro/SKILL2.md'}]};
  assert.deepEqual(arquivosExternos(falsa).map(a=>a.publicado),['SKILL.md']);
  assert.throws(()=>arquivosExternos({nome:'y',arquivos:[{path:'leia.md'}]}),/SKILL\.md ausente/);
});
test('toda skill da matriz é própria ou externa aprovada e publicada com adaptação',async()=>{
  const { matriz }=await import('../ferramentas/agentes/politica.mjs');
  const s=json(seguro(raiz,'orquestracao/skills.json'));
  for(const [papel,p] of Object.entries(matriz))for(const k of p.skills){
    assert.ok(s.proprias.includes(k)||s.externasAtivas.includes(k),`${papel}: ${k} pendente`);
    assert.ok(fs.existsSync(seguro(raiz,`.agents/skills/${k}/SKILL.md`)),k);
    if(s.externasAtivas.includes(k))assert.ok(fs.existsSync(seguro(raiz,`.agents/skills/${k}/ADAPTACAO-PACTUM.md`)),k);
  }
});
