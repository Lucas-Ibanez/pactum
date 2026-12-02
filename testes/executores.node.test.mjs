import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, json } from '../ferramentas/lib/arquivos.mjs';
import { rodar } from '../ferramentas/lib/processos.mjs';
import { sanitizar } from '../ferramentas/agentes/resultado.mjs';
import { exigirIsolamento } from '../ferramentas/agentes/isolamento.mjs';
import { capturar, validarDiff, baselineIgual } from '../ferramentas/agentes/integridade.mjs';
import { executar } from '../ferramentas/agentes/executar.mjs';
import { temporario } from './apoio/temporario.mjs';
import { ambienteBroker } from '../ferramentas/agentes/mxc.mjs';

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
  // ARQ-06: perfis agy gerados da predefinição 1, independentemente da predefinição ativa.
  const { perfilAgy:perfilAgyJ }=await import('../ferramentas/agentes/configurar.mjs');const { montarMatriz:mm }=await import('../ferramentas/agentes/politica.mjs');
  for(const papel of ['juiz-gemini','batedor'])assert.deepEqual(perfilAgyJ(papel,mm('gemini')[papel]).escopoEscrita,[]);
  const antes=capturar(candidato);fs.writeFileSync(path.join(candidato,'fonte.ts'),'tentativa');assert.throws(()=>validarDiff(antes,capturar(candidato),[]),/rejeitada/);
});
test('execução real sem homologação falha antes de chamar modelo; dry-run não autoriza produto',async()=>{
  assert.throws(()=>exigirIsolamento(temporario('.cache/sem-homologacao-')),/ISOLAMENTO_NAO_COMPROVADO/);
  const r=await executar({papel:'dominio',tarefa:'BOOT-diagnostico',dryRun:true,predefinicao:'gemini'});assert.equal(r.status,'validado_offline');
  await assert.rejects(()=>executar({papel:'dominio',tarefa:'BOOT-diagnostico',dryRun:false,predefinicao:'gemini'}),/só é aceita em dry-run/);assert.equal(r.contratoAutorizado,false);assert.equal(r.modo,'dry-run');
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
test('sanitiza perfil pessoal do Windows em qualquer escape',()=>{
  const b=String.fromCharCode(92);
  for(const s of [`C:${b}Users${b}fulano${b}AppData`,`C:${b}${b}Users${b}${b}fulano${b}${b}x`,'C:/Users/fulano/x',`${b}${b}${b}${b}Device${b}${b}${b}${b}HarddiskVolume3${b}${b}${b}${b}Users${b}${b}${b}${b}fulano`])assert.ok(!sanitizar(s).includes('fulano'),s);
});

// ARQ-05: três predefinições de cotas; o orquestrador fica sempre na assinatura Claude.
import { matriz, papeisNativos, predefinicoes, predefinicaoAtiva, montarMatriz, resolverPredefinicao, subagenteNativoPermitido, trilhas, protegido } from '../ferramentas/agentes/politica.mjs';
import { tipoPorPapel } from '../ferramentas/agentes/executar.mjs';
import { verificar } from '../ferramentas/agentes/verificar.mjs';
import { ajustarSettings, daPredefinicao } from '../ferramentas/agentes/predefinicao.mjs';
import { regravarBaseline, protegidos } from '../ferramentas/guardas/baseline.mjs';
test('ARQ-05: matriz ativa segue a predefinição, com perfis materializados e orquestrador na assinatura Claude',()=>{
  const pd=predefinicoes[predefinicaoAtiva];
  for(const [papel,p] of Object.entries(matriz)){
    if(papel==='orquestrador'){assert.equal(p.executor,'claude');assert.equal(p.modeloPrincipal.idCli,'claude-opus-5-5');continue;}
    assert.equal(p.executor,pd.papeis[papel].executor,papel);assert.ok(tipoPorPapel[papel],`${papel} sem tipo de saída`);
    if(p.executor==='agy'){const perfil=json(seguro(raiz,`orquestracao/perfis/${papel}.json`));assert.equal(perfil.executor,'agy');assert.equal(perfil.modeloPrincipal.idCli,p.modeloPrincipal.idCli);}
    else{if(!pd.subagentesComEscrita)assert.equal(p.escrita.length,0,`${papel} nativo precisa ser somente leitura`);assert.ok(fs.existsSync(seguro(raiz,`.claude/agents/${papel}.md`)));}
  }
  assert.deepEqual(fs.readdirSync(seguro(raiz,'.claude/agents')).filter(f=>f.endsWith('.md')).sort(),papeisNativos.map(n=>`${n}.md`).sort());
  const v=verificar();assert.equal(v.nativos,papeisNativos.length);assert.equal(v.predefinicao.ativa,predefinicaoAtiva);
});
test('ARQ-05: as três predefinições mudam só executor e modelo, com modelos homologados e trilhas válidas',()=>{
  const homologados=json(seguro(raiz,'orquestracao/execucoes/BOOT-agy-escrita-resultado.json')).modelosHomologados;
  const base=montarMatriz('google');
  assert.deepEqual(Object.keys(predefinicoes),['gemini','google','ambas','claude']);assert.deepEqual(Object.values(predefinicoes).map(p=>p.numero),[1,2,3,4]);
  for(const nome of Object.keys(predefinicoes)){
    const m=montarMatriz(nome);
    assert.deepEqual(Object.keys(m),Object.keys(base));assert.deepEqual(m.orquestrador,base.orquestrador);
    for(const [papel,p] of Object.entries(m)){
      // ARQ-06: a predefinição 4 calibra o esforço por papel para poupar cota; escopo e skills não mudam.
      assert.deepEqual([p.escrita,p.skills],[base[papel].escrita,base[papel].skills],`${nome}/${papel}`);
      if(!predefinicoes[nome].subagentesComEscrita)assert.equal(p.esforco,base[papel].esforco,`${nome}/${papel}`);
      if(papel!=='orquestrador'&&p.executor==='claude'&&!predefinicoes[nome].subagentesComEscrita)assert.equal(p.escrita.length,0,`${nome}/${papel}: nativo com escrita`);
      if(p.executor==='agy')assert.ok(homologados.includes(p.modeloPrincipal.idCli),`${nome}/${papel}: ${p.modeloPrincipal.idCli} não homologado`);
      assert.ok(p.reservas.every(r=>r.provedor===p.modeloPrincipal.provedor));
    }
    if(predefinicoes[nome].verificadorDeOutroProvedor)for(const papeis of Object.values(trilhas)){const [e,...vs]=papeis.map(x=>m[x].modeloPrincipal.provedor);assert.ok(vs.some(v=>v!==e),`${nome}: trilha sem provedor diferente`);}
  }
  const g=montarMatriz('gemini');
  for(const [papel,p] of Object.entries(g))if(papel!=='orquestrador'){assert.equal(p.executor,'agy');assert.equal(p.modeloPrincipal.provedor,'google',papel);}
  assert.equal(base.interface.modeloPrincipal.idCli,'claude-sonnet-5-5-high');assert.equal(base['revisor-claude'].modeloPrincipal.idCli,'claude-opus-5-5-high');
  assert.ok(Object.entries(base).every(([n,p])=>n==='orquestrador'||p.executor==='agy'));
  const a=montarMatriz('ambas');
  assert.deepEqual(Object.entries(a).filter(([,p])=>p.executor==='claude').map(([n])=>n),['orquestrador','revisor-claude']);
  assert.equal(a['revisor-claude'].modeloPrincipal.idCli,'claude-opus-5-5');assert.equal(a.interface.executor,'agy');
});
test('ARQ-05: predefinição por número ou nome; hook só libera subagente nativo somente leitura da predefinição',()=>{
  assert.equal(resolverPredefinicao('1'),'gemini');assert.equal(resolverPredefinicao(2),'google');assert.equal(resolverPredefinicao('ambas'),'ambas');
  assert.equal(resolverPredefinicao('4'),'claude');assert.throws(()=>resolverPredefinicao('5'),/desconhecida/);assert.throws(()=>montarMatriz('openai'),/desconhecida/);
  const a=montarMatriz('ambas');
  assert.equal(subagenteNativoPermitido(a,'revisor-claude'),true);
  for(const t of ['interface','orquestrador','dominio','general-purpose',undefined])assert.equal(subagenteNativoPermitido(a,t),false,String(t));
  for(const n of ['gemini','google'])assert.equal(subagenteNativoPermitido(montarMatriz(n),'revisor-claude'),false,n);
});
test('ARQ-05: troca ajusta o deny de Agent e só aceita mudança protegida nos arquivos da predefinição',()=>{
  const s={permissions:{deny:['Read(.env)','Agent','Bash(git push *)'],defaultMode:'acceptEdits'},model:'claude-opus-5-5'};
  const tres=ajustarSettings(s,montarMatriz('ambas'));assert.ok(!tres.permissions.deny.includes('Agent'));assert.ok(tres.permissions.deny.includes('Bash(git push *)'));
  for(const n of ['gemini','google']){const r=ajustarSettings(tres,montarMatriz(n));assert.equal(r.permissions.deny.filter(x=>x==='Agent').length,1);assert.deepEqual(ajustarSettings(r,montarMatriz(n)),r);}
  for(const p of ['orquestracao/predefinicao.json','.claude/settings.json','orquestracao/roteamento.json','orquestracao/perfis/interface.json','.claude/agents/revisor-claude.md'])assert.ok(daPredefinicao(p),p);
  for(const p of ['ferramentas/agentes/politica.mjs','AGENTS.md','orquestracao/estado-setup.json','.claude/skills/veredito/SKILL.md','orquestracao/perfis/sub/x.json'])assert.ok(!daPredefinicao(p),p);
  assert.ok(protegido('orquestracao/predefinicao.json'),'arquivo da predefinição precisa ser protegido');
  const dir=temporario('.cache/arq05-');
  {
    const escrever=(f,t)=>{fs.mkdirSync(path.dirname(path.join(dir,f)),{recursive:true});fs.writeFileSync(path.join(dir,f),t);};
    escrever('AGENTS.md','regras');escrever('orquestracao/perfis/interface.json','{"a":1}\n');
    escrever('orquestracao/baseline-protecao.json',JSON.stringify({algoritmo:'sha256',origem:'fixture',arquivos:protegidos(dir)},null,2)+'\n');
    const antes=fs.readFileSync(path.join(dir,'orquestracao/baseline-protecao.json'));
    escrever('AGENTS.md','regras alteradas');escrever('orquestracao/perfis/interface.json','{"a":2}\n');
    const ev='orquestracao/execucoes/ARQ-05/predefinicoes/fixture.json',args={decisao:'ARQ-05',etapa:'fixture',autorizacao:'teste',evidencia:ev,permitidos:daPredefinicao};
    assert.throws(()=>regravarBaseline(dir,args),/fora do escopo: AGENTS\.md/);
    assert.ok(fs.readFileSync(path.join(dir,'orquestracao/baseline-protecao.json')).equals(antes));assert.ok(!fs.existsSync(path.join(dir,ev)));
    escrever('AGENTS.md','regras');
    const r=regravarBaseline(dir,args);assert.deepEqual(r.alteracoes.map(a=>a.path),['orquestracao/perfis/interface.json']);
    assert.equal(json(path.join(dir,ev)).alteracoes.length,1);assert.equal(json(path.join(dir,'orquestracao/baseline-protecao.json')).arquivos['orquestracao/perfis/interface.json'].bytes,8);
  }
});
test('ARQ-05: materialização das predefinições em fixture; a 3 gera revisor nativo somente leitura',async()=>{
  const { materializar }=await import('../ferramentas/agentes/configurar.mjs');
  const dir=temporario('.cache/arq05-perfis-');
  fs.mkdirSync(path.join(dir,'.claude/agents'),{recursive:true});fs.mkdirSync(path.join(dir,'orquestracao/perfis'),{recursive:true});
  if(fs.existsSync(seguro(raiz,'orquestracao/perfis')))for(const f of fs.readdirSync(seguro(raiz,'orquestracao/perfis')))fs.copyFileSync(seguro(raiz,`orquestracao/perfis/${f}`),path.join(dir,'orquestracao/perfis',f));
  fs.copyFileSync(seguro(raiz,'.claude/agents/orquestrador.md'),path.join(dir,'.claude/agents/orquestrador.md'));
  const nomes=d=>fs.readdirSync(path.join(dir,d)).sort();
  assert.deepEqual(materializar(dir,{matriz:montarMatriz('ambas'),atualizar:true}),{nativos:2,externos:7});
  assert.deepEqual(nomes('.claude/agents'),['orquestrador.md','revisor-claude.md']);assert.ok(!nomes('orquestracao/perfis').includes('revisor-claude.json'));
  const rev=fs.readFileSync(path.join(dir,'.claude/agents/revisor-claude.md'),'utf8');
  assert.match(rev,/^model: claude-opus-5-5$/m);assert.match(rev,/^tools: Read, Glob, Grep$/m);assert.doesNotMatch(rev,/^tools:.*(?:Edit|Write|Bash|Agent)/m);
  assert.deepEqual(materializar(dir,{matriz:montarMatriz('gemini'),atualizar:true}),{nativos:1,externos:8});
  assert.deepEqual(nomes('.claude/agents'),['orquestrador.md']);
  for(const [papel,p] of Object.entries(montarMatriz('gemini')))if(papel!=='orquestrador')assert.equal(json(path.join(dir,`orquestracao/perfis/${papel}.json`)).modeloPrincipal.provedor,'google',papel);
  assert.ok(fs.readFileSync(path.join(dir,'.claude/agents/orquestrador.md')).equals(fs.readFileSync(seguro(raiz,'.claude/agents/orquestrador.md'))),'texto do orquestrador não depende da predefinição');
  // ARQ-06: a predefinição 4 gera só perfis nativos enxutos, sem Agent, com escrita só nos executores.
  assert.deepEqual(materializar(dir,{matriz:montarMatriz('claude'),atualizar:true}),{nativos:9,externos:0});
  assert.deepEqual(nomes('orquestracao/perfis'),[]);
  const dom=fs.readFileSync(path.join(dir,'.claude/agents/dominio.md'),'utf8'),bat=fs.readFileSync(path.join(dir,'.claude/agents/batedor.md'),'utf8');
  assert.match(dom,/^model: claude-sonnet-5-5$/m);assert.match(dom,/^tools: Read, Glob, Grep, Edit, Write, Bash$/m);assert.match(dom,/Economia de tokens/);
  assert.match(bat,/^model: claude-haiku-5-5$/m);assert.match(bat,/^tools: Read, Glob, Grep$/m);
  for(const f of nomes('.claude/agents'))assert.doesNotMatch(fs.readFileSync(path.join(dir,'.claude/agents',f),'utf8'),/^tools:.*Agent/m,f);
  assert.ok(fs.readFileSync(path.join(dir,'.claude/agents/orquestrador.md')).equals(fs.readFileSync(seguro(raiz,'.claude/agents/orquestrador.md'))),'orquestrador igual também na 4');
});
test('ARQ-04: adaptador desliga a autoatualização do agy em toda execução',()=>{
  assert.equal(ambienteBroker().AGY_CLI_DISABLE_AUTO_UPDATE,'true');
});
test('ARQ-04/05: papel agy é validado offline sem cair na trava antiga de executor',async()=>{
  // interface roda pelo agy nas três predefinições.
  const r=await executar({papel:'interface',tarefa:'BOOT-diagnostico',dryRun:true,predefinicao:'gemini'}).catch(e=>e);
  // BOOT-diagnostico é do papel dominio: a recusa precisa vir do contrato, não do executor.
  assert.ok(r instanceof Error);assert.doesNotMatch(r.message,/Executor/);assert.match(r.message,/Contrato inválido/);
});
test('SKILL-01: prompt exige ler as skills do papel, com a adaptação antes da externa',async()=>{
  const { montarPrompt, blocoSkills }=await import('../ferramentas/agentes/executar.mjs');
  assert.equal(blocoSkills([]),'');
  const c={id:'T-900',risco:'R2',instrucoes:'x',leitura:['src/'],escrita:['src/ui/X.tsx'],criterios:[{id:'C1',comando:'npm run portao'}]};
  const p=montarPrompt(c,{modeloPrincipal:matriz.interface.modeloPrincipal,esforco:'high',skills:['marca-pactum','shadcn']},'interface',['shadcn']);
  assert.match(p,/leia antes de começar/);assert.match(p,/\.agents\/skills\/marca-pactum\/SKILL\.md/);
  assert.ok(p.indexOf('shadcn/ADAPTACAO-PACTUM.md')<p.indexOf('shadcn/SKILL.md'));assert.ok(p.indexOf('## Skills')<p.indexOf('## Escrita'));
});

// ARQ-06: predefinição 4 (assinatura do Claude Code) e guarda do painel para subagentes nativos.
import { decidirPainel } from '../ferramentas/guardas/painel.mjs';
test('predefinição 4 usa só Claude: Opus no juiz, Sonnet nos demais com escrita/revisão, Haiku no batedor',()=>{
  const m=montarMatriz('claude');
  for(const [n,p] of Object.entries(m)){assert.equal(p.executor,'claude',n);assert.equal(p.modeloPrincipal.provedor,'anthropic',n);}
  assert.equal(m.batedor.modeloPrincipal.idCli,'claude-haiku-5-5');assert.equal(m['juiz-gemini'].modeloPrincipal.idCli,'claude-opus-5-5');
  for(const n of ['dominio','oraculo','interface','usabilidade','plataforma','revisor-claude'])assert.equal(m[n].modeloPrincipal.idCli,'claude-sonnet-5-5',n);
  assert.deepEqual(m.interface.escrita,montarMatriz('gemini').interface.escrita,'escopo igual entre predefinições');
  assert.equal(subagenteNativoPermitido(m,'dominio'),false);assert.equal(subagenteNativoPermitido(m,'dominio',{papel:'dominio'}),true);
  assert.equal(subagenteNativoPermitido(m,'dominio',{papel:'interface'}),false);assert.equal(subagenteNativoPermitido(m,'revisor-claude'),true);assert.equal(subagenteNativoPermitido(m,'orquestrador'),false);
});
test('guarda do painel: sem delegação não interfere; com delegação restringe escrita, terminal e leitura do oráculo',async()=>{
  const base=temporario('.cache/painel-');fs.mkdirSync(path.join(base,'orquestracao'),{recursive:true});
  const pre=(tool_name,tool_input)=>decidirPainel({tool_name,tool_input},base);
  assert.equal(await pre('Write',{file_path:'src/ui/X.tsx'}),null);assert.equal(await pre('Bash',{command:'npm install'}),null);
  const d={papel:'oraculo',tarefa:'T-900',escrita:['testes/x.test.ts'],leitura:['docs/','src/dominio/tipos.ts'],restringeLeitura:true};
  fs.writeFileSync(path.join(base,'orquestracao','delegacao-ativa.json'),JSON.stringify(d));
  assert.equal(await pre('Write',{file_path:path.join(base,'testes','x.test.ts')}),null);
  for(const f of ['testes/y.test.ts','src/dominio/agua.ts','orquestracao/delegacao-ativa.json','../fora.txt'])assert.match(await pre('Edit',{file_path:f}),/ARQ-06/,f);
  for(const c of ['./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe ferramentas/pipeline.mjs rapido','git status','git diff -- src/dominio','node ferramentas/agentes/delegar.mjs --encerrar'])assert.equal(await pre('Bash',{command:c}),null,c);
  for(const c of ['npm install x','git diff; rm -rf src','git diff $(echo x)','node -e "1"','git push'])assert.match(await pre('Bash',{command:c}),/terminal/,c);
  assert.equal(await pre('Read',{file_path:'docs/stack-v2.md'}),null);assert.equal(await pre('Read',{file_path:'src/dominio/tipos.ts'}),null);
  assert.match(await pre('Read',{file_path:'src/dominio/agua.ts'}),/oráculo/);assert.match(await pre('Grep',{pattern:'x'}),/oráculo/);
  fs.writeFileSync(path.join(base,'orquestracao','delegacao-ativa.json'),'{corrompido');
  assert.match(await pre('Write',{file_path:'testes/x.test.ts'}),/ilegível/);assert.match(await pre('Bash',{command:'git status'}),/ilegível/);
});
