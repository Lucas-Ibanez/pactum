import fs from 'node:fs';
import { raiz, seguro, json } from '../lib/arquivos.mjs';
import { conferirBaseline } from './baseline.mjs';
import { matriz } from '../agentes/politica.mjs';

try{
  const p=JSON.parse(fs.readFileSync(0,'utf8'));
  if(p.hook_event_name!=='SessionStart')throw new Error('Evento inválido');
  conferirBaseline();
  const spec=matriz[p.agent_type];
  if(!spec||p.model!==spec.modeloPrincipal.idCli)throw new Error('Modelo/identidade da sessão não comprovados');
  if(['CLAUDE_CODE_EFFORT_LEVEL','CLAUDE_CODE_SUBAGENT_EFFORT','ANTHROPIC_MODEL','ANTHROPIC_DEFAULT_OPUS_MODEL','ANTHROPIC_DEFAULT_SONNET_MODEL'].some(n=>Object.hasOwn(process.env,n)))throw new Error('Override de modelo/esforço presente; valores não foram lidos');
  const estado=json(seguro(raiz,'orquestracao/estado-setup.json'));
  const plano=fs.readFileSync(seguro(raiz,'orquestracao/plano.md'),'utf8');
  const escaladas=fs.readFileSync(seguro(raiz,'orquestracao/escaladas.md'),'utf8');
  console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:`Pactum: leia AGENTS.md. Produto: ${estado.aceitacaoProduto}.\n${plano.slice(0,5000)}\n${escaladas.slice(0,5000)}`}}));
}catch(e){console.error(`PACTUM: início não validado: ${e.message}`);process.exitCode=2;}
