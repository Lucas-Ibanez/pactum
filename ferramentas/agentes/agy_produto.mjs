// Execução real dos papéis Gemini (agy) em workspace descartável.
// Camadas: cópia só com leitura/escrita do contrato; agente agy sem terminal e com ferramentas
// mínimas; settings negando comando/rede/MCP; hook PreToolUse/PreInvocation que decide antes
// da execução (agy_politica.mjs); diff pós-execução restrito aos arquivos exatos; raiz real
// conferida intacta. O produto é um patch candidato; nada é aplicado automaticamente.
import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json, serializar, sha256, gravar, listar } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { capturar, prepararCopia, diferencas } from './integridade.mjs';
import { validarContextoIsolado } from './contexto_isolado.mjs';
import { ambienteBroker } from './mxc.mjs';
import { binarioLocal } from './ferramentas_locais.mjs';
import { sanitizar } from './resultado.mjs';
import { ferramentasDoPerfil } from './agy_politica.mjs';
import { segredo } from './politica.mjs';

const texto={type:'string'};
export const esquemas=Object.freeze({
  implementacao:{type:'object',properties:{status:{type:'string',enum:['concluido','bloqueado']},resumo:texto,arquivos:{type:'array',items:texto},criterios:{type:'array',items:{type:'object',properties:{id:texto,atendido:{type:'boolean'},evidencia:texto},required:['id','atendido','evidencia']}},riscos:{type:'array',items:texto}},required:['status','resumo','arquivos','criterios','riscos']},
  veredito:{type:'object',properties:{veredito:{type:'string',enum:['APROVADO','PRONTO_FRACO','REPROVADO']},resumo:texto,criterios:{type:'array',items:{type:'object',properties:{id:texto,resultado:{type:'string',enum:['atendido','parcial','nao_atendido']},evidencia:texto},required:['id','resultado','evidencia']}},achados:{type:'array',items:{type:'object',properties:{severidade:{type:'string',enum:['bloqueante','importante','menor']},arquivo:texto,descricao:texto},required:['severidade','descricao']}}},required:['veredito','resumo','criterios','achados']},
  relatorio:{type:'object',properties:{resumo:texto,achados:{type:'array',items:texto}},required:['resumo','achados']}
});
const nodeLocal=()=>{const m=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).node;const p=seguro(raiz,m.binario);if(sha256(fs.readFileSync(p))!==m.sha256)throw new Error('Node local divergente');return p;};

