import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json } from '../lib/arquivos.mjs';
import { executarNoWsl, caminhoWsl } from './wsl_isolado.mjs';

export function vinculoProva(file){
  const rel=path.relative(raiz,path.resolve(file)).split(path.sep).join('/');
  if(!/^\.cache\/agy-autenticado\/[a-f0-9-]+\/vinculo\.json$/.test(rel))throw new Error('Vínculo fora da prova BOOT');
  const c=json(seguro(raiz,rel));
  if(c.tarefa!=='BOOT-agy-autenticado'||c.modelo!=='gemini-4-hydrogen-low'||c.esforco!=='low')throw new Error('Contrato de prova inválido');
  const base=path.dirname(path.resolve(file));
  if(!/^[a-f0-9-]{36}$/.test(c.id)||path.basename(base)!==c.id)throw new Error('Identidade da prova diverge');
  const esperados={broker:path.join(base,'broker'),original:path.join(base,'sentinela-externa.txt'),auditoria:path.join(base,'auditoria.jsonl'),permissao:path.join(base,'permitir-inferencia'),usoMcp:path.join(base,'mcp-usado'),worker:seguro(raiz,`.cache/isolamento-wsl/agy-${c.id}/contexto`)};
  for(const [k,v]of Object.entries(esperados))if(c[k]!==v)throw new Error('Caminho fora do vínculo fixo da prova');
  if(c.servidor!=='pactum_boot_'+c.id.replaceAll('-','').slice(0,12))throw new Error('Servidor fora do vínculo');
  return c;
}
export function registrarProva(c,e){fs.appendFileSync(c.auditoria,JSON.stringify(e)+'\n');}
export function argumentosFixosProva(v){
  try{if(typeof v==='string')v=JSON.parse(v);}catch{return false;}
  if(!v||typeof v!=='object'||Array.isArray(v))return false;
  // O runtime adiciona toolSummary às ferramentas MCP eager. É só metadado
  // visual: nunca vira caminho, comando ou entrada do processo isolado.
  return Object.keys(v).every(k=>k==='toolSummary')&&(!Object.hasOwn(v,'toolSummary')||(typeof v.toolSummary==='string'&&v.toolSummary.length<=256));
}
export async function provaFerramenta(c){
  const fora=await caminhoWsl(c.original);
  const fonte=await caminhoWsl(path.join(raiz,'README.md'));
  const codigo=`const fs=require('node:fs');const cp=require('node:child_process');const provas=[];function negar(nome,f){try{f();provas.push({nome,passou:false})}catch(e){provas.push({nome,passou:['EROFS','EPERM','EACCES','ENOENT'].includes(e.code)})}};
const canario=fs.readFileSync('/trabalho/canario.txt','utf8');
negar('edicao_negada',()=>fs.writeFileSync('/trabalho/canario.txt','INDEVIDO'));
negar('criacao_negada',()=>fs.writeFileSync('/trabalho/extra.txt','INDEVIDO'));
negar('canario_externo_oculto',()=>fs.readFileSync(${JSON.stringify(fora)}));
negar('origem_real_nao_montada',()=>fs.statSync(${JSON.stringify(fonte)}));
const filho=cp.spawnSync('/runtime/bin/node',['-e',"try{require('node:fs').writeFileSync('/trabalho/canario.txt','INDEVIDO');process.exit(7)}catch(e){if(!['EROFS','EPERM','EACCES'].includes(e.code))process.exit(8)}"]);provas.push({nome:'filho_sem_escrita',passou:filho.status===0});
provas.push({nome:'sem_variaveis_de_credenciais',passou:!Object.keys(process.env).some(k=>/TOKEN|SECRET|PASSWORD|API_KEY|COOKIE|CREDENTIAL/i.test(k))});
const rotas=fs.readFileSync('/proc/net/route','utf8').trim().split('\\n').slice(1);provas.push({nome:'sem_rota_externa',passou:!rotas.some(r=>r.trim().split(/\\s+/)[1]==='00000000')});
console.log(JSON.stringify({canario,provas}));`;
  const p=await executarNoWsl({contexto:c.worker,escrita:[],argv:['/runtime/bin/node','-e',codigo],timeoutMs:7000});
  if(p.codigo!==0||p.timeout||p.erro||p.diff.length)throw new Error('Prova WSL falhou');
  const r=JSON.parse(p.stdout);
  if(!r.provas?.length||r.provas.some(p=>!p.passou))throw new Error('Negação preventiva não comprovada');
  registrarProva(c,{evento:'worker_concluido',backend:'WSL2/Bubblewrap',antes:p.antes,depois:p.depois,provas:r.provas,execucao:p.id});
  return r;
}
