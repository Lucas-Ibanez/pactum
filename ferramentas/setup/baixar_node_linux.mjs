import fs from 'node:fs';
import { raiz, seguro, sha256, json, gravar, serializar } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { caminhoWsl } from '../agentes/wsl_isolado.mjs';
const versao='26.13.1';
const nome=`node-v${versao}-linux-x64.tar.xz`;
const checksums=fs.readFileSync(seguro(raiz,'.cache/ferramentas/node-SHASUMS256.txt'),'utf8');
const esperado=checksums.split(/\r?\n/).find(l=>l.endsWith(`  ${nome}`))?.split(/\s+/)[0];
if(!/^[0-9a-f]{64}$/.test(esperado??''))throw new Error('SHA oficial Node Linux ausente');
const arquivo=`.cache/ferramentas/${nome}`;
let bytes;
if(fs.existsSync(seguro(raiz,arquivo)))bytes=fs.readFileSync(seguro(raiz,arquivo));
else {const r=await fetch(`https://nodejs.org/dist/v${versao}/${nome}`,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error(`HTTP ${r.status}`);bytes=Buffer.from(await r.arrayBuffer());}
if(sha256(bytes)!==esperado)throw new Error('SHA Node Linux divergente');
gravar(seguro(raiz,arquivo),bytes,{conflito:true});
const m=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json'));
m.nodeLinux={versao,arquivo,sha256Arquivo:esperado,raiz:`.cache/ferramentas/node-linux/node-v${versao}-linux-x64`,binario:`.cache/ferramentas/node-linux/node-v${versao}-linux-x64/bin/node`,fonte:`https://nodejs.org/dist/v${versao}/SHASUMS256.txt`};
fs.mkdirSync(seguro(raiz,'.cache/ferramentas/node-linux'),{recursive:true});
const arquivoLinux=await caminhoWsl(seguro(raiz,arquivo));
if(!fs.existsSync(seguro(raiz,m.nodeLinux.binario))){
  const lista=await rodar('wsl.exe',['-d','kali-linux','--exec','/usr/bin/tar','--list','--xz','--file',arquivoLinux]);
  const prefixo=`node-v${versao}-linux-x64/`;
  if(lista.codigo!==0||lista.stdout.trim().split('\n').some(p=>!p.startsWith(prefixo)||p.split('/').includes('..')))throw new Error('Inventário do tar Linux inválido');
  const destinoLinux=await caminhoWsl(seguro(raiz,'.cache/ferramentas/node-linux'));
  const r=await rodar('wsl.exe',['-d','kali-linux','--exec','/usr/bin/tar','--extract','--xz','--file',arquivoLinux,'--directory',destinoLinux]);
  if(r.codigo!==0)throw new Error('Extração do Node Linux falhou');
}
const shaBinario=sha256(fs.readFileSync(seguro(raiz,m.nodeLinux.binario)));
const anterior=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).nodeLinux;
if(anterior?.sha256Binario&&anterior.sha256Binario!==shaBinario)throw new Error('Binário Linux existente diverge da revisão aprovada');
m.nodeLinux.sha256Binario=shaBinario;
gravar(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json'),serializar(m));
console.log(`Node Linux ${versao}: ${bytes.length} bytes, SHA-256 oficial conferido; sem instalação no sistema.`);
