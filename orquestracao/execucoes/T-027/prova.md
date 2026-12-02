# T-027 — prova do orquestrador (C2 e C3)

Script descartável que importa `fonteForaDaCamada` de ferramentas/varredura.ts com o Node 26.13.1 local, sobre o candidato aplicado (run T-027-552458b5).

```
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const alvo = pathToFileURL(path.resolve(process.argv[2])).href;
const m = await import(alvo);
const casos = [
  ['font-family: var(--p-font-x)', false],
  ['font-family:var(--p-font-x)', false],
  ['font-family: Arial', true],
  ['font-family:Arial', true],
  ['@font-face', true],
];
let ok = true;
for (const [t, esp] of casos) { const r = m.fonteForaDaCamada(t); ok &&= r === esp; console.log(JSON.stringify(t), '->', r, r === esp ? 'OK' : 'FALHA'); }
console.log('exports:', Object.keys(m).join(','));
console.log('exitCode após import:', process.exitCode ?? 'indefinido');
console.log(ok ? 'PROVA C2: 5/5' : 'PROVA C2: FALHOU');
```

Saída:

```
"font-family: var(--p-font-x)" -> false OK
"font-family:var(--p-font-x)" -> false OK
"font-family: Arial" -> true OK
"font-family:Arial" -> true OK
"@font-face" -> true OK
exports: fonteForaDaCamada
exitCode após import: indefinido
PROVA C2: 5/5
```

Linha de comando `node ferramentas/varredura.ts` sobre o candidato: mensagem "Varredura de consumo, imports, dependências, nomes públicos e testes: OK. …", código 0. Importar o módulo não imprimiu nada e não definiu process.exitCode.
