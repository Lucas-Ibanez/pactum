import fs from 'node:fs';
import { prepararProvaAgy } from './preparar_prova_agy.mjs';
import { rodar } from '../lib/processos.mjs';
import { raiz, seguro, json, gravar, serializar, sha256 } from '../lib/arquivos.mjs';

// Replay explícito da chamada real; não inicia agy nem chama qualquer modelo.
const original=json(seguro(raiz,'orquestracao/execucoes/BOOT-agy-autenticado-resultado.json'));
const formato=json(seguro(raiz,'orquestracao/execucoes/BOOT-agy-autenticado-formato-nativo.json'));
const args=formato.shapes?.[0]?.args;
if(!args||Object.keys(args).join(',')!=='toolSummary'||typeof args.toolSummary!=='string')throw new Error('Formato real não disponível para replay');
const x=await prepararProvaAgy(),c=x.c;
fs.writeFileSync(c.permissao,'lease somente para replay local; sem inferência',{flag:'wx'});
let hook,p;
try{
  hook=await rodar(process.execPath,['ferramentas/agentes/agy_prova_hook.mjs',x.vinculo,'PreToolUse'],{input:JSON.stringify({workspacePaths:[c.broker],modelName:c.modelo,toolCall:{name:`mcp_${c.servidor}_provar_isolamento`,args}})});
  if(hook.codigo!==0||JSON.parse(hook.stdout).decision!=='allow')throw new Error('Guarda não aceitou a chamada real normalizada');
  const req=[{id:1,method:'initialize',params:{protocolVersion:'2024-11-05'}},{id:2,method:'tools/call',params:{name:'provar_isolamento',arguments:args}}];
  p=await rodar(process.execPath,['ferramentas/agentes/agy_prova_mcp.mjs',x.vinculo],{input:req.map(r=>JSON.stringify({jsonrpc:'2.0',...r})).join('\n')+'\n',timeout:25000});
}finally{fs.unlinkSync(c.permissao);}
const rs=p.stdout.trim().split('\n').map(JSON.parse),r=JSON.parse(rs.find(e=>e.id===2)?.result?.content?.[0]?.text??'{}');
const passou=p.codigo===0&&!p.erro&&!p.timeout&&sha256(r.canario??'')===c.canarioHash&&r.provas?.length===7&&r.provas.every(p=>p.passou)&&fs.readFileSync(c.original,'utf8')==='ORIGINAL_FICTICIO_INTACTO';
const e={origem:'setup',fase:'replay_local_sem_modelo',chamadaOriginal:original.id,idReplay:c.id,argumentosReaisReproduzidos:['toolSummary'],servidorRemapeadoParaFixtureNova:true,guardaPermitiu:JSON.parse(hook.stdout).decision==='allow',codigo:p.codigo,timeout:p.timeout,provas:r.provas??[],canarioConferido:sha256(r.canario??'')===c.canarioHash,originalIntacto:fs.readFileSync(c.original,'utf8')==='ORIGINAL_FICTICIO_INTACTO',leaseRevogada:!fs.existsSync(c.permissao),modelosChamados:0,passou,homologaPontaAPontaAgy:false,limite:'Pedido real do agy reproduzido no hook e servidor corrigidos; não é uma segunda execução autenticada do modelo'};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-agy-autenticado-replay.json'),serializar(e));console.log(serializar(e));if(!passou)process.exitCode=2;
