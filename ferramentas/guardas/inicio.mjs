import fs from 'node:fs';
import { raiz, seguro, json } from '../lib/arquivos.mjs';
import { conferirBaseline } from './baseline.mjs';
import { iniciarSessao } from './sessao.mjs';

try{
  const input=fs.readFileSync(0,'utf8');if(input.length>1_000_000)throw new Error('Payload de hook excede limite');
  const p=JSON.parse(input);
  if(p.hook_event_name!=='SessionStart')throw new Error('Evento inválido');
  conferirBaseline();
  const sessao=iniciarSessao(p);
  if(sessao.estado==='consulta'){
    console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:'Pactum: chat VSCode habilitado para conversa, leitura e planejamento. Papel de política vem da configuração protegida; modelo não foi declarado comprovado para escrita. Leia AGENTS.md e orquestracao/ROTEIRO-21H.md. Não editar, executar terminal, delegar, usar MCP/skills externas ou iniciar MVP. Abertura das fixtures e comandos do roteiro são manuais pelo Lucas.'}}));process.exit(0);
  }
  const estado=json(seguro(raiz,'orquestracao/estado-setup.json'));
  const plano=fs.readFileSync(seguro(raiz,'orquestracao/plano.md'),'utf8');
  const escaladas=fs.readFileSync(seguro(raiz,'orquestracao/escaladas.md'),'utf8');
  console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:`Pactum: identidade em quarentena até status line nativa conferir modelo/esforço. Nenhum prompt/ferramenta autorizado só pelo início. Leia AGENTS.md. Produto: ${estado.aceitacaoProduto}.\n${plano.slice(0,4000)}\n${escaladas.slice(0,4000)}`}}));
}catch(e){console.log(JSON.stringify({continue:false,stopReason:`PACTUM: início não validado: ${e.message}`}));}
