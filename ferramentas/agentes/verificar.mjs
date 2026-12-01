import fs from 'node:fs';
import { raiz, seguro, json, serializar, entrada } from '../lib/arquivos.mjs';
import { matriz, trilhas, validarPerfil, provedoresPermitidos, executoresPermitidos, trilhasClaude } from './politica.mjs';

export function verificar(base=raiz){
  const externos=fs.readdirSync(seguro(base,'orquestracao/perfis')).filter(p=>p.endsWith('.json')).sort();
  const nativos=fs.readdirSync(seguro(base,'.claude/agents')).filter(p=>p.endsWith('.md')).sort();
  const esperadosNativos=Object.entries(matriz).filter(([,p])=>p.executor==='claude').map(([n])=>`${n}.md`).sort(),esperadosExternos=Object.entries(matriz).filter(([,p])=>p.executor!=='claude').map(([n])=>`${n}.json`).sort();
  if(JSON.stringify(nativos)!==JSON.stringify(esperadosNativos)||JSON.stringify(externos)!==JSON.stringify(esperadosExternos))throw new Error('Perfis materializados divergem da matriz Claude/Gemini');
  for(const [nome,p] of Object.entries(matriz)){if(!executoresPermitidos.includes(p.executor)||[p.modeloPrincipal,...p.reservas].some(m=>!provedoresPermitidos.includes(m.provedor)))throw new Error(`Provedor/executor não permitido em ${nome}`);if(p.modeloPrincipal.provedor!==(p.executor==='claude'?'anthropic':'google')||p.reservas.some(r=>r.provedor!==p.modeloPrincipal.provedor))throw new Error(`Modelo incompatível com o executor em ${nome}`);}
  for(const file of externos)validarPerfil(json(seguro(base,`orquestracao/perfis/${file}`)));
  for(const file of nativos){const nome=file.slice(0,-3),p=matriz[nome],txt=fs.readFileSync(seguro(base,`.claude/agents/${file}`),'utf8');if(!p||p.executor!=='claude'||!txt.includes(`model: ${p.modeloPrincipal.idCli}\n`)||!txt.includes(`effort: ${p.esforco}\n`))throw new Error('Perfil Claude divergente');if(/model-policy|reasoning-effort|model: (?:inherit|opus\s|sonnet\s)/.test(txt))throw new Error('Campo/alias nativo não aprovado');if(!p.escrita.length && /tools:.*(?:Edit|Write|Bash)/.test(txt))throw new Error('Revisor com ferramenta de escrita/terminal');}
  if(serializar(json(seguro(base,'orquestracao/roteamento.json')))!==serializar(trilhas))throw new Error('Roteamento alterado');
  for(const [trilha,papeis] of Object.entries(trilhas)){const [executor,...verificadores]=papeis.map(p=>matriz[p].modeloPrincipal.provedor);if(papeis.length!==3||new Set(papeis).size!==3||new Set([executor,...verificadores]).size!==2||!verificadores.some(v=>v!==executor))throw new Error('Trilha sem verificador de outro provedor');if(executor!==(trilhasClaude.includes(trilha)?'anthropic':'google'))throw new Error(`Trilha ${trilha} fora da divisão Claude/Gemini`);if(matriz[papeis[1]].escrita.length||matriz[papeis[2]].escrita.length)throw new Error('Revisor/juiz com escrita');}
  const settings=json(seguro(base,'.claude/settings.json'));
  if(settings.agent!==undefined||settings.model!==matriz.orquestrador.modeloPrincipal.idCli||settings.effortLevel!==matriz.orquestrador.esforco||settings.permissions?.defaultMode!=='acceptEdits')throw new Error('Defaults do painel divergentes da autorização');
  const entradas={SessionStart:'inicio',UserPromptSubmit:'pre',PreToolUse:'pre',PreModelSwitch:'mudanca',PostModelSwitch:'mudanca',SessionEnd:'mudanca',SubagentStop:'registrar'};
  for(const [evento,alvo] of Object.entries(entradas)){const hooks=settings.hooks[evento]?.flatMap(e=>e.hooks);if(!hooks?.length||hooks.some(h=>h.command!=='node'||JSON.stringify(h.args)!==JSON.stringify(['${CLAUDE_PROJECT_DIR}/ferramentas/guardas/entrada.mjs',alvo])||h.onFailure!=='block'||h.timeout!==10))throw new Error('Entrada por cliente divergente');}
  if(settings.statusLine?.command!=='node ferramentas/guardas/entrada.mjs status'||settings.statusLine?.refreshInterval!==1)throw new Error('Status por cliente ausente/divergente');
  return {papeis:nativos.length+externos.length,nativos:nativos.length,externos:externos.length,provedores:provedoresPermitidos,status:'validado_offline',online:'nao_executado',observacao:'Sintaxe/campos conforme docs e CLI local. Carregamento de contexto, login, modelos, esforço e hooks no host real pendentes; não consome assinatura.'};
}
if(entrada(import.meta.url))console.log(serializar(verificar()));
