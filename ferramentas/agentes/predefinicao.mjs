/** ARQ-05 (01/12/2026, decisão do Lucas): troca a predefinição de cotas dos agentes.
 *   node ferramentas/agentes/predefinicao.mjs                       → mostra a ativa e as opções
 *   node ferramentas/agentes/predefinicao.mjs --ativar <1|2|3|4> [--autorizacao "texto"]
 * 1 gemini: todos os agentes com Gemini (cotas Google); 2 google: Gemini ou Claude pelo agy
 * (cotas Google); 3 ambas: como a 2, mas o revisor roda como subagente Claude nativo (assinatura
 * Claude). O orquestrador fica sempre na assinatura Claude.
 * A troca exige baseline de proteção íntegra antes, materializa perfis e roteamento, ajusta o
 * deny de Agent no painel, roda agentes:verificar num processo novo e só então regrava a baseline,
 * aceitando apenas mudanças nos arquivos da predefinição, com evidência em
 * orquestracao/execucoes/ARQ-05/predefinicoes/. Qualquer falha restaura os arquivos anteriores.
 * Não chama modelo, não muda a política agy homologada e não homologa modelo novo. */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { raiz, seguro, json, serializar, entrada } from '../lib/arquivos.mjs';
import { predefinicoes, resolverPredefinicao, lerPredefinicao, montarMatriz, papeisNativosDe, arquivoPredefinicao } from './politica.mjs';
import { materializar } from './configurar.mjs';
import { conferirBaseline, regravarBaseline } from '../guardas/baseline.mjs';

const pastas=['orquestracao/perfis','.claude/agents'];
export const daPredefinicao=p=>p===arquivoPredefinicao||p==='.claude/settings.json'||p==='orquestracao/roteamento.json'||/^orquestracao\/perfis\/[^/]+\.json$/.test(p)||/^\.claude\/agents\/[^/]+\.md$/.test(p);
export function ajustarSettings(settings,m){
  const delegacaoNativa=papeisNativosDe(m).some(n=>n!=='orquestrador');
  const deny=settings.permissions.deny.filter(r=>r!=='Agent');
  if(!delegacaoNativa)deny.push('Agent');
  return {...settings,permissions:{...settings.permissions,deny}};
}
function fotografar(base){
  const arquivos=[arquivoPredefinicao,'.claude/settings.json','orquestracao/roteamento.json',...pastas.flatMap(d=>(fs.existsSync(seguro(base,d))?fs.readdirSync(seguro(base,d)):[]).map(f=>`${d}/${f}`))];
  return new Map(arquivos.map(f=>[f,fs.readFileSync(seguro(base,f))]));
}
function restaurar(base,foto){
  for(const d of pastas)for(const f of (fs.existsSync(seguro(base,d))?fs.readdirSync(seguro(base,d)):[]))if(!foto.has(`${d}/${f}`))fs.rmSync(seguro(base,`${d}/${f}`));
  for(const [f,b] of foto)fs.writeFileSync(seguro(base,f),b);
}
export function ativar(valor,{base=raiz,autorizacao='Pedido do Lucas ao orquestrador no chat VS Code',agora=new Date()}={}){
  const nova=resolverPredefinicao(valor),anterior=lerPredefinicao(base);
  if(nova===anterior)return {mudou:false,ativa:nova};
  conferirBaseline(base);
  const m=montarMatriz(nova);
  const id=`${agora.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z')}-${anterior}-para-${nova}`;
  const evidencia=`orquestracao/execucoes/ARQ-05/predefinicoes/${id}.json`;
  const foto=fotografar(base);
  try{
    fs.writeFileSync(seguro(base,arquivoPredefinicao),serializar({...json(seguro(base,arquivoPredefinicao)),ativa:nova,evidencia}));
    materializar(base,{matriz:m,atualizar:true});
    const sp=seguro(base,'.claude/settings.json');
    fs.writeFileSync(sp,serializar(ajustarSettings(json(sp),m)));
    const v=spawnSync(process.execPath,[seguro(base,'ferramentas/agentes/verificar.mjs')],{cwd:base,encoding:'utf8'});
    if(v.status!==0)throw new Error(`agentes:verificar recusou a predefinição ${nova}: ${`${v.stderr}${v.stdout}`.trim().split('\n').pop()}`);
    regravarBaseline(base,{decisao:'ARQ-05',etapa:`troca de predefinição ${anterior} → ${nova}`,autorizacao,evidencia,permitidos:daPredefinicao});
  }catch(e){restaurar(base,foto);throw e;}
  fs.appendFileSync(seguro(base,'orquestracao/log.jsonl'),JSON.stringify({origem:'setup',evento:'predefinicao',de:anterior,para:nova,evidencia})+'\n');
  return {mudou:true,de:anterior,para:nova,evidencia};
}
export function descrever(base=raiz){
  const ativa=lerPredefinicao(base);
  return Object.entries(predefinicoes).map(([n,p])=>{
    const papeis=Object.entries(montarMatriz(n)).filter(([k])=>k!=='orquestrador').map(([k,x])=>`${k}=${x.executor==='claude'?'nativo:':''}${x.modeloPrincipal.idCli}`).join(' ');
    return `${n===ativa?'*':' '} ${p.numero} ${n}: ${p.titulo}\n    ${papeis}`;
  }).join('\n');
}
if(entrada(import.meta.url)){
  try{
    const i=process.argv.indexOf('--ativar'),a=process.argv.indexOf('--autorizacao');
    if(i<0)console.log(descrever());
    else{
      const r=ativar(process.argv[i+1],a>=0?{autorizacao:process.argv[a+1]}:{});
      console.log(r.mudou?`Predefinição ${r.de} → ${r.para}. Evidência: ${r.evidencia}`:`Predefinição ${r.ativa} já está ativa; nada mudou.`);
      console.log(descrever());
    }
  }catch(e){console.error(`PACTUM: ${e.message}`);process.exitCode=2;}
}
