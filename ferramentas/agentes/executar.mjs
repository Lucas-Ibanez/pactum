// Entrada única de todos os papéis executores (ARQ-03/ARQ-04): Gemini e Claude pelo agy, com as
// cotas da assinatura Google. Só o orquestrador fica no Claude Code. O orquestrador no painel chama:
//   node ferramentas/agentes/executar.mjs --papel <papel> --tarefa <id> [--dry-run]
// A execução real exige contrato autorizado pelo Lucas, CLI agy íntegra, capacidade emitida
// pela homologação e modelo homologado. Sem isso, registra bloqueio e não chama modelo.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { raiz, seguro, json, serializar, gravar, entrada } from '../lib/arquivos.mjs';
import { validarPerfil, validarContrato, montarMatriz, resolverPredefinicao } from './politica.mjs';
import { perfilAgy } from './configurar.mjs';
import { baseline } from './integridade.mjs';
import { capacidadeIsolamento } from './isolamento.mjs';
import { rodar } from '../lib/processos.mjs';
import { binarioLocal } from './ferramentas_locais.mjs';
import { ambienteBroker } from './mxc.mjs';
import { prepararExecucaoAgy, rodarAgy, publicarResultado } from './agy_produto.mjs';

export const tipoPorPapel=Object.freeze({dominio:'implementacao',oraculo:'implementacao',plataforma:'implementacao',interface:'implementacao',usabilidade:'implementacao','revisor-claude':'veredito','juiz-gemini':'veredito',batedor:'relatorio'});
export const limitesPorTipo=Object.freeze({implementacao:{maxInvocacoes:80,timeoutMs:30*60_000},veredito:{maxInvocacoes:50,timeoutMs:20*60_000},relatorio:{maxInvocacoes:30,timeoutMs:10*60_000}});
export function aprovacaoValida(c){return c.estado==='autorizada'&&c.aprovacaoPlano?.responsavel==='Lucas'&&typeof c.aprovacaoPlano?.referencia==='string'&&c.aprovacaoPlano.referencia.trim().length>0;}

// O agy 1.5.20 não aplica --json-schema em stream-json: o formato exato vai no prompt.
export const modelosSaida=Object.freeze({
  implementacao:'{"status":"concluido","resumo":"o que foi feito","arquivos":["caminho/alterado.ts"],"criterios":[{"id":"C2","atendido":true,"evidencia":"arquivo e trecho"}],"riscos":["risco ou lacuna de fonte"]}  (status: "concluido" ou "bloqueado")',
  veredito:'{"veredito":"APROVADO","resumo":"síntese do julgamento","criterios":[{"id":"C1","resultado":"atendido","evidencia":"arquivo, trecho ou anexo"}],"achados":[{"severidade":"importante","arquivo":"caminho","descricao":"o problema e por que importa"}]}  (veredito: "APROVADO", "PRONTO_FRACO" ou "REPROVADO"; resultado: "atendido", "parcial" ou "nao_atendido"; severidade: "bloqueante", "importante" ou "menor")',
  relatorio:'{"resumo":"síntese","achados":["achado com arquivo e trecho"]}'
});
// Reforço das skills (SKILL-01): o agy roda com --disable-slash-commands e não carrega skills
// sozinho. O prompt lista os arquivos do papel e exige a leitura antes de qualquer outra ação.
export function blocoSkills(skills,externas=[]){
  if(!skills?.length)return '';
  const linhas=skills.map(s=>externas.includes(s)?`- .agents/skills/${s}/ADAPTACAO-PACTUM.md e depois .agents/skills/${s}/SKILL.md (externa; a adaptação prevalece)`:`- .agents/skills/${s}/SKILL.md`);
  return `## Skills do papel (leia antes de começar)\nAntes de qualquer outra ação, leia por inteiro os arquivos abaixo. Abra os arquivos de referência das skills (rules/, references/ etc.) só quando forem relevantes para este contrato. Precedência: contrato > AGENTS.md > kit e branding Pactum > ADAPTACAO-PACTUM.md > skill. Cite em evidencia, riscos ou achados as skills que orientaram decisões.\n${linhas.join('\n')}`;
}
export function montarPrompt(c,perfil,papel,externas=[]){
  const tipo=tipoPorPapel[papel];
  const criterios=c.criterios.map(k=>`- ${k.id}: ${k.esperado??k.descricao??''}${k.comando?` (o orquestrador verifica com \`${k.comando}\`)`:''}`).join('\n');
  return [`Contrato ${c.id} — papel ${papel} (${perfil.modeloPrincipal.nome}, esforço ${perfil.esforco}), risco ${c.risco}.`,
    `## Instruções\n${c.instrucoes}`,
    `## Leitura disponível neste workspace\n${c.leitura.map(l=>'- '+l).join('\n')}`,
    c.anexos?.length?`## Anexos de evidência (somente leitura)\n${c.anexos.map(a=>'- .pactum/anexos/'+a).join('\n')}`:'',
    blocoSkills(perfil.skills,externas),
    `## Escrita\n${c.escrita.length?c.escrita.map(e=>'- '+e).join('\n'):'Nenhuma. Papel somente leitura.'}`,
    `## Critérios\n${criterios}`,
    `## Regras\n- Não há terminal: o orquestrador roda o portão depois. Não tente comandos, rede, MCP ou subagentes.\n- Siga as skills listadas acima, na precedência indicada.\n- Negativas da guarda são finais; não contorne.\n- Termine respondendo somente com um objeto JSON com EXATAMENTE estas chaves (sem renomear nem trocar por outras; detalhes extras vão dentro de resumo, evidencia ou riscos/achados):\n${modelosSaida[tipo]}`].filter(Boolean).join('\n\n');
}

