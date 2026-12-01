import path from 'node:path';
import fs from 'node:fs';
import { seguro, raiz, json } from '../lib/arquivos.mjs';

const modelo=(nome,provedor,idCli)=>({nome,provedor,idCli,status:'a_validar'});
// IDs do Claude Code: só o orquestrador (sessão do painel, assinatura Claude).
const opus=modelo('Claude Opus 5.5','anthropic','claude-opus-5-5');
const sonnet=modelo('Claude Sonnet 5.5','anthropic','claude-sonnet-5-5');
// IDs do catálogo agy (`agy models`): Claude servido pela assinatura Google (ARQ-04).
const opusAgy=modelo('Claude Opus 5.5','anthropic','claude-opus-5-5-high');
const sonnetAgy=modelo('Claude Sonnet 5.5','anthropic','claude-sonnet-5-5-high');
const neon=modelo('Gemini 4 Neon','google','gemini-4-neon-high');
const carbon=modelo('Gemini 4 Carbon','google','gemini-4-carbon-high');
// Decisão ARQ-01 do Lucas (30/11/2026): somente Claude e Gemini. Frontend, interface e
// responsividade são Claude; as demais trilhas são Gemini. Nenhum papel usa OpenAI/Codex.
// Decisão ARQ-04 do Lucas (01/12/2026): só o orquestrador consome a assinatura Claude
// (executor claude). Todos os outros papéis, inclusive os de modelo Claude, rodam pelo agy
// e consomem as cotas da assinatura Google.
export const provedoresPermitidos=['anthropic','google'];
export const executoresPermitidos=['claude','agy'];
export const papeisNativos=['orquestrador'];
export const trilhasClaude=['interface','usabilidade'];
export const matriz={
  orquestrador:{executor:'claude',modeloPrincipal:opus,reservas:[sonnet],esforco:'high',escrita:['orquestracao/','processo/registro-ia.md'],skills:['contrato-de-tarefa','registro-ia']},
  batedor:{executor:'agy',modeloPrincipal:modelo('Gemini 4 Hydrogen','google','gemini-4-hydrogen-low'),reservas:[neon],esforco:'low',escrita:[],skills:[]},
  dominio:{executor:'agy',modeloPrincipal:neon,reservas:[carbon,modelo('Gemini 4 Argon','google','gemini-4-argon-high')],esforco:'high',escrita:['src/dominio/','src/replay/','ferramentas/compilar_dados.ts','ferramentas/gerar_propostas.ts'],skills:['regras-do-dominio','vazamento-temporal']},
  oraculo:{executor:'agy',modeloPrincipal:neon,reservas:[carbon,modelo('Gemini 4 Argon','google','gemini-4-argon-high')],esforco:'high',escrita:['testes/'],skills:['oraculo-independente','regras-do-dominio','vazamento-temporal']},
  interface:{executor:'agy',modeloPrincipal:sonnetAgy,reservas:[opusAgy],esforco:'high',escrita:['src/telas/','src/ui/','src/cena/','src/textos/','src/estilos/app.css'],skills:['marca-pactum','interface-pactum','cena-isometrica','vazamento-temporal','shadcn','frontend-design','motion-design','vercel-react-view-transitions','vercel-composition-patterns','apple-design']},
  usabilidade:{executor:'agy',modeloPrincipal:sonnetAgy,reservas:[opusAgy],esforco:'high',escrita:['e2e/'],skills:['marca-pactum','acessibilidade-e2e','vazamento-temporal','web-design-guidelines','apple-design','motion-design']},
  plataforma:{executor:'agy',modeloPrincipal:neon,reservas:[carbon],esforco:'high',escrita:['.github/workflows/','wrangler.jsonc','vite.config.ts','package.json:scripts','README.md','ferramentas/varredura.ts','ferramentas/gerar_tokens.ts'],skills:['seguranca-e-deploy']},
  'revisor-claude':{executor:'agy',modeloPrincipal:opusAgy,reservas:[sonnetAgy],esforco:'high',escrita:[],skills:['veredito','regras-do-dominio','marca-pactum','web-design-guidelines']},
  'juiz-gemini':{executor:'agy',modeloPrincipal:neon,reservas:[carbon],esforco:'high',escrita:[],skills:['veredito']}
};
// Toda trilha: executor → revisor Claude → juiz Gemini. Assim cada entrega tem ao menos um
// verificador de provedor diferente do executor.
export const trilhas={dominio:['dominio','revisor-claude','juiz-gemini'],oraculo:['oraculo','revisor-claude','juiz-gemini'],interface:['interface','revisor-claude','juiz-gemini'],usabilidade:['usabilidade','revisor-claude','juiz-gemini'],plataforma:['plataforma','revisor-claude','juiz-gemini']};
export const comandosAgente=['npm run portao:rapido'];
export const comandosOrquestrador=['npm run portao','npm run portao:rapido','npm run setup:verificar','npm run agentes:verificar','npm run insumos:verificar','npm run marca:verificar','npm run skills:verificar','npm run guardas:testar'];
const prefixes=['pacto_mvp_pacote-completo_v3/','pactum_branding-design_kit_v1.1/','dados/','docs/','design/','public/branding/','src/gerado/','.claude/','.agents/','ferramentas/agentes/','ferramentas/guardas/','ferramentas/lib/','ferramentas/setup/','orquestracao/perfis/','orquestracao/proveniencia/','orquestracao/preparacao-skills/'];
const exatos=['PACTUM_PROMPT_SETUP_INICIAL_CODEX.md','AGENT.md','AGENTS.md','CLAUDE.md','package.json','package-lock.json','.npmrc','.node-version','.gitattributes','.gitignore','src/estilos/tokens.css','orquestracao/insumos.json','orquestracao/baseline-protecao.json','orquestracao/skills.json','orquestracao/estado-setup.json','orquestracao/roteamento.json'];
export function segredo(p){return p.split('/').some(s=>/^\.env(?:\.|$)|^\.dev\.vars(?:\.|$)|^(?:auth|credentials|secrets?)(?:\.|$)|^(?:tokens?|cookies?)\.(?:json|txt)$|\.(?:pem|key|pfx|p12)$/i.test(s)) || /(?:^|\/)(?:\.aws|\.ssh|\.codex|\.git)(?:\/|$)/.test(p);}
export function protegido(p){return exatos.includes(p)||prefixes.some(prefix=>p.startsWith(prefix))||/(?:^|\/)(?:AGENTS?|CLAUDE|GEMINI)\.md$/i.test(p)||segredo(p);}
export function dentro(p,escopos){return escopos.some(s=>s.endsWith('/')?p.startsWith(s):p===s);}
export function validarPerfil(perfil){
  const spec=matriz[perfil.papel];
  if(!spec || perfil.executor!==spec.executor || perfil.esforco!==spec.esforco || JSON.stringify(perfil.modeloPrincipal)!==JSON.stringify(spec.modeloPrincipal) || JSON.stringify(perfil.reservas)!==JSON.stringify(spec.reservas) || JSON.stringify(perfil.skills)!==JSON.stringify(spec.skills) || JSON.stringify(perfil.escopoEscrita)!==JSON.stringify(spec.escrita))throw new Error('Perfil/modelo/esforço/escopo não permitido');
  if(perfil.podeEditarFontes!==(spec.escrita.length>0) || perfil.comandosAutorizados.some(c=>!comandosAgente.includes(c)))throw new Error('Permissão ampliada no perfil');
  if(JSON.stringify(perfil.leitura)!==JSON.stringify(leituraDoPapel(perfil.papel)))throw new Error('Escopo de leitura ampliado');
  return perfil;
}
export function leituraDoPapel(papel){return papel==='oraculo'?['src/dominio/tipos.ts','dados/canonico/estados_esperados.json','docs/','.agents/skills/','orquestracao/tarefas/']:['src/','testes/','e2e/','dados/','docs/','design/branding/','.agents/skills/','orquestracao/tarefas/','package.json','package-lock.json'];}
export function validarContrato(c,p){
  if(!c || !/^(?:T|BOOT)-[A-Za-z0-9-]+$/.test(c.id) || c.papel!==p.papel || !Array.isArray(c.escrita) || !Array.isArray(c.leitura) || !Array.isArray(c.comandos) || !Array.isArray(c.artefatos))throw new Error('Contrato inválido');
  if(!['rascunho','planejada','autorizada'].includes(c.estado)||!['R1','R2','R3'].includes(c.risco)||!Number.isInteger(c.ciclos)||c.ciclos<0||c.ciclos>3||!Number.isInteger(c.replanejamentos)||c.replanejamentos<0||c.replanejamentos>1)throw new Error('Estado/risco/limites do contrato inválidos');
  if(c.modelo!==p.modeloPrincipal.idCli||c.esforco!==p.esforco)throw new Error('Modelo/esforço fora do perfil; reserva exige revisão explícita do contrato e catálogo');
  for(const file of [...c.escrita,...c.leitura,...c.artefatos])seguro(raiz,file.replace(/\/$/,''));
  if(c.escrita.some(f=>f.endsWith('/')||protegido(f)||!dentro(f,p.escopoEscrita)))throw new Error('Escrita fora do escopo ou protegida');
  if(c.leitura.some(f=>segredo(f)||!dentro(f,p.leitura)))throw new Error('Leitura fora do escopo');
  if(c.artefatos.some(f=>!c.escrita.includes(f)))throw new Error('Artefato fora da escrita autorizada');
  if(c.comandos.some(cmd=>!p.comandosAutorizados.includes(cmd)))throw new Error('Comando proibido');
  if(!c.criterios?.length || c.criterios[0].id!=='C1' || c.criterios[0].comando!=='npm run portao')throw new Error('C1 exige portão completo');
  return c;
}
export function contratoAtivo(base,papel){
  const estado=json(seguro(base,'orquestracao/estado-setup.json'));
  const vinculo=estado.sessoesAutorizadas?.[papel];
  if(!vinculo)throw new Error('Sessão/papel sem contrato autorizado por Lucas');
  const c=json(seguro(base,`orquestracao/tarefas/${vinculo}.json`));
  const spec=matriz[papel];
  if(!spec || c.estado!=='autorizada' || c.aprovacaoPlano?.responsavel!=='Lucas' || !c.aprovacaoPlano?.referencia)throw new Error('Plano diário sem aprovação registrada');
  return c;
}
export function caminhoFerramenta(base,p){
  if(typeof p!=='string')throw new Error('Caminho ausente');
  const normal=p.replaceAll('\\','/');
  const rel=path.isAbsolute(p)?path.relative(base,p).split(path.sep).join('/'):normal;
  seguro(base,rel.replace(/\/$/,''));
  return rel;
}
export function validarEdicao(base,papel,c,file){
  const rel=caminhoFerramenta(base,file);
  if(protegido(rel))throw new Error('Arquivo protegido');
  const max=matriz[papel]?.escrita??[];
  if(!dentro(rel,max) || !c.escrita.includes(rel))throw new Error('Arquivo fora do contrato');
  if(fs.existsSync(path.join(base,rel)) && fs.lstatSync(path.join(base,rel)).isSymbolicLink())throw new Error('Symlink');
  return rel;
}
