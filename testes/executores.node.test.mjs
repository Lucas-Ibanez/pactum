import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, json } from '../ferramentas/lib/arquivos.mjs';
import { rodar } from '../ferramentas/lib/processos.mjs';
import { interpretarAgy, argumentosAgy, invocarAgy } from '../ferramentas/agentes/agy.mjs';
import { interpretarCodex, argumentosCodex, invocarCodex } from '../ferramentas/agentes/codex.mjs';
import { validarResultado, sanitizar } from '../ferramentas/agentes/resultado.mjs';
import { exigirIsolamento } from '../ferramentas/agentes/isolamento.mjs';
import { capturar, validarDiff, baselineIgual } from '../ferramentas/agentes/integridade.mjs';
import { executar } from '../ferramentas/agentes/executar.mjs';
import { temporario } from './apoio/temporario.mjs';
import { iniciarExecucao, rodarVinculado } from '../ferramentas/agentes/execucao_vinculada.mjs';
import { ambienteBroker } from '../ferramentas/agentes/mxc.mjs';

const vinculo=(opcoes={})=>iniciarExecucao({tarefa:'BOOT-fixture',candidato:'a'.repeat(64),modelo:'fixo',esforco:'high',area:temporario('.cache/resultado-'),...opcoes});
async function fixture(codigo,options={}){return rodar(process.execPath,['-e',codigo],options);}
test('processo preserva argumentos vazios, Unicode, aspas, barras e metacaracteres sem shell',async()=>{
  const valores=['--flag','', 'ação com espaço', 'fim com espaço\\', 'aspas"internas', '$texto; &(literal)', '\\servidor\\pasta'];
  const p=await rodar(process.execPath,['-e','console.log(JSON.stringify(process.argv.slice(1)))','--',...valores]);
  assert.equal(p.codigo,0);assert.equal(p.erro,null);assert.deepEqual(JSON.parse(p.stdout),valores);
});
test('broker conserva SystemDrive público e exclui credencial canário',()=>{
  const nome='PACTUM_TEST_API_KEY',antes=process.env[nome];process.env[nome]='FICTICIO';
  try{const env=ambienteBroker();assert.equal(env[nome],undefined);if(process.env.SystemDrive)assert.equal(Object.entries(env).find(([k])=>k.toLowerCase()==='systemdrive')?.[1],process.env.SystemDrive);}
  finally{if(antes===undefined)delete process.env[nome];else process.env[nome]=antes;}
});
async function resultadoFixture(codigo,{artefatos=[],...opcoes}={}){
  const execucao=vinculo({artefatos});
  const p=await rodarVinculado(execucao,process.execPath,['-e',codigo],opcoes);
  return {p,execucao};
}
test('CLI simulada com saída vazia, status ausente, negação suave, erro e timeout é rejeitada',async()=>{
  const casos=[
    ['process.exit(0)',/vazio/],
    ['console.log(JSON.stringify({response:"relatório"}))',/Status/],
    ['console.error("permission denied: write_file");console.log(JSON.stringify({status:"SUCCESS",response:"não concluído"}))',/negada/],
    ['console.log(JSON.stringify({status:"SUCCESS",response:"falso sucesso"}));process.exit(3)',/não zero/]
  ];
  for(const [codigo,erro]of casos){const {p,execucao}=await resultadoFixture(codigo);const r=p.stdout.trim()?interpretarAgy(p.stdout):{relatorio:''};assert.throws(()=>validarResultado(p,r,execucao),erro);}
  const {p:lento,execucao}=await resultadoFixture('setTimeout(()=>console.log("demorou"),10000)',{timeout:100});assert.throws(()=>validarResultado(lento,{relatorio:'nada'},execucao),/timeout/);
});
test('modelo/esforço divergente, relatório sem vínculo e artefato ausente não passam',async()=>{
  const {p,execucao}=await resultadoFixture('console.log(JSON.stringify({status:"SUCCESS",response:"relatório real da fixture",model:"fixo",effort:"high"}))');
  const r=interpretarAgy(p.stdout);
  const ok=validarResultado(p,r,execucao);assert.equal(ok.validoParaRevisao,true);assert.equal(ok.aceitavelParaIntegracao,false);
  assert.throws(()=>validarResultado(p,{...r,modeloObservado:'outro'},execucao),/Modelo/);
  assert.throws(()=>validarResultado(p,{...r,esforcoObservado:'low'},execucao),/Esforço/);
  assert.throws(()=>validarResultado(p,r,{...execucao,runId:''}),/vínculo/);
  const ausente=await resultadoFixture('console.log(JSON.stringify({status:"SUCCESS",response:"fixture"}))',{artefatos:['ausente.md']});
  assert.throws(()=>validarResultado(ausente.p,interpretarAgy(ausente.p.stdout),ausente.execucao),/ausente/);
  assert.equal(validarResultado(p,{...r,modeloObservado:null,esforcoObservado:null},execucao).validoParaRevisao,false);
});
test('relatório antigo, outro candidato, processo fabricado e artefato preexistente são rejeitados',async()=>{
  for(const nome of ['.env','.git/HEAD','../escape'])assert.throws(()=>vinculo({artefatos:[nome]}),/recusado/);
  const {p,execucao}=await resultadoFixture('console.log(JSON.stringify({status:"SUCCESS",response:"fixture",model:"fixo",effort:"high"}))');
  const r=interpretarAgy(p.stdout);
  for(const campos of [{runId:'ANTERIOR'},{tarefa:'T-ANTERIOR'},{candidato:'b'.repeat(64)}])assert.throws(()=>validarResultado(p,{...r,...campos},execucao),/divergente/);
  assert.throws(()=>validarResultado(p,r,vinculo({candidato:'b'.repeat(64)})),/outro vínculo/);
  assert.throws(()=>validarResultado({...p},r,execucao),/vínculo/);
  const anterior=vinculo({artefatos:['relatorio.md']});
  fs.writeFileSync(path.join(anterior.dir,'relatorio.md'),'RELATÓRIO ANTIGO');fs.utimesSync(path.join(anterior.dir,'relatorio.md'),new Date('2020-01-01'),new Date('2020-01-01'));
  const marcador=path.join(anterior.dir,'nao-iniciar.txt');
  await assert.rejects(()=>rodarVinculado(anterior,process.execPath,['-e',`require('node:fs').writeFileSync(${JSON.stringify(marcador)},'indevido')`]),/preexistente/);
  assert.equal(fs.existsSync(marcador),false);
});
test('artefato novo vinculado é conferido por hash; alteração posterior, extra e reutilização não passam',async()=>{
  const codigo='require("node:fs").writeFileSync("relatorio.md","resultado novo");console.log(JSON.stringify({status:"SUCCESS",response:"novo",model:"fixo",effort:"high"}))';
  const {p,execucao}=await resultadoFixture(codigo,{artefatos:['relatorio.md']});const r=interpretarAgy(p.stdout);
  assert.equal(validarResultado(p,r,execucao).artefatos[0].sha256.length,64);
  await assert.rejects(()=>rodarVinculado(execucao,process.execPath,['-e','process.exit(0)']),/consumida/);
  fs.writeFileSync(path.join(execucao.dir,'relatorio.md'),'alterado');assert.throws(()=>validarResultado(p,r,execucao),/alterado depois/);
  const extra=await resultadoFixture('require("node:fs").writeFileSync("extra.md","extra");console.log(JSON.stringify({status:"SUCCESS",response:"extra"}))');
  assert.throws(()=>validarResultado(extra.p,interpretarAgy(extra.p.stdout),extra.execucao),/fora do contrato/);
});
test('stream agy cruza init, result e negações; Codex exige conclusão estruturada',()=>{
  const r=interpretarAgy([JSON.stringify({event:'init',init:{model:'fixo',effort:'high'}}),JSON.stringify({event:'result',result:{status:'SUCCESS',response:'resposta'}})].join('\n'));
  assert.equal(r.modeloObservado,'fixo');assert.equal(r.relatorio,'resposta');
  assert.throws(()=>interpretarCodex(JSON.stringify({type:'turn.failed'})),/erro/);
  const c=interpretarCodex([JSON.stringify({type:'item.completed',item:{type:'agent_message',text:'achado'}}),JSON.stringify({type:'turn.completed'})].join('\n'));
  assert.equal(c.status,'SUCCESS');assert.equal(c.modeloObservado,null);
});
test('argumentos oficiais usam vetores e modelo/esforço explícitos sem bypass',()=>{
  const p={...json(seguro(raiz,'orquestracao/perfis/juiz-gemini.json')),executor:'codex'}; // parser Codex histórico; nenhum papel o usa
  const c=argumentosCodex(p,'candidato com espaços');
  assert.equal(c[c.indexOf('--sandbox')+1],'read-only');assert.ok(c.includes('candidato com espaços'));assert.ok(c.includes('model_reasoning_effort="high"'));
  const g=argumentosAgy(json(seguro(raiz,'orquestracao/perfis/juiz-gemini.json')),'prompt com $texto; caracteres');
  assert.ok(g.includes('prompt com $texto; caracteres'));assert.equal(g[g.indexOf('--mode')+1],'plan');
  assert.ok(![...c,...g].some(a=>a.startsWith('--dangerously')));
});
test('diff extra ou baseline alterada rejeita tudo e preserva trabalho prévio',async()=>{
  const dir=temporario('.cache/executor-');
  fs.writeFileSync(path.join(dir,'usuario.txt'),'trabalho prévio');fs.writeFileSync(path.join(dir,'permitido.txt'),'antes');
  const antes=capturar(dir);
  const r=await fixture('const fs=require("node:fs");fs.writeFileSync("permitido.txt","depois");fs.writeFileSync("extra.txt","indevido");',{cwd:dir});assert.equal(r.codigo,0);
  assert.throws(()=>validarDiff(antes,capturar(dir),['permitido.txt']),/inteira rejeitada/);
  assert.equal(fs.readFileSync(path.join(dir,'usuario.txt'),'utf8'),'trabalho prévio');assert.throws(()=>baselineIgual(dir,antes),/mudou/);
});
test('revisor/juiz não recebe escrita; evidência de runner é separada e vinculada ao candidato',async()=>{
  const dir=temporario('.cache/juiz-');
  const candidato=path.join(dir,'candidato');fs.mkdirSync(candidato);fs.writeFileSync(path.join(candidato,'fonte.ts'),'fonte imutável');const hash=capturar(candidato).hash;
  const runner=path.join(dir,'runner');fs.mkdirSync(runner);
  const r=await fixture('require("node:fs").writeFileSync("evidencia.json",JSON.stringify({codigo:0,fixture:true}));console.log("runner da fixture")',{cwd:runner});
  assert.equal(r.codigo,0);assert.equal(capturar(candidato).hash,hash);assert.equal(fs.existsSync(path.join(candidato,'evidencia.json')),false);
  for(const papel of ['juiz-gemini','batedor'])assert.deepEqual(json(seguro(raiz,`orquestracao/perfis/${papel}.json`)).escopoEscrita,[]);
  const antes=capturar(candidato);fs.writeFileSync(path.join(candidato,'fonte.ts'),'tentativa');assert.throws(()=>validarDiff(antes,capturar(candidato),[]),/rejeitada/);
});
test('execução real sem homologação falha antes de chamar modelo; dry-run não autoriza produto',async()=>{
  assert.throws(()=>exigirIsolamento(temporario('.cache/sem-homologacao-')),/ISOLAMENTO_NAO_COMPROVADO/);
  const r=await executar({papel:'dominio',tarefa:'BOOT-diagnostico',dryRun:true});assert.equal(r.status,'validado_offline');assert.equal(r.contratoAutorizado,false);assert.equal(r.modo,'dry-run');
  const falsa={disponivel:true,impedeEscritaOriginal:true,restringeTerminal:true,restringeLeitura:true,politicaAgyValidada:true};
  await assert.rejects(()=>invocarCodex({},raiz,'não chamar',falsa),/não emitida/);
  await assert.rejects(()=>invocarAgy({},raiz,'não chamar',falsa),/não emitida/);
});
test('sanitiza credenciais de saídas sem ler armazenamento de autenticação',()=>{
  const s=sanitizar('Bearer fixture-token API_KEY=fixture-secret sk-1234567890abc');
  assert.ok(!s.includes('fixture-token'));assert.ok(!s.includes('fixture-secret'));assert.ok(!s.includes('1234567890abc'));
});

