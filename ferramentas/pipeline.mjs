import fs from 'node:fs';
import crypto from 'node:crypto';
import { raiz, seguro, serializar, gravar } from './lib/arquivos.mjs';
import { comandoFixo, rodar } from './lib/processos.mjs';
import { conferirBaseline } from './guardas/baseline.mjs';
import { sanitizar } from './agentes/resultado.mjs';

// O portão verifica o candidato, não o cliente que o iniciou. O marcador do painel VS Code
// desviava os testes de guarda da CLI; os testes que precisam dele definem o próprio env.
delete process.env.CLAUDE_CODE_ENTRYPOINT;
const modo=process.argv[2];
const sequencias={
  build:['integridade','tokens','dados','vite','orcamento','marca'],
  rapido:['tokens','dados','typecheck','lint','test'],
  completo:['integridade','skills','agentes','tokens','dados','typecheck','lint','test','varredura','vite','orcamento','marca','e2e','guardas'],
  setup:['integridade','skills','agentes','tokens','dados','typecheck','lint','test','varredura','vite','orcamento','marca','e2e','guardas']
};
if(!Object.hasOwn(sequencias,modo))throw new Error('Modo de pipeline inválido');
const inicio=performance.now();
const id=`BOOT-${modo}-${crypto.randomUUID()}`;
const passos=[];let codigo=0;
const baselineExiste=fs.existsSync(seguro(raiz,'orquestracao/baseline-protecao.json'));
try{
  if(baselineExiste)conferirBaseline();
  for(const nome of sequencias[modo]){
    console.log(`\n[${nome}]`);
    // E2E-LIMITE (01/12/2026, Lucas): 600 s no e2e; a suíte da jornada com o visor de evidências passa de 180 s.
    const r=await comandoFixo(nome,{timeout:nome==='e2e'?600000:120000});
    const s={passo:nome,...r,erro:r.erro?sanitizar(r.erro):r.erro,stdout:sanitizar(r.stdout),stderr:sanitizar(r.stderr)};passos.push(s);
    process.stdout.write(s.stdout);process.stderr.write(s.stderr);
    if(r.codigo!==0||r.erro||r.timeout){codigo=r.codigo||1;break;}
  }
  if(baselineExiste)conferirBaseline();
}catch(e){codigo=1;passos.push({passo:'integridade-da-baseline',codigo:1,stderr:e.message});console.error(e.message);}
const runtimeAprovado=process.versions.node.startsWith('26.');
if(modo==='setup'&&!runtimeAprovado){console.error(`Node ${process.versions.node} executou os checks, mas a homologação Node 26 está pendente.`);if(!codigo)codigo=2;}
const commit=await rodar('git',['rev-parse','HEAD']);
const meta={id,origem:'setup',modo,codigo,node:process.versions.node,npm:'11.19.0',runtimeAprovado,commit:commit.codigo===0?commit.stdout.trim():null,duracaoMs:Math.round(performance.now()-inicio),passos,produto:'nao_implementado'};
gravar(seguro(raiz,`orquestracao/execucoes/${id}.json`),serializar(meta));
gravar(seguro(raiz,`orquestracao/execucoes/BOOT-${modo}-ultimo.json`),serializar(meta));
fs.appendFileSync(seguro(raiz,'orquestracao/log.jsonl'),JSON.stringify({origem:'setup',id,evento:'pipeline',modo,codigo,node:process.versions.node,produto:'nao_implementado'})+'\n');
console.log(`\nEvidência: orquestracao/execucoes/${id}.json; código ${codigo}.`);
process.exitCode=codigo;
