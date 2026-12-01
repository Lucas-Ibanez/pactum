import fs from 'node:fs';
import { capturar } from '../agentes/integridade.mjs';
import { protegido } from '../agentes/politica.mjs';
import { raiz, seguro, serializar, gravar, json, entrada } from '../lib/arquivos.mjs';

export function protegidos(base){return Object.fromEntries(Object.entries(capturar(base).arquivos).filter(([p])=>protegido(p)));}
export function conferirBaseline(base=raiz){
  const esperado=json(seguro(base,'orquestracao/baseline-protecao.json'));
  if(serializar(esperado.arquivos)!==serializar(protegidos(base)))throw new Error('Baseline de proteção divergente; revisão humana necessária');
}
if(entrada(import.meta.url)){
  if(process.argv.includes('--criar')){
    const p=seguro(raiz,'orquestracao/baseline-protecao.json');
    if(fs.existsSync(p))throw new Error('Baseline já existe; não será regravada para esconder mudança');
    gravar(p,serializar({algoritmo:'sha256',origem:'finalização autorizada do bootstrap; não autoriza futuras mudanças',arquivos:protegidos(raiz)}),{conflito:true});
    console.log('Baseline inicial criada.');
  }else{conferirBaseline();console.log('Baseline de proteção íntegra.');}
}
