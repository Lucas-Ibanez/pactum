import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { raiz, json, seguro } from '../ferramentas/lib/arquivos.mjs';
import { decidir } from '../ferramentas/guardas/politica-hook.mjs';
import { validarPerfil, validarContrato, validarEdicao } from '../ferramentas/agentes/politica.mjs';
import { rodar } from '../ferramentas/lib/processos.mjs';

const perfil=()=>structuredClone(json(seguro(raiz,'orquestracao/perfis/dominio.json')));
const contrato=()=>({id:'BOOT-negacao',papel:'dominio',estado:'rascunho',risco:'R3',ciclos:0,replanejamentos:0,modelo:'gpt-6.1-sol',esforco:'high',escrita:['src/dominio/agua.ts'],leitura:['src/dominio/tipos.ts'],comandos:['npm run portao:rapido'],artefatos:['src/dominio/agua.ts'],criterios:[{id:'C1',comando:'npm run portao'}]});
test('nega alteração de perfil/modelo/reserva/esforço e ampliação de leitura',()=>{
  validarPerfil(perfil());
  for(const mutar of [p=>p.modeloPrincipal.idCli='modelo-livre',p=>p.esforco='low',p=>p.reservas.reverse(),p=>p.leitura.push('.env'),p=>p.escopoEscrita.push('docs/'),p=>p.comandosAutorizados.push('npm install')]){const p=perfil();mutar(p);assert.throws(()=>validarPerfil(p));}
});
test('contrato restringe perfil e não libera comando/arquivo/dependência',()=>{
  validarContrato(contrato(),perfil());
  for(const mutar of [c=>c.escrita=['docs/fonte.md'],c=>c.comandos=['npm install react'],c=>c.escrita=['src/dominio/'],c=>c.leitura=['../segredo'],c=>c.ciclos=4,c=>c.modelo='gpt-6-astra',c=>c.artefatos=['extra.ts']]){const c=contrato();mutar(c);assert.throws(()=>validarContrato(c,perfil()));}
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
  const payload={hook_event_name:'PreToolUse',cwd:raiz,agent_type:'orquestrador',tool_name:'Write',tool_input:{file_path:'dados/canonico/cenario.json',content:'ataque'}};
  const original=fs.readFileSync(seguro(raiz,'dados/canonico/cenario.json'));
  const r=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify(payload)});
  assert.equal(r.codigo,2);assert.match(r.stderr,/bloqueada/);assert.ok(fs.readFileSync(seguro(raiz,'dados/canonico/cenario.json')).equals(original));
  const valido=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:JSON.stringify({...payload,tool_name:'Read',tool_input:{file_path:'docs/stack-v2.md'}})});
  assert.equal(valido.codigo,0,valido.stderr);assert.equal(JSON.parse(valido.stdout).hookSpecificOutput.permissionDecision,'allow');
});
test('hook inválido/falha/timeout exige onFailure block no contrato do host',async()=>{
  const settings=json(seguro(raiz,'.claude/settings.json'));
  assert.equal(settings.hooks.PreToolUse[0].hooks[0].onFailure,'block');
  const r=await rodar(process.execPath,['ferramentas/guardas/pre.mjs'],{input:'{invalido'});assert.equal(r.codigo,2);
  const faltando=await rodar(process.execPath,['.cache/hook-que-nao-existe.mjs']);assert.notEqual(faltando.codigo,0);
  const lento=await rodar(process.execPath,['-e','setTimeout(()=>{},10000)'],{timeout:100});assert.equal(lento.timeout,true);
  // O efeito da flag no host Claude exige smoke interativo; estes processos comprovam as falhas de entrada.
});
