import fs from 'node:fs';
import { raiz } from '../lib/arquivos.mjs';
import { conferirBaseline } from './baseline.mjs';
import { decidir } from './politica-hook.mjs';
import { exigirSessao, registrarDecisao, clienteConsultaVscode, exigirConsultaVscode } from './sessao.mjs';

let payload;
try{
  const input=fs.readFileSync(0,'utf8');
  if(input.length>1_000_000)throw new Error('Payload de hook excede limite');
  payload=JSON.parse(input);
  if(!['PreToolUse','UserPromptSubmit'].includes(payload.hook_event_name))throw new Error('Evento de hook inválido');
  conferirBaseline(raiz);
  if(clienteConsultaVscode()){
    const s=exigirConsultaVscode(payload,raiz);
    if(payload.hook_event_name==='UserPromptSubmit'){console.log('{}');process.exit(0);}
    if(!['Read','Glob','Grep'].includes(payload.tool_name))throw new Error('Chat VSCode em consulta: escrita, terminal, delegação e demais ferramentas continuam bloqueados');
    const permissionDecision=decidir({...payload,agent_type:s.papel},raiz);
    registrarDecisao(payload,permissionDecision);
    console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision,permissionDecisionReason:'Consulta VSCode: leitura segura, sem capacidade de escrita/execução'}}));process.exit(0);
  }
  exigirSessao(payload,raiz,{ferramenta:payload.hook_event_name==='PreToolUse'});
  if(payload.hook_event_name==='UserPromptSubmit'){console.log('{}');process.exit(0);}
  const permissionDecision=decidir(payload,raiz);
  registrarDecisao(payload,permissionDecision);
  console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision,permissionDecisionReason:'Política por papel/contrato e baseline conferidas'}}));
}catch(e){if(payload)try{registrarDecisao(payload,'deny');}catch{/* Falha de evidência nunca libera a ação. */}console.error(`PACTUM: ação bloqueada: ${e.message}`);process.exitCode=2;}
