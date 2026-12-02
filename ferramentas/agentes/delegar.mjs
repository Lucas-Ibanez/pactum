/** ARQ-06 (02/12/2026, Lucas): delegação a subagente Claude nativo (predefinição 4, assinatura do
 * Claude Code). Uma delegação por vez.
 *   node ferramentas/agentes/delegar.mjs --papel <papel> --tarefa <id>   → abre e imprime o prompt
 *   node ferramentas/agentes/delegar.mjs --encerrar                      → confere o diff e fecha
 *   node ferramentas/agentes/delegar.mjs --estado                        → mostra a delegação ativa
 * Enquanto a delegação está aberta, o hook do painel (ferramentas/guardas/painel.mjs) nega escrita
 * fora dos arquivos exatos do contrato, terminal fora da allowlist e, para o oráculo, leitura de
 * implementação. O encerramento lista o que mudou, aponta o que saiu do contrato e registra o
 * modelo observado pelo SubagentStop. Não chama modelo; quem chama é o orquestrador (Agent). */
import fs from 'node:fs';

import { spawnSync } from 'node:child_process';
import { raiz, seguro, json, serializar, gravar, entrada } from '../lib/arquivos.mjs';
import { matriz, predefinicaoAtiva, predefinicoes, leituraDoPapel, comandosAgente, validarContrato } from './politica.mjs';
import { tipoPorPapel, modelosSaida, aprovacaoValida } from './executar.mjs';

export const arquivoDelegacao='orquestracao/delegacao-ativa.json';
// Gerados e evidências que o portão rápido reescreve de forma determinística.
const extrasPermitidos=p=>p==='orquestracao/log.jsonl'||p.startsWith('orquestracao/execucoes/')||p.startsWith('src/gerado/')||p===arquivoDelegacao;

