import { rodar } from '../lib/processos.mjs';
import { validarCapacidade } from './isolamento.mjs';
import { binarioLocal } from './ferramentas_locais.mjs';

export function argumentosAgy(perfil,prompt){
  // A política nativa específica precisa ser confirmada no --help da CLI instalada.
  // Sem CLI/capacidade confirmadas, invocarAgy recusa antes de criar processo.
  return ['-p',prompt,'--model',perfil.modeloPrincipal.idCli,'--effort',perfil.esforco,'--output-format','stream-json','--mode',perfil.podeEditarFontes?'accept-edits':'plan','--sandbox','--disable-slash-commands','--print-timeout','60s'];
}
export async function invocarAgy(perfil,candidato,prompt,capacidade){
  validarCapacidade(capacidade);
  if(!capacidade?.disponivel||!capacidade?.politicaAgyValidada||!capacidade?.impedeEscritaOriginal||!capacidade?.restringeTerminal||!capacidade?.restringeLeitura)throw new Error('agy: isolamento e política da versão local não comprovados');
  return rodar(binarioLocal('agy'),argumentosAgy(perfil,prompt),{cwd:candidato,timeout:60000});
}
export function interpretarAgy(stdout){
  const partes=stdout.trim().split('\n').filter(Boolean).map(l=>JSON.parse(l));
  const envelope=partes.findLast(p=>p.event==='result')?.result??partes.at(-1)??{};
  const init=partes.find(p=>p.event==='init')?.init;
  const negacoes=partes.filter(p=>p.event==='step_update' && /denied|not permitted/i.test(JSON.stringify(p.step_update?.tool_info??'')));
  return {relatorio:envelope.response??'',status:envelope.status,modeloObservado:init?.model??envelope.model??null,esforcoObservado:init?.effort??envelope.effort??null,negacoes:[...(envelope.permission_denials??[]),...negacoes],erro:envelope.error??null};
}
