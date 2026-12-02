import fs from 'node:fs';
import { raiz, listar, seguro, json, entrada } from './lib/arquivos.mjs';
import { aprovadas } from './diagnosticar_ambiente.mjs';

export function fonteForaDaCamada(texto: string): boolean {
  return /font-family\s*:(?!\s*var\(--p-font-)/.test(texto) || /@font-face/.test(texto);
}

function varrer(): void {
  const erros:string[]=[];
  const permitir:Record<string,string>={...aprovadas,'@types/node':'26.6.11','@types/react':'19.3.3','@types/react-dom':'19.3.0'};
  const pkg=json(seguro(raiz,'package.json'));
  for(const[n,v]of Object.entries({...pkg.dependencies,...pkg.devDependencies}))if(permitir[n]!==v)erros.push(`Dependência/versão não aprovada: ${n}`);
  for(const p of listar(seguro(raiz,'src')) as string[]){
    if(p.startsWith('gerado/')||p==='estilos/tokens.css')continue;
    if(!/\.(?:ts|tsx|css)$/.test(p))continue;
    const texto=fs.readFileSync(seguro(raiz,`src/${p}`),'utf8');
    if(/dangerouslySetInnerHTML|rehype-raw|\.mdx\b/.test(texto))erros.push(`HTML bruto/MDX: ${p}`);
    if(p.startsWith('dominio/')&&/(?:from\s*|import\s*\()['"](?:react|react-dom)(?:[/'"])/.test(texto))erros.push(`React no domínio: ${p}`);
    if(/#[\da-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\(/i.test(texto))erros.push(`Cor literal no consumo: ${p}`);
    if(/\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d|(?:bg|text|border)-\[/.test(texto))erros.push(`Cor arbitrária/padrão Tailwind: ${p}`);
    if(fonteForaDaCamada(texto))erros.push(`Fonte fora da camada gerada: ${p}`);
    if(/(?:https?:)?\/\/(?:fonts\.|fonts\.googleapis|fonts\.gstatic)|@fontsource/.test(texto))erros.push(`Fonte externa/duplicada: ${p}`);
    if(/from\s*['"][^'"]*estados_esperados/.test(texto))erros.push(`Oráculo no runtime: ${p}`);
    if(p.startsWith('textos/')&&/\b(?:multa|dano causal|suspens[aã]o)\b/i.test(texto))erros.push(`Termo fora do recorte: ${p}`);
  }
  for(const pasta of ['testes','e2e'])for(const p of listar(seguro(raiz,pasta)) as string[]){if(!/\.(?:ts|mjs)$/.test(p))continue;const txt=fs.readFileSync(seguro(raiz,`${pasta}/${p}`),'utf8');if(/\.(?:skip|todo)\s*(?:\(|\.)/.test(txt))erros.push(`Teste desativado: ${pasta}/${p}`);}
  const nomes=Object.keys(process.env).filter(n=>/^VITE_.*(?:KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL)/i.test(n));
  for(const n of nomes)erros.push(`Nome público potencialmente sensível: ${n} (valor não lido)`);
  if(erros.length){console.error(erros.join('\n'));process.exitCode=1;}else console.log('Varredura de consumo, imports, dependências, nomes públicos e testes: OK. Limite: análise estática, não detector infalível de segredos.');
}

if (entrada(import.meta.url)) varrer();
