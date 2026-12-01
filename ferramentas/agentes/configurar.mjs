/** Materialização determinística do bootstrap. Não consta da allowlist de agentes.
 * Sem flag, recusa sobrescrever perfil divergente. --atualizar regrava a partir da matriz,
 * só quando a matriz mudou por decisão registrada (ex.: ARQ-04). */
import fs from 'node:fs';
import { raiz, seguro, gravar, serializar } from '../lib/arquivos.mjs';
import { matriz, trilhas, leituraDoPapel, comandosAgente } from './politica.mjs';
const conflito=!process.argv.includes('--atualizar');
const locais=Object.entries(matriz).filter(([,p])=>p.executor==='claude').map(([n])=>n);
const proprias=['regras-do-dominio','vazamento-temporal','oraculo-independente','interface-pactum','cena-isometrica','acessibilidade-e2e','seguranca-e-deploy','contrato-de-tarefa','veredito','registro-ia','marca-pactum'];
for(const[papel,p]of Object.entries(matriz)){
  if(locais.includes(papel)){
    const leitura=p.escrita.length===0;
    const tools=leitura?'Read, Glob, Grep':'Read, Glob, Grep, Edit, Write, Bash, Skill';
    const skillList=p.skills.filter(s=>proprias.includes(s));
    const texto=`---\nname: ${papel}\ndescription: Papel ${papel} da Pactum; escopo e contrato conforme arquitetura v3.\nmodel: ${p.modeloPrincipal.idCli}\neffort: ${p.esforco}\ntools: ${tools}\n${skillList.length?'skills:\n'+skillList.map(s=>'  - '+s).join('\n')+'\n':''}---\nLeia AGENTS.md e docs/arquitetura-agentica-v3.md (Agentes, modelos e escopo).\n${leitura?'Somente leitura. Devolva achados por critério, arquivo e linha; não edite fontes nem rode terminal.':'Escreva apenas os arquivos exatos do contrato autorizado dentro de: '+p.escrita.join(', ')+'.'}\nModelo principal: ${p.modeloPrincipal.nome}; esforço ${p.esforco}. Reservas ordenadas: ${p.reservas.map(r=>r.nome).join(' → ')}; nunca ativar automaticamente.\n${papel==='orquestrador'?'Este papel é exercido pela sessão PRINCIPAL INTERATIVA do Lucas no chat do Claude Code no VS Code. Coordene todos os papéis pelo adaptador agy (node ferramentas/agentes/executar.mjs), inclusive interface, usabilidade e revisor-claude, que usam Claude pelas cotas da assinatura Google (ARQ-04). Não delegue a subagentes Claude nativos (ferramenta Agent negada); não use OpenAI/Codex nem claude -p. Máximo 3 ciclos, 1 replanejamento; R3 requer aprovação do diff pelo Lucas.':''}\nSkills externas aprovadas (SKILL-01) servem aos papéis via agy, publicadas em .agents/skills/ com ADAPTACAO-PACTUM.md; não instalar no Claude Code.\nConsulte orquestracao/estado-setup.json. A guarda deve negar qualquer ação sem capacidade/contrato comprovados. O perfil configurado não comprova autenticação, esforço efetivo ou isolamento.\n`;
    gravar(seguro(raiz,`.claude/agents/${papel}.md`),texto,{conflito});
  }else{
    const perfil={schema:1,papel,executor:p.executor,provedor:p.modeloPrincipal.provedor,modeloPrincipal:p.modeloPrincipal,reservas:p.reservas,esforco:p.esforco,skills:p.skills,leitura:leituraDoPapel(papel),podeEditarFontes:p.escrita.length>0,escopoEscrita:p.escrita,comandosAutorizados:p.escrita.length?comandosAgente:[],portaoIndependente:papel.startsWith('juiz-'),relatorioGravadoPor:'adaptador',reservasAutomaticas:false,status:'configurado'};
    gravar(seguro(raiz,`orquestracao/perfis/${papel}.json`),serializar(perfil),{conflito});
  }
}
// Perfis fora da matriz vigente (ex.: subagentes Claude anteriores à ARQ-04) são removidos.
for(const f of fs.readdirSync(seguro(raiz,'.claude/agents')))if(f.endsWith('.md')&&!locais.includes(f.slice(0,-3)))fs.rmSync(seguro(raiz,`.claude/agents/${f}`));
for(const f of fs.readdirSync(seguro(raiz,'orquestracao/perfis')))if(f.endsWith('.json')&&(locais.includes(f.slice(0,-5))||!Object.hasOwn(matriz,f.slice(0,-5))))fs.rmSync(seguro(raiz,`orquestracao/perfis/${f}`));
gravar(seguro(raiz,'orquestracao/roteamento.json'),serializar(trilhas),{conflito});
const nativos=locais.length,externos=Object.keys(matriz).length-nativos;
console.log(`${nativos} perfil nativo (Claude Code) e ${externos} perfis agy materializados; nenhum modelo chamado.`);
