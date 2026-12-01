import fs from 'node:fs';
import { raiz, seguro, sha256, gravar, entrada } from './lib/arquivos.mjs';

export function extrair(base = raiz, verificar = false) {
  const texto = fs.readFileSync(seguro(base, 'PACTUM_PROMPT_SETUP_INICIAL_CODEX.md'), 'utf8');
  const re = /<!-- PACTUM_SOURCE_BEGIN id="([^"]+)" destination="([^"]+)" sha256="([a-f0-9]{64})" -->\r?\n([\s\S]*?)<!-- PACTUM_SOURCE_END id="\1" -->/g;
  const anexos = [...texto.matchAll(re)];
  if (anexos.length !== 4) throw new Error('Esperados exatamente quatro anexos');
  return anexos.map(([,id,destino,hash,conteudo]) => {
    if (sha256(conteudo) !== hash) throw new Error(`Hash do anexo inválido: ${id}`);
    gravar(seguro(base, destino), conteudo, { conflito: true, verificar });
    return { id, destino, sha256: hash };
  });
}
if (entrada(import.meta.url)) console.log(JSON.stringify(extrair(raiz, process.argv.includes('--verificar')), null, 2));
