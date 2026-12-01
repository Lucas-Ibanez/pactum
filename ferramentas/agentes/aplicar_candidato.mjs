// Aplica o patch candidato de uma execução agy concluída na árvore de trabalho atual
// (o orquestrador usa uma branch de tarefa; integração em main é do Lucas).
//   node ferramentas/agentes/aplicar_candidato.mjs --run <runId>
// Recusa se o patch mudou ou se algum arquivo do contrato mudou desde a execução.
import fs from 'node:fs';
import { raiz, seguro, json, sha256, entrada } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { protegido } from './politica.mjs';

export async function aplicarCandidato(runId,base=raiz){
  if(!/^[A-Za-z0-9-]+$/.test(runId??''))throw new Error('runId inválido');
  const r=json(seguro(base,`orquestracao/execucoes/${runId}/resultado.json`));
  if(r.status!=='concluido'||!r.candidatoPatch)throw new Error('Execução sem candidato concluído');
  const patch=seguro(base,r.candidatoPatch.arquivo);
  if(sha256(fs.readFileSync(patch,'utf8'))!==r.candidatoPatch.sha256)throw new Error('Patch alterado depois da execução');
  for(const [arquivo,antes] of Object.entries(r.escritaAntes)){
    if(protegido(arquivo))throw new Error(`Arquivo protegido no candidato: ${arquivo}`);
    const p=seguro(base,arquivo),existe=fs.existsSync(p);
    if(!antes&&existe)throw new Error(`Baseline mudou: ${arquivo} passou a existir`);
    if(antes&&(!existe||sha256(fs.readFileSync(p))!==antes.sha256))throw new Error(`Baseline mudou: ${arquivo}`);
  }
  for(const e of r.diff)if(!Object.hasOwn(r.escritaAntes,e.path))throw new Error(`Diff fora do contrato: ${e.path}`);
  const check=await rodar('git',['apply','--check','--whitespace=nowarn',patch],{cwd:base});
  if(check.codigo!==0)throw new Error(`git apply --check falhou: ${check.stderr.slice(0,500)}`);
  const ap=await rodar('git',['apply','--whitespace=nowarn',patch],{cwd:base});
  if(ap.codigo!==0)throw new Error(`git apply falhou: ${ap.stderr.slice(0,500)}`);
  for(const e of r.diff){const p=seguro(base,e.path);const atual=fs.existsSync(p)?sha256(fs.readFileSync(p)):null;if(atual!==e.depois)throw new Error(`Resultado aplicado diverge do candidato: ${e.path}`);}
  return {runId,aplicados:r.diff.map(e=>e.path)};
}
if(entrada(import.meta.url)){
  const i=process.argv.indexOf('--run');
  try{console.log(JSON.stringify(await aplicarCandidato(process.argv[i+1])));}catch(e){console.error(JSON.stringify({status:'rejeitado',erro:e.message}));process.exitCode=2;}
}
