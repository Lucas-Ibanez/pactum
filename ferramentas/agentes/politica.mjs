import path from 'node:path';
import fs from 'node:fs';
import { seguro, raiz, json } from '../lib/arquivos.mjs';

const modelo=(nome,provedor,idCli)=>({nome,provedor,idCli,status:'a_validar'});
// IDs do Claude Code (assinatura Claude): o orquestrador e, só na predefinição 3, o revisor nativo.
const opus=modelo('Claude Opus 5.5','anthropic','claude-opus-5-5');
const sonnet=modelo('Claude Sonnet 5.5','anthropic','claude-sonnet-5-5');
const haiku=modelo('Claude Haiku 5.5','anthropic','claude-haiku-5-5');
// IDs do catálogo agy (`agy models`): Claude servido pela assinatura Google (ARQ-04).
const opusAgy=modelo('Claude Opus 5.5','anthropic','claude-opus-5-5-high');
const sonnetAgy=modelo('Claude Sonnet 5.5','anthropic','claude-sonnet-5-5-high');
const neon=modelo('Gemini 4 Neon','google','gemini-4-neon-high');
const hydrogen=modelo('Gemini 4 Hydrogen','google','gemini-4-hydrogen-low');
const carbon=modelo('Gemini 4 Carbon','google','gemini-4-carbon-high');
const argon=modelo('Gemini 4 Argon','google','gemini-4-argon-high');
// Decisão ARQ-01 do Lucas (30/11/2026): somente Claude e Gemini; nenhum papel usa OpenAI/Codex.
// Decisão ARQ-05 do Lucas (01/12/2026): três predefinições de cotas, trocadas por
// `node ferramentas/agentes/predefinicao.mjs --ativar <1|2|3>`. O orquestrador fica sempre na
// assinatura Claude. Escopos, skills, esforço e trilhas são iguais nas três; muda só o
// executor e o modelo de cada papel. Os nomes de papel (revisor-claude, juiz-gemini) são IDs
// históricos e não indicam o provedor vigente.
export const provedoresPermitidos=['anthropic','google'];
export const executoresPermitidos=['claude','agy'];
const papeisBase={
  batedor:{esforco:'low',escrita:[],skills:[]},
  dominio:{esforco:'high',escrita:['src/dominio/','src/replay/','ferramentas/compilar_dados.ts','ferramentas/gerar_propostas.ts'],skills:['regras-do-dominio','vazamento-temporal']},
  oraculo:{esforco:'high',escrita:['testes/'],skills:['oraculo-independente','regras-do-dominio','vazamento-temporal']},
  // ESC-01 (01/12/2026, Lucas): src/App.tsx entra no escopo da interface para montar as telas.
  interface:{esforco:'high',escrita:['src/App.tsx','src/telas/','src/ui/','src/cena/','src/textos/','src/estilos/app.css'],skills:['marca-pactum','interface-pactum','cena-isometrica','vazamento-temporal','shadcn','frontend-design','motion-design','vercel-react-view-transitions','vercel-composition-patterns','apple-design']},
  usabilidade:{esforco:'high',escrita:['e2e/'],skills:['marca-pactum','acessibilidade-e2e','vazamento-temporal','web-design-guidelines','apple-design','motion-design']},
  plataforma:{esforco:'high',escrita:['.github/workflows/','wrangler.jsonc','vite.config.ts','package.json:scripts','README.md','ferramentas/varredura.ts','ferramentas/gerar_tokens.ts'],skills:['seguranca-e-deploy']},
  'revisor-claude':{esforco:'high',escrita:[],skills:['veredito','regras-do-dominio','marca-pactum','web-design-guidelines']},
  'juiz-gemini':{esforco:'high',escrita:[],skills:['veredito']}
};
const agy=(modeloPrincipal,reservas)=>({executor:'agy',modeloPrincipal,reservas});
const nativo=(modeloPrincipal,reservas,esforco)=>({executor:'claude',modeloPrincipal,reservas,esforco});
const geminiComum={batedor:agy(hydrogen,[neon]),dominio:agy(neon,[carbon,argon]),oraculo:agy(neon,[carbon,argon]),plataforma:agy(neon,[carbon]),'juiz-gemini':agy(neon,[carbon])};
export const predefinicoes=Object.freeze({
  gemini:{numero:1,titulo:'Todos os agentes com Gemini pelas cotas da assinatura Google; orquestrador na assinatura Claude',
    verificadorDeOutroProvedor:false,
    papeis:{...geminiComum,interface:agy(neon,[carbon]),usabilidade:agy(neon,[carbon]),'revisor-claude':agy(neon,[carbon])}},
  google:{numero:2,titulo:'Agentes com Gemini ou Claude pelas cotas da assinatura Google (agy); orquestrador na assinatura Claude',
    verificadorDeOutroProvedor:true,
    papeis:{...geminiComum,interface:agy(sonnetAgy,[opusAgy]),usabilidade:agy(sonnetAgy,[opusAgy]),'revisor-claude':agy(opusAgy,[sonnetAgy])}},
  ambas:{numero:3,titulo:'Agentes com Gemini e Claude nas duas assinaturas: interface e usabilidade com Claude pela Google (agy), revisor Claude nativo pela assinatura Claude',
    verificadorDeOutroProvedor:true,
    papeis:{...geminiComum,interface:agy(sonnetAgy,[opusAgy]),usabilidade:agy(sonnetAgy,[opusAgy]),'revisor-claude':{executor:'claude',modeloPrincipal:opus,reservas:[sonnet]}}},
  // ARQ-06 (02/12/2026, Lucas): tudo na assinatura do Claude Code, com subagentes nativos. Para
  // poupar a cota semanal: Opus só no orquestrador e no juiz (esforço medium); implementadores e
  // revisor em Sonnet; batedor em Haiku; esforço calibrado por papel. Papéis com escrita só rodam
  // com delegação ativa (delegar.mjs), e o hook do painel restringe a escrita aos arquivos exatos.
  claude:{numero:4,titulo:'Todos os agentes com Claude na assinatura do Claude Code (subagentes nativos)',
    verificadorDeOutroProvedor:false,subagentesComEscrita:true,
    papeis:{batedor:nativo(haiku,[sonnet],'low'),dominio:nativo(sonnet,[opus],'high'),oraculo:nativo(sonnet,[opus],'high'),interface:nativo(sonnet,[opus],'medium'),usabilidade:nativo(sonnet,[opus],'medium'),plataforma:nativo(sonnet,[opus],'medium'),'revisor-claude':nativo(sonnet,[opus],'high'),'juiz-gemini':nativo(opus,[sonnet],'medium')}}
});
export const arquivoPredefinicao='orquestracao/predefinicao.json';
export function resolverPredefinicao(valor){
  const nome=Object.keys(predefinicoes).find(n=>n===String(valor)||String(predefinicoes[n].numero)===String(valor));
  if(!nome)throw new Error(`Predefinição desconhecida: ${valor}. Use 1 (gemini), 2 (google), 3 (ambas) ou 4 (claude)`);
  return nome;
}
export function lerPredefinicao(base=raiz){
  const ativa=json(seguro(base,arquivoPredefinicao)).ativa;
  if(!Object.hasOwn(predefinicoes,ativa))throw new Error(`Predefinição ativa inválida em ${arquivoPredefinicao}: ${ativa}`);
  return ativa;
}
export function montarMatriz(nome){
  const p=predefinicoes[nome];
  if(!p)throw new Error(`Predefinição desconhecida: ${nome}`);
  return {
    orquestrador:{executor:'claude',modeloPrincipal:opus,reservas:[sonnet],esforco:'high',escrita:['orquestracao/','processo/registro-ia.md'],skills:['contrato-de-tarefa','registro-ia']},
    ...Object.fromEntries(Object.entries(papeisBase).map(([papel,b])=>[papel,{...b,...p.papeis[papel]}]))
  };
}
export const predefinicaoAtiva=lerPredefinicao();
export const matriz=montarMatriz(predefinicaoAtiva);
// Papéis que rodam no Claude Code (assinatura Claude). Fora o orquestrador, só subagentes
// somente leitura, e só quando a predefinição ativa os declara (predefinição 3).
export const papeisNativosDe=m=>Object.entries(m).filter(([,p])=>p.executor==='claude').map(([n])=>n);
export const papeisNativos=papeisNativosDe(matriz);
// Decisão do hook do painel para a ferramenta Agent: só subagente nativo da predefinição ativa.
// Papel com escrita (só na predefinição 4) exige delegação ativa daquele papel (delegar.mjs).
export function subagenteNativoPermitido(m,tipo,delegacao=null){return tipo!=='orquestrador'&&papeisNativosDe(m).includes(tipo)&&(m[tipo].escrita.length===0||delegacao?.papel===tipo);}
// Toda trilha: executor → revisor → juiz. Nas predefinições 2 e 3 há ao menos um verificador
// de provedor diferente do executor; na 1, todos são Gemini por decisão do Lucas (ARQ-05),
// e a independência fica só na separação de papéis e contextos.
export const trilhas={dominio:['dominio','revisor-claude','juiz-gemini'],oraculo:['oraculo','revisor-claude','juiz-gemini'],interface:['interface','revisor-claude','juiz-gemini'],usabilidade:['usabilidade','revisor-claude','juiz-gemini'],plataforma:['plataforma','revisor-claude','juiz-gemini']};
export const comandosAgente=['npm run portao:rapido'];
export const comandosOrquestrador=['npm run portao','npm run portao:rapido','npm run setup:verificar','npm run agentes:verificar','npm run insumos:verificar','npm run marca:verificar','npm run skills:verificar','npm run guardas:testar'];
const prefixes=['pacto_mvp_pacote-completo_v3/','pactum_branding-design_kit_v1.1/','dados/','docs/','design/','public/branding/','src/gerado/','.claude/','.agents/','ferramentas/agentes/','ferramentas/guardas/','ferramentas/lib/','ferramentas/setup/','orquestracao/perfis/','orquestracao/proveniencia/','orquestracao/preparacao-skills/'];
const exatos=['PACTUM_PROMPT_SETUP_INICIAL_CODEX.md','AGENT.md','AGENTS.md','CLAUDE.md','package.json','package-lock.json','.npmrc','.node-version','.gitattributes','.gitignore','src/estilos/tokens.css','orquestracao/insumos.json','orquestracao/baseline-protecao.json','orquestracao/skills.json','orquestracao/estado-setup.json','orquestracao/roteamento.json','orquestracao/predefinicao.json'];
export function segredo(p){return p.split('/').some(s=>/^\.env(?:\.|$)|^\.dev\.vars(?:\.|$)|^(?:auth|credentials|secrets?)(?:\.|$)|^(?:tokens?|cookies?)\.(?:json|txt)$|\.(?:pem|key|pfx|p12)$/i.test(s)) || /(?:^|\/)(?:\.aws|\.ssh|\.codex|\.git)(?:\/|$)/.test(p);}
export function protegido(p){return exatos.includes(p)||prefixes.some(prefix=>p.startsWith(prefix))||/(?:^|\/)(?:AGENTS?|CLAUDE|GEMINI)\.md$/i.test(p)||segredo(p);}
export function dentro(p,escopos){return escopos.some(s=>s.endsWith('/')?p.startsWith(s):p===s);}
export function validarPerfil(perfil,m=matriz){
  const spec=m[perfil.papel];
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
