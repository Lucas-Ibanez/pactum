import fs from 'node:fs';
import { raiz, seguro, gravar, sha256, serializar } from '../lib/arquivos.mjs';

// Somente download de conteúdo fixado; nunca importa módulos ou executa scripts baixados.
const fontes=[
  {nome:'motion-design',repo:'lottiefiles/motion-design-skill',prefixo:'',adaptacao:'Corporate; 150–250 ms; sem loops, números animados, Lottie ou Creator MCP; redução desativa tudo.'},
  {nome:'apple-design',repo:'dickwu/apple-design-skill',ref:'ab027f0',prefixo:'',adaptacao:'Somente fundamentos web; sem Liquid Glass/convenções nativas; sem nova paleta/fonte; caixa de frase PT-BR. Submódulo somente após disponibilidade e revisão.'},
  {nome:'shadcn',repo:'shadcn-ui/ui',prefixo:'skills/shadcn',adaptacao:'CLI 4.23.1; sem init --preset, novas dependências ou tema substituto.'},
  {nome:'frontend-design',repo:'anthropics/skills',prefixo:'skills/frontend-design',adaptacao:'Briefing e kit prevalecem sobre preferências de fonte, paleta e direção visual.'},
  {nome:'web-design-guidelines',repo:'vercel-labs/agent-skills',prefixo:'skills/web-design-guidelines',adaptacao:'Regras devem ser empacotadas e fixadas, sem buscar versão flutuante na rede durante auditoria.'},
  {nome:'vercel-react-view-transitions',repo:'vercel-labs/agent-skills',prefixo:'skills/react-view-transitions',adaptacao:'Somente transições previstas; ignorar Next.js e obrigação de implementar todos os padrões.'},
  {nome:'vercel-composition-patterns',repo:'vercel-labs/agent-skills',prefixo:'skills/composition-patterns',adaptacao:'Composição React 19; sem dependências ou ampliação de escopo.'}
];
const cache=new Map();
async function obter(url,modo='json'){
  if(!['api.github.com','raw.githubusercontent.com'].includes(new URL(url).hostname))throw new Error('Host fora da allowlist');
  const r=await fetch(url,{headers:{'User-Agent':'Pactum-bootstrap','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new Error(`HTTP ${r.status}: ${url}`);
  if(modo==='json')return r.json();
  const b=Buffer.from(await r.arrayBuffer());if(b.length>3_000_000)throw new Error('Arquivo externo excede 3 MB');return b;
}
const manifesto=[];
for(const f of fontes){
  const registro={...f,status:'preparacao',aprovacao:'pendente Lucas',arquivos:[]};
  try{
    const key=`${f.repo}@${f.ref??'HEAD'}`;
    let meta=cache.get(key);
    if(!meta){const commit=await obter(`https://api.github.com/repos/${f.repo}/commits/${f.ref??'HEAD'}`);const tree=await obter(`https://api.github.com/repos/${f.repo}/git/trees/${commit.sha}?recursive=1`);if(tree.truncated)throw new Error('Árvore truncada');meta={commit:commit.sha,tree:tree.tree};cache.set(key,meta);}
    registro.commit=meta.commit;
    const entries=meta.tree.filter(e=>e.type==='blob' && (f.prefixo ? e.path.startsWith(f.prefixo+'/') || /^licen[cs]e(?:\.|$)/i.test(e.path) : true));
    if(!entries.some(e=>e.path.endsWith('SKILL.md')))throw new Error('SKILL.md não encontrado no caminho previsto');
    if(entries.length>600)throw new Error('Inventário externo excede limite de 600 arquivos');
    let total=0;
    for(const e of entries){
      if(e.mode==='120000')throw new Error('Symlink externo não aceito');
      const b=await obter(`https://raw.githubusercontent.com/${f.repo}/${meta.commit}/${e.path}`,'bytes');total+=b.length;if(total>20_000_000)throw new Error('Preparação excede 20 MB');
      const destino=`orquestracao/preparacao-skills/${f.nome}/conteudo/${e.path}`;
      gravar(seguro(raiz,destino),b,{conflito:true});
      registro.arquivos.push({path:e.path,destino,sha256:sha256(b),bytes:b.length});
    }
    const scripts=registro.arquivos.filter(e=>/\.(?:[cm]?js|ts|py|sh|ps1|cmd|bat)$/.test(e.path)).map(e=>e.path);
    const licencas=registro.arquivos.filter(e=>/licen[cs]e/i.test(e.path)).map(e=>e.path);
    registro.analise={scripts,licencas,instrucoes:registro.arquivos.filter(e=>/(?:SKILL|AGENTS?|GEMINI)\.md$/.test(e.path)).map(e=>e.path),execucao:'nenhum conteúdo baixado foi executado',revisao:'análise estática de padrões; revisão humana integral pendente'};
    const alertas=[];
    for(const e of registro.arquivos.filter(e=>/\.(?:md|sh|ps1|[cm]?js|py)$/.test(e.path))){const txt=fs.readFileSync(seguro(raiz,e.destino),'utf8');for(const [i,line]of txt.split('\n').entries())if(/(?:npx |curl |wget |fetch\(|https?:\/\/|pip install|npm install|Bash|allowed-tools)/i.test(line))alertas.push({arquivo:e.path,linha:i+1,trecho:line.slice(0,240)});}
    registro.analise.alertas=alertas;
  }catch(e){registro.status='bloqueado';registro.erro=e.message;}
  gravar(seguro(raiz,`orquestracao/preparacao-skills/${f.nome}/REVISAO.json`),serializar(registro));
  manifesto.push(registro);console.log(f.nome,registro.status,registro.commit??registro.erro);
}
gravar(seguro(raiz,'orquestracao/preparacao-skills/manifesto.json'),serializar({ativadas:[],fontes:manifesto}));
