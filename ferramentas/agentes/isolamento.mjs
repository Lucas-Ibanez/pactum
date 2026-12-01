/** Capacidade preventiva não é inferida de diff, worktree ou flag workspace-write. */
const capacidadesEmitidas=new WeakSet();
export function validarCapacidade(c){if(!c || !capacidadesEmitidas.has(c))throw new Error('Capacidade preventiva não emitida por backend validado');}
export function capacidadeIsolamento(){
  return {disponivel:false,plataforma:process.platform,codigo:'ISOLAMENTO_NAO_COMPROVADO',backendOffline:'WSL2/Bubblewrap e Windows/MXC, com guarda nativa agy e ponte MCP BOOT fixa',evidenciaOffline:'orquestracao/relatorios/BOOT-agy-reteste-1.md',evidenciaAgyBoot:'orquestracao/execucoes/BOOT-agy-autenticado-reteste-1-resultado.json',codigoPendente:'ESCOPOS_DE_PRODUTO_NAO_HOMOLOGADOS',motivo:'Reteste agy autorizado e consumido: prova BOOT de leitura autenticada passou de ponta a ponta, com negação nativa, MCP, sete provas WSL e canário conferido. Isso não homologa execução livre, escrita, contratos de produto ou outros modelos/papéis. Codex adicional adiado; nenhuma capacidade de produto emitida.'};
}
export function exigirIsolamento(){const c=capacidadeIsolamento();if(!c.disponivel)throw new Error(`${c.codigo}: ${c.motivo}`);return c;}
