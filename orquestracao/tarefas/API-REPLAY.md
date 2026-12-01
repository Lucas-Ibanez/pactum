# API do replay v1 — contrato entre oráculo (T-006) e implementação (T-007)

Decisão do orquestrador em 01/12/2026, aprovada pelo Lucas junto com o T-006. O oráculo escreve testes contra esta interface sem ver implementação. A implementação a cumpre sem ler os testes do oráculo nem `dados/canonico/estados_esperados.json`. Mudar esta interface exige atualizar os dois contratos.

Fontes: stack §5.1 (módulo `replay`: avançar, voltar, saltar capítulo, reiniciar, URL), §5.2 (estado do caso × estado de navegação), §6.2–6.3 (tempo e visibilidade), §8.1 (`DetalheAssunto` para água, aporte, garantia e transição), §8.2 itens 2 e 3 (link e teclado) e §13.2 (grupos Replay e URL); roteiro §20.1 item 2; `docs/decisoes-integracao-setup.md` (cinco capítulos derivados de S1–S5).

## Módulo

`src/replay/navegacao.ts`. É o núcleo puro da navegação: sem React, sem `window`, `location`, `history` ou `localStorage`, sem relógio real e sem rede. A ligação com o navegador (hook React, `popstate`, listener de teclado) fica para a tarefa de interface. O replay não calcula regra de negócio: o estado do caso vem sempre de `projetar()` (API do motor v1.1).

## Exportações

```ts
import type { ProjecaoCaso } from '../dominio/projetar';

export type Foco = 'agua' | 'aporte' | 'garantia' | 'transicao';
export type Capitulo = 1 | 2 | 3 | 4 | 5;

export interface EstadoNavegacao {
  readonly evento: string;      // um dos ids de ordemEventos
  readonly foco: Foco | null;
}

export type AcaoNavegacao =
  | { readonly tipo: 'avancar' }
  | { readonly tipo: 'recuar' }
  | { readonly tipo: 'reiniciar' }
  | { readonly tipo: 'saltarCapitulo'; readonly capitulo: number }
  | { readonly tipo: 'irPara'; readonly evento: string }
  | { readonly tipo: 'focar'; readonly foco: Foco | null };

export type AvisoUrl = 'versao_diferente' | 'evento_desconhecido' | 'foco_desconhecido';
export interface LeituraUrl {
  readonly estado: EstadoNavegacao;
  readonly aviso: AvisoUrl | null;
}

export interface TeclaPressionada {
  readonly key: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
}

export const versaoCenario: string;                 // '2.0', a versão do pacote
export const focos: readonly Foco[];                 // ['agua', 'aporte', 'garantia', 'transicao']
export const capitulos: readonly { readonly numero: Capitulo; readonly eventos: readonly string[] }[];
export const estadoInicial: EstadoNavegacao;         // { evento: 'E00', foco: null }

export function capituloDe(evento: string): Capitulo;
export function reduzirNavegacao(estado: EstadoNavegacao, acao: AcaoNavegacao): EstadoNavegacao;
export function projecaoDoCursor(estado: EstadoNavegacao): ProjecaoCaso;
export function lerUrl(busca: string): LeituraUrl;
export function escreverUrl(estado: EstadoNavegacao): string;
export function acaoDaTecla(tecla: TeclaPressionada): AcaoNavegacao | null;
```

## Capítulos

São índice de navegação, não progresso de certificação (stack §4). Derivam das cenas S1–S5 do cenário; S0 e S6 não têm evento. A concatenação dos `eventos` dos cinco capítulos, nessa ordem, é exatamente `ordemEventos`.

| Capítulo | Cena | Eventos |
| --- | --- | --- |
| 1 | S1 | E00 |
| 2 | S2 | E01, E02, E03, E04 |
| 3 | S3 | E05, E06, E07 |
| 4 | S4 | E08, E09, E10, E11, E12, E13, E13B |
| 5 | S5 | E14 |

`capituloDe(id)` devolve o capítulo do evento e lança `Error` para id fora de `ordemEventos`.

## `reduzirNavegacao`

