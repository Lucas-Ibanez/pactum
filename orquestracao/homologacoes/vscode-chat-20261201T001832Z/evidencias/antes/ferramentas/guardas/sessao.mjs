// Estado de identidade do host; não emite capacidade de produto ou sandbox.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';
import { matriz } from '../agentes/politica.mjs';

const validadeMs=5000;
function arquivo(base,id){
  if(typeof id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))throw new Error('Sessão nativa sem UUID válido');
  return seguro(base,`.cache/guardas-claude/${id}.json`);
}
function regular(p){if(fs.existsSync(p)){const s=fs.lstatSync(p);if(!s.isFile()||s.isSymbolicLink()||s.nlink!==1)throw new Error('Estado de sessão com alias/tipo indevido');}}
function digest(base){return sha256(fs.readFileSync(seguro(base,'orquestracao/baseline-protecao.json')));}
function contexto(p,base,papel=p.agent_type){
  if(typeof p.cwd!=='string'||path.resolve(p.cwd)!==path.resolve(base))throw new Error('Sessão fora da raiz controlada');
  const spec=matriz[papel];
  if(!spec||spec.executor!=='claude'||p.agent_id)throw new Error('Identidade nativa não autorizada');
  if(p.permission_mode && !['default','plan','dontAsk'].includes(p.permission_mode))throw new Error('Modo de permissão não autorizado');
  if(['CLAUDE_CODE_EFFORT_LEVEL','CLAUDE_CODE_SUBAGENT_EFFORT','ANTHROPIC_MODEL','ANTHROPIC_DEFAULT_OPUS_MODEL','ANTHROPIC_DEFAULT_SONNET_MODEL'].some(n=>Object.hasOwn(process.env,n)))throw new Error('Override de modelo/esforço presente; valores não lidos');
  return spec;
}
function transacao(base,id,acao){
  const p=arquivo(base,id),dir=path.dirname(p);fs.mkdirSync(dir,{recursive:true});
  const trava=seguro(base,`.cache/guardas-claude/${id}.lock`);
  // Contenção ou lock abandonado falham fechados. Nenhum lock antigo é removido.
  fs.mkdirSync(trava);
  let sucesso=false;
  try{regular(p);const r=acao(p);sucesso=true;return r;}finally{if(sucesso)fs.rmdirSync(trava);}
}
function auditar(p,v){const f=p.replace(/\.json$/,'.eventos.jsonl');regular(f);fs.appendFileSync(f,JSON.stringify(v)+'\n');}
function salvar(p,v){
  const antes=fs.existsSync(p)?json(p):null;
  if(antes?.estado!==v.estado)auditar(p,{tipo:'estado_local_hook',session:v.session,estado:v.estado,papel:v.papel??null,modelo:v.modelo??null,modeloDeclarado:v.modeloDeclarado??null,esforco:v.esforco??null,motivo:v.motivo??null});
  fs.writeFileSync(p,JSON.stringify(v)+'\n',{flag:fs.existsSync(p)?'w':'wx'});return v;
}
export function iniciarSessao(p,base=raiz){
  return transacao(base,p.session_id,f=>{
    const revogar=motivo=>salvar(f,{estado:'revogada',motivo,session:p.session_id});
    try{
      if(p.hook_event_name!=='SessionStart'||!['startup','resume','clear','compact','fork'].includes(p.source))throw new Error('Início nativo inválido');
      const spec=contexto(p,base);
      if(p.model!==undefined && p.model!==spec.modeloPrincipal.idCli)throw new Error('Modelo declarado divergente');
      return salvar(f,{estado:'pendente_telemetria',session:p.session_id,papel:p.agent_type,epoch:crypto.randomUUID(),baseline:digest(base),modeloDeclarado:p.model??null});
    }catch(e){revogar(e.message);throw e;}
  });
}
export function observarStatus(p,base=raiz,agora=Date.now()){
  // A UI pode atualizar antes do início. Sem registro não há autorização;
  // também não se cria um lock órfão que impeça o SessionStart subsequente.
  const f=arquivo(base,p.session_id);regular(f);if(!fs.existsSync(f))throw new Error('Aguardando SessionStart');
  return transacao(base,p.session_id,f=>{
    const s=json(f);
    try{
      if(!['pendente_telemetria','validada'].includes(s.estado))throw new Error('Sessão não iniciada ou revogada');
      const spec=contexto(p,base,p.agent?.name);
      if(s.session!==p.session_id||s.papel!==p.agent?.name||s.baseline!==digest(base))throw new Error('Telemetria de outra sessão/papel/baseline');
      if(p.workspace?.project_dir && path.resolve(p.workspace.project_dir)!==path.resolve(base))throw new Error('Projeto de telemetria divergente');
      if(p.workspace?.added_dirs?.length)throw new Error('Diretórios adicionais não autorizados');
      if(p.version!=='2.1.326'||p.model?.id!==spec.modeloPrincipal.idCli||p.effort?.level!==spec.esforco||p.fast_mode===true)throw new Error('Versão/modelo/esforço/fast mode nativo divergente ou ausente');
      return salvar(f,{...s,estado:'validada',modelo:p.model.id,esforco:p.effort.level,observadaEm:agora});
    }catch(e){salvar(f,{...s,estado:'revogada',motivo:e.message});throw e;}
  });
}
export function exigirSessao(p,base=raiz,{ferramenta=false,agora=Date.now()}={}){
  if(fs.existsSync(seguro(base,`.cache/guardas-claude/${p.session_id}.lock`)))throw new Error('Identidade em atualização; ação bloqueada');
  const spec=contexto(p,base),f=arquivo(base,p.session_id);regular(f);const s=json(f);
  if(s.estado!=='validada'||s.session!==p.session_id||s.papel!==p.agent_type||s.baseline!==digest(base)||s.modelo!==spec.modeloPrincipal.idCli||s.esforco!==spec.esforco)throw new Error('Identidade/modelo/esforço nativos não comprovados');
  if(!Number.isSafeInteger(s.observadaEm)||agora<s.observadaEm||agora-s.observadaEm>validadeMs)throw new Error('Telemetria nativa vencida; aguarde atualização da status line');
  if((ferramenta||p.effort!==undefined)&&p.effort?.level!==spec.esforco)throw new Error('Esforço do evento divergente ou ausente');
  return s;
}
export function revogarSessao(p,base=raiz){
  return transacao(base,p.session_id,f=>salvar(f,{estado:'revogada',session:p.session_id,motivo:'Troca de modelo ou fim da sessão; reinicie pela entrada controlada'}));
}
export function registrarDecisao(p,decisao,base=raiz){
  if(!['allow','deny'].includes(decisao)||typeof p.tool_name!=='string'||!/^[\w-]{1,150}$/.test(p.tool_name))return;
  transacao(base,p.session_id,f=>auditar(f,{tipo:'decisao_local_hook',session:p.session_id,evento:p.hook_event_name,ferramenta:p.tool_name,decisao}));
}
