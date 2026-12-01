/** Pai confiável Node: monta o sandbox, limita recursos e encerra apenas seu grupo de processos. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
let texto='';for await(const b of process.stdin)texto+=b;
try{
  const request=JSON.parse(texto);
  const context=fs.realpathSync(request.contexto);
  if(!fs.statSync(context).isDirectory()||fs.lstatSync(request.contexto).isSymbolicLink())throw new Error('Contexto não é diretório real');
  function conferir(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name),s=fs.lstatSync(p);if(s.isSymbolicLink())throw new Error('Symlink no contexto');if(s.isDirectory())conferir(p);else if(!s.isFile()||s.nlink!==1)throw new Error('Hardlink/arquivo especial no contexto');}}
  conferir(context);
  const runtime=fs.realpathSync(request.runtime);
  const args=['--core=0','--nofile=128','--fsize=33554432','--cpu=30','--',
    '/usr/bin/bwrap','--unshare-all','--unshare-user','--disable-userns','--assert-userns-disabled',
    '--die-with-parent','--new-session','--cap-drop','ALL','--clearenv','--ro-bind','/usr','/usr',
    '--symlink','usr/bin','/bin','--symlink','usr/lib','/lib','--symlink','usr/lib64','/lib64',
    '--proc','/proc','--dev','/dev','--tmpfs','/tmp','--dir','/tmp/casa',
    '--setenv','HOME','/tmp/casa','--setenv','PATH','/runtime/bin:/usr/bin:/bin','--setenv','LANG','C.UTF-8',
    '--ro-bind',runtime,'/runtime','--ro-bind',context,'/trabalho'];
  for(const rel of request.escrita){
    if(!rel||rel.startsWith('/')||rel.includes('\\')||rel.split('/').some(p=>!p||p==='.'||p==='..'))throw new Error('Arquivo de escrita inválido');
    const source=fs.realpathSync(path.join(context,rel));
    if(!source.startsWith(context+'/')||!fs.statSync(source).isFile())throw new Error('Escrita fora do contexto materializado');
    args.push('--bind',source,`/trabalho/${rel}`);
  }
  args.push('--chdir','/trabalho','--',...request.argv);
  const resultado=await new Promise(resolve=>{
    let stdout='',stderr='',timeout=false,erro=null;
    const child=spawn('/usr/bin/prlimit',args,{stdio:['pipe','pipe','pipe'],detached:true,env:{PATH:'/usr/bin:/bin'}});
    const matar=()=>{if(child.pid){try{process.kill(-child.pid,'SIGKILL');}catch(e){if(e.code!=='ESRCH')erro=e.code;}}};
    const timer=setTimeout(()=>{timeout=true;matar();},request.timeoutMs);
    child.stdout.on('data',b=>{stdout+=b;if(stdout.length>4_000_000){erro='Saída excede limite';matar();}});
    child.stderr.on('data',b=>{stderr+=b;if(stderr.length>4_000_000){erro='Saída excede limite';matar();}});
    child.stdin.on('error',()=>{});child.stdin.end(request.stdin??'');
    child.on('error',e=>{erro=e.code??e.message;});
    child.on('close',(codigo,sinal)=>{clearTimeout(timer);resolve({codigo,sinal,timeout,stdout,stderr,erro});});
  });
  console.log(JSON.stringify(resultado));
}catch(e){console.log(JSON.stringify({codigo:null,timeout:false,stdout:'',stderr:e.message}));process.exitCode=2;}
