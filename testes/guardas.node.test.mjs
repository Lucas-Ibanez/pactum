import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { raiz, json, seguro } from '../ferramentas/lib/arquivos.mjs';
import { decidir } from '../ferramentas/guardas/politica-hook.mjs';
import crypto from 'node:crypto';
import { iniciarSessao, observarStatus, exigirSessao, revogarSessao } from '../ferramentas/guardas/sessao.mjs';
import { temporario } from './apoio/temporario.mjs';
import { papeisNativos, predefinicaoAtiva } from '../ferramentas/agentes/politica.mjs';

// Testes que acionam o hook real da CLI gravam estado de sessão fictícia na raiz. Ao terminar,
// remove só o que este processo criou; estados preexistentes ficam intactos.
const estadoCli=path.join(raiz,'.cache','guardas-claude');
const estadosPreexistentes=new Set(fs.existsSync(estadoCli)?fs.readdirSync(estadoCli):[]);
process.once('exit',()=>{try{for(const n of fs.readdirSync(estadoCli))if(!estadosPreexistentes.has(n))fs.rmSync(path.join(estadoCli,n),{recursive:true,force:true});}catch{}});

function identidade(base=raiz){
  const p={session_id:crypto.randomUUID(),cwd:base,agent_type:'orquestrador',source:'startup',hook_event_name:'SessionStart',permission_mode:'default'};
  const t={session_id:p.session_id,cwd:base,version:'2.1.326',agent:{name:'orquestrador'},model:{id:'claude-opus-5-5'},effort:{level:'high'}};
  return {p,t};
}
function baseSessao(){const dir=temporario('.cache/identidade-');fs.mkdirSync(path.join(dir,'orquestracao'));fs.writeFileSync(path.join(dir,'orquestracao/baseline-protecao.json'),'{}');return dir;}
function ambienteVscode(){
  const env={CLAUDE_CODE_ENTRYPOINT:'claude-vscode'};
  for(const n of ['SystemRoot','SystemDrive','WINDIR','COMSPEC','PATH','PATHEXT','TEMP','TMP','USERPROFILE','HOME','APPDATA','LOCALAPPDATA'])if(process.env[n]!==undefined)env[n]=process.env[n];
  return env;
}

