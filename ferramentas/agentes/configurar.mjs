/** Materialização determinística dos perfis a partir da matriz. Não consta da allowlist de agentes.
 * Sem --atualizar, recusa sobrescrever perfil divergente. Com --atualizar, regrava a partir da
 * matriz, só quando ela mudou por decisão registrada (ARQ-04) ou por troca de predefinição (ARQ-05,
 * feita por predefinicao.mjs, que chama materializar com a matriz da predefinição nova). */
import fs from 'node:fs';
import { raiz, seguro, gravar, serializar, entrada } from '../lib/arquivos.mjs';
import { matriz as matrizAtiva, trilhas, leituraDoPapel, comandosAgente } from './politica.mjs';

const proprias=['regras-do-dominio','vazamento-temporal','oraculo-independente','interface-pactum','cena-isometrica','acessibilidade-e2e','seguranca-e-deploy','contrato-de-tarefa','veredito','registro-ia','marca-pactum'];
const textoOrquestrador='Este papel é exercido pela sessão PRINCIPAL INTERATIVA do Lucas no chat do Claude Code no VS Code, sempre na assinatura Claude. Coordene os demais papéis conforme a predefinição ativa (orquestracao/predefinicao.json, ARQ-05/ARQ-06): papéis agy pelo adaptador (node ferramentas/agentes/executar.mjs); papéis nativos pela ferramenta Agent, e os com escrita só depois de node ferramentas/agentes/delegar.mjs --papel <papel> --tarefa <id> (predefinição 4). Não use OpenAI/Codex nem claude -p. Máximo 3 ciclos, 1 replanejamento; R3 requer aprovação do diff pelo Lucas.';
// ARQ-06: na predefinição 4 o perfil é enxuto. O contrato chega no prompt (delegar.mjs) e o perfil
// só fixa modelo, esforço, ferramentas e as regras de economia de tokens.
const economia='Economia de tokens (ARQ-06): AGENTS.md já está no seu contexto, não o releia. Leia só os arquivos da leitura do contrato e só os trechos necessários (Grep para achar, Read com offset/limit; de docs/stack-v2.md e docs/roteiro-v2.md, só as seções citadas). Não abra skills externas inteiras: se precisar de uma, leia primeiro .agents/skills/<skill>/ADAPTACAO-PACTUM.md e depois só a seção útil. Não repita o contrato nem cole arquivos na resposta. Termine só com o JSON pedido, curto.';
const textoNativoEscrita='Subagente nativo da predefinição 4 (ARQ-06), assinatura Claude. Só trabalhe com o contrato entregue no prompt. O hook do painel nega escrita fora dos arquivos exatos do contrato ativo e terminal fora de `./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe ferramentas/pipeline.mjs rapido` e de git status/diff. Rode esse portão rápido antes de terminar e corrija o que ele apontar; o orquestrador roda o portão completo depois. '+economia;
const textoNativoLeitura='Subagente nativo da predefinição 4 (ARQ-06), assinatura Claude, somente leitura. Só trabalhe com o contrato entregue no prompt; o diff e as evidências chegam como arquivos citados nele. '+economia;
function perfilClaudeEnxuto(papel,p,skillList){
  const leitura=p.escrita.length===0;
  return `---\nname: ${papel}\ndescription: Papel ${papel} da Pactum (${leitura?'somente leitura':'escrita restrita ao contrato ativo'}); só com contrato entregue pelo orquestrador.\nmodel: ${p.modeloPrincipal.idCli}\neffort: ${p.esforco}\ntools: ${leitura?'Read, Glob, Grep':'Read, Glob, Grep, Edit, Write, Bash'}\n${skillList.length?'skills:\n'+skillList.map(s=>'  - '+s).join('\n')+'\n':''}---\n${leitura?'Somente leitura. Devolva achados por critério, arquivo e linha.':'Escreva apenas os arquivos exatos do contrato ativo, dentro de: '+p.escrita.join(', ')+'.'}\nModelo: ${p.modeloPrincipal.nome}; esforço ${p.esforco}. Reservas: ${p.reservas.map(r=>r.nome).join(' → ')}; nunca ativar automaticamente.\n${leitura?textoNativoLeitura:textoNativoEscrita}\n`;
}
const textoNativo='Subagente nativo da predefinição 3 (ARQ-05): roda no Claude Code e consome a assinatura Claude. Responda com o mesmo objeto JSON de veredito do adaptador (veredito, resumo, criterios, achados), citando arquivo e trecho; o orquestrador grava o parecer em orquestracao/execucoes/.';

