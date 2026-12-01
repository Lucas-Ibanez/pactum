import { rodar } from '../lib/processos.mjs';
import { binarioLocal } from '../agentes/ferramentas_locais.mjs';
import { ambienteBroker } from '../agentes/mxc.mjs';
import { raiz, seguro, gravar, serializar } from '../lib/arquivos.mjs';

const env=ambienteBroker();
const [c,h,g]=await Promise.all([
  rodar('codex',['login','status'],{timeout:10000,env}),
  rodar('claude',['auth','status'],{timeout:10000,env}),
  rodar(binarioLocal('agy'),['models'],{timeout:10000,env})
]);
let claude;try{claude=JSON.parse(h.stdout);}catch{claude={};}
const texto=c.stdout+'\n'+c.stderr;
const ids=['gemini-4-hydrogen-low','gemini-4-neon-high','gemini-4-carbon-high','gemini-4-argon-high'];
const resultado={origem:'setup',comandos:['codex login status','claude auth status','agy models'],chamadasInferencia:0,loginIniciado:false,credenciaisCopiadas:false,rawStdoutPersistido:false,
  codex:{codigo:c.codigo,timeout:c.timeout,autenticacao:c.codigo===0&&/logged in using chatgpt/i.test(texto)?'ChatGPT':'nao_comprovada'},
  claude:{codigo:h.codigo,timeout:h.timeout,loggedIn:claude.loggedIn===true,authMethod:['claude.ai','oauth','oauth_token'].includes(claude.authMethod)?claude.authMethod:'nao_comprovado'},
  agy:{codigo:g.codigo,timeout:g.timeout,catalogoRetornado:g.codigo===0&&g.stdout.trim().length>0,modelosDoProjetoEncontrados:ids.filter(id=>g.stdout.includes(id)),autenticacaoExigida:/authenticat|sign.?in|log.?in|not logged/i.test(g.stdout+'\n'+g.stderr)},
  limite:'Status oficial e catálogo não comprovam cota, acesso efetivo por inferência, esforço ou isolamento'};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-homologacao-sessoes.json'),serializar(resultado));
console.log(serializar(resultado));
if(resultado.codex.autenticacao!=='ChatGPT'||!resultado.claude.loggedIn||!resultado.agy.catalogoRetornado)process.exitCode=2;
