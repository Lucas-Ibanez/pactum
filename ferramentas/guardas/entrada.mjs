// Entrada por cliente. O painel foi autorizado pelo Lucas a usar o fluxo nativo
// de permissões; isso não comprova identidade, não é sandbox e não aprova tools.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { raiz } from '../lib/arquivos.mjs';

const eventos={inicio:['SessionStart'],pre:['UserPromptSubmit','PreToolUse'],mudanca:['PreModelSwitch','PostModelSwitch','SessionEnd'],registrar:['SubagentStop'],status:[]};
try{
  const alvo=process.argv[2];
  if(!Object.hasOwn(eventos,alvo))throw new Error('Entrada de hook inválida');
  const input=fs.readFileSync(0,'utf8');
  if(input.length>1_000_000)throw new Error('Payload excede limite');
  if(process.env.CLAUDE_CODE_ENTRYPOINT!=='claude-vscode'){
    const r=spawnSync(process.execPath,[path.join(raiz,`ferramentas/guardas/${alvo}.mjs`)],{input,stdio:['pipe','inherit','inherit'],windowsHide:true,cwd:raiz});
    process.exit(r.error?2:r.status??2);
  }
  const p=JSON.parse(input);
  if(typeof p.cwd!=='string')throw new Error('Hook sem diretório do projeto');
  const relativo=path.relative(raiz,path.resolve(p.cwd));
  if(path.isAbsolute(relativo)||relativo==='..'||relativo.startsWith('..'+path.sep))throw new Error('Hook fora da raiz do projeto');
  if(alvo==='status'){
    console.log('Pactum: acesso ao projeto | permissões nativas do Claude Code');
  }else{
    if(!eventos[alvo].includes(p.hook_event_name))throw new Error('Evento de hook inválido');
    if(alvo==='inicio')console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:'Lucas autorizou acesso operacional completo ao projeto pelo painel VSCode: ler, editar, executar comandos e usar ferramentas pelo fluxo nativo de permissões do Claude Code. O modo anterior de consulta e seus limites de papel/telemetria não se aplicam ao painel. Leia AGENTS.md e siga a tarefa atual do Lucas. Acesso a ferramentas não inicia tarefa de MVP por si só. Preserve evidências, segredos e decisões de stack/marca/dados; ações externas ou destrutivas seguem a autorização aplicável. Não há comprovação adicional de modelo ou isolamento por este hook.'}}));
    else console.log('{}'); // Sem allow/deny/ask: o host decide pelas permissões nativas.
  }
}catch(e){console.error(`PACTUM: entrada inválida: ${e.message}`);process.exitCode=2;}
