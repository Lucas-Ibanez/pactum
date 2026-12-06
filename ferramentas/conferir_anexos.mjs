import fs from 'node:fs';
import { raiz, seguro, sha256, json, entrada } from './lib/arquivos.mjs';

/** Os anexos aprovados são arquivos canônicos; o prompt que os transportou é histórico. */
export function conferirAnexos(base = raiz) {
  const manifesto = json(seguro(base, 'orquestracao/proveniencia/anexos.json'));
  if (manifesto.schema !== 1 || !Array.isArray(manifesto.anexos) || manifesto.anexos.length !== 4) {
    throw new Error('Manifesto inválido: esperados quatro anexos aprovados');
  }
  const ids = new Set(), destinos = new Set();
  return manifesto.anexos.map(({ id, destino, sha256: hash }) => {
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9.-]*$/.test(id) ||
        typeof destino !== 'string' || !destino.startsWith('docs/') || !destino.endsWith('.md') ||
        typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash) || ids.has(id) || destinos.has(destino)) {
      throw new Error('Entrada inválida ou duplicada no manifesto dos anexos');
    }
    ids.add(id); destinos.add(destino);
    const bytes = fs.readFileSync(seguro(base, destino));
    if (sha256(bytes) !== hash) throw new Error(`Hash do anexo inválido: ${id}`);
    return { id, destino, sha256: hash };
  });
}

if (entrada(import.meta.url)) console.log(JSON.stringify(conferirAnexos(raiz), null, 2));