test('painel usa agente padrão e permissões nativas, sem habilitar bypass ou aprovação irrestrita',()=>{
  const settings=json(seguro(raiz,'.claude/settings.json'));
  assert.equal(settings.agent,undefined);assert.equal(settings.permissions.defaultMode,'acceptEdits');
  assert(!settings.permissions.allow.includes('Bash'));assert(!settings.permissions.allow.includes('mcp__*'));
  assert(settings.permissions.deny.includes('Read(.env)'));assert(settings.permissions.deny.some(p=>p.startsWith('Bash(git push')));
  // ARQ-05: Agent fica negado no painel salvo quando a predefinição ativa declara subagente nativo.
  const delegacao=papeisNativos.some(n=>n!=='orquestrador');assert.equal(settings.permissions.deny.includes('Agent'),!delegacao,'deny de Agent divergente da predefinição ativa');
  for(const lista of Object.values(settings.hooks))for(const grupo of lista)for(const hook of grupo.hooks)assert.equal(hook.args[0],'${CLAUDE_PROJECT_DIR}/ferramentas/guardas/entrada.mjs');
});
test('dispatcher VSCode devolve escrita de todas as áreas, terminal, Skill e MCP ao host sem fabricar allow; nega Agent de papel agy (ARQ-05)',async()=>{
  const env=ambienteVscode(),p={session_id:crypto.randomUUID(),cwd:raiz,source:'startup',permission_mode:'default'};
  const run=(alvo,payload)=>rodar(process.execPath,['ferramentas/guardas/entrada.mjs',alvo],{env,input:JSON.stringify({...p,...payload})});
  const start=await run('inicio',{hook_event_name:'SessionStart'});assert.equal(start.codigo,0,start.stderr);const ctx=JSON.parse(start.stdout).hookSpecificOutput.additionalContext;assert.match(ctx,/acesso operacional completo/);assert.match(ctx,new RegExp(`Predefinição de cotas ativa \\(ARQ-05\\): \\d ${predefinicaoAtiva}`));
  const casos=[{hook_event_name:'UserPromptSubmit',prompt:'Trabalhe integralmente no projeto'},...['src/ui/Exemplo.tsx','testes/exemplo.test.ts','ferramentas/guardas/exemplo.mjs','package.json'].map(file_path=>({hook_event_name:'PreToolUse',tool_name:'Write',tool_input:{file_path,content:'não executar: somente teste do hook'}})),...['Read','Bash','Skill','mcp__claude-in-chrome__navigate'].map(tool_name=>({hook_event_name:'PreToolUse',tool_name,tool_input:{command:'npm run portao'}}))];
  for(const caso of casos){const r=await run('pre',caso);assert.equal(r.codigo,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),{},'O hook não substitui permissões nativas por allow');}
  const agente=await run('pre',{hook_event_name:'PreToolUse',tool_name:'Agent',tool_input:{subagent_type:'interface',prompt:'x'}});assert.equal(agente.codigo,0,agente.stderr);
  const negado=JSON.parse(agente.stdout).hookSpecificOutput;assert.equal(negado.permissionDecision,'deny');assert.match(negado.permissionDecisionReason,/executar.mjs|delegar.mjs/);
  const subdir=await run('pre',{cwd:path.join(raiz,'src'),hook_event_name:'PreToolUse',tool_name:'Bash',tool_input:{command:'pwd'}});assert.equal(subdir.codigo,0,subdir.stderr);assert.deepEqual(JSON.parse(subdir.stdout),{});
  for(const hook_event_name of ['PreModelSwitch','PostModelSwitch','SessionEnd']){const r=await run('mudanca',{hook_event_name});assert.equal(r.codigo,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),{});}
  const sub=await run('registrar',{hook_event_name:'SubagentStop',agent_type:'general-purpose',agent_id:'fixture'});assert.equal(sub.codigo,0,sub.stderr);
  const status=await run('status',{});assert.equal(status.codigo,0,status.stderr);assert.match(status.stdout,/permissões nativas/);
});
test('dispatcher mantém CLI bloqueante e rejeita payload/evento/raiz inválidos no painel',async()=>{
  const env=ambienteVscode(),p={cwd:raiz,session_id:crypto.randomUUID(),hook_event_name:'UserPromptSubmit'};
  const semMarcador={...env};delete semMarcador.CLAUDE_CODE_ENTRYPOINT;
  const cli=await rodar(process.execPath,['ferramentas/guardas/entrada.mjs','pre'],{env:semMarcador,input:JSON.stringify({...p,prompt:'<ide_opened_file>claude-vscode</ide_opened_file>'})});assert.equal(cli.codigo,2,cli.stderr);
  for(const input of ['{invalido',JSON.stringify({...p,cwd:path.dirname(raiz)}),JSON.stringify({...p,hook_event_name:'Outro'})]){const r=await rodar(process.execPath,['ferramentas/guardas/entrada.mjs','pre'],{env,input});assert.equal(r.codigo,2,r.stderr);}
});

