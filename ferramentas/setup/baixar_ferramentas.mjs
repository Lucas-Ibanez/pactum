import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, gravar, serializar, sha256 } from '../lib/arquivos.mjs';

// Aquisição local de binários oficiais. Não executa instaladores, login ou altera PATH global.
const nodeVersao='26.13.1';
const base='.cache/ferramentas';
async function baixar(url,maximo=300_000_000){
  const u=new URL(url);
  if(u.protocol!=='https:'||!['nodejs.org','antigravity.google','antigravity-cli-auto-updater-974169037036.us-central1.run.app','storage.googleapis.com'].includes(u.hostname))throw new Error('Origem de download não autorizada');
  const resposta=await fetch(u,{signal:AbortSignal.timeout(60000)});
  if(!resposta.ok)throw new Error(`Download HTTP ${resposta.status}: ${u.hostname}${u.pathname}`);
  const b=Buffer.from(await resposta.arrayBuffer());
  if(b.length>maximo)throw new Error('Download excede o limite');
  return b;
}
const sumario={origem:'setup',escopo:'ferramentas locais; sem instalação global/login/modelo',node:{},agy:{}};
const nomeNode=`node-v${nodeVersao}-win-x64.zip`;
const checksums=await baixar(`https://nodejs.org/dist/v${nodeVersao}/SHASUMS256.txt`,10000);
const esperado=checksums.toString('utf8').split(/\r?\n/).find(l=>l.endsWith(`  ${nomeNode}`))?.split(/\s+/)[0];
if(!/^[0-9a-f]{64}$/.test(esperado??''))throw new Error('Checksum oficial Node não encontrado');
const zipPath=seguro(raiz,`${base}/${nomeNode}`);
const zip=fs.existsSync(zipPath)?fs.readFileSync(zipPath):await baixar(`https://nodejs.org/dist/v${nodeVersao}/${nomeNode}`);
if(sha256(zip)!==esperado)throw new Error('Checksum Node divergente');
gravar(seguro(raiz,`${base}/${nomeNode}`),zip,{conflito:true});
gravar(seguro(raiz,`${base}/node-SHASUMS256.txt`),checksums,{conflito:true});
sumario.node={versao:nodeVersao,arquivo:`${base}/${nomeNode}`,sha256:esperado,bytes:zip.length,fonte:`https://nodejs.org/dist/v${nodeVersao}/SHASUMS256.txt`};
console.log(`Node ${nodeVersao}: ZIP oficial íntegro, ${zip.length} bytes.`);
const instalador=await baixar('https://antigravity.google/cli/install.ps1',100000);
if(!instalador.toString('utf8').includes('https://antigravity-cli-auto-updater-974169037036.us-central1.run.app'))throw new Error('Origem agy difere do instalador inspecionado');
gravar(seguro(raiz,`${base}/agy-install-original.ps1`),instalador,{conflito:true});
const manifestoUrl='https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/windows_amd64.json';
const manifestoBytes=await baixar(manifestoUrl,100000);
const manifesto=JSON.parse(manifestoBytes.toString('utf8'));
if(!/^[\w.+-]+$/.test(manifesto.version)||!/^[a-f0-9]{128}$/i.test(manifesto.sha512))throw new Error('Manifesto agy inválido');
if(manifesto.version!=='1.5.20')throw new Error(`Release agy ${manifesto.version} exige revisão; este setup fixa 1.5.20`);
const destino=`${base}/agy-${manifesto.version}/agy.exe`;
const agy=fs.existsSync(seguro(raiz,destino))?fs.readFileSync(seguro(raiz,destino)):await baixar(manifesto.url);
const hash512=crypto.createHash('sha512').update(agy).digest('hex');
if(hash512!==manifesto.sha512.toLowerCase())throw new Error('Checksum oficial agy divergente');
gravar(seguro(raiz,destino),agy,{conflito:true});
gravar(seguro(raiz,`${base}/agy-manifesto-original.json`),manifestoBytes,{conflito:true});
sumario.agy={versao:manifesto.version,binario:destino,sha512:hash512,sha256:sha256(agy),bytes:agy.length,manifesto:manifestoUrl,sha256Instalador:sha256(instalador),instaladorExecutado:false};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-desbloqueio-downloads.json'),serializar(sumario));
fs.mkdirSync(path.join(raiz,base,'node'),{recursive:true});
console.log(`agy ${manifesto.version}: binário local íntegro, ${agy.length} bytes; instalador global não executado.`);
