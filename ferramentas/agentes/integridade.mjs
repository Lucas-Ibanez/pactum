import fs from 'node:fs';
import path from 'node:path';
import { sha256, serializar, seguro } from '../lib/arquivos.mjs';
import { segredo, protegido } from './politica.mjs';
import { rodar } from '../lib/processos.mjs';

const ignorar=new Set(['.git','node_modules','.cache','dist','coverage','test-results','playwright-report','.wrangler']);
export function capturar(base){
  const arquivos={};
  function visitar(dir,prefixo=''){
    for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){
      const rel=prefixo+e.name;
      if(ignorar.has(e.name)||rel==='orquestracao/log.jsonl'||rel.startsWith('orquestracao/execucoes/')||rel==='orquestracao/baseline-protecao.json')continue;
      const p=path.join(dir,e.name);
      if(e.isSymbolicLink()){arquivos[rel]={tipo:'symlink',alvo:fs.readlinkSync(p)};continue;}
      // Tamanho de diretório varia entre NTFS/Linux; não é conteúdo nem evidência.
      // Preserva a restrição sem abrir ou percorrer diretórios de autenticação.
      if(segredo(rel)){const s=fs.lstatSync(p);arquivos[rel]={tipo:'restrito',bytes:s.isDirectory()?0:s.size};continue;}
      if(e.isDirectory())visitar(p,rel+'/');
      else {
        const s=fs.lstatSync(p);
        if(!s.isFile()){arquivos[rel]={tipo:'especial',modo:s.mode};continue;}
        if(s.nlink!==1){arquivos[rel]={tipo:'hardlink',bytes:s.size,links:s.nlink};continue;}
        const b=fs.readFileSync(p);arquivos[rel]={tipo:'arquivo',bytes:b.length,sha256:sha256(b)};
      }
    }
  }
  visitar(base);
  return {hash:sha256(serializar(arquivos)),arquivos};
}
export async function baseline(base){
  const snap=capturar(base);
  if(Object.values(snap.arquivos).some(e=>e.tipo==='hardlink'||e.tipo==='especial'))throw new Error('Baseline contém alias/arquivo especial sem digest; execução bloqueada');
  const status=await rodar('git',['status','--porcelain=v1','-z','--untracked-files=all'],{cwd:base});
  const staged=await rodar('git',['diff','--cached','--raw','-z','--no-ext-diff'],{cwd:base});
  // Nomes/estágios e hashes; nunca captura diff de possíveis segredos.
  return {...snap,git:{statusCodigo:status.codigo,status:status.stdout,stagedCodigo:staged.codigo,staged:staged.stdout}};
}
export function diferencas(antes,depois){
  return [...new Set([...Object.keys(antes.arquivos),...Object.keys(depois.arquivos)])].sort().filter(p=>JSON.stringify(antes.arquivos[p])!==JSON.stringify(depois.arquivos[p])).map(p=>({path:p,tipo:!antes.arquivos[p]?'adicionado':!depois.arquivos[p]?'excluido':'alterado',antes:antes.arquivos[p],depois:depois.arquivos[p]}));
}
export function validarDiff(antes,depois,permitidos){
  const diff=diferencas(antes,depois);
  for(const e of diff)if(!permitidos.includes(e.path)||protegido(e.path)||(e.antes&&e.antes.tipo!=='arquivo')||(e.depois&&e.depois.tipo!=='arquivo'))throw new Error(`Tentativa inteira rejeitada por diff fora do escopo: ${e.path}`);
  return diff;
}
export function baselineIgual(base,anterior){
  const atual=capturar(base);
  if([...Object.values(anterior.arquivos),...Object.values(atual.arquivos)].some(e=>e.tipo==='hardlink'||e.tipo==='especial'))throw new Error('Baseline com alias/arquivo especial não pode certificar integração');
  if(atual.hash!==anterior.hash)throw new Error('Baseline original mudou; patch não pode ser integrado');
}
export function prepararCopia(origem,destino,leitura,escrita=[]){
  if(fs.existsSync(destino))throw new Error('Destino da cópia precisa ser exclusivo');
  fs.mkdirSync(destino,{recursive:true});
  const atual=capturar(origem);
  for(const [rel,meta] of Object.entries(atual.arquivos)){
    if(!leitura.some(p=>p.endsWith('/')?rel.startsWith(p):rel===p) && !escrita.includes(rel))continue;
    if(segredo(rel)||meta.tipo!=='arquivo')throw new Error(`Arquivo inseguro no contexto: ${rel}`);
    // Copiar somente bytes do stream principal; CopyFile no Windows pode
    // transportar streams NTFS que não pertencem ao contexto autorizado.
    const p=seguro(destino,rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,fs.readFileSync(seguro(origem,rel)),{flag:'wx'});
  }
  return capturar(destino);
}
export async function patchCandidato(antesDir,depoisDir,antes,depois,permitidos){
  validarDiff(antes,depois,permitidos);
  const resultado=await rodar('git',['diff','--no-index','--binary','--no-ext-diff','--',antesDir,depoisDir],{cwd:path.dirname(antesDir)});
  if(![0,1].includes(resultado.codigo))throw new Error('Falha gerando patch candidato');
  return resultado.stdout;
}
