// Guarda do painel VS Code para os subagentes nativos (ARQ-05/ARQ-06). Devolve o motivo de uma
// negativa ou null (o host decide pelas permissões nativas). Sem delegação ativa e fora da
// ferramenta Agent, não carrega nada além do fs: o painel do orquestrador segue livre.
// Com delegação ativa (orquestracao/delegacao-ativa.json, aberta por delegar.mjs), vale para a
// sessão inteira, falhando fechado mesmo que o host não identifique o subagente: escrita só nos
// arquivos exatos do contrato; terminal só na allowlist; oráculo sem leitura de implementação.
import fs from 'node:fs';
import path from 'node:path';

const ferramentasEscrita=new Set(['Edit','Write','MultiEdit','NotebookEdit']);
const metacaracteres=/[;&|<>`$\\\n\r]/;
export const terminalDuranteDelegacao=[
  /^\.\/\.cache\/ferramentas\/node\/node-v26\.13\.1-win-x64\/node\.exe ferramentas\/pipeline\.mjs rapido$/,
  /^git (?:status|diff)(?: [^;&|<>`$\\\n\r]*)?$/,
  /^node ferramentas\/agentes\/delegar\.mjs --(?:encerrar|estado)$/
];
function relativo(base,valor){
  if(typeof valor!=='string'||!valor||valor.includes('\0'))throw new Error('Caminho ausente');
  const abs=path.resolve(base,valor);
  const rel=path.relative(base,abs);
  if(rel===''||rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw new Error('Caminho fora do projeto');
  return rel.split(path.sep).join('/');
}
const dentro=(p,escopos)=>escopos.some(s=>s.endsWith('/')?p.startsWith(s):p===s);

export async function decidirPainel(p,base){
  const tool=p.tool_name,input=p.tool_input??{};
  const arquivo=path.join(base,'orquestracao','delegacao-ativa.json');
  const ativa=fs.existsSync(arquivo);
  if(tool!=='Agent'&&!ativa)return null;
  let d=null;
  if(ativa){try{d=JSON.parse(fs.readFileSync(arquivo,'utf8'));}catch{d={corrompida:true};}}
  if(tool==='Agent'){
    const {matriz,predefinicaoAtiva,subagenteNativoPermitido}=await import('../agentes/politica.mjs');
    if(d?.corrompida)return 'Pactum ARQ-06: delegação ativa ilegível; revisão humana necessária.';
    if(subagenteNativoPermitido(matriz,input.subagent_type,d))return null;
    const nativo=matriz[input.subagent_type]?.executor==='claude';
    return nativo
      ?`Pactum ARQ-06 (predefinição ${predefinicaoAtiva}): ${input.subagent_type} escreve no repositório e só roda com delegação ativa desse papel. Abra com node ferramentas/agentes/delegar.mjs --papel ${input.subagent_type} --tarefa <id>${d?` (antes encerre a delegação de ${d.papel})`:''}.`
      :`Pactum ARQ-05 (predefinição ${predefinicaoAtiva}): este papel não roda como subagente Claude nativo. Delegue pelo adaptador: node ferramentas/agentes/executar.mjs --papel <papel> --tarefa <id>.`;
  }
  if(d.corrompida)return 'Pactum ARQ-06: delegação ativa ilegível; escrita e terminal bloqueados até revisão humana.';
  const escrita=Array.isArray(d.escrita)?d.escrita:[];
  if(ferramentasEscrita.has(tool)){
    let rel;try{rel=relativo(base,input.file_path??input.notebook_path);}catch(e){return `Pactum ARQ-06: ${e.message}.`;}
    if(!escrita.includes(rel))return `Pactum ARQ-06: delegação ativa (${d.papel} / ${d.tarefa}) só permite escrever ${escrita.length?escrita.join(', '):'nenhum arquivo'}; negado ${rel}.`;
    return null;
  }
  if(tool==='Bash'){
    const cmd=String(input.command??'').trim();
    if(terminalDuranteDelegacao.some(r=>r.test(cmd))&&!(cmd.startsWith('git')&&metacaracteres.test(cmd.slice(3))))return null;
    return `Pactum ARQ-06: com delegação ativa (${d.papel} / ${d.tarefa}), o terminal só aceita o portão rápido (./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe ferramentas/pipeline.mjs rapido), git status/diff e delegar.mjs --estado/--encerrar.`;
  }
  if(d.restringeLeitura&&(tool==='Read'||tool==='Grep')){
    const alvo=tool==='Read'?input.file_path:input.path;
    if(alvo==null||alvo==='')return 'Pactum ARQ-06: durante o oráculo, toda busca precisa de caminho dentro da leitura do contrato.';
    let rel;try{rel=relativo(base,alvo);}catch(e){return `Pactum ARQ-06: ${e.message}.`;}
    const permitidos=[...(Array.isArray(d.leitura)?d.leitura:[]),...escrita,'AGENTS.md','CLAUDE.md','AGENT.md','.claude/agents/','.agents/skills/'];
    if(!dentro(rel,permitidos))return `Pactum ARQ-06: o oráculo só lê o que o contrato entrega (tipos, expectativas e docs); negado ${rel}.`;
  }
  return null;
}
