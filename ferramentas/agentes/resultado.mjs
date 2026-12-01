import { raiz } from '../lib/arquivos.mjs';
import { conferirVinculo } from './execucao_vinculada.mjs';

// Perfil pessoal em qualquer grafia: C:\Users\x, com barras escapadas uma ou duas vezes (JSON
// dentro de JSON), C:/Users/x e \Device\HarddiskVolumeN\Users\x.
const perfilPessoal=/(?:[A-Za-z]:|\\{1,4}Device\\{1,4}HarddiskVolume\d+)(?:\\{1,4}|\/)Users(?:\\{1,4}|\/)[^\\/"'\s:*?<>|]+/gi;
export function sanitizar(texto){return String(texto).replaceAll(raiz,'<repo>').replaceAll(raiz.replaceAll('\\','/'),'<repo>').replaceAll(raiz.replaceAll('\\','\\\\'),'<repo>').replace(perfilPessoal,'<perfil>').replace(/Bearer\s+[^\s"']+/gi,'Bearer [REMOVIDO]').replace(/\b(?:sk-[a-zA-Z0-9_-]{8,}|AIza[a-zA-Z0-9_-]{15,})\b/g,'[REMOVIDO]').replace(/((?:api[_-]?key|token|password|secret)\s*[:=]\s*)[^\s,"}]+/gi,'$1[REMOVIDO]');}
export function validarResultado(processo,resultado,execucao){
  if(processo.timeout)throw new Error('Executor excedeu timeout');
  if(processo.erro||processo.codigo!==0)throw new Error('Executor encerrou com erro/código não zero');
  if(!processo.stdout?.trim()||!resultado.relatorio?.trim())throw new Error('Resultado vazio');
  if(resultado.status!=='SUCCESS'||resultado.erro)throw new Error('Status externo não concluído');
  if(resultado.negacoes?.length || /(?:permission denied|approval denied|not permitted|operation denied|tool.*denied)/i.test(processo.stderr))throw new Error('Ação essencial negada ou negação sem classificação comprovada');
  const {runId,tarefa,candidato,modelo,esforco,arquivos}=conferirVinculo(processo,resultado,execucao);
  if(resultado.modeloObservado && resultado.modeloObservado!==modelo)throw new Error('Modelo observado divergente');
  if(resultado.esforcoObservado && resultado.esforcoObservado!==esforco)throw new Error('Esforço observado divergente');
  // Validação do transporte não concede portão, revisão, julgamento ou aprovação R3.
  return {runId,tarefa,candidato,artefatos:arquivos,relatorio:sanitizar(resultado.relatorio),modeloPedido:modelo,modeloObservado:resultado.modeloObservado??'nao_comprovado',esforcoPedido:esforco,esforcoObservado:resultado.esforcoObservado??'nao_comprovado',validoParaRevisao:Boolean(resultado.modeloObservado&&resultado.esforcoObservado),aceitavelParaIntegracao:false,codigo:processo.codigo,duracaoMs:processo.duracaoMs};
}
