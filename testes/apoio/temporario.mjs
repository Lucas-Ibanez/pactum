import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro } from '../../ferramentas/lib/arquivos.mjs';

export function temporario(prefixo){
  if(!prefixo.startsWith('.cache/'))throw new Error('Fixture fora do cache de testes');
  const destino=seguro(raiz,prefixo);
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  return fs.mkdtempSync(destino);
}
