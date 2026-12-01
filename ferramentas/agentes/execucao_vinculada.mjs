import fs from 'node:fs';
import crypto from 'node:crypto';
import { seguro, sha256, serializar } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { segredo } from './politica.mjs';

const execucoes=new WeakMap(),processos=new WeakMap();
function registro(execucao){
  const r=execucoes.get(execucao);
  if(!r)throw new Error('Execução sem vínculo emitido pelo wrapper');
  return r;
}
function conferirArquivos(r){
  const encontrados=[];
  function visitar(dir,prefixo=''){
    for(const e of fs.readdirSync(dir,{withFileTypes:true})){
      const rel=prefixo+e.name,file=seguro(r.dir,rel),s=fs.lstatSync(file);
      if(s.isSymbolicLink()||(!s.isDirectory()&&(!s.isFile()||s.nlink!==1)))throw new Error('Alias/arquivo especial no resultado');
      if(s.isDirectory()){
        if(!r.artefatos.some(p=>p.startsWith(rel+'/')))throw new Error(`Diretório fora dos artefatos: ${rel}`);
        visitar(file,rel+'/');
      }else{
        if(!r.artefatos.includes(rel))throw new Error(`Artefato fora do contrato: ${rel}`);
        if(!s.size)throw new Error(`Artefato ausente/vazio: ${rel}`);
        encontrados.push({path:rel,bytes:s.size,sha256:sha256(fs.readFileSync(file))});
      }
    }
  }
  visitar(r.dir);
  for(const p of r.artefatos)if(!encontrados.some(a=>a.path===p))throw new Error(`Artefato ausente/vazio: ${p}`);
  return encontrados.sort((a,b)=>a.path<b.path?-1:1);
}
export function iniciarExecucao({tarefa,candidato,modelo,esforco,area,artefatos=[]}){
  if(!/^(?:T|BOOT)-[A-Za-z0-9-]+$/.test(tarefa??'')||!/^[a-f0-9]{64}$/.test(candidato??'')||typeof modelo!=='string'||!modelo||!['low','medium','high'].includes(esforco)||!Array.isArray(artefatos)||new Set(artefatos).size!==artefatos.length)throw new Error('Metadados de execução inválidos');
  const runId=`${tarefa}-${crypto.randomUUID()}`;
  for(const p of artefatos){seguro(area,p);if(segredo(p))throw new Error('Nome reservado/segredo recusado nos artefatos');}
  // A criação exclusiva impede reaproveitar um diretório de relatório anterior.
  fs.mkdirSync(area,{recursive:true});
  const dir=fs.mkdtempSync(seguro(area,runId+'-'));
  const r={runId,tarefa,candidato,modelo,esforco,dir,artefatos:[...artefatos],iniciada:false};
  const execucao=Object.freeze({...r,artefatos:Object.freeze([...artefatos])});
  execucoes.set(execucao,r);return execucao;
}
export async function rodarVinculado(execucao,cmd,args,opcoes={}){
  const r=registro(execucao);
  if(r.iniciada)throw new Error('Execução já consumida; criar novo vínculo');
  if(fs.readdirSync(r.dir).length)throw new Error('Resultado preexistente; processo não iniciado');
  r.iniciada=true;
  const processo=Object.freeze(await rodar(cmd,args,{...opcoes,cwd:opcoes.cwd??r.dir}));
  let arquivos=null,erroArquivos=null;
  try{arquivos=conferirArquivos(r);}catch(e){erroArquivos=e.message;}
  processos.set(processo,{registro:r,arquivos,erroArquivos});
  return processo;
}
export function conferirVinculo(processo,resultado,execucao){
  const r=registro(execucao),p=processos.get(processo);
  if(!p||p.registro!==r)throw new Error('Processo/relatório pertence a outro vínculo de execução ou candidato');
  for(const campo of ['runId','tarefa','candidato'])if(resultado[campo]!==undefined&&resultado[campo]!==r[campo])throw new Error(`Relatório com ${campo} divergente da execução`);
  if(p.erroArquivos)throw new Error(p.erroArquivos);
  const atuais=conferirArquivos(r);
  if(serializar(atuais)!==serializar(p.arquivos))throw new Error('Artefato alterado depois do término do processo');
  return {...r,arquivos:atuais};
}