export function lerDelegacao(base=raiz){
  const f=seguro(base,arquivoDelegacao);
  if(!fs.existsSync(f))return null;
  try{return json(f);}catch{return {corrompida:true};}
}
function git(base,args){const r=spawnSync('git',args,{cwd:base,encoding:'utf8',windowsHide:true});if(r.status!==0)throw new Error(`git ${args[0]} falhou`);return r.stdout;}
export function alterados(base=raiz){
  return git(base,['status','--porcelain=v1','-z','--untracked-files=all']).split('\0').filter(Boolean)
    .flatMap(l=>{const p=l.slice(3);return l[0]==='R'?[]:[p.replaceAll('\\','/')];});
}
export function perfilNativo(papel){
  const m=matriz[papel];
  if(!m||papel==='orquestrador')throw new Error(`Papel desconhecido: ${papel}`);
  if(m.executor!=='claude')throw new Error(`Na predefinição ${predefinicaoAtiva}, ${papel} roda pelo agy: use executar.mjs (ou ative a 4 com predefinicao.mjs --ativar 4)`);
  return {papel,executor:'claude',modeloPrincipal:m.modeloPrincipal,reservas:m.reservas,esforco:m.esforco,skills:m.skills,leitura:leituraDoPapel(papel),escopoEscrita:m.escrita,comandosAutorizados:m.escrita.length?comandosAgente:[]};
}
export function montarPromptNativo(c,perfil){
  const tipo=tipoPorPapel[perfil.papel];
  const criterios=c.criterios.map(k=>`- ${k.id}: ${k.esperado??k.descricao??''}`).join('\n');
  return [`Contrato ${c.id} — papel ${perfil.papel} (${perfil.modeloPrincipal.nome}, esforço ${perfil.esforco}), risco ${c.risco}.`,
    `## Instruções\n${c.instrucoes}`,
    `## Leitura (só estes caminhos; leia trechos, não arquivos inteiros sem necessidade)\n${c.leitura.map(l=>'- '+l).join('\n')}`,
    c.anexos?.length?`## Anexos (evidências, somente leitura)\n${c.anexos.map(a=>'- '+a).join('\n')}`:'',
    `## Escrita\n${c.escrita.length?c.escrita.map(e=>'- '+e).join('\n'):'Nenhuma. Papel somente leitura.'}`,
    `## Critérios\n${criterios}`,
    `## Saída\nResponda só com um objeto JSON com exatamente estas chaves:\n${modelosSaida[tipo]}`].filter(Boolean).join('\n\n');
}
export function abrir({papel,tarefa},base=raiz,agora=new Date()){
  if(!/^[a-z][a-z-]+$/.test(papel??'')||!/^(?:T|BOOT)-[A-Za-z0-9-]+$/.test(tarefa??''))throw new Error('Papel/tarefa inválidos');
  const atual=lerDelegacao(base);
  if(atual)throw new Error(`Já há delegação ativa (${atual.papel??'?'} / ${atual.tarefa??'?'}); encerre antes com --encerrar`);
  const perfil=perfilNativo(papel);
  const c=validarContrato(json(seguro(base,`orquestracao/tarefas/${tarefa}.json`)),perfil);
  if(c.id!==tarefa)throw new Error('ID do contrato diverge do solicitado');
  if(!aprovacaoValida(c))throw new Error('Contrato sem autorização registrada do Lucas');
  if(typeof c.instrucoes!=='string'||!c.instrucoes.trim())throw new Error('Contrato sem instruções');
  for(const a of c.anexos??[])if(!fs.existsSync(seguro(base,a)))throw new Error(`Anexo ausente: ${a}`);
  const sujos=alterados(base);
  const sujosNoContrato=sujos.filter(p=>c.escrita.includes(p));
  if(sujosNoContrato.length)throw new Error(`Arquivos do contrato com mudança não commitada: ${sujosNoContrato.join(', ')}`);
  const d={papel,tarefa,predefinicao:predefinicaoAtiva,modelo:perfil.modeloPrincipal.idCli,esforco:perfil.esforco,escrita:[...c.escrita],leitura:[...c.leitura,...(c.anexos??[])],restringeLeitura:papel==='oraculo',abertaEm:agora.toISOString(),baseCommit:git(base,['rev-parse','HEAD']).trim(),sujosNaAbertura:sujos};
  gravar(seguro(base,arquivoDelegacao),serializar(d));
  fs.appendFileSync(seguro(base,'orquestracao/log.jsonl'),JSON.stringify({origem:'native',evento:'delegacao_aberta',papel,tarefa,modelo:d.modelo,esforco:d.esforco,predefinicao:predefinicaoAtiva})+'\n');
  return {delegacao:d,prompt:montarPromptNativo(c,perfil)};
}
function modelosObservados(base,papel,desde){
  const linhas=fs.readFileSync(seguro(base,'orquestracao/log.jsonl'),'utf8').split('\n').filter(Boolean);
  const m=new Set();
  for(const l of linhas){try{const e=JSON.parse(l);if(e.evento==='SubagentStop'&&e.papel===papel&&e.instante>=desde)for(const x of e.modelosObservados??[])m.add(x);}catch{}}
  return [...m];
}
export function encerrar(base=raiz,agora=new Date()){
  const d=lerDelegacao(base);
  if(!d)throw new Error('Nenhuma delegação ativa');
  if(d.corrompida)throw new Error(`${arquivoDelegacao} ilegível: revisão humana necessária`);
  const mudou=alterados(base).filter(p=>!d.sujosNaAbertura.includes(p));
  const doContrato=mudou.filter(p=>d.escrita.includes(p));
  const fora=mudou.filter(p=>!d.escrita.includes(p)&&!extrasPermitidos(p));
  const modelos=modelosObservados(base,d.papel,d.abertaEm);
  const status=fora.length?'rejeitado':(d.escrita.length&&!doContrato.length?'sem_alteracao':'concluido');
  const id=`${d.tarefa}-nativo-${agora.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z')}`;
  const resultado={runId:id,origem:'native',executor:'claude',predefinicao:d.predefinicao,tarefa:d.tarefa,papel:d.papel,status,modeloPedido:d.modelo,modelosObservados:modelos,modeloConfere:modelos.length>0&&modelos.every(m=>m===d.modelo),esforcoPedido:d.esforco,esforcoObservado:'nao_exposto',baseCommit:d.baseCommit,abertaEm:d.abertaEm,encerradaEm:agora.toISOString(),arquivosDoContrato:doContrato,foraDoContrato:fora};
  gravar(seguro(base,`orquestracao/execucoes/${id}/resultado.json`),serializar(resultado));
  fs.rmSync(seguro(base,arquivoDelegacao));
  fs.appendFileSync(seguro(base,'orquestracao/log.jsonl'),JSON.stringify({origem:'native',evento:'delegacao_encerrada',runId:id,papel:d.papel,tarefa:d.tarefa,status,modelosObservados:modelos})+'\n');
  return resultado;
}
if(entrada(import.meta.url)){
  try{
    const a=process.argv.slice(2),v=k=>{const i=a.indexOf(k);return i>=0?a[i+1]:undefined;};
    if(a.includes('--encerrar'))console.log(serializar(encerrar()));
    else if(a.includes('--estado'))console.log(serializar(lerDelegacao()??{ativa:false,predefinicao:predefinicaoAtiva,titulo:predefinicoes[predefinicaoAtiva].titulo}));
    else{const r=abrir({papel:v('--papel'),tarefa:v('--tarefa')});console.log(r.prompt);}
  }catch(e){console.error(`PACTUM: ${e.message}`);process.exitCode=2;}
}
