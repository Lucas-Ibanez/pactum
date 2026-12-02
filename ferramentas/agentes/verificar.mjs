import fs from 'node:fs';
import { raiz, seguro, json, serializar, entrada } from '../lib/arquivos.mjs';
import { matriz, trilhas, validarPerfil, provedoresPermitidos, executoresPermitidos, papeisNativos, predefinicoes, predefinicaoAtiva, lerPredefinicao } from './politica.mjs';
import { evidenciaHomologacaoAgy } from './isolamento.mjs';

export function verificar(base=raiz){
  // ARQ-05: a matriz vem da predefinição ativa; o arquivo é lido de novo para pegar divergência.
  if(lerPredefinicao(base)!==predefinicaoAtiva)throw new Error('Predefinição ativa mudou depois do carregamento da política');
  const predef=predefinicoes[predefinicaoAtiva];
  // ARQ-06: na predefinição 4 não há perfil agy e o Git não versiona a pasta vazia.
  const externos=(fs.existsSync(seguro(base,'orquestracao/perfis'))?fs.readdirSync(seguro(base,'orquestracao/perfis')):[]).filter(p=>p.endsWith('.json')).sort();
  const nativos=fs.readdirSync(seguro(base,'.claude/agents')).filter(p=>p.endsWith('.md')).sort();
  const esperadosNativos=Object.entries(matriz).filter(([,p])=>p.executor==='claude').map(([n])=>`${n}.md`).sort(),esperadosExternos=Object.entries(matriz).filter(([,p])=>p.executor!=='claude').map(([n])=>`${n}.json`).sort();
  if(JSON.stringify(nativos)!==JSON.stringify(esperadosNativos)||JSON.stringify(externos)!==JSON.stringify(esperadosExternos))throw new Error(`Perfis materializados divergem da predefinição ${predefinicaoAtiva}; rode predefinicao.mjs --ativar`);
  const homologados=json(seguro(base,evidenciaHomologacaoAgy)).modelosHomologados??[];
  for(const [nome,p] of Object.entries(matriz)){
    if(!executoresPermitidos.includes(p.executor)||[p.modeloPrincipal,...p.reservas].some(m=>!provedoresPermitidos.includes(m.provedor)))throw new Error(`Provedor/executor não permitido em ${nome}`);
    if((p.executor==='claude'&&p.modeloPrincipal.provedor!=='anthropic')||p.reservas.some(r=>r.provedor!==p.modeloPrincipal.provedor))throw new Error(`Modelo incompatível com o executor em ${nome}`);
    // Assinatura Claude: o orquestrador sempre; outro papel só como subagente nativo somente leitura.
    if(nome==='orquestrador'&&p.executor!=='claude')throw new Error('O orquestrador fica sempre na assinatura Claude');
    if(nome!=='orquestrador'&&p.executor==='claude'&&p.escrita.length&&!predef.subagentesComEscrita)throw new Error(`Papel nativo ${nome} com escrita: só a predefinição 4 (ARQ-06) permite subagente nativo com escrita, sob delegação ativa`);
    // agy: só modelos homologados pela BOOT-agy-modelos; trocar de predefinição não homologa modelo novo.
    if(p.executor==='agy'&&!homologados.includes(p.modeloPrincipal.idCli))throw new Error(`Modelo ${p.modeloPrincipal.idCli} de ${nome} não homologado no agy`);
  }
  for(const file of externos)validarPerfil(json(seguro(base,`orquestracao/perfis/${file}`)));
  for(const file of nativos){const nome=file.slice(0,-3),p=matriz[nome],txt=fs.readFileSync(seguro(base,`.claude/agents/${file}`),'utf8');if(!p||p.executor!=='claude'||!txt.includes(`model: ${p.modeloPrincipal.idCli}\n`)||!txt.includes(`effort: ${p.esforco}\n`))throw new Error('Perfil Claude divergente');if(/model-policy|reasoning-effort|model: (?:inherit|opus\s|sonnet\s)/.test(txt))throw new Error('Campo/alias nativo não aprovado');if(!p.escrita.length && /tools:.*(?:Edit|Write|Bash)/.test(txt))throw new Error('Revisor com ferramenta de escrita/terminal');if(/^tools:.*Agent/m.test(txt))throw new Error('Perfil nativo com delegação Claude');}
  if(serializar(json(seguro(base,'orquestracao/roteamento.json')))!==serializar(trilhas))throw new Error('Roteamento alterado');
  for(const papeis of Object.values(trilhas)){
    const [executor,...verificadores]=papeis.map(p=>matriz[p].modeloPrincipal.provedor);
    if(papeis.length!==3||new Set(papeis).size!==3)throw new Error('Trilha precisa de executor, revisor e juiz distintos');
    if(predef.verificadorDeOutroProvedor&&!verificadores.some(v=>v!==executor))throw new Error('Trilha sem verificador de outro provedor');
    if(matriz[papeis[1]].escrita.length||matriz[papeis[2]].escrita.length)throw new Error('Revisor/juiz com escrita');
  }
  const settings=json(seguro(base,'.claude/settings.json'));
  if(settings.agent!==undefined||settings.model!==matriz.orquestrador.modeloPrincipal.idCli||settings.effortLevel!==matriz.orquestrador.esforco||settings.permissions?.defaultMode!=='acceptEdits')throw new Error('Defaults do painel divergentes da autorização');
  // Sem subagente nativo na predefinição, o painel nega Agent; com ele (predefinição 3), o hook decide por papel.
  const delegacaoNativa=papeisNativos.some(n=>n!=='orquestrador');
  if(settings.permissions?.deny?.includes('Agent')===delegacaoNativa||settings.permissions?.allow?.some(r=>r.startsWith('Agent')))throw new Error(delegacaoNativa?'Predefinição com subagente nativo exige Agent fora do deny (o hook decide por papel)':'Painel precisa negar a ferramenta Agent: nenhum subagente nativo nesta predefinição');
  const entradas={SessionStart:'inicio',UserPromptSubmit:'pre',PreToolUse:'pre',PreModelSwitch:'mudanca',PostModelSwitch:'mudanca',SessionEnd:'mudanca',SubagentStop:'registrar'};
  for(const [evento,alvo] of Object.entries(entradas)){const hooks=settings.hooks[evento]?.flatMap(e=>e.hooks);if(!hooks?.length||hooks.some(h=>h.command!=='node'||JSON.stringify(h.args)!==JSON.stringify(['${CLAUDE_PROJECT_DIR}/ferramentas/guardas/entrada.mjs',alvo])||h.onFailure!=='block'||h.timeout!==10))throw new Error('Entrada por cliente divergente');}
  if(settings.statusLine?.command!=='node ferramentas/guardas/entrada.mjs status'||settings.statusLine?.refreshInterval!==1)throw new Error('Status por cliente ausente/divergente');
  return {predefinicao:{ativa:predefinicaoAtiva,numero:predef.numero,titulo:predef.titulo,verificadorDeOutroProvedor:predef.verificadorDeOutroProvedor},papeis:nativos.length+externos.length,nativos:nativos.length,externos:externos.length,provedores:provedoresPermitidos,status:'validado_offline',online:'nao_executado',observacao:'ARQ-05: o orquestrador fica na assinatura Claude; os demais papéis seguem a predefinição ativa. Sintaxe/campos conforme docs e CLI local; não consome assinatura.'};
}
if(entrada(import.meta.url))console.log(serializar(verificar()));
