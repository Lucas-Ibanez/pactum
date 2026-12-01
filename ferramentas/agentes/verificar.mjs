import fs from 'node:fs';
import { raiz, seguro, json, serializar, entrada } from '../lib/arquivos.mjs';
import { matriz, trilhas, validarPerfil } from './politica.mjs';

export function verificar(base=raiz){
  const externos=fs.readdirSync(seguro(base,'orquestracao/perfis')).filter(p=>p.endsWith('.json')).sort();
  const nativos=fs.readdirSync(seguro(base,'.claude/agents')).filter(p=>p.endsWith('.md')).sort();
  if(externos.length!==7||nativos.length!==4)throw new Error('A configuração deve conter exatamente 11 papéis (4+7)');
  for(const file of externos)validarPerfil(json(seguro(base,`orquestracao/perfis/${file}`)));
  for(const file of nativos){const nome=file.slice(0,-3),p=matriz[nome],txt=fs.readFileSync(seguro(base,`.claude/agents/${file}`),'utf8');if(!p||p.executor!=='claude'||!txt.includes(`model: ${p.modeloPrincipal.idCli}\n`)||!txt.includes(`effort: ${p.esforco}\n`))throw new Error('Perfil Claude divergente');if(/model-policy|reasoning-effort|model: (?:inherit|opus\s|sonnet\s)/.test(txt))throw new Error('Campo/alias nativo não aprovado');if(!p.escrita.length && /tools:.*(?:Edit|Write|Bash)/.test(txt))throw new Error('Revisor com ferramenta de escrita/terminal');}
  if(serializar(json(seguro(base,'orquestracao/roteamento.json')))!==serializar(trilhas))throw new Error('Roteamento alterado');
  for(const papeis of Object.values(trilhas)){const provedores=papeis.map(p=>matriz[p].modeloPrincipal.provedor);if(new Set(provedores).size!==3)throw new Error('Triângulo de provedores inválido');}
  const settings=json(seguro(base,'.claude/settings.json'));
  if(settings.agent!==undefined||settings.model!==matriz.orquestrador.modeloPrincipal.idCli||settings.effortLevel!==matriz.orquestrador.esforco||settings.permissions?.defaultMode!=='acceptEdits')throw new Error('Defaults do painel divergentes da autorização');
  const entradas={SessionStart:'inicio',UserPromptSubmit:'pre',PreToolUse:'pre',PreModelSwitch:'mudanca',PostModelSwitch:'mudanca',SessionEnd:'mudanca',SubagentStop:'registrar'};
  for(const [evento,alvo] of Object.entries(entradas)){const hooks=settings.hooks[evento]?.flatMap(e=>e.hooks);if(!hooks?.length||hooks.some(h=>h.command!=='node'||JSON.stringify(h.args)!==JSON.stringify(['${CLAUDE_PROJECT_DIR}/ferramentas/guardas/entrada.mjs',alvo])||h.onFailure!=='block'||h.timeout!==10))throw new Error('Entrada por cliente divergente');}
  if(settings.statusLine?.command!=='node ferramentas/guardas/entrada.mjs status'||settings.statusLine?.refreshInterval!==1)throw new Error('Status por cliente ausente/divergente');
  return {papeis:11,nativos:4,externos:7,status:'validado_offline',online:'nao_executado',observacao:'Sintaxe/campos conforme docs e CLI local. Carregamento de contexto, login, modelos, esforço e hooks no host real pendentes; não consome assinatura.'};
}
if(entrada(import.meta.url))console.log(serializar(verificar()));
