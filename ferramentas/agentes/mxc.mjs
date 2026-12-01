// Ambiente mínimo repassado à CLI agy (broker oficial de autenticação). O backend MXC baseado
// no runtime do Codex foi removido com a decisão ARQ-01; o nome do módulo foi mantido porque
// agy_produto.mjs, que integra a política homologada, importa esta função daqui.
export function ambienteBroker(){
  return Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(?:SystemRoot|SystemDrive|windir|COMSPEC|PATHEXT|PATH|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|TEMP|TMP)$/i.test(k)));
}
