import fs from 'node:fs';
import crypto from 'node:crypto';
import { raiz, seguro } from '../lib/arquivos.mjs';
import { matriz } from '../agentes/politica.mjs';
try{
  const p=JSON.parse(fs.readFileSync(0,'utf8'));
  if(p.hook_event_name!=='SubagentStop'||!Object.hasOwn(matriz,p.agent_type))throw new Error('Conclusão sem identidade válida');
  const id=String(p.agent_id??'');if(!/^[a-zA-Z0-9-]{1,100}$/.test(id))throw new Error('ID de subagente inválido');
  const log=seguro(raiz,'orquestracao/log.jsonl');
  const chave=`native:${id}:stop`;
  const linhas=fs.existsSync(log)?fs.readFileSync(log,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[];
  if(!linhas.some(e=>e.chave===chave))fs.appendFileSync(log,JSON.stringify({origem:'native',runId:crypto.randomUUID(),chave,papel:p.agent_type,evento:'SubagentStop',modeloObservado:'nao_comprovado',esforcoObservado:'nao_comprovado',resultado:'conclusao_nao_equivale_a_aceitacao'})+'\n');
}catch(e){console.error(`PACTUM: registro falhou: ${e.message}`);process.exitCode=2;}
