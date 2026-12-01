import { rodar } from '../lib/processos.mjs';
import { binarioLocal } from '../agentes/ferramentas_locais.mjs';
import { ambienteBroker } from '../agentes/mxc.mjs';
import { raiz, seguro, gravar, serializar } from '../lib/arquivos.mjs';

const env=ambienteBroker();
// Codex/OpenAI descontinuado pela decisão ARQ-01; somente Claude e Gemini são conferidos.
const [h,g]=await Promise.all([
  rodar('claude',['auth','status'],{timeout:10000,env}),
  rodar(binarioLocal('agy'),['models'],{timeout:10000,env})
]);
let claude;try{claude=JSON.parse(h.stdout);}catch{claude={};}
const ids=['gemini-4-hydrogen-low','gemini-4-neon-high','gemini-4-carbon-high','gemini-4-argon-high','claude-sonnet-5-5-high','claude-opus-5-5-high']; // Claude via agy desde a ARQ-04
const resultado={origem:'setup',comandos:['claude auth status','agy models'],chamadasInferencia:0,loginIniciado:false,credenciaisCopiadas:false,rawStdoutPersistido:false,
  claude:{codigo:h.codigo,timeout:h.timeout,loggedIn:claude.loggedIn===true,authMethod:['claude.ai','oauth','oauth_token'].includes(claude.authMethod)?claude.authMethod:'nao_comprovado'},
  agy:{codigo:g.codigo,timeout:g.timeout,catalogoRetornado:g.codigo===0&&g.stdout.trim().length>0,modelosDoProjetoEncontrados:ids.filter(id=>g.stdout.includes(id)),autenticacaoExigida:/authenticat|sign.?in|log.?in|not logged/i.test(g.stdout+'\n'+g.stderr)},
  limite:'Status oficial e catálogo não comprovam cota, acesso efetivo por inferência, esforço ou isolamento'};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-homologacao-sessoes.json'),serializar(resultado));
console.log(serializar(resultado));
if(!resultado.claude.loggedIn||!resultado.agy.catalogoRetornado)process.exitCode=2;
