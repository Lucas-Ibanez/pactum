import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, listar, sha256, gravar, serializar, json, entrada } from '../lib/arquivos.mjs';

// Externas (SKILL-01): publicadas só a partir da preparação, com hash conferido contra REVISAO.json.
// Entram apenas Markdown de instrução/referência e a licença. Ficam fora scripts, arquivos de
// instrução de repositório (AGENTS/GEMINI/CLAUDE/README), evals, assets, metadados e MCP.
const omitirNome=new Set(['AGENTS.md','GEMINI.md','CLAUDE.md','README.md','mcp.md']);
const omitirPasta=new Set(['scripts','evals','agents','assets']);
const licenca=p=>/^licen[cs]e(?:\.[a-z]+)?$/i.test(path.posix.basename(p));
export function arquivosExternos(revisao){
  const skill=revisao.arquivos.find(a=>path.posix.basename(a.path)==='SKILL.md');
  if(!skill)throw new Error(`SKILL.md ausente na preparação de ${revisao.nome}`);
  const raizSkill=path.posix.dirname(skill.path)==='.'?'':path.posix.dirname(skill.path)+'/';
  const saida=[];
  for(const a of revisao.arquivos){
    if(licenca(a.path)){saida.push({...a,publicado:path.posix.basename(a.path)});continue;}
    if(!a.path.startsWith(raizSkill)||!a.path.endsWith('.md'))continue;
    const rel=a.path.slice(raizSkill.length);
    if(omitirNome.has(path.posix.basename(rel))||rel.split('/').some(s=>omitirPasta.has(s)))continue;
    saida.push({...a,publicado:rel});
  }
  return saida;
}
function fontes(r,publicados){
  return `# Fontes — ${r.nome}\n\nRepositório: https://github.com/${r.repo}\nCommit fixado: ${r.commit}\nCaminho: ${r.prefixo||'(raiz)'}\nAprovação: SKILL-01 (Lucas, 01/12/2026)\n\nArquivo gerado por ferramentas/agentes/sincronizar_skills.mjs a partir de orquestracao/preparacao-skills/${r.nome}/, com hash SHA-256 conferido contra REVISAO.json. ${publicados} arquivos publicados; scripts, instruções de repositório, evals, assets e metadados foram omitidos. A adaptação Pactum está em ADAPTACAO-PACTUM.md e prevalece sobre o SKILL.md.\n`;
}

export function sincronizarSkills(base=raiz,verificar=false){
  const aprovadas=json(seguro(base,'orquestracao/skills.json'));
  const externas=aprovadas.externasAtivas??[];
  const autor='.claude/skills';
  const arquivos=[];
  const entradas=fs.readdirSync(seguro(base,autor),{withFileTypes:true});
  if(entradas.some(d=>d.isSymbolicLink()||!d.isDirectory()))throw new Error('Arquivo/atalho inesperado na árvore de autoria');
  const nomes=entradas.map(d=>d.name).sort();
  if(JSON.stringify(nomes)!==JSON.stringify([...aprovadas.proprias].sort()))throw new Error('Skill não aprovada na árvore de autoria');
  if(externas.some(n=>aprovadas.proprias.includes(n)))throw new Error('Skill externa com nome de skill própria');
  for(const nome of nomes){
    if(!aprovadas.proprias.includes(nome))throw new Error(`Skill não aprovada: ${nome}`);
    const paths=listar(seguro(base,`${autor}/${nome}`));
    const texto=fs.readFileSync(seguro(base,`${autor}/${nome}/SKILL.md`),'utf8');
    if(!texto.startsWith('---\n')||!texto.includes(`name: ${nome}\n`)||!texto.includes('description:')||texto.length<350)throw new Error('Skill sem metadados/conteúdo útil');
    const extras=listar(seguro(base,`.agents/skills/${nome}`)).filter(p=>!paths.includes(p));
    if(extras.length)throw new Error('Recursos portáteis extras');
    for(const p of paths){const b=fs.readFileSync(seguro(base,`${autor}/${nome}/${p}`));const destino=`.agents/skills/${nome}/${p}`;gravar(seguro(base,destino),b,{conflito:true,verificar});arquivos.push({origem:`${autor}/${nome}/${p}`,destino,sha256:sha256(b)});}
  }
  const externasPublicadas=[];
  for(const nome of externas){
    const prep=`orquestracao/preparacao-skills/${nome}`;
    const r=json(seguro(base,`${prep}/REVISAO.json`));
    if(r.nome!==nome||!/^[a-f0-9]{40}$/.test(r.commit??''))throw new Error(`Preparação inválida: ${nome}`);
    const lista=arquivosExternos(r),esperados=[];
    for(const a of lista){
      const b=fs.readFileSync(seguro(base,a.destino));
      if(sha256(b)!==a.sha256)throw new Error(`Preparação de ${nome} diverge do hash revisado: ${a.path}`);
      const destino=`.agents/skills/${nome}/${a.publicado}`;gravar(seguro(base,destino),b,{conflito:true,verificar});
      esperados.push(a.publicado);arquivos.push({origem:`${r.repo}@${r.commit}:${a.path}`,destino,sha256:a.sha256});
    }
    const adaptacao=fs.readFileSync(seguro(base,`${prep}/ADAPTACAO-PACTUM.md`));
    const doc=Buffer.from(fontes(r,lista.length),'utf8');
    for(const [nomeArq,b,origem] of [['ADAPTACAO-PACTUM.md',adaptacao,`${prep}/ADAPTACAO-PACTUM.md`],['FONTES.md',doc,'gerado']]){
      const destino=`.agents/skills/${nome}/${nomeArq}`;gravar(seguro(base,destino),b,{conflito:true,verificar});esperados.push(nomeArq);arquivos.push({origem,destino,sha256:sha256(b)});
    }
    const extras=listar(seguro(base,`.agents/skills/${nome}`)).filter(p=>!esperados.includes(p));
    if(extras.length)throw new Error(`Recursos extras na skill externa ${nome}`);
    externasPublicadas.push({nome,repo:r.repo,commit:r.commit,arquivos:esperados.length});
  }
  const portateis=fs.existsSync(seguro(base,'.agents/skills'))?fs.readdirSync(seguro(base,'.agents/skills'),{withFileTypes:true}).map(d=>d.name).sort():[];
  if(JSON.stringify(portateis)!==JSON.stringify([...nomes,...externas].sort()))throw new Error('Inventário portátil contém skill não aprovada');
  const manifest={origem:'autoria local no bootstrap conforme arquitetura v3; autorização do prompt inicial. Externas aprovadas pelo Lucas em SKILL-01 (01/12/2026)',licenca:'conteúdo próprio do projeto; não relicencia fontes e assets de terceiros. Externas mantêm a licença de origem, publicada junto (MIT ou Apache 2.0; recortes Vercel com MIT declarado no README do commit fixado)',externas:externasPublicadas,arquivos};
  gravar(seguro(base,'orquestracao/proveniencia/skills.json'),serializar(manifest),{verificar});
  return manifest;
}
if(entrada(import.meta.url)){const m=sincronizarSkills(raiz,process.argv.includes('--verificar'));console.log(`${m.arquivos.length-m.externas.reduce((a,e)=>a+e.arquivos,0)} arquivos de skills próprias e ${m.externas.length} skills externas aprovadas conferidos.`);}