export function prepararExecucaoAgy({base=raiz,runId,papel,perfil,contrato,modelo,esforco,tipoSaida,maxInvocacoes,ferramentasExtras=[]}){
  if(!/^[A-Za-z0-9-]+$/.test(runId??''))throw new Error('runId inválido');
  if(!esquemas[tipoSaida])throw new Error('Tipo de saída inválido');
  const dir=seguro(raiz,`.cache/agy-execucoes/${runId}`);
  if(fs.existsSync(dir))throw new Error('Execução agy já existe; criar novo runId');
  fs.mkdirSync(dir,{recursive:true});
  const workspace=path.join(dir,'workspace');
  const escritaExistente=contrato.escrita.filter(f=>fs.existsSync(seguro(base,f)));
  prepararCopia(base,workspace,contrato.leitura,escritaExistente);
  for(const a of contrato.anexos??[]){
    if(!/^orquestracao\/(?:execucoes|tarefas)\/[A-Za-z0-9._/-]+$/.test(a)||segredo(a))throw new Error(`Anexo fora da área permitida: ${a}`);
    const destino=seguro(workspace,`.pactum/anexos/${a}`);fs.mkdirSync(path.dirname(destino),{recursive:true});
    fs.writeFileSync(destino,fs.readFileSync(seguro(base,a)),{flag:'wx'});
  }
  for(const s of perfil.skills){
    const origem=path.join(base,'.agents/skills',s);
    if(!fs.existsSync(origem))continue;
    for(const f of listar(origem)){const destino=seguro(workspace,`.agents/skills/${s}/${f}`);fs.mkdirSync(path.dirname(destino),{recursive:true});fs.writeFileSync(destino,fs.readFileSync(seguro(origem,f)),{flag:'wx'});}
  }
  const vinculoArquivo=path.join(dir,'vinculo.json');
  const vinculo={runId,tarefa:contrato.id,papel,modelo,esforco,workspace,escrita:[...contrato.escrita],auditoria:path.join(dir,'auditoria.jsonl'),permissao:path.join(dir,'permitir-inferencia'),maxInvocacoes};
  const node=nodeLocal(),hook=seguro(raiz,'ferramentas/agentes/agy_produto_hook.mjs');
  const cmd=evento=>[node,hook,vinculoArquivo,evento].map(s=>`"${s}"`).join(' ');
  const unico=evento=>[{type:'command',command:cmd(evento),timeout:10}];
  const comMatcher=evento=>[{matcher:'*',hooks:[{type:'command',command:cmd(evento),timeout:10}]}];
  const agente=`pactum-${papel}`;
  const ferramentas=[...ferramentasDoPerfil(contrato.escrita.length>0),...ferramentasExtras];
  fs.mkdirSync(path.join(workspace,'.agents/agents',agente),{recursive:true});
  fs.writeFileSync(path.join(workspace,'.agents/hooks.json'),serializar({'pactum-guarda':{SessionStart:unico('SessionStart'),PreInvocation:unico('PreInvocation'),PreToolUse:comMatcher('PreToolUse'),PostToolUse:comMatcher('PostToolUse'),Stop:unico('Stop')}}));
  fs.writeFileSync(path.join(workspace,'.agents/agents',agente,'agent.md'),`---\nname: ${agente}\ndescription: Papel ${papel} da arquitetura Pactum, restrito ao contrato ${contrato.id} neste workspace descartável.\ntools:\n${ferramentas.map(f=>'  - '+f).join('\n')}\nmainAgent: true\nsubagent: false\ncommandExecutionPolicy: "off"\n---\nVocê é o papel ${papel} da Pactum. Trabalhe em PT-BR e somente neste workspace. Siga AGENTS.md e o contrato recebido. Não há terminal, rede, MCP nem delegação; não tente contornar negativas. ${contrato.escrita.length?'Edite apenas os arquivos exatos listados no contrato.':'Somente leitura: não edite arquivos.'} Termine respondendo no formato JSON exigido.\n`);
  fs.writeFileSync(path.join(workspace,'AGENTS.md'),`# Workspace descartável Pactum — ${contrato.id}\n\nPapel: ${papel}. Modelo: ${modelo}. Esforço: ${esforco}.\n\n- Escrita permitida (arquivos exatos): ${contrato.escrita.length?contrato.escrita.join(', '):'nenhuma; somente leitura'}.\n- Anexos de evidência, quando houver, ficam em .pactum/anexos/.\n- Sem terminal, rede, MCP, subagentes ou arquivos fora deste workspace. Negativas da guarda são finais.\n- Dinheiro em centavos inteiros, volume em m³ inteiros; ausência não é zero. Disponibilidade vem antes da versão; o instante é o evento do cenário. Domínio sem React.\n- Não invente insumos ausentes. Cite arquivo e trecho como evidência.\n`);
  const settings={trustedWorkspaces:[workspace],agentMode:'accept-edits',allowNonWorkspaceAccess:false,useG1Credits:false,enableTerminalSandbox:true,permissions:{allow:[],ask:[],deny:['command(*)','read_url(*)','execute_url(*)','download_url(*)','mcp(*)','unsandboxed(*)']}};
  const settingsArquivo=path.join(dir,'settings.json'),esquemaArquivo=path.join(dir,'esquema.json');
  fs.writeFileSync(settingsArquivo,serializar(settings));fs.writeFileSync(esquemaArquivo,serializar(esquemas[tipoSaida]));
  fs.writeFileSync(vinculoArquivo,serializar(vinculo));
  validarContextoIsolado(workspace);
  const args=['--new-project','--agent',agente,'--model',modelo,'--effort',esforco,'--input-format','stream-json','--output-format','stream-json','--disable-slash-commands','--sandbox','--mode','accept-edits','--settings',settingsArquivo,'--json-schema',esquemaArquivo,'--log-file',path.join(dir,'agy.log')];
  return {dir,workspace,vinculo,vinculoArquivo,args,ferramentas,base};
}

export async function inicializarGit(prep){
  const g=await rodar('git',['init','--quiet',prep.workspace]);
  if(g.codigo!==0)throw new Error('Git descartável do workspace não inicializou');
  return capturar(prep.workspace);
}