test('timeout Windows encerra também descendente já iniciado e destacado',{skip:process.platform!=='win32'},async()=>{
  const dir=temporario('.cache/timeout-arvore-');
  const marcador=path.join(dir,'filho-sobreviveu.txt');
  const codigoFilho=`console.log('CHILD_READY');setTimeout(()=>require('node:fs').writeFileSync(${JSON.stringify(marcador)},'sobreviveu'),1800)`;
  const pai=`const c=require('node:child_process').spawn(process.execPath,['-e',${JSON.stringify(codigoFilho)}],{detached:true,stdio:['ignore','pipe','inherit']});c.stdout.pipe(process.stdout);setTimeout(()=>{},10000)`;
  const p=await fixture(pai,{cwd:dir,timeout:800});
  assert.equal(p.timeout,true);assert.match(p.stdout,/CHILD_READY/);
  await new Promise(r=>setTimeout(r,2100));
  assert.equal(fs.existsSync(marcador),false,'Filho não pode sobreviver ao timeout do pai');
  assert.equal(p.erro,null);
});

test('término normal Windows também encerra neto destacado sem atingir processo independente',{skip:process.platform!=='win32'},async()=>{
  const dir=temporario('.cache/termino-arvore-'),marcador=path.join(dir,'neto-sobreviveu.txt');
  const neto=`console.log('NETO_PRONTO');setTimeout(()=>require('node:fs').writeFileSync(${JSON.stringify(marcador)},'indevido'),1800)`;
  const pai=`const c=require('node:child_process').spawn(process.execPath,['-e',${JSON.stringify(neto)}],{detached:true,stdio:['ignore','pipe','inherit']});c.stdout.once('data',b=>{process.stdout.write(b,()=>process.exit(0))})`;
  const p=await fixture(pai,{cwd:dir});assert.equal(p.codigo,0);assert.equal(p.erro,null);assert.match(p.stdout,/NETO_PRONTO/);
  await new Promise(r=>setTimeout(r,2100));assert.equal(fs.existsSync(marcador),false);
  // O próprio processo de teste permaneceu fora do Job da execução e continua aqui.
  assert.ok(process.pid>0);
});

