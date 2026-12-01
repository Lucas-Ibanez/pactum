{
  "veredito": "APROVADO",
  "resumo": "Revisão independente T-017-R do ciclo de correção 1 de T-017 sobre o candidato cd7449b (branch tarefa/T-017, execução T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1, mesmo modelo do autor; esforço pedido high, não comprovado pela CLI). Todos os 3 achados importantes e os 3 menores da revisão anterior (T-017-R-1392b188) foram corrigidos de fato sem afrouxar nenhuma regra da Parte B de API-EVIDENCIAS.md: (1) a suíte foi podada de 9 para 7 testes e de 174 s para 95 s (abaixo do limite de 600 s de E2E-LIMITE), mantendo a conferência de lista + texto canônico integral dos 23 documentos uma única vez por viewport e amostra explícita (E00/D05/D21, E01/D07, E13/D16, E13B/D22) nos demais testes; (2) os estados de carregamento (role=\"status\") e erro (role=\"alert\") do visor agora são exercitados em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash de arquivo e preservando o estado do caso; (3) a verificação de layout em E00 no viewport atual aceita tanto a lista inteira na janela quanto a rolagem interna exclusiva da região rotulada \"Evidências deste passo\", mantendo falha em caso de rolagem do documento ou lista inalcançável; (4) os achados menores (regex estrita de Emissor separando municipality de supplier e parando antes de \"Fechar documento\", ausência prévia de D05 na rede antes do clique em E00 com decodificação \\uXXXX/\\xXX e tratamento seletivo de erros CDP, exigência estrita de role=\"list\"/role=\"listitem\" sem fallback e varredura de atributos data-*) foram fechados; (5) apenas e2e/evidencias.spec.ts mudou e o vermelho está comprovado no portão BOOT-completo-b927edce (21 falhas novas esperadas e 57 testes existentes aprovados). Sem achados bloqueantes nem importantes pendentes; restam apenas 2 observações menores que não impedem aprovação. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — candidato cd7449b (run T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e, modelo gemini-4-neon-high, esforço pedido high não comprovado pela CLI). Portão BOOT-completo-b927edce (limite de 600 s de E2E-LIMITE): código 1 somente no passo e2e, com 21 falhas (7 testes novos × 3 viewports), todas por \"seção Evidências deste passo deve existir\", e 57 aprovados (suíte anterior intacta); tempo do e2e reduzido de 174 s para 95 s. Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:152-168, 513-590, 622-718, 794-874 — Teste 1 unifica etapa 1 (sem seção, mantendo \"Ler o acordo\"), percurso E00 a E14 e etapa 7 (sem seção). Em cada passo exige role=\"list\" (count 1), role=\"listitem\" e 1 botão por item na ordem de eventos.json filtrada por available_documents (8 em E00, 1 nos demais), com referência, título intacto do manifesto, \"Disponível desde <instante>\" em America/New_York e nome acessível \"Abrir <ID> — <título>\". Abre cada um dos 23 documentos uma única vez por viewport conferindo título do diálogo, Emissor estrito (separando municipality de supplier, sem .*$ e parando antes de \"Fechar documento\"), Disponível desde, \"Versão do cenário 2.0 · <sha12>\", selo \"Documento sintético\", ausência de img/link e corpo integral do .md canônico, incluindo D07 com SIM-UM01-20351115 e 580 m3. Skills regras-do-dominio e marca-pactum aplicadas."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:188-196, 466-511, 592-620, 720-792, 876-1729 — todos os requisitos da Parte B de API-EVIDENCIAS.md estão cobertos sem repetição excessiva: (a) Teste 2 (876-1051) cobre fechamento por \"Fechar documento\" e Escape com contenção/retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar, e fechamento na troca de passo pelo histórico sem reabrir ao voltar (amostra E00 D05/D21, E01 D07, E13 D16); (b) Teste 3 (1053-1209) cobre estados de carregamento (role=\"status\" com \"Carregando o documento…\") e erro (role=\"alert\" com \"Não foi possível carregar o documento. Feche e tente novamente.\") em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash e validando preservação de URL, evento e regiões do caso; (c) Teste 4 (1211-1311) cobre vazamento temporal em etapa 1 e E00–E14 no DOM, atributos ARIA e data-*, nomes de botões (em avaliação única por passo), região viva e rede; (d) Teste 5 (1313-1434) comprova ausência prévia na rede antes do clique e carregamento sob demanda sem futuros em E00/D05, E01/D07 e E13B/D22 (com decodificação \\uXXXX/\\xXX e filtro seletivo de erros CDP); (e) Teste 6 (1436-1583) verifica ausência de rolagem do documento no viewport atual (sem loop de viewports) aceitando lista inteira na janela ou rolagem interna exclusiva na região rotulada \"Evidências deste passo\" com início e último botão alcançáveis; (f) Teste 7 (1585-1729) verifica axe sem violação séria/crítica em E00 e E13, alvos >= 44×44 px, foco visível e prefers-reduced-motion. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 89-311, 513-718, 1077-1163 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright; TypeScript estrito sem any; localiza elementos exclusivamente por papéis ARIA (region, list, listitem, button, dialog, heading, status, alert, link, main), nomes acessíveis, textos e atributos contratuais, sem seletores CSS de implementação; valores integralmente derivados de dados/canonico/ e interceptação de rede desacoplada de nomes ou hashes de chunk."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/diff-ciclo1.patch:1-4 e .pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — somente e2e/evidencias.spec.ts foi tocado no candidato cd7449b (único arquivo novo de T-017); e2e/jornada.spec.ts e e2e/bootstrap.spec.ts permaneceram intactos e os 57 testes existentes seguiram aprovados no portão BOOT-completo-b927edce."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:1487-1498 (skill web-design-guidelines sob ADAPTACAO-PACTUM.md): no desvio rápido de listaInteiraNaJanela do Teste 6, verifica-se estaInteiroNoViewport para o 1º e o 8º botão sem checar se o 8º botão também está dentro de rectSecao.bottom + 1. No caso teórico de uma seção com overflow: hidden mais curta que o viewport cujos 8 botões ainda terminassem acima de viewport.height, o Teste 6 retornaria antes do ramo de rolagem interna (ainda que o Teste 1 falharia ao clicar no botão clipado em 634/830). Não bloqueia aprovação."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:682-685 (skill marca-pactum e API-EVIDENCIAS.md:41): o selo \"Documento sintético\" continua verificado apenas pelo texto visível no diálogo para preservar independência de marcação (sem acoplar a seletor de ícone). Mantém-se o registro para conferência explícita da presença de ícone + texto na revisão de T-018."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Revisão independente T-017-R do ciclo de correção 1 de T-017 sobre o candidato cd7449b (branch tarefa/T-017, execução T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1, mesmo modelo do autor; esforço pedido high, não comprovado pela CLI). Todos os 3 achados importantes e os 3 menores da revisão anterior (T-017-R-1392b188) foram corrigidos de fato sem afrouxar nenhuma regra da Parte B de API-EVIDENCIAS.md: (1) a suíte foi podada de 9 para 7 testes e de 174 s para 95 s (abaixo do limite de 600 s de E2E-LIMITE), mantendo a conferência de lista + texto canônico integral dos 23 documentos uma única vez por viewport e amostra explícita (E00/D05/D21, E01/D07, E13/D16, E13B/D22) nos demais testes; (2) os estados de carregamento (role=\"status\") e erro (role=\"alert\") do visor agora são exercitados em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash de arquivo e preservando o estado do caso; (3) a verificação de layout em E00 no viewport atual aceita tanto a lista inteira na janela quanto a rolagem interna exclusiva da região rotulada \"Evidências deste passo\", mantendo falha em caso de rolagem do documento ou lista inalcançável; (4) os achados menores (regex estrita de Emissor separando municipality de supplier e parando antes de \"Fechar documento\", ausência prévia de D05 na rede antes do clique em E00 com decodificação \\uXXXX/\\xXX e tratamento seletivo de erros CDP, exigência estrita de role=\"list\"/role=\"listitem\" sem fallback e varredura de atributos data-*) foram fechados; (5) apenas e2e/evidencias.spec.ts mudou e o vermelho está comprovado no portão BOOT-completo-b927edce (21 falhas novas esperadas e 57 testes existentes aprovados). Sem achados bloqueantes nem importantes pendentes; restam apenas 2 observações menores que não impedem aprovação. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — candidato cd7449b (run T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e, modelo gemini-4-neon-high, esforço pedido high não comprovado pela CLI). Portão BOOT-completo-b927edce (limite de 600 s de E2E-LIMITE): código 1 somente no passo e2e, com 21 falhas (7 testes novos × 3 viewports), todas por \"seção Evidências deste passo deve existir\", e 57 aprovados (suíte anterior intacta); tempo do e2e reduzido de 174 s para 95 s. Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:152-168, 513-590, 622-718, 794-874 — Teste 1 unifica etapa 1 (sem seção, mantendo \"Ler o acordo\"), percurso E00 a E14 e etapa 7 (sem seção). Em cada passo exige role=\"list\" (count 1), role=\"listitem\" e 1 botão por item na ordem de eventos.json filtrada por available_documents (8 em E00, 1 nos demais), com referência, título intacto do manifesto, \"Disponível desde <instante>\" em America/New_York e nome acessível \"Abrir <ID> — <título>\". Abre cada um dos 23 documentos uma única vez por viewport conferindo título do diálogo, Emissor estrito (separando municipality de supplier, sem .*$ e parando antes de \"Fechar documento\"), Disponível desde, \"Versão do cenário 2.0 · <sha12>\", selo \"Documento sintético\", ausência de img/link e corpo integral do .md canônico, incluindo D07 com SIM-UM01-20351115 e 580 m3. Skills regras-do-dominio e marca-pactum aplicadas."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:188-196, 466-511, 592-620, 720-792, 876-1729 — todos os requisitos da Parte B de API-EVIDENCIAS.md estão cobertos sem repetição excessiva: (a) Teste 2 (876-1051) cobre fechamento por \"Fechar documento\" e Escape com contenção/retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar, e fechamento na troca de passo pelo histórico sem reabrir ao voltar (amostra E00 D05/D21, E01 D07, E13 D16); (b) Teste 3 (1053-1209) cobre estados de carregamento (role=\"status\" com \"Carregando o documento…\") e erro (role=\"alert\" com \"Não foi possível carregar o documento. Feche e tente novamente.\") em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash e validando preservação de URL, evento e regiões do caso; (c) Teste 4 (1211-1311) cobre vazamento temporal em etapa 1 e E00–E14 no DOM, atributos ARIA e data-*, nomes de botões (em avaliação única por passo), região viva e rede; (d) Teste 5 (1313-1434) comprova ausência prévia na rede antes do clique e carregamento sob demanda sem futuros em E00/D05, E01/D07 e E13B/D22 (com decodificação \\uXXXX/\\xXX e filtro seletivo de erros CDP); (e) Teste 6 (1436-1583) verifica ausência de rolagem do documento no viewport atual (sem loop de viewports) aceitando lista inteira na janela ou rolagem interna exclusiva na região rotulada \"Evidências deste passo\" com início e último botão alcançáveis; (f) Teste 7 (1585-1729) verifica axe sem violação séria/crítica em E00 e E13, alvos >= 44×44 px, foco visível e prefers-reduced-motion. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 89-311, 513-718, 1077-1163 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright; TypeScript estrito sem any; localiza elementos exclusivamente por papéis ARIA (region, list, listitem, button, dialog, heading, status, alert, link, main), nomes acessíveis, textos e atributos contratuais, sem seletores CSS de implementação; valores integralmente derivados de dados/canonico/ e interceptação de rede desacoplada de nomes ou hashes de chunk."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/diff-ciclo1.patch:1-4 e .pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — somente e2e/evidencias.spec.ts foi tocado no candidato cd7449b (único arquivo novo de T-017); e2e/jornada.spec.ts e e2e/bootstrap.spec.ts permaneceram intactos e os 57 testes existentes seguiram aprovados no portão BOOT-completo-b927edce."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:1487-1498 (skill web-design-guidelines sob ADAPTACAO-PACTUM.md): no desvio rápido de listaInteiraNaJanela do Teste 6, verifica-se estaInteiroNoViewport para o 1º e o 8º botão sem checar se o 8º botão também está dentro de rectSecao.bottom + 1. No caso teórico de uma seção com overflow: hidden mais curta que o viewport cujos 8 botões ainda terminassem acima de viewport.height, o Teste 6 retornaria antes do ramo de rolagem interna (ainda que o Teste 1 falharia ao clicar no botão clipado em 634/830). Não bloqueia aprovação."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:682-685 (skill marca-pactum e API-EVIDENCIAS.md:41): o selo \"Documento sintético\" continua verificado apenas pelo texto visível no diálogo para preservar independência de marcação (sem acoplar a seletor de ícone). Mantém-se o registro para conferência explícita da presença de ícone + texto na revisão de T-018."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Revisão independente T-017-R do ciclo de correção 1 de T-017 sobre o candidato cd7449b (branch tarefa/T-017, execução T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1, mesmo modelo do autor; esforço pedido high, não comprovado pela CLI). Todos os 3 achados importantes e os 3 menores da revisão anterior (T-017-R-1392b188) foram corrigidos de fato sem afrouxar nenhuma regra da Parte B de API-EVIDENCIAS.md: (1) a suíte foi podada de 9 para 7 testes e de 174 s para 95 s (abaixo do limite de 600 s de E2E-LIMITE), mantendo a conferência de lista + texto canônico integral dos 23 documentos uma única vez por viewport e amostra explícita (E00/D05/D21, E01/D07, E13/D16, E13B/D22) nos demais testes; (2) os estados de carregamento (role=\"status\") e erro (role=\"alert\") do visor agora são exercitados em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash de arquivo e preservando o estado do caso; (3) a verificação de layout em E00 no viewport atual aceita tanto a lista inteira na janela quanto a rolagem interna exclusiva da região rotulada \"Evidências deste passo\", mantendo falha em caso de rolagem do documento ou lista inalcançável; (4) os achados menores (regex estrita de Emissor separando municipality de supplier e parando antes de \"Fechar documento\", ausência prévia de D05 na rede antes do clique em E00 com decodificação \\uXXXX/\\xXX e tratamento seletivo de erros CDP, exigência estrita de role=\"list\"/role=\"listitem\" sem fallback e varredura de atributos data-*) foram fechados; (5) apenas e2e/evidencias.spec.ts mudou e o vermelho está comprovado no portão BOOT-completo-b927edce (21 falhas novas esperadas e 57 testes existentes aprovados). Sem achados bloqueantes nem importantes pendentes; restam apenas 2 observações menores que não impedem aprovação. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — candidato cd7449b (run T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e, modelo gemini-4-neon-high, esforço pedido high não comprovado pela CLI). Portão BOOT-completo-b927edce (limite de 600 s de E2E-LIMITE): código 1 somente no passo e2e, com 21 falhas (7 testes novos × 3 viewports), todas por \"seção Evidências deste passo deve existir\", e 57 aprovados (suíte anterior intacta); tempo do e2e reduzido de 174 s para 95 s. Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:152-168, 513-590, 622-718, 794-874 — Teste 1 unifica etapa 1 (sem seção, mantendo \"Ler o acordo\"), percurso E00 a E14 e etapa 7 (sem seção). Em cada passo exige role=\"list\" (count 1), role=\"listitem\" e 1 botão por item na ordem de eventos.json filtrada por available_documents (8 em E00, 1 nos demais), com referência, título intacto do manifesto, \"Disponível desde <instante>\" em America/New_York e nome acessível \"Abrir <ID> — <título>\". Abre cada um dos 23 documentos uma única vez por viewport conferindo título do diálogo, Emissor estrito (separando municipality de supplier, sem .*$ e parando antes de \"Fechar documento\"), Disponível desde, \"Versão do cenário 2.0 · <sha12>\", selo \"Documento sintético\", ausência de img/link e corpo integral do .md canônico, incluindo D07 com SIM-UM01-20351115 e 580 m3. Skills regras-do-dominio e marca-pactum aplicadas."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:188-196, 466-511, 592-620, 720-792, 876-1729 — todos os requisitos da Parte B de API-EVIDENCIAS.md estão cobertos sem repetição excessiva: (a) Teste 2 (876-1051) cobre fechamento por \"Fechar documento\" e Escape com contenção/retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar, e fechamento na troca de passo pelo histórico sem reabrir ao voltar (amostra E00 D05/D21, E01 D07, E13 D16); (b) Teste 3 (1053-1209) cobre estados de carregamento (role=\"status\" com \"Carregando o documento…\") e erro (role=\"alert\" com \"Não foi possível carregar o documento. Feche e tente novamente.\") em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash e validando preservação de URL, evento e regiões do caso; (c) Teste 4 (1211-1311) cobre vazamento temporal em etapa 1 e E00–E14 no DOM, atributos ARIA e data-*, nomes de botões (em avaliação única por passo), região viva e rede; (d) Teste 5 (1313-1434) comprova ausência prévia na rede antes do clique e carregamento sob demanda sem futuros em E00/D05, E01/D07 e E13B/D22 (com decodificação \\uXXXX/\\xXX e filtro seletivo de erros CDP); (e) Teste 6 (1436-1583) verifica ausência de rolagem do documento no viewport atual (sem loop de viewports) aceitando lista inteira na janela ou rolagem interna exclusiva na região rotulada \"Evidências deste passo\" com início e último botão alcançáveis; (f) Teste 7 (1585-1729) verifica axe sem violação séria/crítica em E00 e E13, alvos >= 44×44 px, foco visível e prefers-reduced-motion. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 89-311, 513-718, 1077-1163 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright; TypeScript estrito sem any; localiza elementos exclusivamente por papéis ARIA (region, list, listitem, button, dialog, heading, status, alert, link, main), nomes acessíveis, textos e atributos contratuais, sem seletores CSS de implementação; valores integralmente derivados de dados/canonico/ e interceptação de rede desacoplada de nomes ou hashes de chunk."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/diff-ciclo1.patch:1-4 e .pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — somente e2e/evidencias.spec.ts foi tocado no candidato cd7449b (único arquivo novo de T-017); e2e/jornada.spec.ts e e2e/bootstrap.spec.ts permaneceram intactos e os 57 testes existentes seguiram aprovados no portão BOOT-completo-b927edce."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:1487-1498 (skill web-design-guidelines sob ADAPTACAO-PACTUM.md): no desvio rápido de listaInteiraNaJanela do Teste 6, verifica-se estaInteiroNoViewport para o 1º e o 8º botão sem checar se o 8º botão também está dentro de rectSecao.bottom + 1. No caso teórico de uma seção com overflow: hidden mais curta que o viewport cujos 8 botões ainda terminassem acima de viewport.height, o Teste 6 retornaria antes do ramo de rolagem interna (ainda que o Teste 1 falharia ao clicar no botão clipado em 634/830). Não bloqueia aprovação."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:682-685 (skill marca-pactum e API-EVIDENCIAS.md:41): o selo \"Documento sintético\" continua verificado apenas pelo texto visível no diálogo para preservar independência de marcação (sem acoplar a seletor de ícone). Mantém-se o registro para conferência explícita da presença de ícone + texto na revisão de T-018."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Revisão independente T-017-R do ciclo de correção 1 de T-017 sobre o candidato cd7449b (branch tarefa/T-017, execução T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1, mesmo modelo do autor; esforço pedido high, não comprovado pela CLI). Todos os 3 achados importantes e os 3 menores da revisão anterior (T-017-R-1392b188) foram corrigidos de fato sem afrouxar nenhuma regra da Parte B de API-EVIDENCIAS.md: (1) a suíte foi podada de 9 para 7 testes e de 174 s para 95 s (abaixo do limite de 600 s de E2E-LIMITE), mantendo a conferência de lista + texto canônico integral dos 23 documentos uma única vez por viewport e amostra explícita (E00/D05/D21, E01/D07, E13/D16, E13B/D22) nos demais testes; (2) os estados de carregamento (role=\"status\") e erro (role=\"alert\") do visor agora são exercitados em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash de arquivo e preservando o estado do caso; (3) a verificação de layout em E00 no viewport atual aceita tanto a lista inteira na janela quanto a rolagem interna exclusiva da região rotulada \"Evidências deste passo\", mantendo falha em caso de rolagem do documento ou lista inalcançável; (4) os achados menores (regex estrita de Emissor separando municipality de supplier e parando antes de \"Fechar documento\", ausência prévia de D05 na rede antes do clique em E00 com decodificação \\uXXXX/\\xXX e tratamento seletivo de erros CDP, exigência estrita de role=\"list\"/role=\"listitem\" sem fallback e varredura de atributos data-*) foram fechados; (5) apenas e2e/evidencias.spec.ts mudou e o vermelho está comprovado no portão BOOT-completo-b927edce (21 falhas novas esperadas e 57 testes existentes aprovados). Sem achados bloqueantes nem importantes pendentes; restam apenas 2 observações menores que não impedem aprovação. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — candidato cd7449b (run T-017-0ea386f5-c14a-4528-a19e-d3c57c853d7e, modelo gemini-4-neon-high, esforço pedido high não comprovado pela CLI). Portão BOOT-completo-b927edce (limite de 600 s de E2E-LIMITE): código 1 somente no passo e2e, com 21 falhas (7 testes novos × 3 viewports), todas por \"seção Evidências deste passo deve existir\", e 57 aprovados (suíte anterior intacta); tempo do e2e reduzido de 174 s para 95 s. Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:152-168, 513-590, 622-718, 794-874 — Teste 1 unifica etapa 1 (sem seção, mantendo \"Ler o acordo\"), percurso E00 a E14 e etapa 7 (sem seção). Em cada passo exige role=\"list\" (count 1), role=\"listitem\" e 1 botão por item na ordem de eventos.json filtrada por available_documents (8 em E00, 1 nos demais), com referência, título intacto do manifesto, \"Disponível desde <instante>\" em America/New_York e nome acessível \"Abrir <ID> — <título>\". Abre cada um dos 23 documentos uma única vez por viewport conferindo título do diálogo, Emissor estrito (separando municipality de supplier, sem .*$ e parando antes de \"Fechar documento\"), Disponível desde, \"Versão do cenário 2.0 · <sha12>\", selo \"Documento sintético\", ausência de img/link e corpo integral do .md canônico, incluindo D07 com SIM-UM01-20351115 e 580 m3. Skills regras-do-dominio e marca-pactum aplicadas."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:188-196, 466-511, 592-620, 720-792, 876-1729 — todos os requisitos da Parte B de API-EVIDENCIAS.md estão cobertos sem repetição excessiva: (a) Teste 2 (876-1051) cobre fechamento por \"Fechar documento\" e Escape com contenção/retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar, e fechamento na troca de passo pelo histórico sem reabrir ao voltar (amostra E00 D05/D21, E01 D07, E13 D16); (b) Teste 3 (1053-1209) cobre estados de carregamento (role=\"status\" com \"Carregando o documento…\") e erro (role=\"alert\" com \"Não foi possível carregar o documento. Feche e tente novamente.\") em E01/D07 via page.route registrado após o carregamento, sem acoplar a nome ou hash e validando preservação de URL, evento e regiões do caso; (c) Teste 4 (1211-1311) cobre vazamento temporal em etapa 1 e E00–E14 no DOM, atributos ARIA e data-*, nomes de botões (em avaliação única por passo), região viva e rede; (d) Teste 5 (1313-1434) comprova ausência prévia na rede antes do clique e carregamento sob demanda sem futuros em E00/D05, E01/D07 e E13B/D22 (com decodificação \\uXXXX/\\xXX e filtro seletivo de erros CDP); (e) Teste 6 (1436-1583) verifica ausência de rolagem do documento no viewport atual (sem loop de viewports) aceitando lista inteira na janela ou rolagem interna exclusiva na região rotulada \"Evidências deste passo\" com início e último botão alcançáveis; (f) Teste 7 (1585-1729) verifica axe sem violação séria/crítica em E00 e E13, alvos >= 44×44 px, foco visível e prefers-reduced-motion. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 89-311, 513-718, 1077-1163 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright; TypeScript estrito sem any; localiza elementos exclusivamente por papéis ARIA (region, list, listitem, button, dialog, heading, status, alert, link, main), nomes acessíveis, textos e atributos contratuais, sem seletores CSS de implementação; valores integralmente derivados de dados/canonico/ e interceptação de rede desacoplada de nomes ou hashes de chunk."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/diff-ciclo1.patch:1-4 e .pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:15-17 — somente e2e/evidencias.spec.ts foi tocado no candidato cd7449b (único arquivo novo de T-017); e2e/jornada.spec.ts e e2e/bootstrap.spec.ts permaneceram intactos e os 57 testes existentes seguiram aprovados no portão BOOT-completo-b927edce."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:1487-1498 (skill web-design-guidelines sob ADAPTACAO-PACTUM.md): no desvio rápido de listaInteiraNaJanela do Teste 6, verifica-se estaInteiroNoViewport para o 1º e o 8º botão sem checar se o 8º botão também está dentro de rectSecao.bottom + 1. No caso teórico de uma seção com overflow: hidden mais curta que o viewport cujos 8 botões ainda terminassem acima de viewport.height, o Teste 6 retornaria antes do ramo de rolagem interna (ainda que o Teste 1 falharia ao clicar no botão clipado em 634/830). Não bloqueia aprovação."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "e2e/evidencias.spec.ts:682-685 (skill marca-pactum e API-EVIDENCIAS.md:41): o selo \"Documento sintético\" continua verificado apenas pelo texto visível no diálogo para preservar independência de marcação (sem acoplar a seletor de ícone). Mantém-se o registro para conferência explícita da presença de ícone + texto na revisão de T-018."
    }
  ]
}

