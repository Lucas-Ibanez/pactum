import { spawnSync } from 'node:child_process';
import { gravar, raiz, seguro, serializar } from '../lib/arquivos.mjs';
const args=['-d','kali-linux','--exec','/usr/bin/bwrap',
  '--unshare-all','--unshare-user','--die-with-parent','--new-session','--disable-userns','--assert-userns-disabled',
  '--cap-drop','ALL','--clearenv','--ro-bind','/usr','/usr',
  '--symlink','usr/bin','/bin','--symlink','usr/lib','/lib','--symlink','usr/lib64','/lib64',
  '--proc','/proc','--dev','/dev','--tmpfs','/tmp','--setenv','PATH','/usr/bin:/bin',
  '--','/bin/sh','-c','id -u; /bin/ls -1 /'];
const r=spawnSync('wsl.exe',args,{encoding:'utf8',timeout:15000,windowsHide:true});
const resultado={comando:'WSL kali-linux + bwrap --unshare-all; shell de diagnóstico',codigo:r.status,erro:r.error?.code??null,stdout:r.stdout,stderr:r.stderr};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-desbloqueio-sonda-wsl.json'),serializar(resultado));
console.log(serializar(resultado));process.exitCode=r.status??1;