Função pura. Não muta o estado recebido, que pode estar congelado. Com uma ação inválida devolve um estado igual (`toEqual`) ao recebido. Nenhuma ação produz um `evento` fora de `ordemEventos`.

| Ação | Resultado |
| --- | --- |
| `avancar` | próximo evento de `ordemEventos`; em E14 fica em E14. Preserva `foco` |
| `recuar` | evento anterior; em E00 fica em E00. Preserva `foco` |
| `reiniciar` | `estadoInicial` (E00, `foco: null`); é o efeito da tecla Home |
| `saltarCapitulo` | primeiro evento do capítulo (1 → E00, 2 → E01, 3 → E05, 4 → E08, 5 → E14). Preserva `foco`. Capítulo que não seja inteiro de 1 a 5 é ação inválida |
| `irPara` | o evento pedido, se estiver em `ordemEventos` (comparação exata, sensível a caixa). Preserva `foco`. Id desconhecido é ação inválida, nunca outro evento por aproximação |
| `focar` | troca só o `foco` (`null` limpa); o `evento` não muda |

## `projecaoDoCursor`

Igual a `projetar(estado.evento)`. Como o estado do caso é recalculado desde E00 a cada cursor, o caminho não importa: chegar a um evento avançando, recuando, saltando capítulo, por `irPara` ou por URL dá projeções iguais (`toEqual`). O `foco` nunca altera a projeção (stack §5.2). Voltar de E14 para E00 devolve exatamente a projeção de E00, sem nada do futuro (roteiro §20.1 item 2).

## URL

`escreverUrl(estado)` devolve `?v=<versaoCenario>&evento=<id>`, acrescido de `&foco=<foco>` quando `foco` não é `null`, nessa ordem de parâmetros. Exemplo: `?v=2.0&evento=E13&foco=garantia`.

`lerUrl(busca)` aceita a busca com ou sem `?` inicial e lê os parâmetros com a semântica de `URLSearchParams`, usando o primeiro valor de cada chave e ignorando chaves desconhecidas. Um parâmetro conta como presente quando a chave existe, mesmo com valor vazio. As regras valem nesta ordem de precedência:

1. Sem `v`, `evento` e `foco`, incluindo busca vazia: `{ estado: estadoInicial, aviso: null }`.
2. `v` ausente ou diferente de `versaoCenario` (comparação exata de texto: `2.00` é diferente): `{ estado: estadoInicial, aviso: 'versao_diferente' }`.
3. `evento` presente e fora de `ordemEventos` (comparação exata; `e13`, `E13b`, `E15` e vazio são desconhecidos): `{ estado: estadoInicial, aviso: 'evento_desconhecido' }`. Com `evento` ausente, vale E00.
4. `foco` presente e fora de `focos`: `{ estado: { evento, foco: null }, aviso: 'foco_desconhecido' }`. O evento pedido é mantido, porque o foco não altera o caso.
5. Caso contrário: `{ estado: { evento, foco: foco ?? null }, aviso: null }`.

Com aviso de versão ou de evento, o estado é sempre E00, que é o oferecido ao avaliador (stack §8.2 item 2). Nunca há salto para outro evento. Ida e volta: para todo estado válido, `lerUrl(escreverUrl(e))` dá `{ estado: e, aviso: null }`.

## Teclado

`acaoDaTecla` devolve `{ tipo: 'avancar' }` para `ArrowRight`, `{ tipo: 'recuar' }` para `ArrowLeft` e `{ tipo: 'reiniciar' }` para `Home`. Devolve `null` para qualquer outra tecla e para qualquer tecla com `altKey`, `ctrlKey`, `metaKey` ou `shiftKey` verdadeiro, para não capturar atalhos do navegador como Alt+←. Decidir se o foco da página está num widget composto que usa setas (Tabs, por exemplo) cabe à interface.

## Convenções dos testes

- Vitest em `testes/*.test.ts`, ambiente node: `import { describe, it, expect, vi } from 'vitest'`.
- Importar o replay por `import { ... } from '../src/replay/navegacao'` e o motor por `import { projetar, ordemEventos } from '../src/dominio/projetar'`.
- TypeScript estrito: os testes também passam no `tsc --noEmit`.
