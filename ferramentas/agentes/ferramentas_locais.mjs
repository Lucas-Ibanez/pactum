import fs from 'node:fs';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';

export function binarioLocal(executor,base=raiz){
  if(executor!=='agy')return executor;
  const manifesto=seguro(base,'orquestracao/proveniencia/ferramentas-locais.json');
  if(!fs.existsSync(manifesto))return 'agy';
  const m=json(manifesto);
  if(!m.agy?.binario?.startsWith('.cache/ferramentas/'))throw new Error('Binário agy fora do cache autorizado');
  const p=seguro(base,m.agy.binario);
  if(!fs.existsSync(p))throw new Error('agy local ausente; repetir aquisição oficial');
  if(sha256(fs.readFileSync(p))!==m.agy.sha256)throw new Error('Binário agy diverge do hash fixado');
  return p;
}