export async function executar({papel,tarefa,dryRun=false,predefinicao=null},base=raiz){
  if(!/^[a-z][a-z-]+$/.test(papel??'')||!/^(?:T|BOOT)-[A-Za-z0-9-]+$/.test(tarefa??''))throw new Error('Papel/tarefa inválidos');
  // ARQ-06: ensaio seco contra outra predefinição (perfil gerado em memória), para testar o caminho
  // agy quando a ativa não tem papel agy. Execução real só com a predefinição ativa e perfil em disco.
  if(predefinicao!==null&&!dryRun)throw new Error('Predefinição explícita só é aceita em dry-run');
  const mPredef=predefinicao===null?null:montarMatriz(resolverPredefinicao(predefinicao));
  if(mPredef&&!mPredef[papel])throw new Error('Papel desconhecido na predefinição');
  const perfil=mPredef?validarPerfil(perfilAgy(papel,mPredef[papel]),mPredef):validarPerfil(json(seguro(base,`orquestracao/perfis/${papel}.json`)));
  if(perfil.executor!=='agy')throw new Error('Executor não permitido: só o orquestrador fica no Claude Code; os demais papéis rodam via agy (ARQ-04)');
  const contrato=validarContrato(json(seguro(base,`orquestracao/tarefas/${tarefa}.json`)),perfil);
  if(contrato.id!==tarefa)throw new Error('ID do contrato diverge do solicitado');
  const disponibilidade=await rodar(binarioLocal(perfil.executor),['--version'],{cwd:base,timeout:15000,env:ambienteBroker()});
  const isolamento=capacidadeIsolamento(base);
  const registroSkills=json(seguro(base,'orquestracao/skills.json'));
  const pendentes=perfil.skills.filter(s=>!registroSkills.proprias.includes(s)&&!(registroSkills.externasAtivas??[]).includes(s));
  const aprovadas=perfil.skills.filter(s=>!pendentes.includes(s));
  for(const s of aprovadas)if(!fs.existsSync(seguro(base,`.agents/skills/${s}/SKILL.md`)))throw new Error(`Skill aprovada ausente: ${s}`);
  const modelo=perfil.modeloPrincipal.idCli;
  const relatorio={runId:`${tarefa}-${crypto.randomUUID()}`,origem:'adapter',papel,tarefa,modo:dryRun?'dry-run':'real',status:'validado_offline',modeloPedido:modelo,esforcoPedido:perfil.esforco,cli:{disponivel:disponibilidade.codigo===0,versao:disponibilidade.stdout.trim(),erro:disponibilidade.erro},skillsPendentes:pendentes,isolamento:{disponivel:isolamento.disponivel,codigo:isolamento.codigo,modelos:isolamento.modelos??[]},contratoAutorizado:aprovacaoValida(contrato),tipoSaida:tipoPorPapel[papel]};
  if(dryRun)return relatorio;
  const snap=await baseline(base);
  relatorio.candidato=snap.hash;
  const bloqueios=[];
  if(!relatorio.contratoAutorizado)bloqueios.push('Contrato/plano sem autorização registrada do Lucas');
  if(!relatorio.cli.disponivel)bloqueios.push('CLI agy indisponível');
  // Skills externas pendentes não bloqueiam nem são oferecidas: o workspace recebe só as
  // aprovadas, como os perfis nativos faziam antes da ARQ-04. A lista fica no relatório.
  if(!isolamento.disponivel)bloqueios.push(`${isolamento.codigo}: ${isolamento.motivo}`);
  else if(!isolamento.modelos.includes(modelo))bloqueios.push(`MODELO_NAO_HOMOLOGADO: ${modelo}`);
  if(typeof contrato.instrucoes!=='string'||!contrato.instrucoes.trim())bloqueios.push('Contrato sem instruções para o executor');
  if(!tipoPorPapel[papel])bloqueios.push('Papel sem tipo de saída definido');
  // Independência do oráculo: nunca recebe patches/resultados de implementação como anexo.
  if(papel==='oraculo'&&(contrato.anexos??[]).some(a=>a.startsWith('orquestracao/execucoes/')))bloqueios.push('Oráculo não recebe evidências de implementação');
  if(bloqueios.length){
    relatorio.status='bloqueado';relatorio.bloqueios=bloqueios;
    gravar(seguro(base,`orquestracao/execucoes/${relatorio.runId}.json`),serializar(relatorio));
    fs.appendFileSync(seguro(base,'orquestracao/log.jsonl'),JSON.stringify({origem:'adapter',runId:relatorio.runId,papel,tarefa,status:'bloqueado',candidato:snap.hash})+'\n');
    return relatorio;
  }
  const tipo=tipoPorPapel[papel],lim=limitesPorTipo[tipo];
  const prep=prepararExecucaoAgy({base,runId:relatorio.runId,papel,perfil:{...perfil,skills:aprovadas},contrato,modelo,esforco:perfil.esforco,tipoSaida:tipo,maxInvocacoes:lim.maxInvocacoes});
  const exec=await rodarAgy(prep,montarPrompt(contrato,{...perfil,skills:aprovadas},papel,registroSkills.externasAtivas??[]),{timeoutMs:lim.timeoutMs,tipoSaida:tipo,exigirAlteracao:contrato.escrita.length>0});
  return publicarResultado(prep,exec,{contrato:contrato.id,risco:contrato.risco,candidatoBase:snap.hash,capacidade:isolamento.codigo,cliVersao:relatorio.cli.versao});
}
if(entrada(import.meta.url)){
  try{
    const args=process.argv.slice(2),aceitos=new Set(['--papel','--tarefa','--dry-run']);
    for(let i=0;i<args.length;i++){if(!aceitos.has(args[i]))throw new Error(`Argumento não permitido: ${args[i]}`);if(args[i]!=='--dry-run')i++;}
    const r=await executar({papel:args[args.indexOf('--papel')+1],tarefa:args[args.indexOf('--tarefa')+1],dryRun:args.includes('--dry-run')});
    console.log(serializar(r));if(['bloqueado','rejeitado'].includes(r.status))process.exitCode=2;
  }catch(e){console.error(JSON.stringify({status:'rejeitado',erro:e.message}));process.exitCode=2;}
}
