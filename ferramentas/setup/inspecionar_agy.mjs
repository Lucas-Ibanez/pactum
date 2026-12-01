import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json, sha256, gravar, serializar } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
const downloads=json(seguro(raiz,'orquestracao/execucoes/BOOT-desbloqueio-downloads.json'));
const binario=seguro(raiz,downloads.agy.binario);
if(sha256(fs.readFileSync(binario))!==downloads.agy.sha256)throw new Error('agy alterado desde a conferência oficial');
const home=seguro(raiz,'.cache/agy-diagnostico');fs.mkdirSync(home,{recursive:true});
const env=Object.fromEntries(['SystemRoot','WINDIR','PATH','PATHEXT','COMSPEC','TEMP','TMP'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
Object.assign(env,{USERPROFILE:home,HOME:home,LOCALAPPDATA:path.join(home,'local'),APPDATA:path.join(home,'roaming')});
const resultados=[];
for(const args of [['--version'],['--help']]){
  const r=await rodar(binario,args,{cwd:home,env,timeout:15000});
  const observado={args,...r,stdout:r.stdout.replaceAll(raiz,'<repo>'),stderr:r.stderr.replaceAll(raiz,'<repo>')};
  resultados.push(observado);console.log(observado.stdout,observado.stderr);
}
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-desbloqueio-agy.json'),serializar({credenciaisPessoaisLidas:false,loginIniciado:false,chamadasModelo:0,resultados}));
process.exitCode=resultados.some(r=>r.codigo!==0)?1:0;
