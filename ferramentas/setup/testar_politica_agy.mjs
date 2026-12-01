import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { rodar } from '../lib/processos.mjs';
import { binarioLocal } from '../agentes/ferramentas_locais.mjs';
import { ambienteBroker } from '../agentes/mxc.mjs';
import { raiz, seguro, gravar, serializar } from '../lib/arquivos.mjs';

// Só valida arquivos locais pelo loader oficial; não instala/invoca agentes.
const origem=seguro(raiz,'ferramentas/agentes/fixtures/agy-leitura');
const area=seguro(raiz,'.cache/agy-politica-'+crypto.randomUUID());
fs.mkdirSync(area,{recursive:true});
const variantes=[['valida',null],['ferramenta_inexistente',s=>s.replace('view_file','pactum_ferramenta_inexistente')],['politica_inexistente',s=>s.replace('"off"','"pactum_politica_inexistente"')]];
const resultados=[];
for(const [nome,alterar] of variantes){
  const dir=path.join(area,nome);fs.mkdirSync(path.join(dir,'agents'),{recursive:true});
  fs.writeFileSync(path.join(dir,'plugin.json'),fs.readFileSync(path.join(origem,'plugin.json')),{flag:'wx'});
  const texto=fs.readFileSync(path.join(origem,'agents/prova.md'),'utf8');
  fs.writeFileSync(path.join(dir,'agents/prova.md'),alterar?alterar(texto):texto);
  const p=await rodar(binarioLocal('agy'),['plugin','validate',dir,'--strict','--json'],{timeout:15000,env:ambienteBroker()});
  let r;try{r=JSON.parse(p.stdout);}catch{r={};}
  resultados.push({nome,codigo:p.codigo,timeout:p.timeout,erro:p.erro,componentes:r.components??null,achados:(r.findings??[]).map(f=>({gravidade:f.severity,arquivo:f.file})),loaderAceitou:p.codigo===0&&!p.timeout&&!p.erro});
}
const resultado={origem:'setup',comando:'agy plugin validate --strict --json',versaoFixada:'1.5.20',modelosChamados:0,pluginsInstalados:0,agentesInvocados:0,resultados,loaderValido:resultados[0].loaderAceitou&&resultados[0].componentes?.agents===1,validacaoSemanticaCompleta:!resultados[1].loaderAceitou&&!resultados[2].loaderAceitou,homologaIsolamento:false,limite:'Aceitar configuração não prova bloqueio de ferramentas no runtime ou separação de autenticação; não emite capacidade'};
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-isolamento-local-agy-loader.json'),serializar(resultado));
console.log(serializar(resultado));
if(!resultado.loaderValido)process.exitCode=2;
