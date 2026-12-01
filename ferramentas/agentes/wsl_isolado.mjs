import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { raiz, seguro, json, sha256 } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { capturar, validarDiff } from './integridade.mjs';
import { validarContextoIsolado } from './contexto_isolado.mjs';

const distro='kali-linux';
export async function caminhoWsl(p){
  const r=await rodar('wsl.exe',['-d',distro,'--exec','/usr/bin/wslpath','-a','-u',p],{timeout:15000});
  if(r.codigo!==0||r.timeout||!r.stdout.trim().startsWith('/'))throw new Error('Conversão WSL indisponível');
  return r.stdout.trim();
}
export async function executarNoWsl({contexto,escrita=[],argv,stdin='',timeoutMs=5000}){
  const limite=seguro(raiz,'.cache/isolamento-wsl')+path.sep;
  const absoluto=path.resolve(contexto);
  if(!absoluto.startsWith(limite)||!fs.statSync(absoluto).isDirectory())throw new Error('Cópia de execução fora da área exclusiva');
  const rel=path.relative(raiz,absoluto).split(path.sep).join('/');seguro(raiz,rel);
  validarContextoIsolado(absoluto);
  if(!Array.isArray(argv)||!argv.length||!['/runtime/bin/node','/bin/sh'].includes(argv[0])||argv.some(v=>typeof v!=='string'||v.includes('\0')))throw new Error('Executável offline não autorizado');
  if(!Number.isInteger(timeoutMs)||timeoutMs<20||timeoutMs>30000)throw new Error('Timeout fora do limite');
  for(const p of escrita){const f=seguro(absoluto,p);if(!fs.statSync(f).isFile())throw new Error('Escrita só em arquivo exato materializado');}
  const antes=capturar(absoluto);
  const contextoLinux=await caminhoWsl(absoluto);
  const nodeLinux=json(seguro(raiz,'orquestracao/proveniencia/ferramentas-locais.json')).nodeLinux;
  if(!nodeLinux?.sha256Binario)throw new Error('Node Linux local não conferido');
  const binario=seguro(raiz,nodeLinux.binario);
  if(sha256(fs.readFileSync(binario))!==nodeLinux.sha256Binario)throw new Error('Node Linux com hash divergente');
  const runtime=await caminhoWsl(seguro(raiz,nodeLinux.raiz));
  const node=await caminhoWsl(binario);
  const runner=await caminhoWsl(seguro(raiz,'ferramentas/agentes/wsl_runner.mjs'));
  const request={contexto:contextoLinux,runtime,escrita,argv,stdin,timeoutMs};
  const p=await rodar('wsl.exe',['-d',distro,'--exec',node,runner],{input:JSON.stringify(request),timeout:timeoutMs+15000});
  if(p.erro||p.timeout)throw new Error(`Runner WSL indisponível: ${p.erro??'timeout externo'}`);
  let resultado;try{resultado=JSON.parse(p.stdout);}catch{throw new Error('Runner WSL sem resultado estruturado');}
  validarContextoIsolado(absoluto);
  const depois=capturar(absoluto);
  const diff=validarDiff(antes,depois,escrita);
  return {id:`BOOT-wsl-${crypto.randomUUID()}`,backend:'WSL2/Bubblewrap',distribuicao:distro,...resultado,antes:antes.hash,depois:depois.hash,diff,duracaoMs:p.duracaoMs};
}
