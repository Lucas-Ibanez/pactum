import fs from 'node:fs';
import crypto from 'node:crypto';
import { raiz, seguro, json, serializar, gravar, entrada } from '../lib/arquivos.mjs';
import { validarPerfil, validarContrato } from './politica.mjs';
import { baseline } from './integridade.mjs';
import { capacidadeIsolamento, exigirIsolamento } from './isolamento.mjs';
import { argumentosAgy } from './agy.mjs';
import { rodar } from '../lib/processos.mjs';
import { binarioLocal } from './ferramentas_locais.mjs';

export async function executar({papel,tarefa,dryRun=false},base=raiz){
  if(!/^[a-z][a-z-]+$/.test(papel??'')||!/^(?:T|BOOT)-[A-Za-z0-9-]+$/.test(tarefa??''))throw new Error('Papel/tarefa inválidos');
  const perfil=validarPerfil(json(seguro(base,`orquestracao/perfis/${papel}.json`)));
  if(perfil.executor!=='agy')throw new Error('Executor externo não permitido: somente Gemini via agy (decisão ARQ-01)');
  const contrato=validarContrato(json(seguro(base,`orquestracao/tarefas/${tarefa}.json`)),perfil);
  if(contrato.id!==tarefa)throw new Error('ID do contrato diverge do solicitado');
  const disponibilidade=await rodar(binarioLocal(perfil.executor),['--version'],{cwd:base,timeout:10000});
  const isolamento=capacidadeIsolamento();
  const registroSkills=json(seguro(base,'orquestracao/skills.json'));
  const pendentes=perfil.skills.filter(s=>!registroSkills.proprias.includes(s)&&!registroSkills.externasAtivas.includes(s));
  for(const s of perfil.skills.filter(s=>!pendentes.includes(s)))if(!fs.existsSync(seguro(base,`.agents/skills/${s}/SKILL.md`)))throw new Error(`Skill aprovada ausente: ${s}`);
  const args=argumentosAgy(perfil,'Leia o contrato fornecido; devolva relatório por critério.');
  const relatorio={runId:`${tarefa}-${crypto.randomUUID()}`,origem:'adapter',papel,tarefa,modo:dryRun?'dry-run':'real',status:'validado_offline',modeloPedido:perfil.modeloPrincipal.idCli,modeloObservado:'nao_comprovado',esforcoPedido:perfil.esforco,esforcoObservado:'nao_comprovado',cli:{disponivel:disponibilidade.codigo===0,versao:disponibilidade.stdout.trim(),erro:disponibilidade.erro},skillsPendentes:pendentes,prontoParaModelo:false,contratoAutorizado:contrato.estado==='autorizada'&&contrato.aprovacaoPlano?.responsavel==='Lucas'&&Boolean(contrato.aprovacaoPlano?.referencia),isolamento,args};
  if(dryRun)return relatorio;
  const snap=await baseline(base);
  relatorio.candidato=snap.hash;
  relatorio.baseline={hash:snap.hash,git:snap.git};
  const bloqueios=[];
  if(!relatorio.contratoAutorizado)bloqueios.push('Contrato/plano sem autorização registrada do Lucas');
  if(!relatorio.cli.disponivel)bloqueios.push('CLI indisponível');
  if(pendentes.length)bloqueios.push(`Skills sem revisão: ${pendentes.join(', ')}`);
  if(!isolamento.disponivel)bloqueios.push(isolamento.codigo);
  // Nenhum backend está configurado neste SO. Não existe flag para ignorar a barreira.
  try{exigirIsolamento();}catch(e){bloqueios.push(e.message);}
  relatorio.status='bloqueado';relatorio.bloqueios=[...new Set(bloqueios)];
  gravar(seguro(base,`orquestracao/execucoes/${relatorio.runId}.json`),serializar(relatorio));
  fs.appendFileSync(seguro(base,'orquestracao/log.jsonl'),JSON.stringify({origem:'adapter',runId:relatorio.runId,papel,tarefa,status:'bloqueado',candidato:snap.hash})+'\n');
  return relatorio;
}
if(entrada(import.meta.url)){
  try{
    const args=process.argv.slice(2),aceitos=new Set(['--papel','--tarefa','--dry-run']);
    for(let i=0;i<args.length;i++){if(!aceitos.has(args[i]))throw new Error(`Argumento não permitido: ${args[i]}`);if(args[i]!=='--dry-run')i++;}
    const r=await executar({papel:args[args.indexOf('--papel')+1],tarefa:args[args.indexOf('--tarefa')+1],dryRun:args.includes('--dry-run')});
    console.log(serializar(r));if(r.status==='bloqueado')process.exitCode=2;
  }catch(e){console.error(JSON.stringify({status:'rejeitado',erro:e.message}));process.exitCode=2;}
}
