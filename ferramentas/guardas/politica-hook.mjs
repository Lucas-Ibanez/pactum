import path from 'node:path';
import fs from 'node:fs';
import { matriz, segredo, protegido, dentro, caminhoFerramenta, contratoAtivo, validarEdicao, comandosOrquestrador } from '../agentes/politica.mjs';
import { json, seguro } from '../lib/arquivos.mjs';

export function decidir(payload,base){
  if(path.resolve(payload.cwd??'')!==path.resolve(base))throw new Error('Hook fora da raiz controlada');
  const papel=payload.agent_type;
  if(!Object.hasOwn(matriz,papel))throw new Error('Identidade nativa ausente/não autorizada');
  const tool=payload.tool_name,input=payload.tool_input??{};
  if(['Read','Glob','Grep'].includes(tool)){
    const alvo=input.file_path??input.path;
    if(tool==='Read' && !alvo)throw new Error('Leitura sem arquivo');
    const rel=alvo?caminhoFerramenta(base,alvo):'';
    if(segredo(rel))throw new Error('Leitura de segredo proibida');
    if(tool==='Glob'){
      if(typeof input.pattern!=='string'||input.pattern.includes('..')||input.pattern.includes('\\')||input.pattern.includes(':')||input.pattern.startsWith('/'))throw new Error('Padrão Glob fora da raiz');
    }
    if(tool==='Grep' || tool==='Glob'){
      // Grep só em subárvore explícita revisada; não varre raiz/credenciais.
      if(!rel || !['src/','docs/','testes/','e2e/','design/branding/','dados/canonico/','orquestracao/'].some(p=>rel.startsWith(p)||rel===p.slice(0,-1)))throw new Error('Busca sem escopo seguro explícito');
      if(fs.existsSync(seguro(base,rel)) && fs.statSync(seguro(base,rel)).isDirectory()){
        const visitar=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.isSymbolicLink()||segredo(e.name))throw new Error('Busca atravessaria segredo/symlink');if(e.isDirectory())visitar(path.join(dir,e.name));}};
        visitar(seguro(base,rel));
      }
    }
    return 'allow';
  }
  if(['Edit','Write','MultiEdit'].includes(tool)){
    if(papel==='orquestrador'){
      const rel=caminhoFerramenta(base,input.file_path);
      if(protegido(rel)||!dentro(rel,matriz.orquestrador.escrita))throw new Error('Orquestrador fora da coordenação');
      return 'allow';
    }
    const c=contratoAtivo(base,papel);
    validarEdicao(base,papel,c,input.file_path);
    if(tool==='MultiEdit' && !Array.isArray(input.edits))throw new Error('MultiEdit inválido');
    return 'allow';
  }
  if(tool==='Bash' || tool==='PowerShell'){
    const comando=input.command;
    if(typeof comando!=='string'||input.run_in_background)throw new Error('Comando inválido');
    const estado=json(seguro(base,'orquestracao/estado-setup.json'));
    // Código candidato não roda na árvore original apenas por estar na allowlist.
    if(comandosOrquestrador.includes(comando)){
      if(!estado.terminalModeloHabilitado)throw new Error('Portão pelo modelo bloqueado: runner preventivamente isolado não comprovado; execução manual local disponível');
      throw new Error('Runner isolado não provisionado');
    }
    const m=/^node ferramentas\/agentes\/executar\.mjs --papel ([a-z-]+) --tarefa ((?:T|BOOT)-[A-Za-z0-9-]+)( --dry-run)?$/.exec(comando);
    if(papel==='orquestrador'&&m&&matriz[m[1]]&&matriz[m[1]].executor!=='claude'&&m[3])return 'allow';
    throw new Error('Terminal fora da allowlist isolada');
  }
  if(tool==='Agent'){
    if(papel!=='orquestrador'||!(input.subagent_type!=='orquestrador'&&matriz[input.subagent_type]?.executor==='claude'))throw new Error('Delegação nativa não autorizada');
    const p=matriz[input.subagent_type];
    if(input.model && input.model!==p.modeloPrincipal.idCli)throw new Error('Modelo divergente');
    if(input.effort && input.effort!==p.esforco)throw new Error('Esforço divergente');
    contratoAtivo(base,input.subagent_type);
    throw new Error('Delegação nativa aguardando smoke de identidade/modelo/esforço e guardas na CLI real');
  }
  if(tool==='Skill'){
    const skills=json(seguro(base,'orquestracao/skills.json'));
    if(!skills.proprias.includes(input.skill))throw new Error('Skill não aprovada');
    return 'allow';
  }
  throw new Error(`Ferramenta não revisada: ${tool}`);
}
