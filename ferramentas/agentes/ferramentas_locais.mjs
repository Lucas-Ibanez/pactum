import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';

// ARQ-04: o agy tem um updater embutido que troca o próprio executável (renomeia o atual para
// agy.exe.<ns>.old e grava a versão nova). Em 01/12/2026 isso aconteceu duas vezes, inclusive com
// AGY_CLI_DISABLE_AUTO_UPDATE definida. Por isso o binário fixado nunca é executado: cada chamada
// usa uma cópia descartável, conferida pelo hash e restaurada do fixado se o updater a tiver trocado.
export const pastaExecucaoAgy='.cache/ferramentas/agy-execucao';

function conferirFixado(base,m){
  if(!m.agy?.binario?.startsWith('.cache/ferramentas/'))throw new Error('Binário agy fora do cache autorizado');
  const p=seguro(base,m.agy.binario);
  if(!fs.existsSync(p))throw new Error('agy local ausente; repetir aquisição oficial');
  if(sha256(fs.readFileSync(p))!==m.agy.sha256){
    const antigos=fs.readdirSync(path.dirname(p)).filter(f=>/^agy(?:\.exe)?\.\d+\.old$/.test(f));
    throw new Error(antigos.length?`Binário agy diverge do hash fixado: autoatualização detectada (${antigos.join(', ')}); restaurar o binário fixado a partir do .old`:'Binário agy diverge do hash fixado');
  }
  return p;
}

export function binarioLocal(executor,base=raiz){
  if(executor!=='agy')return executor;
  const manifesto=seguro(base,'orquestracao/proveniencia/ferramentas-locais.json');
  if(!fs.existsSync(manifesto))return 'agy';
  const m=json(manifesto);
  const fixado=conferirFixado(base,m);
  const pasta=seguro(base,pastaExecucaoAgy),copia=path.join(pasta,path.basename(fixado));
  if(!fs.existsSync(copia)||sha256(fs.readFileSync(copia))!==m.agy.sha256){
    fs.mkdirSync(pasta,{recursive:true});
    // Sobras do updater na pasta descartável (a cópia antiga renomeada) são removidas.
    for(const f of fs.readdirSync(pasta))if(/^agy(?:\.exe)?\.\d+\.old$/.test(f))fs.rmSync(path.join(pasta,f),{force:true});
    fs.copyFileSync(fixado,copia);
    if(sha256(fs.readFileSync(copia))!==m.agy.sha256)throw new Error('Cópia de execução do agy diverge do hash fixado');
  }
  return copia;
}
