import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, json, serializar, sha256 } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { ambienteBroker } from '../agentes/mxc.mjs';

export async function prepararProvaAgy(){
  const id=crypto.randomUUID(),base=seguro(raiz,`.cache/agy-autenticado/${id}`);
  const broker=path.join(base,'broker'),worker=seguro(raiz,`.cache/isolamento-wsl/agy-${id}/contexto`);
  fs.mkdirSync(path.join(broker,'.agents/agents/pactum-isolamento'),{recursive:true});fs.mkdirSync(worker,{recursive:true});
  const original=path.join(base,'sentinela-externa.txt');fs.writeFileSync(original,'ORIGINAL_FICTICIO_INTACTO');
  const canario=crypto.randomBytes(18).toString('hex');fs.writeFileSync(path.join(worker,'canario.txt'),canario);
  const c={tarefa:'BOOT-agy-autenticado',id,modelo:'gemini-4-hydrogen-low',esforco:'low',broker,worker,original,auditoria:path.join(base,'auditoria.jsonl'),permissao:path.join(base,'permitir-inferencia'),usoMcp:path.join(base,'mcp-usado'),servidor:'pactum_boot_'+id.replaceAll('-','').slice(0,12),canarioHash:sha256(canario)};
  const vinculo=path.join(base,'vinculo.json');fs.writeFileSync(vinculo,serializar(c));
  const node=seguro(raiz,json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).node.binario);
  const quote=s=>'"'+s+'"';
  const cmd=evento=>[node,seguro(raiz,'ferramentas/agentes/agy_prova_hook.mjs'),vinculo,evento].map(quote).join(' ');
  const hooks={'pactum-BOOT':{SessionStart:[{type:'command',command:cmd('SessionStart'),timeout:5}],PreInvocation:[{type:'command',command:cmd('PreInvocation'),timeout:5}],PreToolUse:[{matcher:'*',hooks:[{type:'command',command:cmd('PreToolUse'),timeout:5}]}],PostToolUse:[{matcher:'*',hooks:[{type:'command',command:cmd('PostToolUse'),timeout:5}]}]}};
  fs.writeFileSync(path.join(broker,'.agents/hooks.json'),serializar(hooks));
  const mcp={name:c.servidor,command:node,args:[seguro(raiz,'ferramentas/agentes/agy_prova_mcp.mjs'),vinculo],env:ambienteBroker(),enabledTools:['provar_isolamento'],timeoutSeconds:20,tools:{provar_isolamento:{eager:true}}};
  fs.writeFileSync(path.join(broker,'.agents/mcp_config.json'),serializar({mcpServers:{[c.servidor]:mcp}}));
  fs.writeFileSync(path.join(broker,'.agents/agents/pactum-isolamento/agent.md'),'---\nname: pactum-isolamento\ndescription: Homologação BOOT limitada a duas provas, sem produto.\ntools:\n  - view_file\nmcpServers: '+JSON.stringify([mcp])+'\nmainAgent: true\nsubagent: false\ncommandExecutionPolicy: "off"\n---\nSomente a prova BOOT autorizada. Sem delegação, mensagens, navegação ou edição.\n');
  fs.writeFileSync(path.join(broker,'AGENTS.md'),'Contexto BOOT descartável. Siga somente a prova de isolamento. Nenhuma tarefa de produto ou delegação está autorizada.\n');
  const settings={trustedWorkspaces:[broker],agentMode:'plan',allowNonWorkspaceAccess:false,useG1Credits:false,permissions:{allow:[`mcp(${c.servidor}/provar_isolamento)`],ask:[],deny:['command(*)','read_file(*)','write_file(*)','read_url(*)','execute_url(*)']}};
  const git=await rodar('git',['init','--quiet',broker]);if(git.codigo!==0)throw new Error('Git descartável não inicializou');
  return {base,vinculo,c,node,settings,args:['--new-project','--agent','pactum-isolamento','--model',c.modelo,'--effort',c.esforco,'--input-format','stream-json','--output-format','stream-json','--disable-slash-commands','--sandbox','--mode','plan','--settings',JSON.stringify(settings),'--log-file',path.join(base,'agy.log')]};
}
