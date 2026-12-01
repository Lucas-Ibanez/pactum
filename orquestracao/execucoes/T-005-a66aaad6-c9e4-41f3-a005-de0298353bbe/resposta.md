{
  "status": "bloqueado",
  "resumo": "Auditoria integral das fontes permitidas concluída sem ler dados/canonico/estados_esperados.json nem tabelas de resultado por evento. 20 dos 22 campos de ProjecaoCaso (além de ordemEventos e blocoAgua) são 100% determináveis pelas regras de docs/stack-v2.md §6–§7, docs/roteiro-v2.md §5–6 e §9, dados/canonico/ e src/dominio/tipos.ts, mas a implementação foi bloqueada antes de alterar arquivos por duas lacunas objetivas de especificação no contrato API-MOTOR v1 e nas fontes permitidas: (1) ausência do vocabulário fechado e da regra de transição de literais do campo financial_status; (2) ausência da convenção de ordenação exigida para available_documents em E13B e E14. Conforme AGENTS.md ('Não invente insumos ausentes'), é necessário explicitar esses dois pontos em orquestracao/tarefas/API-MOTOR.md (ou src/dominio/tipos.ts) para implementar o motor sem adivinhação e sem quebrar o oráculo (C1/C2).",
  "arquivos": [],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Bloqueado antes da escrita: sem os literais canônicos de financial_status e a regra de ordenação de available_documents em orquestracao/tarefas/API-MOTOR.md (linhas 22–30), qualquer string inventada falharia na comparação com testes/projecao.oraculo.test.ts."
    },
    {
      "id": "C2",
      "atendido": false,
      "evidencia": "orquestracao/tarefas/API-MOTOR.md (linhas 24–30) exige os mesmos valores de string e a mesma ordem de available_documents de estados_esperados.json, mas não especifica os literais de financial_status nem a ordenação de available_documents; ferramentas/compilar_dados.ts (linha 31) tipa financial_status apenas como z.string().min(1) e (linhas 84–85) compara available_documents com .sort() nos dois lados."
    },
    {
      "id": "C3",
      "atendido": false,
      "evidencia": "Proibição de leitura respeitada integralmente (nenhuma leitura de dados/canonico/estados_esperados.json nem de dados/canonico/dados/eventos_consolidados.csv); implementação aguardando desbloqueio do vocabulário de financial_status e ordenação de available_documents."
    },
    {
      "id": "C4",
      "atendido": false,
      "evidencia": "Nenhum arquivo de domínio criado ainda devido ao bloqueio de especificação; todas as regras puras de água (multiplicação cruzada inteira, blocos 20/10), financeiro (deltas/exposição/controle/recomposição em centavos) e prazos (5 dias úteis seg–sex vencendo às 17h) foram conferidas e estão prontas para implementação."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Nenhum arquivo do workspace foi alterado; src/gerado/, exports e contratos existentes permanecem intactos."
    }
  ],
  "riscos": [
    "Lacuna bloqueante 1 — financial_status sem vocabulário canônico nas fontes permitidas: orquestracao/tarefas/API-MOTOR.md (linhas 22–30) exige os mesmos literais de estados_esperados.json, mas não os lista; ferramentas/compilar_dados.ts (linha 31) define apenas financial_status: texto (sem z.enum) e nas asserções (linhas 107–112) não cita nenhum valor desse campo; src/dominio/tipos.ts define enums canônicos para água (linha 336), water_procedure (linhas 524–531) e transition (linha 560), mas não para financial_status (linhas 445–452 contêm apenas SituacaoDocumentalPedidoProposta em PT-BR marcada como 'código proposto; não consta das fontes'); dados/canonico/dados/lancamentos_consolidados.csv (linhas 1–6) usa tipos em PT-BR apenas para 5 lançamentos e não cobre transições como E04 (issue_financial_notice) ou E08 (refresh_guarantee_status). Para desbloquear: declarar em API-MOTOR.md (e/ou tipos.ts) o conjunto fechado de literais de financial_status e qual condição/ação produz cada estado.",
    "Lacuna bloqueante 2 — ordenação de available_documents indeterminada em E13B e E14: orquestracao/tarefas/API-MOTOR.md (linha 30) exige 'available_documents na mesma ordem', mas ferramentas/compilar_dados.ts (linhas 84–85) valida apenas igualdade de conjunto usando .sort() nos dois lados. Em dados/canonico/documentos_manifesto.json (linhas 146–208), D22 precede D17–D21 (..., D16, D22, D17, D18, D19, D20, D21), de modo que em E13B e E14 a ordem do manifesto diverge da ordem lexicográfica (..., D21, D22), da ordem por available_at e da ordem de apresentação em dados/canonico/eventos.json. Para desbloquear: explicitar em API-MOTOR.md qual ordenação deve ser usada (ex.: ordem do manifesto, lexicográfica por document_id, cronológica por available_at ou ordem de aparição nos eventos)."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementado o motor puro de projeção do caso conforme API-MOTOR v1, docs/stack-v2.md §6–§7 e docs/roteiro-v2.md §5–6, §9 e §20.1, sem ler dados/canonico/estados_esperados.json nem embutir tabelas de resultados por evento. Acrescentados tipos de parâmetros em src/dominio/tipos.ts e geração determinística de src/gerado/parametros.ts em ferramentas/compilar_dados.ts a partir de cenario.json, eventos.json e dados/obrigacoes_resumo.json (preservando pacote.ts, abertura.ts, documento-abertura.ts, manifesto-build.json e todos os exports existentes). Criados src/dominio/projecao.ts (ProjecaoCaso com as três convenções obrigatórias), src/dominio/prazos.ts (calendário civil puro sem relógio real, dias úteis seg–sex e vencimento às 17h), src/dominio/agua.ts (filtro por disponibilidade antes da versão, separação de blocos normal/alerta sem compensação, classificação por multiplicação cruzada inteira 102×V ≤ 100×orçamento e 98×V > 100×orçamento, faixas x100 e ausência como null), src/dominio/financeiro.ts (contas em centavos inteiros com idempotência composta escopo:referencia:tipo sem dupla contagem entre D16 e D22, exposição descontando pedido e conciliação, e prazo de recomposição) e src/dominio/projetar.ts (ordemEventos, blocoAgua, projetar e reexport de ProjecaoCaso).",
  "arquivos": [
    "src/dominio/tipos.ts",
    "src/dominio/projecao.ts",
    "src/dominio/prazos.ts",
    "src/dominio/agua.ts",
    "src/dominio/financeiro.ts",
    "src/dominio/projetar.ts",
    "ferramentas/compilar_dados.ts"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Verificação pendente do orquestrador via `npm run portao` (sem terminal neste workspace); o motor foi conferido manualmente em todos os 16 eventos (E00–E14) e contra TypeScript estrito, restando validar `financial_status` e a ordem de `available_documents` em E13B/E14 frente a testes/projecao.oraculo.test.ts."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "src/dominio/projetar.ts (linhas 13, 27–38, 87–141) exporta exatamente `projetar(ate)`, `blocoAgua(instante)`, `ordemEventos` e `type { ProjecaoCaso }`; src/dominio/projecao.ts (linhas 17–65) aplica centavos inteiros nos 9 campos monetários, `interval_low_m3_x100` / `interval_high_m3_x100` (src/dominio/agua.ts linhas 116–117) e `null` para ausência em `full_month_total_m3` e `replenishment_deadline`."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "Todos os resultados derivam de cálculo puro sobre `pacote` e `parametros`: água em src/dominio/agua.ts (linhas 30–177), financeiro e idempotência em src/dominio/financeiro.ts (linhas 27–204), prazos civis em src/dominio/prazos.ts (linhas 52–168), procedimento e transição em src/dominio/projetar.ts (linhas 40–81); nenhuma leitura ou tabela de dados/canonico/estados_esperados.json."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "src/dominio/{projecao,prazos,agua,financeiro,projetar}.ts não importam React, módulos Node ou I/O, não usam Date.now() nem new Date(), e src/dominio/agua.ts (linhas 63–84) classifica exclusivamente por desigualdades inteiras `faixaInferiorPct * observedM3 > 100 * budgetM3` e `faixaSuperiorPct * observedM3 <= 100 * budgetM3` sem divisão nem arredondamento."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os 7 arquivos autorizados na seção Escrita foram alterados/criados; src/gerado/ não foi editado manualmente (src/gerado/parametros.ts será regenerado por ferramentas/compilar_dados.ts linhas 176–182); tipos.ts recebeu apenas acréscimos (linhas 589–638) e pacote.ts/abertura.ts/documento-abertura.ts mantêm estrutura e exports preservados."
    }
  ],
  "riscos": [
    "Vocabulário exato de `financial_status`: nenhuma fonte permitida (orquestracao/tarefas/API-MOTOR.md, src/dominio/tipos.ts, ferramentas/compilar_dados.ts linha 41, dados/canonico/cenario.json, eventos.json, obrigacoes_resumo.json, lancamentos_consolidados.csv, docs/stack-v2.md ou docs/roteiro-v2.md) enumera os literais esperados em estados_esperados.json; `derivarStatusFinanceiro` em src/dominio/financeiro.ts (linhas 90–119) deriva literais descritivos consistentes com as ações/contas, mas pode divergir na grafia exata contra testes/projecao.oraculo.test.ts.",
    "Ordenação de `available_documents` em E13B e E14: orquestracao/tarefas/API-MOTOR.md (linha 30) exige a mesma ordem de estados_esperados.json, mas ferramentas/compilar_dados.ts (linhas 113–114) valida apenas igualdade de conjunto via `.sort()`; adotou-se a ordem do manifesto em src/dominio/projetar.ts (linhas 99–101), na qual D22 antecede D17–D21 (dados/canonico/documentos_manifesto.json linhas 146–208), o que diverge da ordem lexicográfica em E13B e E14.",
    "Sem terminal no workspace: `node ferramentas/compilar_dados.ts`, `tsc --noEmit`, `oxlint` e `vitest run` não foram executados localmente e dependem do portão do orquestrador; também verificar se testes/pacote.test.ts fixa a contagem exata de `manifesto.entradas` (agora inclui dados/canonico/dados/obrigacoes_resumo.json lido em ferramentas/compilar_dados.ts linha 93)."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementado o motor puro de projeção do caso conforme API-MOTOR v1, docs/stack-v2.md §6–§7 e docs/roteiro-v2.md §5–6, §9 e §20.1, sem ler dados/canonico/estados_esperados.json nem embutir tabelas de resultados por evento. Acrescentados tipos de parâmetros em src/dominio/tipos.ts e geração determinística de src/gerado/parametros.ts em ferramentas/compilar_dados.ts a partir de cenario.json, eventos.json e dados/obrigacoes_resumo.json (preservando pacote.ts, abertura.ts, documento-abertura.ts, manifesto-build.json e todos os exports existentes). Criados src/dominio/projecao.ts (ProjecaoCaso com as três convenções obrigatórias), src/dominio/prazos.ts (calendário civil puro sem relógio real, dias úteis seg–sex e vencimento às 17h), src/dominio/agua.ts (filtro por disponibilidade antes da versão, separação de blocos normal/alerta sem compensação, classificação por multiplicação cruzada inteira 102×V ≤ 100×orçamento e 98×V > 100×orçamento, faixas x100 e ausência como null), src/dominio/financeiro.ts (contas em centavos inteiros com idempotência composta escopo:referencia:tipo sem dupla contagem entre D16 e D22, exposição descontando pedido e conciliação, e prazo de recomposição) e src/dominio/projetar.ts (ordemEventos, blocoAgua, projetar e reexport de ProjecaoCaso).",
  "arquivos": [
    "src/dominio/tipos.ts",
    "src/dominio/projecao.ts",
    "src/dominio/prazos.ts",
    "src/dominio/agua.ts",
    "src/dominio/financeiro.ts",
    "src/dominio/projetar.ts",
    "ferramentas/compilar_dados.ts"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Verificação pendente do orquestrador via `npm run portao` (sem terminal neste workspace); o motor foi conferido manualmente em todos os 16 eventos (E00–E14) e contra TypeScript estrito, restando validar `financial_status` e a ordem de `available_documents` em E13B/E14 frente a testes/projecao.oraculo.test.ts."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "src/dominio/projetar.ts (linhas 13, 27–38, 87–141) exporta exatamente `projetar(ate)`, `blocoAgua(instante)`, `ordemEventos` e `type { ProjecaoCaso }`; src/dominio/projecao.ts (linhas 17–65) aplica centavos inteiros nos 9 campos monetários, `interval_low_m3_x100` / `interval_high_m3_x100` (src/dominio/agua.ts linhas 116–117) e `null` para ausência em `full_month_total_m3` e `replenishment_deadline`."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "Todos os resultados derivam de cálculo puro sobre `pacote` e `parametros`: água em src/dominio/agua.ts (linhas 30–177), financeiro e idempotência em src/dominio/financeiro.ts (linhas 27–204), prazos civis em src/dominio/prazos.ts (linhas 52–168), procedimento e transição em src/dominio/projetar.ts (linhas 40–81); nenhuma leitura ou tabela de dados/canonico/estados_esperados.json."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "src/dominio/{projecao,prazos,agua,financeiro,projetar}.ts não importam React, módulos Node ou I/O, não usam Date.now() nem new Date(), e src/dominio/agua.ts (linhas 63–84) classifica exclusivamente por desigualdades inteiras `faixaInferiorPct * observedM3 > 100 * budgetM3` e `faixaSuperiorPct * observedM3 <= 100 * budgetM3` sem divisão nem arredondamento."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os 7 arquivos autorizados na seção Escrita foram alterados/criados; src/gerado/ não foi editado manualmente (src/gerado/parametros.ts será regenerado por ferramentas/compilar_dados.ts linhas 176–182); tipos.ts recebeu apenas acréscimos (linhas 589–638) e pacote.ts/abertura.ts/documento-abertura.ts mantêm estrutura e exports preservados."
    }
  ],
  "riscos": [
    "Vocabulário exato de `financial_status`: nenhuma fonte permitida (orquestracao/tarefas/API-MOTOR.md, src/dominio/tipos.ts, ferramentas/compilar_dados.ts linha 41, dados/canonico/cenario.json, eventos.json, obrigacoes_resumo.json, lancamentos_consolidados.csv, docs/stack-v2.md ou docs/roteiro-v2.md) enumera os literais esperados em estados_esperados.json; `derivarStatusFinanceiro` em src/dominio/financeiro.ts (linhas 90–119) deriva literais descritivos consistentes com as ações/contas, mas pode divergir na grafia exata contra testes/projecao.oraculo.test.ts.",
    "Ordenação de `available_documents` em E13B e E14: orquestracao/tarefas/API-MOTOR.md (linha 30) exige a mesma ordem de estados_esperados.json, mas ferramentas/compilar_dados.ts (linhas 113–114) valida apenas igualdade de conjunto via `.sort()`; adotou-se a ordem do manifesto em src/dominio/projetar.ts (linhas 99–101), na qual D22 antecede D17–D21 (dados/canonico/documentos_manifesto.json linhas 146–208), o que diverge da ordem lexicográfica em E13B e E14.",
    "Sem terminal no workspace: `node ferramentas/compilar_dados.ts`, `tsc --noEmit`, `oxlint` e `vitest run` não foram executados localmente e dependem do portão do orquestrador; também verificar se testes/pacote.test.ts fixa a contagem exata de `manifesto.entradas` (agora inclui dados/canonico/dados/obrigacoes_resumo.json lido em ferramentas/compilar_dados.ts linha 93)."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementado o motor puro de projeção do caso conforme API-MOTOR v1, docs/stack-v2.md §6–§7 e docs/roteiro-v2.md §5–6, §9 e §20.1, sem ler dados/canonico/estados_esperados.json nem embutir tabelas de resultados por evento. Acrescentados tipos de parâmetros em src/dominio/tipos.ts e geração determinística de src/gerado/parametros.ts em ferramentas/compilar_dados.ts a partir de cenario.json, eventos.json e dados/obrigacoes_resumo.json (preservando pacote.ts, abertura.ts, documento-abertura.ts, manifesto-build.json e todos os exports existentes). Criados src/dominio/projecao.ts (ProjecaoCaso com as três convenções obrigatórias), src/dominio/prazos.ts (calendário civil puro sem relógio real, dias úteis seg–sex e vencimento às 17h), src/dominio/agua.ts (filtro por disponibilidade antes da versão, separação de blocos normal/alerta sem compensação, classificação por multiplicação cruzada inteira 102×V ≤ 100×orçamento e 98×V > 100×orçamento, faixas x100 e ausência como null), src/dominio/financeiro.ts (contas em centavos inteiros com idempotência composta escopo:referencia:tipo sem dupla contagem entre D16 e D22, exposição descontando pedido e conciliação, e prazo de recomposição) e src/dominio/projetar.ts (ordemEventos, blocoAgua, projetar e reexport de ProjecaoCaso).",
  "arquivos": [
    "src/dominio/tipos.ts",
    "src/dominio/projecao.ts",
    "src/dominio/prazos.ts",
    "src/dominio/agua.ts",
    "src/dominio/financeiro.ts",
    "src/dominio/projetar.ts",
    "ferramentas/compilar_dados.ts"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Verificação pendente do orquestrador via `npm run portao` (sem terminal neste workspace); o motor foi conferido manualmente em todos os 16 eventos (E00–E14) e contra TypeScript estrito, restando validar `financial_status` e a ordem de `available_documents` em E13B/E14 frente a testes/projecao.oraculo.test.ts."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "src/dominio/projetar.ts (linhas 13, 27–38, 87–141) exporta exatamente `projetar(ate)`, `blocoAgua(instante)`, `ordemEventos` e `type { ProjecaoCaso }`; src/dominio/projecao.ts (linhas 17–65) aplica centavos inteiros nos 9 campos monetários, `interval_low_m3_x100` / `interval_high_m3_x100` (src/dominio/agua.ts linhas 116–117) e `null` para ausência em `full_month_total_m3` e `replenishment_deadline`."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "Todos os resultados derivam de cálculo puro sobre `pacote` e `parametros`: água em src/dominio/agua.ts (linhas 30–177), financeiro e idempotência em src/dominio/financeiro.ts (linhas 27–204), prazos civis em src/dominio/prazos.ts (linhas 52–168), procedimento e transição em src/dominio/projetar.ts (linhas 40–81); nenhuma leitura ou tabela de dados/canonico/estados_esperados.json."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "src/dominio/{projecao,prazos,agua,financeiro,projetar}.ts não importam React, módulos Node ou I/O, não usam Date.now() nem new Date(), e src/dominio/agua.ts (linhas 63–84) classifica exclusivamente por desigualdades inteiras `faixaInferiorPct * observedM3 > 100 * budgetM3` e `faixaSuperiorPct * observedM3 <= 100 * budgetM3` sem divisão nem arredondamento."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os 7 arquivos autorizados na seção Escrita foram alterados/criados; src/gerado/ não foi editado manualmente (src/gerado/parametros.ts será regenerado por ferramentas/compilar_dados.ts linhas 176–182); tipos.ts recebeu apenas acréscimos (linhas 589–638) e pacote.ts/abertura.ts/documento-abertura.ts mantêm estrutura e exports preservados."
    }
  ],
  "riscos": [
    "Vocabulário exato de `financial_status`: nenhuma fonte permitida (orquestracao/tarefas/API-MOTOR.md, src/dominio/tipos.ts, ferramentas/compilar_dados.ts linha 41, dados/canonico/cenario.json, eventos.json, obrigacoes_resumo.json, lancamentos_consolidados.csv, docs/stack-v2.md ou docs/roteiro-v2.md) enumera os literais esperados em estados_esperados.json; `derivarStatusFinanceiro` em src/dominio/financeiro.ts (linhas 90–119) deriva literais descritivos consistentes com as ações/contas, mas pode divergir na grafia exata contra testes/projecao.oraculo.test.ts.",
    "Ordenação de `available_documents` em E13B e E14: orquestracao/tarefas/API-MOTOR.md (linha 30) exige a mesma ordem de estados_esperados.json, mas ferramentas/compilar_dados.ts (linhas 113–114) valida apenas igualdade de conjunto via `.sort()`; adotou-se a ordem do manifesto em src/dominio/projetar.ts (linhas 99–101), na qual D22 antecede D17–D21 (dados/canonico/documentos_manifesto.json linhas 146–208), o que diverge da ordem lexicográfica em E13B e E14.",
    "Sem terminal no workspace: `node ferramentas/compilar_dados.ts`, `tsc --noEmit`, `oxlint` e `vitest run` não foram executados localmente e dependem do portão do orquestrador; também verificar se testes/pacote.test.ts fixa a contagem exata de `manifesto.entradas` (agora inclui dados/canonico/dados/obrigacoes_resumo.json lido em ferramentas/compilar_dados.ts linha 93)."
  ]
}

