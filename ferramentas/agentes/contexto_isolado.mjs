import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { segredo } from './politica.mjs';

// Inspeciona metadados antes de capturar/ler qualquer conteúdo da cópia.
// Um bind de arquivo não separa o inode de hardlinks externos.
export function validarContextoIsolado(base){
  const root=fs.lstatSync(base);
  if(root.isSymbolicLink()||!root.isDirectory())throw new Error('Contexto isolado precisa ser diretório real');
  const arquivos=[];
  function visitar(dir,prefixo=''){
    for(const e of fs.readdirSync(dir,{withFileTypes:true})){
      const rel=prefixo+e.name,p=path.join(dir,e.name),s=fs.lstatSync(p);
      if(s.isSymbolicLink())throw new Error('Symlink/junction recusado no contexto isolado');
      if(segredo(rel))throw new Error('Nome reservado/segredo recusado no contexto isolado');
      if(s.isDirectory())visitar(p,rel+'/');
      else{
        if(!s.isFile())throw new Error('Arquivo especial recusado no contexto isolado');
        if(s.nlink!==1)throw new Error('Hardlink recusado no contexto isolado');
        arquivos.push(p);
      }
    }
  }
  visitar(base);
  if(process.platform==='win32'&&arquivos.length){
    // Só nomes/metadados de streams: nunca ler seu conteúdo. Comando fixo;
    // caminhos via stdin JSON, sem interpolação em código PowerShell.
    const script="$ErrorActionPreference='Stop'; try { $files=ConvertFrom-Json -InputObject ([Console]::In.ReadToEnd()); $extra=0; $total=0; foreach($f in $files){ if($f -isnot [string]){ exit 4 }; $total++; foreach($s in @(Get-Item -LiteralPath $f -Stream * -ErrorAction Stop)){ if($s.Stream -ne ':$DATA'){ $extra++ } } }; @{extra=$extra;total=$total} | ConvertTo-Json -Compress } catch { exit 3 }";
    const systemRoot=process.env.SystemRoot??'C:\\Windows';
    const r=spawnSync(path.join(systemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoLogo','-NoProfile','-NonInteractive','-Command',script],{input:JSON.stringify(arquivos),encoding:'utf8',windowsHide:true,timeout:10000,maxBuffer:65536,env:{SystemRoot:systemRoot,PATH:path.join(systemRoot,'System32')}});
    if(r.error||r.status!==0)throw new Error('Validação de streams NTFS indisponível; contexto bloqueado');
    let meta;try{meta=JSON.parse(r.stdout);}catch{throw new Error('Metadados de streams inválidos; contexto bloqueado');}
    if(meta.total!==arquivos.length||!Number.isInteger(meta.extra))throw new Error('Conferência de streams incompleta');
    if(meta.extra!==0)throw new Error('Stream alternativo NTFS recusado no contexto isolado');
  }
  return {arquivos:arquivos.length,aliases:false,streamsAlternativos:false};
}
