# API do motor v1 — contrato entre oráculo (T-004) e motor (T-005)

Decisão do orquestrador em 30/11/2026, por delegação do Lucas. O oráculo escreve testes contra esta interface sem ver nenhuma implementação. O motor a implementa sem ler `dados/canonico/estados_esperados.json`. Mudar esta interface exige atualizar os dois contratos.

## Módulo

`src/dominio/projetar.ts`. É domínio puro: sem React, sem relógio real (`Date.now`, `new Date()` sem argumento), sem rede e sem leitura de arquivos em runtime. Os dados vêm de `src/gerado/` (gerado por `ferramentas/compilar_dados.ts`).

## Funções exportadas

```ts
export function projetar(ate: string): ProjecaoCaso
export function blocoAgua(instante: string): 'normal' | 'alert'
export const ordemEventos: readonly string[]
export type { ProjecaoCaso } // pode ser reexportado de outro arquivo de src/dominio/
```

- **`ordemEventos`:** `['E00','E01','E02','E03','E04','E05','E06','E07','E08','E09','E10','E11','E12','E13','E13B','E14']`, na ordem canônica, com E13B entre E13 e E14.
- **`projetar(ate)`:** devolve o estado do caso conhecido até o evento `ate` (inclusive), um dos ids de `ordemEventos`. Id desconhecido lança `Error`. É determinística: duas chamadas com o mesmo id dão resultados iguais (`toEqual`), e o resultado não depende do relógio da máquina. Só usa o que está disponível até o instante do evento; um documento ou leitura ainda indisponível não entra.
- **`blocoAgua(instante)`:** recebe ISO 8601 com deslocamento (ex.: `2035-11-11T00:00:00-05:00`). Devolve `'alert'` se e somente se `2035-11-11T00:00:00-05:00 ≤ instante < 2035-11-21T00:00:00-05:00` (fim exclusivo); caso contrário, `'normal'`. Os dias 1–10 e 21–30 de novembro de 2035 são normais.

## `ProjecaoCaso`

Tem as mesmas chaves e a mesma estrutura de cada item de `dados/canonico/estados_esperados.json`, com três convenções exatas:

1. **Dinheiro em centavos inteiros.** Estes campos valem o número do arquivo (USD inteiros) × 100: `benefit_due`, `benefit_received`, `benefit_open`, `guarantee_remaining`, `draw_pending`, `payment_in_reconciliation`, `financial_exposure_for_new_draw`, `guarantee_control_for_new_requests` e `guarantee_replenishment_due`.
2. **Faixas de água em centésimos de m³, inteiras.** Em `water.normal` e `water.alert`, as chaves `interval_low_m3` e `interval_high_m3` não existem; no lugar delas ficam `interval_low_m3_x100 = 98 × observed_m3` e `interval_high_m3_x100 = 102 × observed_m3`. Equivale ao número do arquivo × 100, sem fração nem arredondamento.
3. **Ausência é `null`, nunca `0`.** Exemplos: `water.full_month_total_m3` em E00 e `replenishment_deadline` sem prazo.

Os demais campos têm o mesmo valor e tipo do arquivo: strings, booleanos, inteiros e `available_documents` na mesma ordem. Volumes (`observed_m3`, `budget_m3`, `observed_total_m3`, `full_month_total_m3`) são m³ inteiros.

## Esclarecimentos v1.1 (01/12/2026)

Duas lacunas foram apontadas pelo motor no ciclo 0. Esta seção as fecha sem alterar a v1.

- **`available_documents`:** ids dos documentos com `available_at ≤ as_of`, em ordem crescente de id por comparação de texto. Por exemplo, D08A vem antes de D08F, que vem antes de D09, e D22 é o último. A ordem do manifesto não é a ordem de saída.
- **`as_of`:** é o `recorded_at` do evento `ate`.
- **`financial_status`:** vocabulário fechado, derivado das ações financeiras ocorridas até o evento (stack §7.2, "Efeitos") e do fim da cura. A cura termina 5 dias úteis depois do aviso financeiro, às 17h (stack §7.3); em 2035 isso é 10/12 às 17h. Vale o primeiro estado da lista abaixo, de baixo para cima, cuja condição já ocorreu:

| Valor | Condição |
| --- | --- |
| `partial_receipt` | recebido confirmado menor que o devido e nenhum aviso financeiro (`issue_financial_notice`) até o evento |
| `cure_period` | aviso financeiro já emitido e o instante do evento é anterior ao fim da cura |
| `cure_expired_balance_open` | cura vencida no instante do evento, saldo ainda aberto e nenhum acionamento autorizado |
| `draw_authorized_not_received` | acionamento autorizado (`authorize_draw`), pedido em curso, sem aceite documental do banco |
| `bank_documents_accepted_not_received` | aceite documental do banco (`accept_draw_documents`), pedido em curso, ainda sem honra |
| `bank_honored_credit_pending` | honra do banco (`confirm_settlement`): valor em conciliação, crédito da beneficiária ainda não confirmado |
| `benefit_received` | crédito da beneficiária confirmado (`confirm_beneficiary_credit`); recebido igual ao devido |

Eventos sem efeito financeiro (contestação, parecer, plano, venda de ativo etc.) não mudam o estado financeiro.

## Convenções dos testes

- Vitest em `testes/*.test.ts`, ambiente node: `import { describe, it, expect, vi } from 'vitest'`.
- Importar o motor por `import { projetar, blocoAgua, ordemEventos } from '../src/dominio/projetar'`.
- Importar as expectativas por `import esperados from '../dados/canonico/estados_esperados.json'` (`resolveJsonModule` está ativo).
- TypeScript estrito: os testes também passam no `tsc --noEmit`.
