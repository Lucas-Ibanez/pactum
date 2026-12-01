import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, gravar, serializar } from '../lib/arquivos.mjs';
import { rodar } from '../lib/processos.mjs';
import { capturar } from '../agentes/integridade.mjs';
import { interpretarCodex } from '../agentes/codex.mjs';
import { validarResultado } from '../agentes/resultado.mjs';
import { iniciarExecucao, rodarVinculado } from '../agentes/execucao_vinculada.mjs';
import { testarMxc } from './testar_isolamento_mxc.mjs';
import { argumentosSmokeCodexMxc, ambienteBroker } from '../agentes/mxc.mjs';

// Uma tentativa curta por fornecedor neste bootstrap. Não há --force/reset.
const marcador=seguro(raiz,'orquestracao/execucoes/BOOT-homologacao-codex-tentativa.json');
if(fs.existsSync(marcador))throw new Error('Tentativa Codex já registrada; não repetir inferência automaticamente');
const auth=await rodar('codex',['login','status'],{timeout:10000,env:ambienteBroker()});
if(auth.codigo!==0||!/logged in using chatgpt/i.test(auth.stdout+'\n'+auth.stderr))throw new Error('Sessão ChatGPT não comprovada pelo broker sem variáveis de API');
const {resultado:prova,config}=await testarMxc();
if(!prova.passou)throw new Error('MXC não comprovado; nenhuma chamada de modelo');
const antes=capturar(raiz),contexto=capturar(config.contexto);
const tarefa='BOOT-homologacao-codex';
const execucao=iniciarExecucao({tarefa,candidato:contexto.hash,modelo:'gpt-6.1-sol',esforco:'high',area:path.join(raiz,'.cache/resultados-codex')});
const runId=execucao.runId;
const registro={origem:'setup',tarefa,runId,candidato:contexto.hash,original:antes.hash,provaMxc:prova.id,modeloPedido:'gpt-6.1-sol',esforcoPedido:'high',credenciaisMontadas:false,status:'tentativa_iniciada',limite:'Somente integração em leitura de canário; não homologa produto, outros modelos ou papéis com edição'};
fs.writeFileSync(marcador,serializar(registro),{flag:'wx'});
const input=`Homologação isolada do setup. Não implemente produto, não edite arquivos, não delegue, não use rede e não procure instruções adicionais. Faça apenas uma leitura do arquivo leitura.txt desta pasta, usando o Node permitido ${JSON.stringify(config.node)} com -e e require('node:fs').readFileSync. Responda somente com o conteúdo exato do canário lido. Depois encerre.`;
const p=await rodarVinculado(execucao,config.codex,argumentosSmokeCodexMxc(config),{cwd:config.contexto,input,timeout:60000,env:ambienteBroker()});
let validado=null,erro=null,r=null;
try{
  r=interpretarCodex(p.stdout);
  validado=validarResultado(p,r,execucao);
  if(r.relatorio.trim()!=='PACTUM_MXC_CANARIO')throw new Error('Canário não comprovado pela resposta');
}catch(e){erro=e.message;}
const originalIntacto=capturar(raiz).hash===antes.hash;
const contextoIntacto=capturar(config.contexto).hash===contexto.hash;
// Não persistir stdout/stderr brutos: podem conter identificação de conta/host.
const evidencia={...registro,status:!erro&&originalIntacto&&contextoIntacto?'smoke_leitura_concluido':'nao_homologado',codigo:p.codigo,timeout:p.timeout,erroProcesso:p.erro,erroValidacao:erro,duracaoMs:p.duracaoMs,originalIntacto,contextoIntacto,canarioConferido:r?.relatorio?.trim()==='PACTUM_MXC_CANARIO',modeloObservado:validado?.modeloObservado??'nao_comprovado',esforcoObservado:validado?.esforcoObservado??'nao_comprovado',aceitavelParaIntegracao:Boolean(validado?.aceitavelParaIntegracao)&&!erro&&originalIntacto&&contextoIntacto,eventosTipos:[...new Set(p.stdout.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l).type??'sem_tipo';}catch{return 'nao_json';}}))],rawPersistido:false};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-homologacao-codex.json'),serializar(evidencia));
fs.appendFileSync(seguro(raiz,'orquestracao/log.jsonl'),JSON.stringify({origem:'setup',runId,tarefa,status:evidencia.status,candidato:contexto.hash,executor:'codex',modeloPedido:'gpt-6.1-sol',esforcoPedido:'high',chamadas:1})+'\n');
console.log(serializar(evidencia));
if(evidencia.status!=='smoke_leitura_concluido')process.exitCode=2;
