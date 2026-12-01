import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
export const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const serializar = value => JSON.stringify(value, null, 2) + '\n';
export function seguro(base, relativo) {
  if (typeof relativo !== 'string' || !relativo || relativo.includes('\\') || path.isAbsolute(relativo) || relativo.split('/').some(p => p === '..' || p === '.' || p.includes(':'))) throw new Error(`Caminho recusado: ${relativo}`);
  const absoluto = path.resolve(base, relativo);
  const limite = path.resolve(base) + path.sep;
  if (!absoluto.startsWith(limite)) throw new Error(`Escape: ${relativo}`);
  let atual = path.resolve(base);
  if (fs.existsSync(atual) && fs.lstatSync(atual).isSymbolicLink()) throw new Error(`Symlink: ${atual}`);
  for (const parte of relativo.split('/')) {
    atual = path.join(atual, parte);
    if (fs.existsSync(atual) && fs.lstatSync(atual).isSymbolicLink()) throw new Error(`Symlink recusado: ${relativo}`);
  }
  return absoluto;
}
export function listar(base, prefixo = '') {
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base, { withFileTypes: true }).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0).flatMap(item => {
    const rel = prefixo + item.name;
    if (item.isSymbolicLink()) throw new Error(`Symlink recusado: ${rel}`);
    if (['.git', 'node_modules'].includes(item.name)) return [];
    return item.isDirectory() ? listar(path.join(base, item.name), rel + '/') : [rel];
  });
}
export function gravar(file, bytes, { conflito = false, verificar = false } = {}) {
  const esperado = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes, 'utf8');
  if (fs.existsSync(file)) {
    if (fs.readFileSync(file).equals(esperado)) return;
    if (conflito || verificar) throw new Error(`Conteúdo divergente preservado: ${path.relative(raiz, file)}`);
  } else if (verificar) throw new Error(`Arquivo ausente: ${path.relative(raiz, file)}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, esperado);
}
export function inventario(base) {
  return listar(base).map(p => { const b = fs.readFileSync(seguro(base, p)); return { path: p, bytes: b.length, sha256: sha256(b) }; });
}
export function entrada(meta) {
  const atual = fileURLToPath(meta);
  return process.argv[1] && path.resolve(process.argv[1]) === atual;
}