// Perfil agy materializado a partir da matriz; exportado para os testes do caminho agy (ARQ-06).
export function perfilAgy(papel,p){return {schema:1,papel,executor:p.executor,provedor:p.modeloPrincipal.provedor,modeloPrincipal:p.modeloPrincipal,reservas:p.reservas,esforco:p.esforco,skills:p.skills,leitura:leituraDoPapel(papel),podeEditarFontes:p.escrita.length>0,escopoEscrita:p.escrita,comandosAutorizados:p.escrita.length?comandosAgente:[],portaoIndependente:papel.startsWith('juiz-'),relatorioGravadoPor:'adaptador',reservasAutomaticas:false,status:'configurado'};}
export function materializar(base=raiz,{matriz=matrizAtiva,atualizar=false}={}){
  const conflito=!atualizar;
  for(const d of ['.claude/agents','orquestracao/perfis'])fs.mkdirSync(seguro(base,d),{recursive:true});
  const locais=Object.entries(matriz).filter(([,p])=>p.executor==='claude').map(([n])=>n);
  const modoClaude=Object.entries(matriz).some(([n,p])=>n!=='orquestrador'&&p.executor==='claude'&&p.escrita.length);
  for(const[papel,p]of Object.entries(matriz)){
    if(locais.includes(papel)&&modoClaude&&papel!=='orquestrador'){
      gravar(seguro(base,`.claude/agents/${papel}.md`),perfilClaudeEnxuto(papel,p,p.skills.filter(s=>proprias.includes(s))),{conflito});
    }else if(locais.includes(papel)){
      const leitura=p.escrita.length===0;
      const tools=leitura?'Read, Glob, Grep':'Read, Glob, Grep, Edit, Write, Bash, Skill';
      const skillList=p.skills.filter(s=>proprias.includes(s));
      const texto=`---\nname: ${papel}\ndescription: Papel ${papel} da Pactum; escopo e contrato conforme arquitetura v3.\nmodel: ${p.modeloPrincipal.idCli}\neffort: ${p.esforco}\ntools: ${tools}\n${skillList.length?'skills:\n'+skillList.map(s=>'  - '+s).join('\n')+'\n':''}---\nLeia AGENTS.md e docs/arquitetura-agentica-v3.md (Agentes, modelos e escopo).\n${leitura?'Somente leitura. Devolva achados por critério, arquivo e linha; não edite fontes nem rode terminal.':'Escreva apenas os arquivos exatos do contrato autorizado dentro de: '+p.escrita.join(', ')+'.'}\nModelo principal: ${p.modeloPrincipal.nome}; esforço ${p.esforco}. Reservas ordenadas: ${p.reservas.map(r=>r.nome).join(' → ')}; nunca ativar automaticamente.\n${papel==='orquestrador'?textoOrquestrador:textoNativo}\nSkills externas aprovadas (SKILL-01) servem aos papéis via agy, publicadas em .agents/skills/ com ADAPTACAO-PACTUM.md; não instalar no Claude Code.\nConsulte orquestracao/estado-setup.json. A guarda deve negar qualquer ação sem capacidade/contrato comprovados. O perfil configurado não comprova autenticação, esforço efetivo ou isolamento.\n`;
      gravar(seguro(base,`.claude/agents/${papel}.md`),texto,{conflito});
    }else{
      const perfil=perfilAgy(papel,p);
      gravar(seguro(base,`orquestracao/perfis/${papel}.json`),serializar(perfil),{conflito});
    }
  }
  // Perfis fora da matriz vigente (papel que mudou de executor) são removidos.
  for(const f of fs.readdirSync(seguro(base,'.claude/agents')))if(f.endsWith('.md')&&!locais.includes(f.slice(0,-3)))fs.rmSync(seguro(base,`.claude/agents/${f}`));
  for(const f of fs.readdirSync(seguro(base,'orquestracao/perfis')))if(f.endsWith('.json')&&(locais.includes(f.slice(0,-5))||!Object.hasOwn(matriz,f.slice(0,-5))))fs.rmSync(seguro(base,`orquestracao/perfis/${f}`));
  gravar(seguro(base,'orquestracao/roteamento.json'),serializar(trilhas),{conflito});
  return {nativos:locais.length,externos:Object.keys(matriz).length-locais.length};
}
if(entrada(import.meta.url)){
  const r=materializar(raiz,{atualizar:process.argv.includes('--atualizar')});
  console.log(`${r.nativos} perfil(is) nativo(s) (Claude Code) e ${r.externos} perfis agy materializados; nenhum modelo chamado.`);
}
