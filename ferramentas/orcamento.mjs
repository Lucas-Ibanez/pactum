import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { raiz, seguro, json, serializar, gravar, entrada } from './lib/arquivos.mjs';

export function medir(base=raiz){
  const manifest=json(seguro(base,'dist/.vite/manifest.json'));
  const visitados=new Set();const chunks=[];
  const visitar=chave=>{
    if(visitados.has(chave))return;visitados.add(chave);
    const item=manifest[chave];if(!item)throw new Error(`Import estático ausente do manifesto: ${chave}`);
    if(item.file.endsWith('.js')){const b=fs.readFileSync(seguro(base,`dist/${item.file}`));chunks.push({arquivo:item.file,bytes:b.length,gzip:gzipSync(b,{level:9}).length});}
    for(const i of item.imports??[])visitar(i);
  };
  const entradas=Object.entries(manifest).filter(([,v])=>v.isEntry).map(([k])=>k);
  if(!entradas.length)throw new Error('Build sem entrada JS');
  for(const e of entradas)visitar(e);
  const gzip=chunks.reduce((s,c)=>s+c.gzip,0);
  const resultado={metodo:'soma gzip nível 9 de cada chunk inicial e fecho transitivo de imports estáticos, deduplicado; dynamicImports excluídos; KB decimal',entradas,chunks,gzip,alerta:gzip>200000,falha:gzip>300000};
  gravar(seguro(base,'orquestracao/execucoes/BOOT-orcamento.json'),serializar(resultado));
  if(resultado.falha)throw new Error(`JS inicial ${gzip} bytes gzip excede 300 KB`);
  console.log(`JS inicial: ${gzip} bytes gzip${resultado.alerta?' — alerta acima de 200 KB':''}`);
  return resultado;
}
if(entrada(import.meta.url))medir();
