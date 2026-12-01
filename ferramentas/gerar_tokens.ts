import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { raiz, seguro, json, sha256, gravar, serializar, listar, entrada } from './lib/arquivos.mjs';
import { sincronizar } from './insumos.mjs';

export const assetsPublicos = [
  'assets/logos/svg/pactum-horizontal-reverse.svg',
  'assets/fonts/IBMPlexSans-Variable.woff2','assets/fonts/IBMPlexMono-Regular.woff2',
  'assets/fonts/fonts.css','assets/fonts/OFL-Sans.txt','assets/fonts/OFL-Mono.txt'
];
export function gerar(base=raiz, verificar=false) {
  sincronizar(base,true);
  const origem='design/branding/tokens/pactum.tokens.json';
  const tokens=z.object({meta:z.object({version:z.string()}).passthrough(),brand:z.object({name:z.literal('Pactum'),tagline:z.literal('Compromissos em operação.'),signature:z.literal('Clareza para acompanhar. Evidência para agir.')}),palette:z.record(z.string(),z.string().regex(/^#[\da-f]{6}$/i)),semanticThemes:z.object({light:z.record(z.string(),z.string().regex(/^#[\da-f]{6}$/i)),dark:z.record(z.string(),z.string().regex(/^#[\da-f]{6}$/i))}),typography:z.object({sans:z.literal('IBM Plex Sans'),mono:z.literal('IBM Plex Mono'),scaleRem:z.record(z.string(),z.object({size:z.number(),line:z.number(),weight:z.number()})),mobile:z.record(z.string(),z.object({size:z.number(),line:z.number()}))}),spacingRem:z.record(z.string(),z.number()),radiiPx:z.record(z.string(),z.number()),breakpointsPx:z.record(z.string(),z.number()),motion:z.object({durationMs:z.record(z.string(),z.number()),easing:z.record(z.string(),z.string()),distancePx:z.record(z.string(),z.number()),reduced:z.string()}),shadows:z.record(z.string(),z.string())}).strict().parse(json(seguro(base,origem)));
  const hash=sha256(fs.readFileSync(seguro(base,origem)));
  const linhas=[`/* Gerado por ferramentas/gerar_tokens.ts; fonte ${origem}; SHA-256 ${hash}. */`,':root, [data-pactum-theme="light"] {'];
  const vars=(v:Record<string,string|number>,prefix='',unit='')=>{for(const[k,val]of Object.entries(v))linhas.push(`  --p-${prefix}${k}: ${val}${unit};`);};
  vars(tokens.semanticThemes.light);linhas.push('}',':root {',`  --p-font-sans: "${tokens.typography.sans}", system-ui, sans-serif;`,`  --p-font-mono: "${tokens.typography.mono}", ui-monospace, monospace;`);
  vars(tokens.palette,'brand-');vars(tokens.spacingRem,'space-','rem');vars(tokens.radiiPx,'radius-','px');
  for(const[k,v]of Object.entries(tokens.typography.scaleRem))for(const[prop,unit]of [['size','rem'],['line','rem'],['weight','']] as const)linhas.push(`  --p-type-${k}-${prop}: ${v[prop]}${unit};`);
  vars(tokens.motion.durationMs,'duration-','ms');vars(tokens.motion.easing,'ease-');vars(tokens.shadows,'shadow-');
  linhas.push('}','[data-pactum-theme="dark"] {','  color-scheme: dark;');vars(tokens.semanticThemes.dark);linhas.push('}',`@media (max-width: ${tokens.breakpointsPx.mobile-1}px) {`,':root {');
  for(const[k,v]of Object.entries(tokens.typography.mobile))for(const[prop,val]of Object.entries(v))linhas.push(`  --p-type-${k}-${prop}: ${val}rem;`);
  linhas.push('}','}');
  // Uma única ponte oficial; @theme passa pelo Tailwind no Vite.
  linhas.push(fs.readFileSync(seguro(base,'design/branding/styles/tailwind-v4.theme.css'),'utf8').trimEnd());
  linhas.push('/* Declarações oficiais; somente URLs adaptadas na camada de consumo. */');
  linhas.push(fs.readFileSync(seguro(base,'design/branding/assets/fonts/fonts.css'),'utf8').replaceAll('url("./','url("/branding/assets/fonts/').trimEnd());
  gravar(seguro(base,'src/estilos/tokens.css'),linhas.join('\n')+'\n',{verificar});
  const arquivos=[];
  const extras=listar(seguro(base,'public/branding')).filter((p:string)=>!assetsPublicos.includes(p));
  if(extras.length)throw new Error(`Assets públicos fora da allowlist: ${extras}`);
  for(const p of assetsPublicos){const b=fs.readFileSync(seguro(base,`design/branding/${p}`));gravar(seguro(base,`public/branding/${p}`),b,{verificar,conflito:true});arquivos.push({origem:`design/branding/${p}`,destino:`public/branding/${p}`,bytes:b.length,sha256:sha256(b)});}
  const proveniencia={tokens:{origem,sha256:hash,versao:tokens.meta.version,destino:'src/estilos/tokens.css'},arquivos};
  gravar(seguro(base,'orquestracao/proveniencia/marca.json'),serializar(proveniencia),{verificar});
  const css=fs.existsSync(seguro(base,'src/estilos/app.css'))?fs.readFileSync(seguro(base,'src/estilos/app.css'),'utf8'):'';
  if(verificar && (!css.includes('@import "tailwindcss"') || !css.includes('./tokens.css') || !linhas.join('\n').includes('/branding/assets/fonts/') || !css.includes('prefers-reduced-motion')))throw new Error('Imports/preferência de movimento ausentes no consumo');
  if(verificar && fs.existsSync(path.join(base,'dist')))for(const p of assetsPublicos){const b=fs.readFileSync(seguro(base,`dist/branding/${p}`));if(sha256(b)!==arquivos.find(a=>a.destino===`public/branding/${p}`)!.sha256)throw new Error(`Asset divergente no build: ${p}`);}
  return proveniencia;
}
if(entrada(import.meta.url)){gerar(raiz,process.argv.includes('--verificar'));console.log('Tokens, ponte Tailwind e seis assets públicos conferidos.');}
