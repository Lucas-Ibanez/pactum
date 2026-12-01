import { rodar } from '../lib/processos.mjs';
import { validarCapacidade } from './isolamento.mjs';

export function argumentosCodex(perfil,candidato){
  return ['exec','--ignore-user-config','--ephemeral','--json','--color','never',
    '--model',perfil.modeloPrincipal.idCli,'--sandbox',perfil.podeEditarFontes?'workspace-write':'read-only',
    '-c',`model_reasoning_effort="${perfil.esforco}"`,'-c','model_provider="openai"',
    '-c','shell_environment_policy.inherit="none"','--cd',candidato,'-'];
}
export async function invocarCodex(perfil,candidato,contrato,capacidade){
  validarCapacidade(capacidade);
  if(!capacidade?.disponivel || !capacidade?.impedeEscritaOriginal || !capacidade?.restringeTerminal || !capacidade?.restringeLeitura)throw new Error('Codex: backend preventivo obrigatório');
  return rodar('codex',argumentosCodex(perfil,candidato),{cwd:candidato,input:contrato,timeout:60000});
}
export function interpretarCodex(stdout){
  const eventos=stdout.trim().split('\n').filter(Boolean).map(l=>JSON.parse(l));
  const falha=eventos.find(e=>e.type==='error'||e.type==='turn.failed');
  if(falha)throw new Error('Codex retornou erro estruturado');
  const mensagens=eventos.filter(e=>e.type==='item.completed'&&e.item?.type==='agent_message').map(e=>e.item.text).filter(Boolean);
  const metadata=eventos.find(e=>e.type==='session.configured'||e.type==='session.started');
  return {relatorio:mensagens.join('\n'),modeloObservado:metadata?.model??null,esforcoObservado:metadata?.reasoning_effort??null,status:eventos.some(e=>e.type==='turn.completed')?'SUCCESS':'INCOMPLETE'};
}
