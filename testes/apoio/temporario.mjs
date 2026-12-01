import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro } from '../../ferramentas/lib/arquivos.mjs';

// Pastas temporárias de teste são removidas ao fim do processo, para o .cache não acumular
// sobras a cada portão. Falha de remoção (arquivo ainda aberto no Windows) não derruba o teste.
const criadas=new Set();
process.once('exit',()=>{for(const d of criadas){try{fs.rmSync(d,{recursive:true,force:true});}catch{}}});

export function temporario(prefixo){
  if(!prefixo.startsWith('.cache/'))throw new Error('Fixture fora do cache de testes');
  const destino=seguro(raiz,prefixo);
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  const dir=fs.mkdtempSync(destino);
  criadas.add(dir);
  return dir;
}
