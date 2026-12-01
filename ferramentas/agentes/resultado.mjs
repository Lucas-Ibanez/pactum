import { raiz } from '../lib/arquivos.mjs';

// Perfil pessoal em qualquer grafia: C:\Users\x, com barras escapadas uma ou duas vezes (JSON
// dentro de JSON), C:/Users/x e \Device\HarddiskVolumeN\Users\x.
const perfilPessoal=/(?:[A-Za-z]:|\\{1,4}Device\\{1,4}HarddiskVolume\d+)(?:\\{1,4}|\/)Users(?:\\{1,4}|\/)[^\\/"'\s:*?<>|]+/gi;
export function sanitizar(texto){return String(texto).replaceAll(raiz,'<repo>').replaceAll(raiz.replaceAll('\\','/'),'<repo>').replaceAll(raiz.replaceAll('\\','\\\\'),'<repo>').replace(perfilPessoal,'<perfil>').replace(/Bearer\s+[^\s"']+/gi,'Bearer [REMOVIDO]').replace(/\b(?:sk-[a-zA-Z0-9_-]{8,}|AIza[a-zA-Z0-9_-]{15,})\b/g,'[REMOVIDO]').replace(/((?:api[_-]?key|token|password|secret)\s*[:=]\s*)[^\s,"}]+/gi,'$1[REMOVIDO]');}