# T-005 — retorno do orquestrador sobre o ciclo 0

Run `T-005-a66aaad6-c9e4-41f3-a005-de0298353bbe` (gemini-4-neon-high). O executor declarou "bloqueado" por duas lacunas de especificação. As duas procediam e foram fechadas na API-MOTOR v1.1, seção "Esclarecimentos v1.1". Mesmo assim, o executor deixou uma implementação completa, que foi aplicada na branch `tarefa/T-005` e medida.

## Medição com os testes do oráculo (sem valores esperados)

- `compilar_dados.ts` regenera sem erro; `tsc --noEmit` tem 0 erros.
- Vitest: 16 testes passam e 12 falham.
- Passam todos os testes de critério do roteiro (2, 3, 4, 5, 7, 8, 9 e 10), as bordas de `blocoAgua`, `ordemEventos`, o determinismo e o id inválido. Passam também as fotos completas de E00 a E03.
- As fotos de E04 a E14 falham por um único campo: **`financial_status`**. Nenhum outro campo diverge, nem `available_documents`.

## O que corrigir

Só a derivação de `financial_status`, em `src/dominio/financeiro.ts` (e onde mais ela for usada), seguindo o vocabulário fechado e as condições da API-MOTOR v1.1. Não mexa no que já está certo. Continua proibido ler as expectativas ou criar tabela de resultados por evento: o estado tem de sair das ações financeiras e do fim da cura.
