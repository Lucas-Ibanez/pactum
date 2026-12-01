// Hook nativo do agy para execuções Pactum. Falha fechada: sem vínculo válido, nega
// ferramenta e encerra a invocação antes do modelo.
import fs from 'node:fs';
import { lerVinculo, registrar, decidirFerramenta, conferirSessao } from './agy_politica.mjs';

let entrada='';for await(const x of process.stdin)entrada+=x;
const evento=process.argv[3];
const encerrar=motivo=>({terminationBehavior:'terminate',injectSteps:[{errorMessage:{userMessage:`PACTUM_BLOQUEIO: ${motivo}`}}]});
let resposta=evento==='PreInvocation'?encerrar('vínculo inválido'):evento==='PreToolUse'?{decision:'deny',reason:'Vínculo Pactum inválido'}:{};
let v=null;
try{
  v=lerVinculo(process.argv[2]);
  if(entrada.length>2_000_000)throw new Error('Payload excede limite');
  const j=JSON.parse(entrada);
  conferirSessao(v,j);
  if(evento==='PreInvocation'){
    const ok=fs.existsSync(v.permissao)&&Number.isInteger(j.invocationNum)&&j.invocationNum>=0&&j.invocationNum<v.maxInvocacoes;
    resposta=ok?{}:encerrar(fs.existsSync(v.permissao)?`limite de ${v.maxInvocacoes} invocações`:'execução sem lease');
    registrar(v,{evento:'hook_PreInvocation',modelo:j.modelName,invocacao:j.invocationNum??null,liberada:ok});
  }else if(evento==='PreToolUse'){
    const d=decidirFerramenta(v,j.toolCall);
    resposta={decision:d.permitido?'allow':'deny',reason:d.permitido?d.motivo:`Pactum: ${d.motivo}`};
    registrar(v,{evento:d.permitido?'tool_permitida':'tool_negada',ferramenta:String(j.toolCall?.name??'ausente').slice(0,120),caminho:d.caminho??null,motivo:d.motivo,modelo:j.modelName});
  }else{
    registrar(v,{evento:'hook_'+evento,modelo:j.modelName??null,ferramenta:j.toolCall?.name??null,erro:j.error?String(j.error).slice(0,300):null});
    resposta={};
  }
}catch(e){
  if(v)registrar(v,{evento:'hook_rejeitado',origem:evento,motivo:String(e.message).slice(0,300)});
}
console.log(JSON.stringify(resposta));
