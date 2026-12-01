import { spawn } from 'node:child_process';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { raiz } from './arquivos.mjs';

// Só runner determinístico usa este mapa; nunca receber binário/args do modelo.
export const comandos = {
  dados:[process.execPath,['ferramentas/compilar_dados.ts']],
  tokens:[process.execPath,['ferramentas/gerar_tokens.ts']],
  integridade:[process.execPath,['ferramentas/insumos.mjs','--verificar']],
  marca:[process.execPath,['ferramentas/gerar_tokens.ts','--verificar']],
  skills:[process.execPath,['ferramentas/agentes/sincronizar_skills.mjs','--verificar']],
  agentes:[process.execPath,['ferramentas/agentes/verificar.mjs']],
  guardas:[process.execPath,['--test','testes/guardas.node.test.mjs','testes/executores.node.test.mjs','testes/integridade.node.test.mjs','testes/ferramentas-locais.node.test.mjs']],
  typecheck:[process.execPath,['node_modules/typescript/bin/tsc','--noEmit']],
  lint:[process.execPath,['node_modules/oxlint/bin/oxlint','src','ferramentas','testes','e2e']],
  test:[process.execPath,['node_modules/vitest/vitest.mjs','run']],
  varredura:[process.execPath,['ferramentas/varredura.ts']],
  vite:[process.execPath,['node_modules/vite/bin/vite.js','build']],
  orcamento:[process.execPath,['ferramentas/orcamento.mjs']],
  e2e:[process.execPath,['node_modules/@playwright/test/cli.js','test']]
};
const helperWindows=fileURLToPath(new URL('./processo_windows.ps1',import.meta.url));
const powershellWindows=path.join(process.env.SystemRoot??'C:\\Windows','System32/WindowsPowerShell/v1.0/powershell.exe');
let compilacaoWindows;
function prepararWindows(){
  // Assembly novo por processo Node; hash retido só na memória do wrapper.
  // Não carrega DLL pré-existente nem modifica ferramentas globais.
  compilacaoWindows??=new Promise((resolve,reject)=>{
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pactum-job-'));
    const assembly=path.join(dir,'controlador.dll');
    const filho=spawn(powershellWindows,['-NoLogo','-NoProfile','-NonInteractive','-File',helperWindows,'-Compilar','-Destino',assembly],{shell:false,windowsHide:true,stdio:['ignore','ignore','pipe']});
    let stderr='';const timer=setTimeout(()=>{filho.kill();reject(new Error('Compilação do controlador Windows expirou; alvo não iniciado'));},15000);
    filho.stderr.on('data',b=>{stderr=(stderr+b).slice(0,4000);});
    filho.on('error',e=>{clearTimeout(timer);reject(new Error(`Controlador Windows indisponível: ${e.code}`));});
    filho.on('close',codigo=>{clearTimeout(timer);if(codigo!==0||!fs.existsSync(assembly)){reject(new Error(`Compilação do controlador Windows falhou (${codigo}): ${stderr}`));return;}resolve({assembly,sha256:crypto.createHash('sha256').update(fs.readFileSync(assembly)).digest('hex')});});
  });
  return compilacaoWindows;
}
export async function rodar(cmd,args,{cwd=raiz,timeout=120000,input,env=process.env,limite=4_000_000}={}) {
  if(typeof cmd!=='string'||!cmd||!Array.isArray(args)||args.some(a=>typeof a!=='string'||a.includes('\0'))||!Number.isInteger(timeout)||timeout<1||!Number.isInteger(limite)||limite<1)throw new Error('Contrato de processo inválido');
  const inicio=performance.now();let controle;
  if(process.platform==='win32')try{controle=await prepararWindows();}catch(e){return {codigo:null,sinal:null,stdout:'',stderr:'',erro:e.message,timeout:false,controleArvore:'indisponivel',duracaoMs:Math.round(performance.now()-inicio)};}
  return new Promise(resolve=>{
    let stdout='',stderr='',erro=null,expirou=false;
    const windows=process.platform==='win32',marcador=`PACTUM_JOB_${crypto.randomUUID()}`;
    const pedido=Buffer.from(JSON.stringify({cmd,args,cwd,marcador,...controle})).toString('base64');
    const programa=windows?powershellWindows:cmd;
    const argumentos=windows?['-NoLogo','-NoProfile','-NonInteractive','-File',helperWindows,'-Requisicao',pedido]:args;
    const child=spawn(programa,argumentos,{cwd,shell:false,windowsHide:true,env,detached:!windows,stdio:['pipe','pipe','pipe']});
    child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
    let pronto=!windows,cabecalho='';
    let encerrando=false;
    function encerrar(){
      if(encerrando||!child.pid)return;
      encerrando=true;
      // Windows: fechar o único dono do handle fecha o Job e mata todos os membros.
      // POSIX: grupo próprio do runner; sandbox de produto continua exigência separada.
      try{if(windows){if(!child.kill())erro??='Controlador do Job não pôde ser encerrado';}else process.kill(-child.pid,'SIGKILL');}catch(e){if(e.code!=='ESRCH')erro??=`Encerramento indisponível: ${e.code}`;}
    }
    let timer=setTimeout(()=>{erro=windows?'Job Object não ficou pronto no prazo':'Inicialização do processo expirou';expirou=true;encerrar();},windows?15000:timeout);
    function iniciar(){clearTimeout(timer);timer=setTimeout(()=>{expirou=true;encerrar();},timeout);}
    if(!windows)iniciar();
    const receber=b=>{stdout=(stdout+b).slice(0,limite+1);if(stdout.length>limite){erro='Saída excedeu limite';encerrar();}};
    child.stdout?.on('data',b=>{
      if(pronto){receber(b);return;}
      cabecalho+=b.toString('utf8');const fim=cabecalho.indexOf('\n');
      if(fim<0){if(cabecalho.length>200){erro='Protocolo do Job inválido';encerrar();}return;}
      if(cabecalho.slice(0,fim).trim()!==marcador){erro='Job Object não confirmado antes do processo';encerrar();return;}
      pronto=true;iniciar();receber(cabecalho.slice(fim+1));cabecalho='';
    });
    child.stderr?.on('data',b=>{stderr=(stderr+b).slice(0,limite+1); if(stderr.length>limite){erro='Saída excedeu limite';encerrar();}});
    child.on('error',e=>{erro=e.code??e.message;});
    child.on('close',(codigo,sinal)=>{clearTimeout(timer);if(windows&&!pronto)erro??='Job Object indisponível; processo alvo não foi liberado';resolve({codigo,sinal,stdout,stderr,erro,timeout:expirou,controleArvore:windows?'Windows Job Object':'grupo POSIX',duracaoMs:Math.round(performance.now()-inicio)});});
    child.stdin?.on('error',()=>{});
    child.stdin?.end(input);
  });
}
export async function comandoFixo(nome,options={}) {
  if (!Object.hasOwn(comandos,nome)) throw new Error(`Comando não autorizado: ${nome}`);
  const [cmd,args]=comandos[nome];
  return rodar(cmd,args,options);
}
export const relativo = p => p.split(path.sep).join('/');
