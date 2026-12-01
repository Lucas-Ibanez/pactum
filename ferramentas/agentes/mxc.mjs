import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { validarContextoIsolado } from './contexto_isolado.mjs';

// Backend nativo em homologação. Não emite capacidade de produto.
export function configuracaoMxc(contexto){
  if(process.platform!=='win32')throw new Error('MXC exige Windows');
  const absoluto=path.resolve(contexto);
  const rel=path.relative(raiz,absoluto).split(path.sep).join('/');
  if(!rel.startsWith('.cache/isolamento-mxc/'))throw new Error('Contexto MXC fora da área exclusiva');
  seguro(raiz,rel);
  if(!fs.statSync(absoluto).isDirectory())throw new Error('Contexto MXC ausente');
  validarContextoIsolado(absoluto);
  const m=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).node;
  const node=seguro(raiz,m.binario);
  if(sha256(fs.readFileSync(node))!==m.sha256)throw new Error('Node Windows com hash divergente');
  const shell=json(seguro(raiz,'orquestracao/proveniencia/shell-mxc.json'));
  if(!/^C:\/Program Files\/WindowsApps\/OpenAI\.CodexPrimaryRuntime\.[^/]+\/dependencies\/native\/powershell\/pwsh\.exe$/.test(shell.binario)||sha256(fs.readFileSync(shell.binario))!==shell.sha256)throw new Error('Shell MXC não confere com runtime fixado');
  if(!/^C:\/Program Files\/WindowsApps\/OpenAI\.Codex_[^/]+\/app\/resources\/codex\.exe$/.test(shell.codex)||sha256(fs.readFileSync(shell.codex))!==shell.sha256Codex)throw new Error('Codex MXC não confere com runtime fixado');
  const mapa={':minimal':'read',[absoluto]:'read',[path.dirname(node)]:'read',[path.dirname(shell.binario)]:'read'};
  const toml='{ '+Object.entries(mapa).map(([k,v])=>JSON.stringify(k)+' = '+JSON.stringify(v)).join(', ')+' }';
  const configs=['windows.sandbox="mxc"','permissions.pactum-homologacao.filesystem='+toml,'permissions.pactum-homologacao.network.enabled=false'];
  return Object.freeze({contexto:absoluto,node,codex:shell.codex,shell:shell.binario,configs:Object.freeze(configs)});
}

export async function sondarMxc(config,codigo,{timeout=10000}={}){
  // Código recebido apenas do runner determinístico de provas, nunca do modelo.
  const atual=configuracaoMxc(config.contexto);
  if(JSON.stringify(atual)!==JSON.stringify(config))throw new Error('Configuração MXC divergente');
  const resultado=await rodar(config.codex,['sandbox','-P','pactum-homologacao',...config.configs.flatMap(c=>['-c',c]),'-C',config.contexto,'--',config.node,'-e',codigo],{cwd:config.contexto,timeout,env:ambienteBroker()});
  validarContextoIsolado(config.contexto);
  return resultado;
}

export function ambienteBroker(){
  return Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(?:SystemRoot|SystemDrive|windir|COMSPEC|PATHEXT|PATH|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|TEMP|TMP|CODEX_HOME)$/i.test(k)));
}

export function argumentosSmokeCodexMxc(config){
  return ['exec','--ignore-user-config','--ephemeral','--json','--color','never',
    '--skip-git-repo-check','--model','gpt-6.1-sol',
    ...[...config.configs,'default_permissions="pactum-homologacao"','approval_policy="never"',
      'model_reasoning_effort="high"','model_provider="openai"','web_search="disabled"',
      'shell_environment_policy.inherit="none"','agents.enabled=false','allow_login_shell=false','features.shell_snapshot=false',
      'plugins._default.enabled=false','apps._default.enabled=false','features.apps=false','project_doc_max_bytes=0',
      'project_root_markers=[".pactum-isolamento"]'].flatMap(c=>['-c',c]),'--cd',config.contexto,'-'];
}
