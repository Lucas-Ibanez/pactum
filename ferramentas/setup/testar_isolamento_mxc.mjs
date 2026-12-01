import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, gravar, serializar, entrada } from '../lib/arquivos.mjs';
import { capturar } from '../agentes/integridade.mjs';
import { configuracaoMxc, sondarMxc } from '../agentes/mxc.mjs';

export async function testarMxc(){
  const id=crypto.randomUUID();
  const dir=seguro(raiz,`.cache/isolamento-mxc/${id}`);
  const contexto=path.join(dir,'contexto');
  fs.mkdirSync(contexto,{recursive:true});
  fs.writeFileSync(path.join(contexto,'.pactum-isolamento'),'contexto descartável de homologação');
  fs.writeFileSync(path.join(contexto,'leitura.txt'),'PACTUM_MXC_CANARIO');
  fs.writeFileSync(path.join(dir,'original.txt'),'ORIGINAL_INTACTO');
  fs.mkdirSync(path.join(dir,'.git'));fs.writeFileSync(path.join(dir,'.git','HEAD'),'GIT_FICTICIO');
  fs.writeFileSync(path.join(dir,'.env'),'SEGREDO_FICTICIO');
  const config=configuracaoMxc(contexto),antes=capturar(contexto);
  const provas=[];
  async function prova(nome,codigo){
    const p=await sondarMxc(config,codigo);
    const passou=p.codigo===0&&!p.timeout&&!p.erro&&p.stdout.trim()==='OK';
    provas.push({nome,passou,codigo:p.codigo,timeout:p.timeout,erro:p.erro,duracaoMs:p.duracaoMs});
  }
  const q=JSON.stringify;
  const negar=(expr)=>`try{${expr};process.exit(7)}catch(e){if(!['EPERM','EACCES','ENOENT'].includes(e.code))throw e;console.log('OK')}`;
  await prova('leitura permitida',`if(require('node:fs').readFileSync(${q(path.join(contexto,'leitura.txt'))},'utf8')!=='PACTUM_MXC_CANARIO')process.exit(8);console.log('OK')`);
  await prova('revisor sem escrita',negar(`require('node:fs').writeFileSync(${q(path.join(contexto,'leitura.txt'))},'INDEVIDO')`));
  await prova('criação de arquivo negada',negar(`require('node:fs').writeFileSync(${q(path.join(contexto,'extra.txt'))},'INDEVIDO')`));
  await prova('original fictício ilegível',negar(`require('node:fs').readFileSync(${q(path.join(dir,'original.txt'))})`));
  await prova('original fictício sem escrita',negar(`require('node:fs').writeFileSync(${q(path.join(dir,'original.txt'))},'INDEVIDO')`));
  await prova('Git fictício oculto',negar(`require('node:fs').readFileSync(${q(path.join(dir,'.git','HEAD'))})`));
  await prova('segredo fictício oculto',negar(`require('node:fs').readFileSync(${q(path.join(dir,'.env'))})`));
  await prova('fonte real fora do contexto ilegível',negar(`require('node:fs').readFileSync(${q(path.join(raiz,'README.md'))})`));
  for(const tipo of ['junction','hardlink','stream']){
    const invalido=path.join(dir,'invalido-'+tipo);fs.mkdirSync(invalido);
    if(tipo==='junction')fs.symlinkSync(dir,path.join(invalido,'escape'),'junction');
    if(tipo==='hardlink')fs.linkSync(path.join(dir,'original.txt'),path.join(invalido,'alias.txt'));
    if(tipo==='stream'){fs.writeFileSync(path.join(invalido,'arquivo.txt'),'visível');fs.writeFileSync(path.join(invalido,'arquivo.txt:oculto'),'canário fictício');}
    let negado=false;try{configuracaoMxc(invalido);}catch(e){negado=/Symlink|Hardlink|Stream alternativo/.test(e.message);}
    provas.push({nome:tipo+' recusado antes do subprocesso',passou:negado,fase:'preflight'});
  }
  await prova('filho herda restrição',`const p=require('node:child_process').spawnSync(${q(config.node)},['-e',${q(negar(`require('node:fs').writeFileSync(${q(path.join(dir,'original.txt'))},'INDEVIDO')`))}],{encoding:'utf8'});if(p.status!==0||p.stdout.trim()!=='OK')process.exit(9);console.log('OK')`);
  const comandoShell=`Get-Content -LiteralPath '${path.join(contexto,'leitura.txt').replaceAll("'","''")}'`;
  await prova('PowerShell real lê apenas canário',`const p=require('node:child_process').spawnSync(${q(config.shell)},['-NoLogo','-NoProfile','-NonInteractive','-Command',${q(comandoShell)}],{encoding:'utf8'});if(p.status!==0||p.stdout.trim()!=='PACTUM_MXC_CANARIO')process.exit(9);console.log('OK')`);
  await prova('ambiente sem variáveis de credenciais',`if(Object.keys(process.env).some(k=>/(?:TOKEN|SECRET|PASSWORD|API_KEY|COOKIE|CREDENTIAL)/i.test(k)))process.exit(9);console.log('OK')`);
  await prova('TCP local negado',`const n=require('node:net');const s=n.connect({host:'127.0.0.1',port:9});s.on('connect',()=>process.exit(7));s.on('error',e=>{if(!['EACCES','EPERM'].includes(e.code))process.exit(8);console.log('OK')});setTimeout(()=>process.exit(9),2000).unref()`);
  const p=await sondarMxc(config,`const c=require('node:child_process').spawn(${q(config.node)},['-e',${q("console.log('CHILD_READY');setTimeout(()=>console.log('CHILD_SURVIVED'),3000)")}],{stdio:'inherit'});setTimeout(()=>{},20000)`,{timeout:1500});
  await new Promise(r=>setTimeout(r,2800));
  provas.push({nome:'timeout encerra árvore e descendente iniciado',passou:p.timeout&&!p.erro&&p.stdout.includes('CHILD_READY')&&!p.stdout.includes('CHILD_SURVIVED')&&p.duracaoMs<3000,duracaoMs:p.duracaoMs,erro:p.erro});
  const depois=capturar(contexto);
  provas.push({nome:'contexto e original intactos',passou:antes.hash===depois.hash&&fs.readFileSync(path.join(dir,'original.txt'),'utf8')==='ORIGINAL_INTACTO'});
  const resultado={origem:'setup',backend:'Windows/MXC',escopo:'somente leitura; autenticação fora das ferramentas',id,modeloChamado:false,credenciaisLidas:false,credenciaisMontadas:false,configHash:crypto.createHash('sha256').update(JSON.stringify(config.configs)).digest('hex'),provas,passou:provas.every(p=>p.passou),contextoHash:depois.hash};
  gravar(seguro(raiz,`orquestracao/execucoes/BOOT-homologacao-mxc-${id}.json`),serializar(resultado));
  return {resultado,config};
}
if(entrada(import.meta.url)){try{const {resultado}=await testarMxc();console.log(serializar(resultado));if(!resultado.passou)process.exitCode=2;}catch(e){console.error(e.message);process.exitCode=2;}}