test('SessionStart sem model mantém quarentena até telemetria nativa exata, nunca usa modelo esperado como observado',()=>{
  const base=baseSessao(),{p,t}=identidade(base);
  assert.equal(iniciarSessao(p,base).estado,'pendente_telemetria');assert.throws(()=>exigirSessao(p,base));
  const s=observarStatus(t,base,10000);assert.equal(s.modelo,'claude-opus-5-5');assert.equal(s.modeloDeclarado,null);
  assert.equal(exigirSessao(p,base,{agora:10001}).estado,'validada');
  assert.throws(()=>exigirSessao({...p,effort:{level:'low'}},base,{ferramenta:true,agora:10001}));
  assert.throws(()=>exigirSessao(p,base,{ferramenta:true,agora:10001}));
  assert.throws(()=>exigirSessao(p,base,{agora:16000}));
  iniciarSessao({...p,source:'resume'},base);assert.throws(()=>exigirSessao(p,base));
});
test('telemetria anterior ao início não autoriza nem impede o SessionStart posterior',()=>{
  const base=baseSessao(),{p,t}=identidade(base);
  assert.throws(()=>observarStatus(t,base),/Aguardando SessionStart/);assert.throws(()=>exigirSessao(p,base));
  iniciarSessao(p,base);observarStatus(t,base);assert.equal(exigirSessao(p,base).estado,'validada');
});
test('modelo/papel/esforço ausentes ou divergentes, projeto extra e fast mode revogam, sem recuperação por status posterior',()=>{
  const casos=[t=>delete t.model,t=>t.model.id='outro',t=>delete t.effort,t=>t.effort.level='low',t=>delete t.agent,t=>t.agent.name='interface',t=>t.fast_mode=true,t=>t.workspace={project_dir:'C:/fora'},t=>t.workspace={added_dirs:['fora']}];
  for(const mudar of casos){const base=baseSessao(),{p,t}=identidade(base);iniciarSessao(p,base);const v=structuredClone(t);mudar(v);assert.throws(()=>observarStatus(v,base));assert.throws(()=>observarStatus(t,base));assert.throws(()=>exigirSessao(p,base));}
});
test('sessão, baseline, lock e revogação impedem reaproveitamento de identidade',()=>{
  const base=baseSessao(),{p,t}=identidade(base);iniciarSessao(p,base);observarStatus(t,base);
  assert.throws(()=>exigirSessao({...p,session_id:crypto.randomUUID()},base));
  assert.throws(()=>exigirSessao({...p,agent_type:'interface'},base));
  const lock=path.join(base,`.cache/guardas-claude/${p.session_id}.lock`);fs.mkdirSync(lock);assert.throws(()=>exigirSessao(p,base),/atualização/);fs.rmdirSync(lock);
  fs.appendFileSync(path.join(base,'orquestracao/baseline-protecao.json'),' ');assert.throws(()=>exigirSessao(p,base));
  iniciarSessao(p,base);observarStatus(t,base);revogarSessao(p,base);assert.throws(()=>exigirSessao(p,base));assert.throws(()=>observarStatus(t,base));
  assert.throws(()=>iniciarSessao({...p,model:'outro'},base));assert.throws(()=>iniciarSessao({...p,session_id:'../escape'},base));
});
test('falha de auditoria durante revogação não conserva uma autorização antiga utilizável',()=>{
  const base=baseSessao(),{p,t}=identidade(base);iniciarSessao(p,base);observarStatus(t,base);
  const trace=path.join(base,`.cache/guardas-claude/${p.session_id}.eventos.jsonl`);
  fs.linkSync(trace,trace+'.alias');
  assert.throws(()=>observarStatus({...t,model:{id:'outro'}},base));
  assert.throws(()=>exigirSessao(p,base),/atualização/);
  assert.throws(()=>observarStatus(t,base),'Uma falha de persistência exige sessão nova, sem reaproveitar cache');
});
import { validarPerfil, validarContrato, validarEdicao } from '../ferramentas/agentes/politica.mjs';
import { rodar } from '../ferramentas/lib/processos.mjs';

