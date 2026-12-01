import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { raiz, serializar, sha256 } from '../ferramentas/lib/arquivos.mjs';
import { binarioLocal } from '../ferramentas/agentes/ferramentas_locais.mjs';
import { executarNoWsl } from '../ferramentas/agentes/wsl_isolado.mjs';
import { validarContextoIsolado } from '../ferramentas/agentes/contexto_isolado.mjs';
import { temporario } from './apoio/temporario.mjs';
test('binário local só é resolvido dentro do cache e com bytes aprovados',()=>{
  const dir=temporario('.cache/ferramentas-teste-');
  fs.mkdirSync(path.join(dir,'orquestracao/proveniencia'),{recursive:true});
  fs.mkdirSync(path.join(dir,'.cache/ferramentas/agy'),{recursive:true});
  const binario='.cache/ferramentas/agy/agy.exe';
  fs.writeFileSync(path.join(dir,binario),'binario-canario');
  const manifest={agy:{binario,sha256:sha256('binario-canario')}};
  const p=path.join(dir,'orquestracao/proveniencia/ferramentas-locais.json');
  fs.writeFileSync(p,serializar(manifest));
  // ARQ-04: o fixado nunca é executado; a chamada recebe uma cópia descartável conferida.
  const copia=path.join(dir,'.cache/ferramentas/agy-execucao/agy.exe');
  assert.equal(binarioLocal('agy',dir),copia);assert.equal(fs.readFileSync(copia,'utf8'),'binario-canario');
  // Updater trocou a cópia (renomeou para .old e gravou outra versão): a próxima chamada restaura.
  fs.renameSync(copia,copia+'.999.old');fs.writeFileSync(copia,'versao-nova');
  assert.equal(binarioLocal('agy',dir),copia);assert.equal(fs.readFileSync(copia,'utf8'),'binario-canario');assert.equal(fs.existsSync(copia+'.999.old'),false);
  assert.equal(fs.readFileSync(path.join(dir,binario),'utf8'),'binario-canario');
  fs.writeFileSync(path.join(dir,binario),'modificado');assert.throws(()=>binarioLocal('agy',dir),/hash/);
  fs.writeFileSync(path.join(dir,'.cache/ferramentas/agy/agy.exe.123.old'),'binario-canario');assert.throws(()=>binarioLocal('agy',dir),/autoatualização detectada/);
  manifest.agy.binario='../../fora.exe';fs.writeFileSync(p,serializar(manifest));assert.throws(()=>binarioLocal('agy',dir),/cache/);
});

test('hardlink externo é recusado antes de iniciar o runner WSL',async()=>{
  const dir=temporario('.cache/isolamento-wsl/hardlink-negativo-');
  const contexto=path.join(dir,'contexto');fs.mkdirSync(contexto);
  const original=path.join(dir,'original.txt');fs.writeFileSync(original,'intacto');fs.linkSync(original,path.join(contexto,'permitido.txt'));
  assert.throws(()=>validarContextoIsolado(contexto),/Hardlink/);
  await assert.rejects(()=>executarNoWsl({contexto,escrita:['permitido.txt'],argv:['/runtime/bin/node','-e',"process.exit(99)"]}),/Hardlink/);
  assert.equal(fs.readFileSync(original,'utf8'),'intacto');
});

test('streams NTFS ocultos e junction são recusados por metadados',{skip:process.platform!=='win32'},()=>{
  const dir=temporario('.cache/streams-negativo-');
  fs.writeFileSync(path.join(dir,'visivel.txt'),'principal');
  fs.writeFileSync(path.join(dir,'outro.txt'),'outro');
  assert.equal(validarContextoIsolado(dir).arquivos,2);
  fs.writeFileSync(path.join(dir,'visivel.txt:oculto'),'fixture sem segredo real');
  assert.throws(()=>validarContextoIsolado(dir),/Stream alternativo/);
  const outro=temporario('.cache/junction-negativo-');
  fs.symlinkSync(dir,path.join(outro,'escape'),'junction');
  assert.throws(()=>validarContextoIsolado(outro),/Symlink/);
});
test('runner recusa origem real e executável externo antes de iniciar WSL',async()=>{
  await assert.rejects(()=>executarNoWsl({contexto:raiz,argv:['/runtime/bin/node']}),/área exclusiva/);
  const dir=temporario('.cache/isolamento-wsl/contrato-negativo-');
  await assert.rejects(()=>executarNoWsl({contexto:dir,argv:['/init','powershell.exe']}),/não autorizado/);
  await assert.rejects(()=>executarNoWsl({contexto:dir,argv:['/bin/sh'],timeoutMs:0}),/Timeout/);
  await assert.rejects(()=>executarNoWsl({contexto:dir,argv:['/bin/sh'],escrita:['../fora']}),/recusado/);
});