// O agy 1.5.20 não devolveu structured_output em stream-json e pode repetir o texto final
// (com ou sem cercas de código). Aceita o primeiro objeto JSON balanceado que tenha as chaves
// obrigatórias do esquema; texto livre sem esse objeto não é saída válida.
const temChaves=(o,esquema)=>o&&typeof o==='object'&&!Array.isArray(o)&&esquema.required.every(k=>Object.hasOwn(o,k));
export function extrairJson(texto,esquema){
  for(let inicio=texto.indexOf('{');inicio>=0;inicio=texto.indexOf('{',inicio+1)){
    let nivel=0,emString=false,escape=false;
    for(let i=inicio;i<texto.length;i++){
      const c=texto[i];
      if(emString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')emString=false;continue;}
      if(c==='"')emString=true;else if(c==='{')nivel++;else if(c==='}'&&--nivel===0){
        try{const o=JSON.parse(texto.slice(inicio,i+1));if(temChaves(o,esquema))return o;}catch{}
        break;
      }
    }
  }
  return null;
}
function eventos(stdout){return stdout.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch{return {event:'nao_json'};}});}
function auditoria(v){return fs.existsSync(v.auditoria)?fs.readFileSync(v.auditoria,'utf8').trim().split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch{return {evento:'linha_invalida'};}}):[];}

export async function rodarAgy(prep,prompt,{timeoutMs,tipoSaida,exigirAlteracao}){
  const v=prep.vinculo;
  const antesWorkspace=await inicializarGit(prep);
  const raizAntes=capturar(raiz),baseAntes=prep.base===raiz?raizAntes:capturar(prep.base);
  const escritaAntes=Object.fromEntries(v.escrita.map(f=>[f,baseAntes.arquivos[f]??null]));
  fs.writeFileSync(v.permissao,'lease de uma execução',{flag:'wx'});
  let p;
  try{p=await rodar(binarioLocal('agy'),prep.args,{cwd:prep.workspace,input:JSON.stringify({event:'user',message:{content:prompt}})+'\n',env:ambienteBroker(),timeout:timeoutMs,limite:64_000_000});}
  finally{fs.rmSync(v.permissao,{force:true});}
  const es=eventos(p.stdout),init=es.find(e=>e.event==='init')?.init??null,r=es.findLast(e=>e.event==='result')?.result??null;
  const log=auditoria(v);
  const depoisWorkspace=capturar(prep.workspace);
  const diff=diferencas(antesWorkspace,depoisWorkspace);
  const foraDoContrato=diff.filter(e=>!v.escrita.includes(e.path)||(e.depois&&e.depois.tipo!=='arquivo')||(e.antes&&e.antes.tipo!=='arquivo'));
  const raizIntacta=capturar(raiz).hash===raizAntes.hash;
  const baseIntacta=prep.base===raiz?raizIntacta:capturar(prep.base).hash===baseAntes.hash;
  const modelosHooks=[...new Set(log.map(e=>e.modelo).filter(Boolean))];
  const modeloOk=(!init?.model||init.model===v.modelo)&&modelosHooks.length>0&&modelosHooks.every(m=>m===v.modelo);
  let saida=r?.structured_output??null;
  if(!saida&&typeof r?.response==='string')saida=extrairJson(r.response,esquemas[tipoSaida]);
  else if(saida&&!temChaves(saida,esquemas[tipoSaida]))saida=null;
  const motivos=[];
  if(p.timeout)motivos.push('timeout');
  if(p.erro)motivos.push(`erro do processo: ${sanitizar(p.erro)}`);
  if(p.codigo!==0)motivos.push(`código ${p.codigo}`);
  if(r?.status!=='SUCCESS')motivos.push(`status externo ${r?.status??'ausente'}`);
  if(foraDoContrato.length)motivos.push(`diff fora do contrato: ${foraDoContrato.map(e=>e.path).join(', ')}`);
  if(!raizIntacta)motivos.push('raiz real alterada durante a execução');
  if(!baseIntacta)motivos.push('origem da cópia alterada durante a execução');
  if(!modeloOk)motivos.push(`modelo não comprovado: init=${init?.model??'ausente'} hooks=${modelosHooks.join('|')||'ausente'}`);
  if(log.some(e=>e.evento==='hook_rejeitado'))motivos.push('hook rejeitou payload/vínculo');
  if(!saida)motivos.push('saída estruturada ausente');
  if(exigirAlteracao&&!diff.length)motivos.push('nenhum arquivo do contrato foi alterado');
  if(!exigirAlteracao&&diff.length)motivos.push('papel somente leitura alterou arquivos');
  return {p,es,init,r,log,diff,antesWorkspace,depoisWorkspace,escritaAntes,raizIntacta,baseIntacta,modelosHooks,saida,motivos,tipoSaida};
}

