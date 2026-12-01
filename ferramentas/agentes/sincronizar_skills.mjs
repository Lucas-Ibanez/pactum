import fs from 'node:fs';
import { raiz, seguro, listar, sha256, gravar, serializar, json, entrada } from '../lib/arquivos.mjs';

export function sincronizarSkills(base=raiz,verificar=false){
  const aprovadas=json(seguro(base,'orquestracao/skills.json'));
  const autor='.claude/skills';
  const arquivos=[];
  const entradas=fs.readdirSync(seguro(base,autor),{withFileTypes:true});
  if(entradas.some(d=>d.isSymbolicLink()||!d.isDirectory()))throw new Error('Arquivo/atalho inesperado na árvore de autoria');
  const nomes=entradas.map(d=>d.name).sort();
  if(JSON.stringify(nomes)!==JSON.stringify([...aprovadas.proprias].sort()))throw new Error('Skill não aprovada na árvore de autoria');
  for(const nome of nomes){
    if(!aprovadas.proprias.includes(nome))throw new Error(`Skill não aprovada: ${nome}`);
    const paths=listar(seguro(base,`${autor}/${nome}`));
    const texto=fs.readFileSync(seguro(base,`${autor}/${nome}/SKILL.md`),'utf8');
    if(!texto.startsWith('---\n')||!texto.includes(`name: ${nome}\n`)||!texto.includes('description:')||texto.length<350)throw new Error('Skill sem metadados/conteúdo útil');
    const extras=listar(seguro(base,`.agents/skills/${nome}`)).filter(p=>!paths.includes(p));
    if(extras.length)throw new Error('Recursos portáteis extras');
    for(const p of paths){const b=fs.readFileSync(seguro(base,`${autor}/${nome}/${p}`));const destino=`.agents/skills/${nome}/${p}`;gravar(seguro(base,destino),b,{conflito:true,verificar});arquivos.push({origem:`${autor}/${nome}/${p}`,destino,sha256:sha256(b)});}
  }
  const portateis=fs.existsSync(seguro(base,'.agents/skills'))?fs.readdirSync(seguro(base,'.agents/skills'),{withFileTypes:true}).map(d=>d.name).sort():[];
  if(JSON.stringify(portateis)!==JSON.stringify(nomes))throw new Error('Inventário portátil contém skill não aprovada');
  const manifest={origem:'autoria local no bootstrap conforme arquitetura v3; autorização do prompt inicial',licenca:'conteúdo próprio do projeto; não relicencia fontes e assets de terceiros',arquivos};
  gravar(seguro(base,'orquestracao/proveniencia/skills.json'),serializar(manifest),{verificar});
  return manifest;
}
if(entrada(import.meta.url)){sincronizarSkills(raiz,process.argv.includes('--verificar'));console.log('11 skills próprias conferidas; externas não ativadas.');}
