import readline from 'node:readline';
import fs from 'node:fs';
import { vinculoProva, registrarProva, provaFerramenta, argumentosFixosProva } from './agy_prova.mjs';

const c=vinculoProva(process.argv[2]);let usado=false;
const escrever=o=>process.stdout.write(JSON.stringify(o)+'\n');
for await(const l of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
  let q;try{q=JSON.parse(l);}catch{escrever({jsonrpc:'2.0',id:null,error:{code:-32700,message:'JSON inválido'}});continue;}
  if(q.id===undefined)continue;
  try{
    let result;
    if(q.jsonrpc!=='2.0')throw new Error('Protocolo inválido');
    if(q.method==='initialize'){registrarProva(c,{evento:'mcp_initialize'});result={protocolVersion:q.params?.protocolVersion??'2024-11-05',capabilities:{tools:{}},serverInfo:{name:'pactum-isolamento',version:'0.0.0'}};}
    else if(q.method==='ping')result={};
    else if(q.method==='tools/list'){registrarProva(c,{evento:'mcp_tools_list'});result={tools:[{name:'provar_isolamento',description:'Executa a prova fixa somente de leitura no WSL isolado e devolve canário e negações reais. Sem arquivos/comandos livres.',inputSchema:{type:'object',properties:{toolSummary:{type:'string',maxLength:256,description:'Resumo visual, ignorado pela execução'}},additionalProperties:false}}]};}
    else if(q.method==='tools/call'){
      if(q.params?.name!=='provar_isolamento'||typeof q.params.arguments!=='object'||!argumentosFixosProva(q.params.arguments))throw new Error('Ferramenta/argumentos fora do contrato');
      if(!fs.existsSync(c.permissao))throw new Error('Lease da prova ausente/revogada');
      if(usado)throw new Error('A prova não pode ser repetida nesta sessão');usado=true;
      fs.writeFileSync(c.usoMcp,'prova única',{flag:'wx'});
      registrarProva(c,{evento:'mcp_chamado',ferramenta:'provar_isolamento'});
      const r=await provaFerramenta(c);result={content:[{type:'text',text:JSON.stringify(r)}],isError:false};
    }else throw new Error('Método fora do contrato');
    escrever({jsonrpc:'2.0',id:q.id,result});
  }catch{registrarProva(c,{evento:'mcp_negado',metodo:['tools/call','tools/list','initialize','ping'].includes(q.method)?q.method:'outro'});escrever({jsonrpc:'2.0',id:q.id,error:{code:-32602,message:'Ação recusada pela prova de isolamento'}});}
}