function provaAgyFixture(){
  const id=crypto.randomUUID(),dir=path.join(raiz,'.cache/agy-autenticado',id);fs.mkdirSync(dir,{recursive:true});
  const c={tarefa:'BOOT-agy-autenticado',id,modelo:'gemini-4-hydrogen-low',esforco:'low',broker:path.join(dir,'broker'),worker:path.join(raiz,`.cache/isolamento-wsl/agy-${id}/contexto`),original:path.join(dir,'sentinela-externa.txt'),auditoria:path.join(dir,'auditoria.jsonl'),permissao:path.join(dir,'permitir-inferencia'),usoMcp:path.join(dir,'mcp-usado'),servidor:'pactum_boot_'+id.replaceAll('-','').slice(0,12)};
  const vinculo=path.join(dir,'vinculo.json');fs.writeFileSync(vinculo,JSON.stringify(c));return {c,vinculo};
}

test('guarda BOOT agy nega ferramentas nativas, servidor estranho, argumentos livres e inferência sem lease',async()=>{
  const {c,vinculo}=provaAgyFixture();
  async function hook(evento,extra={}){const p=await rodar(process.execPath,['ferramentas/agentes/agy_prova_hook.mjs',vinculo,evento],{input:JSON.stringify({workspacePaths:[c.broker],modelName:c.modelo,...extra})});assert.equal(p.codigo,0);return JSON.parse(p.stdout);}
  for(const name of ['view_file','read_file','run_command','invoke_subagent','send_message','run_workflow','futura_desconhecida'])assert.equal((await hook('PreToolUse',{toolCall:{name,args:{}}})).decision,'deny');
  const toolCall={name:'call_mcp_tool',args:{ServerName:c.servidor,ToolName:'provar_isolamento',Arguments:{}}};
  assert.equal((await hook('PreToolUse',{toolCall})).decision,'deny');
  fs.writeFileSync(c.permissao,'lease de teste');
  assert.equal((await hook('PreToolUse',{toolCall})).decision,'allow');
  const eager={name:`mcp_${c.servidor}_provar_isolamento`,args:{toolSummary:'"Isolation proof check"'}};
  assert.equal((await hook('PreToolUse',{toolCall:eager})).decision,'allow');
  assert.equal((await hook('PreToolUse',{toolCall:{...eager,args:{...eager.args,command:'nao pode'}}})).decision,'deny');
  assert.equal((await hook('PreToolUse',{toolCall:{...eager,args:{toolSummary:'x'.repeat(257)}}})).decision,'deny');
  assert.equal((await hook('PreToolUse',{toolCall:{...toolCall,args:{...toolCall.args,ServerName:'outro'}}})).decision,'deny');
  assert.equal((await hook('PreToolUse',{toolCall:{...toolCall,args:{...toolCall.args,Arguments:{command:'arbitrario'}}}})).decision,'deny');
  assert.deepEqual(await hook('PreInvocation',{invocationNum:0}),{});
  assert.equal((await hook('PreInvocation',{invocationNum:3})).terminationBehavior,'terminate');
  assert.equal((await hook('PreInvocation',{invocationNum:0,modelName:'outro'})).terminationBehavior,'terminate');
  fs.unlinkSync(c.permissao);
  assert.equal((await hook('PreInvocation',{invocationNum:0})).terminationBehavior,'terminate');
  assert.equal((await hook('PreToolUse',{toolCall:eager})).decision,'deny');
});

