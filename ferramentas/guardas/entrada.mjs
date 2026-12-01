// Entrada por cliente. O painel foi autorizado pelo Lucas a usar o fluxo nativo
// de permissões; isso não comprova identidade, não é sandbox e não aprova tools.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { raiz } from '../lib/arquivos.mjs';

const eventos={inicio:['SessionStart'],pre:['UserPromptSubmit','PreToolUse'],mudanca:['PreModelSwitch','PostModelSwitch','SessionEnd'],registrar:['SubagentStop'],status:[]};
// Delegação Claude no painel: registra papel e IDs de modelo efetivamente usados pelo subagente,
// lidos só do campo "model" da transcrição do próprio subagente (sem conteúdo, prompt ou env).
function registrarSubagente(p){
  try{
    const modelos=new Set();
    const t=p.agent_transcript_path;
    const permitida=typeof t==='string'&&t.endsWith('.jsonl')&&!path.relative(path.join(os.homedir(),'.claude','projects'),path.resolve(t)).startsWith('..');
    // Só subagente real deixa transcrição: payload de teste ou sem transcrição não entra no log.
    if(!permitida||!fs.existsSync(t)||!fs.statSync(t).isFile()||fs.statSync(t).size>=50_000_000)return;
    for(const linha of fs.readFileSync(t,'utf8').split('\n')){
      if(!linha.includes('"model"'))continue;
      try{const m=JSON.parse(linha)?.message?.model;if(typeof m==='string'&&/^[a-z0-9.-]{3,80}$/i.test(m)&&m!=='<synthetic>')modelos.add(m);}catch{}
    }
    const papel=typeof p.agent_type==='string'?p.agent_type.slice(0,60):null;
    fs.appendFileSync(path.join(raiz,'orquestracao','log.jsonl'),JSON.stringify({origem:'native',canal:'vscode',evento:'SubagentStop',instante:new Date().toISOString(),papel,agentId:typeof p.agent_id==='string'?p.agent_id.slice(0,80):null,modelosObservados:[...modelos],transcricaoLida:permitida})+'\n');
  }catch{/* registro é evidência, não guarda */}
}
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
    if(alvo==='inicio'){
      // ARQ-05: o contexto inicial descreve a predefinição de cotas ativa (lida a cada sessão).
      const {predefinicaoAtiva,predefinicoes,matriz,papeisNativos}=await import('../agentes/politica.mjs');
      const pd=predefinicoes[predefinicaoAtiva];
      const papeis=Object.entries(matriz).filter(([n])=>n!=='orquestrador').map(([n,x])=>`${n} ${x.executor==='claude'?'nativo ':''}${x.modeloPrincipal.idCli}`).join(', ');
      const nativos=papeisNativos.filter(n=>n!=='orquestrador');
      console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:`Lucas autorizou acesso operacional completo ao projeto pelo painel VSCode: ler, editar, executar comandos e usar ferramentas pelo fluxo nativo de permissões do Claude Code. Este chat é o orquestrador do MVP (ARQ-02), sempre na assinatura Claude. Predefinição de cotas ativa (ARQ-05): ${pd.numero} ${predefinicaoAtiva} — ${pd.titulo}. Papéis: ${papeis}. Papéis agy rodam por node ferramentas/agentes/executar.mjs; ${nativos.length?`subagente Claude nativo (ferramenta Agent) só para: ${nativos.join(', ')}`:'subagentes Claude nativos (ferramenta Agent) ficam negados'}. Para trocar: node ferramentas/agentes/predefinicao.mjs --ativar <1|2|3>. Leia AGENTS.md e docs/agentes-e-guardas.md e siga a tarefa atual do Lucas. Acesso a ferramentas não inicia tarefa de MVP por si só. Preserve evidências, segredos e decisões de stack/marca/dados; ações externas ou destrutivas seguem a autorização aplicável.`}}));
    }else if(p.hook_event_name==='PreToolUse'&&p.tool_name==='Agent'){
      // ARQ-05: subagente Claude nativo consome a assinatura Claude; só o papel somente leitura que a
      // predefinição ativa declara nativo passa (o host decide). Os demais vão ao agy.
      const {matriz,predefinicaoAtiva,subagenteNativoPermitido}=await import('../agentes/politica.mjs');
      if(subagenteNativoPermitido(matriz,p.tool_input?.subagent_type))console.log('{}');
      else console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision:'deny',permissionDecisionReason:`Pactum ARQ-05 (predefinição ${predefinicaoAtiva}): este papel não roda como subagente Claude nativo. Delegue pelo adaptador: node ferramentas/agentes/executar.mjs --papel <papel> --tarefa <id>.`}}));
    }else{
      if(alvo==='registrar')registrarSubagente(p); // melhor esforço: registro nunca bloqueia o host
      console.log('{}'); // Sem allow/deny/ask: o host decide pelas permissões nativas.
    }
  }
}catch(e){console.error(`PACTUM: entrada inválida: ${e.message}`);process.exitCode=2;}
