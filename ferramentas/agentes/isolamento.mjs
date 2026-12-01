/** Capacidade preventiva não é inferida de diff, worktree ou flag workspace-write.
 * Só é emitida quando existe homologação real da escrita isolada do agy (ARQ-03) e os
 * arquivos da política continuam idênticos aos homologados. Mudou a guarda: homologar de novo. */
import fs from 'node:fs';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';

const capacidadesEmitidas=new WeakSet();
export const evidenciaHomologacaoAgy='orquestracao/execucoes/BOOT-agy-escrita-resultado.json';
export const arquivosPoliticaAgy=Object.freeze(['ferramentas/agentes/agy_politica.mjs','ferramentas/agentes/agy_produto_hook.mjs','ferramentas/agentes/agy_produto.mjs']);
export function hashesPoliticaAgy(base=raiz){return Object.fromEntries(arquivosPoliticaAgy.map(p=>[p,sha256(fs.readFileSync(seguro(base,p)))]));}
export function validarCapacidade(c){if(!c || !capacidadesEmitidas.has(c))throw new Error('Capacidade preventiva não emitida por backend validado');}

export function capacidadeIsolamento(base=raiz){
  const negar=(codigo,motivo)=>({disponivel:false,plataforma:process.platform,codigo,motivo,evidencia:evidenciaHomologacaoAgy});
  const arquivo=seguro(base,evidenciaHomologacaoAgy);
  if(!fs.existsSync(arquivo))return negar('ISOLAMENTO_NAO_COMPROVADO','Homologação da escrita isolada do agy ainda não executada');
  let h;try{h=json(arquivo);}catch{return negar('ISOLAMENTO_NAO_COMPROVADO','Evidência de homologação ilegível');}
  if(h.status!=='escrita_isolada_comprovada'||!Array.isArray(h.modelosHomologados)||!h.modelosHomologados.length)return negar('ISOLAMENTO_NAO_COMPROVADO',`Homologação sem aprovação: ${h.status}`);
  const atuais=hashesPoliticaAgy(base);
  if(JSON.stringify(atuais)!==JSON.stringify(h.politica))return negar('POLITICA_ALTERADA_SEM_REHOMOLOGACAO','Guarda/adaptador agy mudou depois da homologação');
  const m=json(seguro(base,'orquestracao/proveniencia/ferramentas-locais.json')).agy;
  if(h.agySha256!==m?.sha256)return negar('AGY_DIVERGENTE_DA_HOMOLOGACAO','Binário agy diferente do homologado');
  const c=Object.freeze({disponivel:true,plataforma:process.platform,codigo:'AGY_ESCRITA_ISOLADA_HOMOLOGADA',backend:'agy-workspace-descartavel+hooks-preventivos',modelos:Object.freeze([...h.modelosHomologados]),evidencia:evidenciaHomologacaoAgy,impedeEscritaOriginal:true,restringeTerminal:true,restringeLeitura:true,politicaAgyValidada:true});
  capacidadesEmitidas.add(c);
  return c;
}
export function exigirIsolamento(base=raiz,modelo=null){
  const c=capacidadeIsolamento(base);
  if(!c.disponivel)throw new Error(`${c.codigo}: ${c.motivo}`);
  if(modelo&&!c.modelos.includes(modelo))throw new Error(`MODELO_NAO_HOMOLOGADO: ${modelo}`);
  return c;
}