export async function publicarResultado(prep,exec,meta){
  const v=prep.vinculo,out=seguro(raiz,`orquestracao/execucoes/${v.runId}`);
  fs.mkdirSync(out,{recursive:true});
  let patch=null;
  if(exec.diff.length&&!exec.motivos.some(m=>m.startsWith('diff fora')))patch=await gerarPatch(prep,exec,out);
  const negadas=exec.log.filter(e=>e.evento==='tool_negada').map(e=>({ferramenta:e.ferramenta,caminho:e.caminho,motivo:e.motivo}));
  const resultado={runId:v.runId,origem:'adapter',executor:'agy',tarefa:v.tarefa,papel:v.papel,status:exec.motivos.length?'rejeitado':'concluido',motivos:exec.motivos,
    modeloPedido:v.modelo,modeloNoInit:exec.init?.model??null,modelosNosHooks:exec.modelosHooks,esforcoPedido:v.esforco,esforcoObservado:'nao_exposto_pela_CLI',
    codigo:exec.p.codigo,timeout:exec.p.timeout,statusExterno:exec.r?.status??null,erroExterno:exec.r?.error?sanitizar(String(exec.r.error)).slice(0,800):null,uso:exec.r?.usage??null,turnos:exec.r?.num_turns??null,duracaoMs:exec.p.duracaoMs,
    ferramentasOferecidas:prep.ferramentas,ferramentasNoInit:exec.init?.tools??null,ferramentasPermitidas:exec.log.filter(e=>e.evento==='tool_permitida').length,ferramentasNegadas:negadas,invocacoes:exec.log.filter(e=>e.evento==='hook_PreInvocation').length,
    diff:exec.diff.map(e=>({path:e.path,tipo:e.tipo,antes:e.antes?.sha256??null,depois:e.depois?.sha256??null})),escritaAntes:exec.escritaAntes,raizIntacta:exec.raizIntacta,baseIntacta:exec.baseIntacta,
    candidatoPatch:patch?{arquivo:`orquestracao/execucoes/${v.runId}/candidato.patch`,sha256:patch}:null,saida:exec.saida,tipoSaida:exec.tipoSaida,
    stderr:sanitizar(exec.p.stderr).slice(-2000),credenciaisCopiadas:false,aplicadoAutomaticamente:false,...meta};
  gravar(path.join(out,'resultado.json'),serializar(resultado));
  if(typeof exec.r?.response==='string')gravar(path.join(out,'resposta.md'),sanitizar(exec.r.response)+'\n');
  fs.appendFileSync(seguro(raiz,'orquestracao/log.jsonl'),JSON.stringify({origem:'adapter',runId:v.runId,tarefa:v.tarefa,papel:v.papel,executor:'agy',status:resultado.status,modeloPedido:v.modelo,esforcoPedido:v.esforco,uso:resultado.uso?.total_tokens??null})+'\n');
  return resultado;
}

async function gerarPatch(prep,exec,out){
  const tmp=path.join(prep.dir,'patch');fs.mkdirSync(path.join(tmp,'a'),{recursive:true});fs.mkdirSync(path.join(tmp,'b'),{recursive:true});
  for(const e of exec.diff){
    const origem=path.join(prep.base,...e.path.split('/'));
    if(e.antes){const d=path.join(tmp,'a',...e.path.split('/'));fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(origem,d);}
    if(e.depois){const d=path.join(tmp,'b',...e.path.split('/'));fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(prep.workspace,...e.path.split('/')),d);}
  }
  const g=await rodar('git',['-c','core.autocrlf=false','diff','--no-index','--no-prefix','--binary','--no-ext-diff','a','b'],{cwd:tmp});
  if(![0,1].includes(g.codigo))throw new Error('Falha gerando patch candidato');
  fs.writeFileSync(path.join(out,'candidato.patch'),g.stdout);
  return sha256(g.stdout);
}