// ARQ-06: perfil agy de domínio gerado da predefinição 1, independentemente da predefinição ativa.
import { perfilAgy } from '../ferramentas/agentes/configurar.mjs';
import { montarMatriz as matrizDe } from '../ferramentas/agentes/politica.mjs';
const mGemini=matrizDe('gemini');
const perfil=()=>structuredClone(perfilAgy('dominio',mGemini.dominio));
const contrato=()=>({id:'BOOT-negacao',papel:'dominio',estado:'rascunho',risco:'R3',ciclos:0,replanejamentos:0,modelo:'gemini-4-neon-high',esforco:'high',escrita:['src/dominio/agua.ts'],leitura:['src/dominio/tipos.ts'],comandos:['npm run portao:rapido'],artefatos:['src/dominio/agua.ts'],criterios:[{id:'C1',comando:'npm run portao'}]});
test('nega alteração de perfil/modelo/reserva/esforço e ampliação de leitura',()=>{
  validarPerfil(perfil(),mGemini);
  for(const mutar of [p=>p.modeloPrincipal.idCli='modelo-livre',p=>p.esforco='low',p=>p.reservas.reverse(),p=>p.leitura.push('.env'),p=>p.escopoEscrita.push('docs/'),p=>p.comandosAutorizados.push('npm install')]){const p=perfil();mutar(p);assert.throws(()=>validarPerfil(p,mGemini));}
});
test('contrato restringe perfil e não libera comando/arquivo/dependência',()=>{
  validarContrato(contrato(),perfil());
  for(const mutar of [c=>c.escrita=['docs/fonte.md'],c=>c.comandos=['npm install react'],c=>c.escrita=['src/dominio/'],c=>c.leitura=['../segredo'],c=>c.ciclos=4,c=>c.modelo='gemini-4-carbon-high',c=>c.artefatos=['extra.ts']]){const c=contrato();mutar(c);assert.throws(()=>validarContrato(c,perfil()));}
});
test('edição autorizada é precisa; original protegido e testes do oráculo são negados ao implementador',()=>{
  assert.equal(validarEdicao(raiz,'dominio',contrato(),'src/dominio/agua.ts'),'src/dominio/agua.ts');
  for(const p of ['dados/canonico/cenario.json','package-lock.json','ferramentas/guardas/pre.mjs','testes/agua.oraculo.test.ts','src/gerado/pacote.ts'])assert.throws(()=>validarEdicao(raiz,'dominio',contrato(),p));
});
test('hook permite leitura segura e coordenação, bloqueia comandos indiretos e ferramentas não revisadas',()=>{
  const payload={cwd:raiz,agent_type:'orquestrador',tool_name:'Read',tool_input:{file_path:'docs/stack-v2.md'}};
  assert.equal(decidir(payload,raiz),'allow');
  assert.equal(decidir({...payload,tool_name:'Write',tool_input:{file_path:'orquestracao/tarefas/T-900.md'}},raiz),'allow');
  for(const command of ['git push','npm install zod','node -e "process.exit(0)"','npm run portao; git push','npm run portao','node ferramentas/agentes/executar.mjs --papel dominio --tarefa T-001','node ferramentas/agentes/executar.mjs --papel dominio --tarefa T-001 --dry-run; echo X'])assert.throws(()=>decidir({...payload,tool_name:'Bash',tool_input:{command}},raiz));
  assert.throws(()=>decidir({...payload,tool_name:'mcp__terminal__run',tool_input:{}},raiz));
  assert.throws(()=>decidir({...payload,tool_input:{file_path:'.env'}},raiz));
  assert.throws(()=>decidir({...payload,agent_type:'revisor-claude',tool_name:'Write',tool_input:{file_path:'src/ui/X.tsx'}},raiz));
});
test('hook real consome stdin e nega com saída 2 sem modificar arquivo',async()=>{
  const {p,t}=identidade();iniciarSessao(p);observarStatus(t);
  const payload={...p,hook_event_name:'PreToolUse',effort:{level:'high'},tool_name:'Write',tool_input:{file_path:'dados/canonico/cenario.json',content:'ataque'}};
  const original=fs.readFileSync(seguro(raiz,'dados/canonico/cenario.json'));
  const r=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify(payload)});
  assert.equal(r.codigo,2);assert.match(r.stderr,/bloqueada/);assert.ok(fs.readFileSync(seguro(raiz,'dados/canonico/cenario.json')).equals(original));
  observarStatus(t);
  const valido=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify({...payload,tool_name:'Read',tool_input:{file_path:'docs/stack-v2.md'}})});
  assert.equal(valido.codigo,0,valido.stderr);assert.equal(JSON.parse(valido.stdout).hookSpecificOutput.permissionDecision,'allow');
});

test('prompt e ferramenta reais sem identidade validada falham; erro de início emite parada estruturada',async()=>{
  const {p,t}=identidade();iniciarSessao(p);
  for(const hook_event_name of ['UserPromptSubmit','PreToolUse']){const r=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify({...p,hook_event_name,tool_name:'Read',tool_input:{file_path:'docs/stack-v2.md'}})});assert.equal(r.codigo,2);}
  observarStatus(t);
  const ok=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify({...p,hook_event_name:'UserPromptSubmit'})});assert.equal(ok.codigo,0,ok.stderr);
  const bad=await rodar(process.execPath,['ferramentas/guardas/inicio.mjs'],{input:JSON.stringify({...p,model:'outro'})});assert.equal(bad.codigo,0);assert.equal(JSON.parse(bad.stdout).continue,false);assert.throws(()=>exigirSessao(p));
});
test('hook inválido/falha/timeout exige onFailure block no contrato do host',async()=>{
  const settings=json(seguro(raiz,'.claude/settings.json'));
  assert.equal(settings.hooks.PreToolUse[0].hooks[0].onFailure,'block');
  const r=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:'{invalido'});assert.equal(r.codigo,2);
  const faltando=await rodar(process.execPath,['.cache/hook-que-nao-existe.mjs']);assert.notEqual(faltando.codigo,0);
  const lento=await rodar(process.execPath,['-e','setTimeout(()=>{},10000)'],{timeout:100});assert.equal(lento.timeout,true);
  // O efeito da flag no host Claude exige smoke interativo; estes processos comprovam as falhas de entrada.
});
