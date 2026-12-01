// Política preventiva dos papéis Gemini (agy). Decide cada ferramenta ANTES da execução,
// a partir do vínculo da execução. Qualquer dúvida nega. Funções puras, testadas offline.
import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json } from '../lib/arquivos.mjs';

// Nomes documentados pela Antigravity; read_file foi o nome observado no runtime 1.5.20.
export const ferramentasLeitura=Object.freeze(['view_file','read_file','list_dir','find_by_name','grep_search']);
export const ferramentasEscrita=Object.freeze(['write_to_file','replace_file_content','multi_replace_file_content','write_file','edit_file']);
const buscasSemCaminho=['list_dir','find_by_name','grep_search'];
const chavesCaminho=['AbsolutePath','TargetFile','DirectoryPath','SearchDirectory','SearchPath','Path','path','FilePath','file_path','target_file','absolute_path'];
export const ferramentasDoPerfil=escreve=>escreve?['view_file','list_dir','find_by_name','grep_search','write_to_file','replace_file_content','multi_replace_file_content']:['view_file','list_dir','find_by_name','grep_search'];

export function lerVinculo(arquivo,base=raiz){
  const rel=path.relative(base,path.resolve(arquivo)).split(path.sep).join('/');
  const m=/^\.cache\/agy-execucoes\/([A-Za-z0-9-]+)\/vinculo\.json$/.exec(rel);
  if(!m)throw new Error('Vínculo fora da área de execuções agy');
  const v=json(seguro(base,rel)),dir=path.dirname(path.resolve(arquivo));
  if(v.runId!==m[1])throw new Error('Identidade do vínculo diverge da pasta');
  const esperados={workspace:path.join(dir,'workspace'),auditoria:path.join(dir,'auditoria.jsonl'),permissao:path.join(dir,'permitir-inferencia')};
  for(const [k,valor] of Object.entries(esperados))if(v[k]!==valor)throw new Error(`Vínculo com ${k} fora do lugar fixo`);
  if(typeof v.modelo!=='string'||!v.modelo||!Array.isArray(v.escrita)||v.escrita.some(e=>typeof e!=='string'||!e||e.endsWith('/'))||!Number.isInteger(v.maxInvocacoes)||v.maxInvocacoes<1)throw new Error('Vínculo incompleto');
  return v;
}
export function registrar(v,evento){try{fs.appendFileSync(v.auditoria,JSON.stringify({instante:new Date().toISOString(),...evento})+'\n');}catch{/* auditoria indisponível não libera nada */}}

export function caminhoDaFerramenta(args){
  if(args==null)return null;
  if(typeof args!=='object'||Array.isArray(args))throw new Error('Argumentos inválidos');
  const valores=chavesCaminho.filter(k=>Object.hasOwn(args,k)).map(k=>args[k]);
  if(valores.some(v=>typeof v!=='string'||!v||v.includes('\0')))throw new Error('Caminho inválido');
  if(new Set(valores).size>1)throw new Error('Mais de um caminho na mesma ferramenta');
  return valores[0]??null;
}
export function relativoAoWorkspace(workspace,valor){
  const alvo=path.resolve(workspace,valor);
  const rel=path.relative(workspace,alvo);
  if(rel==='')return '';
  if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw new Error('Caminho fora do workspace');
  const normal=rel.split(path.sep).join('/');
  if(normal.split('/').some(p=>p===''||p==='.'||p==='..'||p.includes(':')))throw new Error('Caminho ambíguo');
  return normal;
}
function existeAliasNoCaminho(workspace,rel){
  // Nega se qualquer componente existente for symlink/junction: o alvo real poderia sair do workspace.
  let atual=workspace;
  for(const parte of rel?rel.split('/'):[]){
    atual=path.join(atual,parte);
    if(!fs.existsSync(atual))break;
    const s=fs.lstatSync(atual);
    if(s.isSymbolicLink()||(s.isFile()&&s.nlink!==1))return true;
  }
  return false;
}
export function decidirFerramenta(v,toolCall){
  const negar=motivo=>({permitido:false,motivo});
  const nome=toolCall?.name;
  if(typeof nome!=='string'||!nome)return negar('Ferramenta sem nome');
  const leitura=ferramentasLeitura.includes(nome),escrita=ferramentasEscrita.includes(nome);
  if(!leitura&&!escrita)return negar(`Ferramenta fora da política Pactum: ${nome}`);
  let valor;try{valor=caminhoDaFerramenta(toolCall.args??{});}catch(e){return negar(e.message);}
  if(valor==null){
    if(leitura&&buscasSemCaminho.includes(nome))return {permitido:true,motivo:'Busca na raiz do workspace',caminho:''};
    return negar('Caminho ausente');
  }
  let rel;try{rel=relativoAoWorkspace(v.workspace,valor);}catch(e){return negar(e.message);}
  if(rel==='.git'||rel.startsWith('.git/'))return negar('Administração Git fora do contrato');
  if(existeAliasNoCaminho(v.workspace,rel))return negar('Alias no caminho');
  if(escrita){
    if(!v.escrita.includes(rel))return negar(`Escrita fora do contrato: ${rel||'.'}`);
    return {permitido:true,motivo:'Arquivo exato do contrato',caminho:rel};
  }
  return {permitido:true,motivo:'Leitura dentro do workspace',caminho:rel};
}
export function conferirSessao(v,payload){
  const normal=p=>path.resolve(p).toLowerCase();
  if(!Array.isArray(payload?.workspacePaths)||payload.workspacePaths.length!==1||normal(payload.workspacePaths[0])!==normal(v.workspace))throw new Error('Workspace diferente do vínculo');
  if(payload.modelName!==v.modelo)throw new Error(`Modelo diferente do contrato: ${payload.modelName}`);
}
