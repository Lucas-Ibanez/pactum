# T-005 — retorno do orquestrador sobre o ciclo 1

Run `T-005-601ee76d-8689-4113-94b7-554c2e1e4094` (gemini-4-neon-high).

- **Medição:** `tsc` com 0 erros; Vitest com 26 testes aprovados e 2 falhando. `financial_status` agora confere em todas as fotos.
- **Correção do orquestrador:** o retorno do ciclo 0 dizia que `available_documents` não divergia. Estava errado: a extração só olhou linhas de chave, não elementos de lista.
- **Falhas restantes:** as fotos de E13B e E14, por um único campo, **`available_documents`**. A saída segue a ordem do manifesto, mas a API-MOTOR v1.1 manda a ordem crescente de id por comparação de texto. Em E13B e E14 isso só aparece porque D22 fica disponível antes de D17.

## O que corrigir

Ordene `available_documents` por id crescente, com comparação simples de texto (`a < b`; por exemplo `[...ids].sort()`), depois de filtrar por `available_at ≤ as_of`. Não mexa em mais nada.
