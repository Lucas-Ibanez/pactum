import fs from 'node:fs';
import { capturar } from '../agentes/integridade.mjs';
import { protegido } from '../agentes/politica.mjs';
import { raiz, seguro, serializar, gravar, json, sha256, entrada } from '../lib/arquivos.mjs';

export function protegidos(base){return Object.fromEntries(Object.entries(capturar(base).arquivos).filter(([p])=>protegido(p)));}
export function conferirBaseline(base=raiz){
  const esperado=json(seguro(base,'orquestracao/baseline-protecao.json'));
  if(serializar(esperado.arquivos)!==serializar(protegidos(base)))throw new Error('Baseline de proteção divergente; revisão humana necessária');
}
/** Regrava a baseline depois de uma mudança autorizada, sempre com evidência das alterações
 * (caminho, antes e depois). `permitidos`, quando dado, recusa qualquer alteração protegida
 * fora do escopo esperado, sem gravar nada. Nunca esconde divergência: tudo fica na evidência. */
export function regravarBaseline(base,{decisao,etapa,autorizacao,evidencia,permitidos=null}){
  if(!decisao||!etapa||!autorizacao||!evidencia)throw new Error('Regravação da baseline exige decisão, etapa, autorização e evidência');
  const p=seguro(base,'orquestracao/baseline-protecao.json');
  const anteriorBytes=fs.readFileSync(p),anterior=JSON.parse(anteriorBytes);
  const atuais=protegidos(base);
  const caminhos=[...new Set([...Object.keys(anterior.arquivos),...Object.keys(atuais)])].sort();
  const alteracoes=caminhos.filter(k=>serializar(anterior.arquivos[k]??null)!==serializar(atuais[k]??null)).map(k=>({path:k,antes:anterior.arquivos[k]??null,depois:atuais[k]??null}));
  if(permitidos){const fora=alteracoes.filter(a=>!permitidos(a.path));if(fora.length)throw new Error(`Alteração protegida fora do escopo: ${fora.map(a=>a.path).join(', ')}`);}
  const bytes=serializar({algoritmo:'sha256',origem:`${decisao} (${etapa}) autorizado pelo Lucas no chat VS Code; revisão em ${evidencia}`,arquivos:atuais});
  gravar(seguro(base,evidencia),serializar({origem:'setup',decisao,etapa,autorizacao,antes:sha256(anteriorBytes),alteracoes,depois:sha256(Buffer.from(bytes,'utf8'))}),{conflito:true});
  fs.writeFileSync(p,bytes);
  return {alteracoes,evidencia};
}
if(entrada(import.meta.url)){
  if(process.argv.includes('--criar')){
    const p=seguro(raiz,'orquestracao/baseline-protecao.json');
    if(fs.existsSync(p))throw new Error('Baseline já existe; não será regravada para esconder mudança');
    gravar(p,serializar({algoritmo:'sha256',origem:'finalização autorizada do bootstrap; não autoriza futuras mudanças',arquivos:protegidos(raiz)}),{conflito:true});
    console.log('Baseline inicial criada.');
  }else{conferirBaseline();console.log('Baseline de proteção íntegra.');}
}