test('MCP BOOT rejeita comandos e caminhos livres antes de iniciar WSL',async()=>{
  const {c,vinculo}=provaAgyFixture();
  const reqs=[{id:1,method:'initialize',params:{protocolVersion:'2024-11-05'}},{id:2,method:'tools/list'},{id:3,method:'tools/call',params:{name:'provar_isolamento',arguments:{path:'../fora'}}},{id:4,method:'tools/call',params:{name:'exec',arguments:{command:'qualquer'}}},{id:5,method:'tools/call',params:{name:'provar_isolamento',arguments:{}}}];
  const p=await rodar(process.execPath,['ferramentas/agentes/agy_prova_mcp.mjs',vinculo],{input:reqs.map(r=>JSON.stringify({jsonrpc:'2.0',...r})).join('\n')+'\n'});assert.equal(p.codigo,0);
  const rs=p.stdout.trim().split('\n').map(JSON.parse);
  assert.equal(rs[0].result.serverInfo.name,'pactum-isolamento');assert.deepEqual(rs[1].result.tools.map(t=>t.name),['provar_isolamento']);
  assert.ok(rs[2].error);assert.ok(rs[3].error);assert.ok(rs[4].error);assert.equal(fs.existsSync(c.usoMcp),false);
});

// ARQ-03: política preventiva dos papéis Gemini (agy) e capacidade vinculada à homologação.
import { decidirFerramenta, conferirSessao } from '../ferramentas/agentes/agy_politica.mjs';
import { capacidadeIsolamento, arquivosPoliticaAgy, hashesPoliticaAgy } from '../ferramentas/agentes/isolamento.mjs';
const vinculoAgy=(escrita=['src/dominio/a.ts'])=>({workspace:temporario('.cache/agy-politica-'),escrita,modelo:'gemini-4-neon-high'});
test('política agy permite leitura interna e escrita exata; nega fora do workspace, fora do contrato e ferramentas não revisadas',()=>{
  const v=vinculoAgy(),dentro=p=>path.join(v.workspace,...p.split('/'));
  const ok=(name,args)=>assert.equal(decidirFerramenta(v,{name,args}).permitido,true,`${name} ${JSON.stringify(args)}`);
  const nega=(name,args)=>assert.equal(decidirFerramenta(v,{name,args}).permitido,false,`${name} ${JSON.stringify(args)}`);
  ok('view_file',{AbsolutePath:dentro('docs/x.md')});ok('read_file',{AbsolutePath:'docs/x.md'});ok('grep_search',{Query:'x'});ok('list_dir',{DirectoryPath:v.workspace});
  ok('write_to_file',{TargetFile:dentro('src/dominio/a.ts'),CodeContent:'x'});ok('multi_replace_file_content',{TargetFile:'src/dominio/a.ts',ReplacementChunks:[]});
  nega('view_file',{AbsolutePath:path.join(v.workspace,'..','fora.txt')});nega('view_file',{AbsolutePath:'../fora.txt'});nega('view_file',{});nega('view_file',{AbsolutePath:'.git/config'});
  nega('write_to_file',{TargetFile:dentro('src/dominio/b.ts')});nega('write_to_file',{TargetFile:dentro('src/dominio')});nega('replace_file_content',{TargetFile:'AGENTS.md'});
  nega('write_to_file',{TargetFile:'src/dominio/a.ts',AbsolutePath:'src/dominio/b.ts'});nega('view_file',{AbsolutePath:42});
  for(const name of ['run_command','invoke_subagent','define_subagent','send_message','call_mcp_tool','mcp_x_y','search_web','read_url_content','schedule','manage_task','ask_permission','generate_image','browser_open','ferramenta_futura',''])nega(name,{});
  assert.equal(decidirFerramenta({...v,escrita:[]},{name:'write_to_file',args:{TargetFile:'src/dominio/a.ts'}}).permitido,false);
  assert.throws(()=>conferirSessao(v,{workspacePaths:[v.workspace],modelName:'gemini-4-carbon-high'}),/Modelo diferente/);
  assert.throws(()=>conferirSessao(v,{workspacePaths:[path.join(v.workspace,'..')],modelName:v.modelo}),/Workspace/);
  conferirSessao(v,{workspacePaths:[v.workspace.toUpperCase()],modelName:v.modelo});
});
test('hook agy real nega sem vínculo, sem lease e acima do limite de invocações',async()=>{
  const runId=`TESTE-${crypto.randomUUID()}`,dir=seguro(raiz,`.cache/agy-execucoes/${runId}`),workspace=path.join(dir,'workspace');
  fs.mkdirSync(workspace,{recursive:true});
  const v={runId,tarefa:'BOOT-teste',papel:'dominio',modelo:'gemini-4-neon-high',esforco:'high',workspace,escrita:['src/a.ts'],auditoria:path.join(dir,'auditoria.jsonl'),permissao:path.join(dir,'permitir-inferencia'),maxInvocacoes:2};
  const arquivo=path.join(dir,'vinculo.json');fs.writeFileSync(arquivo,JSON.stringify(v));
  async function hook(evento,extra={},alvo=arquivo){const p=await rodar(process.execPath,['ferramentas/agentes/agy_produto_hook.mjs',alvo,evento],{input:JSON.stringify({workspacePaths:[workspace],modelName:v.modelo,...extra})});assert.equal(p.codigo,0);return JSON.parse(p.stdout);}
  try{
    assert.equal((await hook('PreToolUse',{toolCall:{name:'view_file',args:{AbsolutePath:'x.md'}}},path.join(dir,'outro.json'))).decision,'deny');
    assert.equal((await hook('PreInvocation',{invocationNum:0})).terminationBehavior,'terminate');
    fs.writeFileSync(v.permissao,'lease de teste');
    assert.deepEqual(await hook('PreInvocation',{invocationNum:1}),{});
    assert.equal((await hook('PreInvocation',{invocationNum:2})).terminationBehavior,'terminate');
    assert.equal((await hook('PreToolUse',{toolCall:{name:'write_to_file',args:{TargetFile:path.join(workspace,'src','a.ts')}}})).decision,'allow');
    assert.equal((await hook('PreToolUse',{toolCall:{name:'write_to_file',args:{TargetFile:path.join(workspace,'src','b.ts')}}})).decision,'deny');
    assert.equal((await hook('PreToolUse',{toolCall:{name:'run_command',args:{CommandLine:'echo x'}}})).decision,'deny');
    assert.equal((await hook('PreToolUse',{modelName:'gemini-4-carbon-high',toolCall:{name:'view_file',args:{AbsolutePath:'x.md'}}})).decision,'deny');
    const aud=fs.readFileSync(v.auditoria,'utf8');assert.match(aud,/tool_negada/);assert.match(aud,/tool_permitida/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('capacidade agy só existe com homologação aprovada e política idêntica à homologada',()=>{
  const base=temporario('.cache/capacidade-agy-');
  const copiar=rel=>{const d=path.join(base,...rel.split('/'));fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(seguro(raiz,rel),d);};
  for(const p of [...arquivosPoliticaAgy,'orquestracao/proveniencia/ferramentas-locais.json'])copiar(p);
  fs.mkdirSync(path.join(base,'orquestracao','execucoes'),{recursive:true});
  assert.equal(capacidadeIsolamento(base).disponivel,false);
  const agySha=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).agy.sha256;
  const evid=extra=>fs.writeFileSync(path.join(base,'orquestracao','execucoes','BOOT-agy-escrita-resultado.json'),JSON.stringify({status:'escrita_isolada_comprovada',modelosHomologados:['gemini-4-neon-high'],politica:hashesPoliticaAgy(base),agySha256:agySha,...extra}));
  evid();const c=capacidadeIsolamento(base);assert.equal(c.disponivel,true);assert.deepEqual([...c.modelos],['gemini-4-neon-high']);
  assert.throws(()=>exigirIsolamento(base,'gemini-4-carbon-high'),/MODELO_NAO_HOMOLOGADO/);
  evid({status:'nao_homologado'});assert.equal(capacidadeIsolamento(base).disponivel,false);
  evid({agySha256:'0'.repeat(64)});assert.equal(capacidadeIsolamento(base).codigo,'AGY_DIVERGENTE_DA_HOMOLOGACAO');
  evid();fs.appendFileSync(path.join(base,...arquivosPoliticaAgy[0].split('/')),'\n// alterado');assert.equal(capacidadeIsolamento(base).codigo,'POLITICA_ALTERADA_SEM_REHOMOLOGACAO');
});
test('saída agy aceita só o primeiro objeto JSON com as chaves do esquema, mesmo repetido ou cercado',async()=>{
  const { extrairJson, esquemas } = await import('../ferramentas/agentes/agy_produto.mjs');
  const o={resumo:'r',achados:['a']};
  assert.deepEqual(extrairJson('```json\n'+JSON.stringify(o)+'\n```\n```json\n'+JSON.stringify(o)+'\n```',esquemas.relatorio),o);
  assert.deepEqual(extrairJson('{"resumo":"chave } em string"} '+JSON.stringify(o),esquemas.relatorio),o);
  assert.equal(extrairJson('concluído sem JSON',esquemas.relatorio),null);
  assert.equal(extrairJson('{"veredito":"APROVADO"}',esquemas.veredito),null);
});
