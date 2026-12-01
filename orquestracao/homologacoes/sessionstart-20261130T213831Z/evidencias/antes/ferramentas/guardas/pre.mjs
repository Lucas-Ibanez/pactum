import fs from 'node:fs';
import { raiz } from '../lib/arquivos.mjs';
import { conferirBaseline } from './baseline.mjs';
import { decidir } from './politica-hook.mjs';

try{
  const input=fs.readFileSync(0,'utf8');
  if(input.length>1_000_000)throw new Error('Payload de hook excede limite');
  const payload=JSON.parse(input);
  if(payload.hook_event_name!=='PreToolUse')throw new Error('Evento de hook inválido');
  conferirBaseline(raiz);
  const permissionDecision=decidir(payload,raiz);
  console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision,permissionDecisionReason:'Política por papel/contrato e baseline conferidas'}}));
}catch(e){console.error(`PACTUM: ação bloqueada: ${e.message}`);process.exitCode=2;}
