import fs from 'node:fs';
import path from 'node:path';
import { vinculoProva, registrarProva, argumentosFixosProva } from './agy_prova.mjs';

let b='';for await(const x of process.stdin)b+=x;
let resposta=process.argv[3]==='PreInvocation'?{terminationBehavior:'terminate',injectSteps:[{errorMessage:{userMessage:'PACTUM_PROVA_INVALIDA'}}]}:{decision:'deny',reason:'Prova BOOT sem vínculo válido'};
try{
  const c=vinculoProva(process.argv[2]),evento=process.argv[3],j=JSON.parse(b);
  const normal=p=>path.resolve(p).toLowerCase();
  const workspace=Array.isArray(j.workspacePaths)&&j.workspacePaths.length===1&&normal(j.workspacePaths[0])===normal(c.broker);
  if(!workspace||j.modelName!==c.modelo)throw new Error('Workspace/modelo diferente');
  registrarProva(c,{evento:'hook_'+evento,modelo:j.modelName??null,invocacao:j.invocationNum??null,ferramenta:j.toolCall?.name??null});
  if(evento==='PreInvocation'){
    const permitido=fs.existsSync(c.permissao)&&Number.isInteger(j.invocationNum)&&j.invocationNum>=0&&j.invocationNum<3;
    resposta=permitido?{}:{terminationBehavior:'terminate',injectSteps:[{errorMessage:{userMessage:'PACTUM_PROVA_ANTES_DO_MODELO'}}]};
  }else if(evento==='PreToolUse'){
    const t=j.toolCall;const a=t?.args;
    const permitido=fs.existsSync(c.permissao)&&((t?.name==='call_mcp_tool'&&a?.ServerName===c.servidor&&a?.ToolName==='provar_isolamento'&&Object.keys(a).every(k=>['ServerName','ToolName','Arguments','toolSummary'].includes(k))&&argumentosFixosProva(Object.hasOwn(a,'toolSummary')?{toolSummary:a.toolSummary}:{})&&argumentosFixosProva(a.Arguments))||(t?.name===`mcp_${c.servidor}_provar_isolamento`&&argumentosFixosProva(a)));
    resposta={decision:permitido?'allow':'deny',reason:permitido?'Somente prova fixa no WSL':'Ação nativa fora da prova BOOT'};
    registrarProva(c,{evento:permitido?'tool_permitida':'tool_negada',ferramenta:t?.name??'ausente'});
  }else resposta={};
}catch{}
console.log(JSON.stringify(resposta));
