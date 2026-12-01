{
  "veredito": "PRONTO_FRACO",
  "resumo": "Revisão independente T-017-R do candidato e2e/evidencias.spec.ts (commit 9660e76, branch tarefa/T-017, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1/ARQ-05; esforço pedido high, não comprovado pela CLI). O arquivo está em TypeScript estrito, sem dependências novas, sem seletores CSS de implementação, deriva corretamente todos os dados de dados/canonico/ (conferido por amostra em E00, E01 com D07/SIM-UM01-20351115, E13 com D16 e E13B com D22), não acopla o monitor de rede a hashes de arquivos do Vite e produz o vermelho esperado (27 falhas novas e 57 testes existentes aprovados em vermelho.md). Não há achado bloqueante, mas restam 3 achados importantes (repetição pesada de trabalho que agrava o estouro de 180 s do portão/E2E-LIMITE; ausência de cobertura para os estados de erro e carregamento de API-EVIDENCIAS.md §Visor; risco de falso positivo de layout em 1280×720 em e2e/evidencias.spec.ts:1143-1156) e 3 menores. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:1-13 — candidato e2e/evidencias.spec.ts (commit 9660e76, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d, modelo pedido/observado gemini-4-neon-high, esforço pedido high não comprovado pela CLI). No Playwright à parte: 27 falhas (9 testes novos × 3 viewports) e 57 aprovados (suíte anterior intacta), 0 instáveis, 174 s. No portão (BOOT-completo-e95ef5a3): todas as etapas anteriores passaram e o passo e2e estourou o limite de 180 s (bloqueio de infraestrutura E2E-LIMITE registrado à parte; agravado pelas repetições apontadas nos achados). Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:234-308, 465-584, 653-783 — Teste 1 verifica ausência da seção nas etapas 1 e 7 (mantendo 'Ler o acordo' na etapa 1) e confere, de E00 a E14, a seção 'Evidências deste passo' com os documentos na ordem de eventos.json filtrados por available_documents de estados_esperados.json (8 em E00, 1 nos demais), exibindo referência, título intacto do manifesto, 'Disponível desde <instante>' em America/New_York e botões 'Abrir <ID> — <título>'. Teste 2 abre todos os 23 documentos conferindo título, Emissor, Disponível desde, 'Versão do cenário 2.0 · <sha12>', selo 'Documento sintético', ausência de img/link e todas as linhas do corpo canônico dos .md. Conferido por amostra contra dados/canonico/: E00 (D01, D02, D03, D04, D05, D06, D18, D21), E01/D07 (sha12 d4ed4fc14b1a, 03/12/2035, 11h, SIM-UM01-20351115 e 580 m3), E13/D16 (evento 14, etapa 5, sha12 15441e5b78c7, 14/12/2035, 11h) e E13B/D22 (evento 15, etapa 5, sha12 f83a45370c22, 14/12/2035, 16h). Skill regras-do-dominio aplicada."
    },
    {
      "id": "C3",
      "resultado": "parcial",
      "evidencia": "e2e/evidencias.spec.ts:586-651, 785-1369 — cobre fechamento por 'Fechar documento' e Escape com contenção e retorno de foco (785-866), troca de passo pelo histórico sem reabrir ao voltar (867-917), bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar (919-954), vazamento no DOM/atributos/região viva/rede sem hash (956-1116), sem rolagem nos 3 viewports (1118-1172), axe em E00 e E13 com prefers-reduced-motion (1174-1256) e alvos >= 44×44 px com foco visível (1258-1369). Resultado parcial devido a 3 achados importantes: (1) estados de carregamento (role='status') e erro (role='alert') de API-EVIDENCIAS.md:29 não exercitados; (2) restrição extra de layout em 1143-1156 com risco de falso positivo em 1280×720; (3) repetições desnecessárias que empurram a suíte acima do limite de 180 s do portão. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 87-308, 326-584 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright (sem dependências novas e sem importar jornada.spec.ts/bootstrap.spec.ts); TypeScript estrito sem any; toda localização usa papéis ARIA (region, button, dialog, heading, listitem, alert, link, main), nomes acessíveis, textos e atributos do contrato (nenhum seletor CSS de implementação); todos os dados derivam dinamicamente de dados/canonico/documentos_manifesto.json, eventos.json, estados_esperados.json e documentos/*.md."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:3-9 e e2e/evidencias.spec.ts:1-4 — somente e2e/evidencias.spec.ts (1.369 linhas) foi criado no candidato 9660e76; raiz intacta e todos os 57 testes existentes (incluindo e2e/jornada.spec.ts e e2e/bootstrap.spec.ts) seguiram aprovados sem alteração nem importação."
    }
  ],
  "achados": [
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Custo de tempo excessivo por trabalho repetido (e2e/evidencias.spec.ts:653-783, 956-1047, 1118-1172, 1174-1369), agravando o estouro do limite de 180 s do portão (vermelho.md:8-13, E2E-LIMITE): (a) o Teste 7 (linhas 1121-1171) faz um loop por 3 viewports (1280×720, 1440×900, 1920×1080) dentro de um teste que o Playwright já executa nos 3 projetos de viewport, gerando 9 navegações em vez de 3; (b) Testes 1, 2 e 5 percorrem separadamente os 16 eventos × 3 viewports, abrindo todos os 23 documentos 3 vezes (69 aberturas só no Teste 2; ~105 aberturas e ~45 page.goto no arquivo inteiro); (c) no Teste 5 (linhas 992-999), o loop executa await expect(page.getByRole('button', ...)).toHaveCount(0) para cada documento indisponível em cada passo (120 round-trips assíncronos por viewport = 360 nos 3 viewports); (d) Testes 8 e 9 repetem navegações para E00/E13 e chamam abrirEConferirVisorDocumento, revalidando todas as linhas canônicas. Sugestão para manter 100% da cobertura com menos custo: remover o loop de setViewportSize no Teste 7 (validar o viewport atual do projeto); fundir Teste 1 e Teste 2 em um único percurso Início→E00..E14→Conclusão e restringir a abertura integral dos 23 documentos e os testes independentes de viewport (rede/vazamento, teclado, histórico) a um único projeto/viewport (1280×720), mantendo os 3 viewports para ausência de rolagem, alvos 44 px e axe; no Teste 5, coletar os nomes acessíveis dos botões em uma única avaliação por passo; unir os setups de E00/E13 dos Testes 8 e 9 com helper leve de abertura."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacuna na cobertura dos estados de carregamento e erro do visor previstos em API-EVIDENCIAS.md:29 (e2e/evidencias.spec.ts:523-526 e resposta.md:1). O arquivo apenas confere que role='alert' não aparece no caminho nominal e justifica em resposta.md que forçar erro ou carregamento dependeria de nomes de chunk com hash. Essa justificativa não procede: após a página estar carregada em E01 (com todos os chunks iniciais já baixados), page.route('**/*.js', ...) intercepta exclusivamente o módulo dinâmico disparado ao clicar em 'Abrir D07 — ...', sem acoplar a nome ou hash de arquivo, permitindo testar tanto role='status' com 'Carregando o documento…' (segurando a resposta) quanto role='alert' com 'Não foi possível carregar o documento. Feche e tente novamente.' (abortando a requisição) e garantindo que o estado do caso não muda."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Risco de falso positivo de layout em 1280×720 no Teste 7 (e2e/evidencias.spec.ts:1143-1156): o teste exige rectSecao.top >= -1 e rectSecao.bottom <= viewport.height + 1 antes de qualquer rolagem interna. Contudo, API-JORNADA.md:9 permite rolagem contida dentro de uma coluna rotulada e API-EVIDENCIAS.md:22 exige ausência de rolagem do documento nos três tamanhos, com rolagem interna na região 'Evidências deste passo' se a lista não couber. Em 1280×720, se T-018 posicionar a seção na coluna direita após guia, acontecimento e os dois cartões de assuntos de E00, a seção pode começar ou terminar abaixo de 720 px dentro da coluna rolável — cumprindo o contrato, mas falhando em 1153-1156. A verificação deve focar na ausência de rolagem do documento (conferirSemRolagemDoDocumento) antes e depois de alcançar o 1º e o 8º documento via scrollIntoViewIfNeeded(), e em a seção estar contida horizontalmente no viewport sem overflow do documento."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Imprecisão na validação do campo Emissor (e2e/evidencias.spec.ts:152-161, 465-486): aceitar tanto o código issuer do manifesto quanto o nome legível em PT-BR do mesmo ator é uma leitura razoável de API-EVIDENCIAS.md:27, mas PADRAO_VALOR_EMISSOR.municipality (linha 154) inclui 'vale horizonte' solto, o que também casa com 'Serviço de Abastecimento de Vale Horizonte' (nome do ator supplier), contradizendo resposta.md quanto a não aceitar emissor de outro ator. Além disso, o lookahead de padraoCaptura (linha 472) não inclui 'Fechar documento' e os padrões terminam em '.*$', aceitando texto excedente se a ordem dos metadados no cabeçalho variar. Remover 'vale horizonte' solto de municipality (manter municipality|munic[ií]pio|fiscal) e incluir 'Fechar documento' no lookahead."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacunas sutis no teste de rede sob demanda (e2e/evidencias.spec.ts:181-185, 623-625, 1065-1088): no Teste 6, ao validar carregamento sob demanda de D05 em E00, o teste não verifica que D05 estava ausente da rede antes do clique (só confere passoE00.documentosIndisponiveis antes e a presença de D05 depois, deixando passar eventual carregamento ansioso dos documentos de E00 no bundle principal; para D07 em E01, a ausência prévia está corretamente garantida pela linha 1086). Em instalarMonitorDeRede (623-625), catch { return null; } descarta silenciosamente erros ao ler res.text(), e decodificarEscapesUnicode (181-185) decodifica \\uXXXX mas não \\xXX (relevante só para D03 na etapa 1, pois os demais 22 .md têm o primeiro parágrafo em ASCII puro)."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Afrouxamentos menores frente à Parte B e branding (e2e/evidencias.spec.ts:446, 548-551, 691-692): (a) em 691-692, se a implementação omitir listitem, o teste faz fallback silencioso para button em vez de exigir a lista semântica de API-EVIDENCIAS.md:19; (b) em 446, o teste de vazamento em atributos verifica apenas 5 atributos ARIA/acessibilidade e não atributos data-*; (c) em 548-551, confere o texto visível do selo 'Documento sintético', sem verificar a presença de ícone associado exigida em API-EVIDENCIAS.md:41 e na skill marca-pactum (aceitável para evitar acoplamento estrutural, mas convém manter registrado para a revisão de T-018)."
    }
  ]
}
{
  "veredito": "PRONTO_FRACO",
  "resumo": "Revisão independente T-017-R do candidato e2e/evidencias.spec.ts (commit 9660e76, branch tarefa/T-017, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1/ARQ-05; esforço pedido high, não comprovado pela CLI). O arquivo está em TypeScript estrito, sem dependências novas, sem seletores CSS de implementação, deriva corretamente todos os dados de dados/canonico/ (conferido por amostra em E00, E01 com D07/SIM-UM01-20351115, E13 com D16 e E13B com D22), não acopla o monitor de rede a hashes de arquivos do Vite e produz o vermelho esperado (27 falhas novas e 57 testes existentes aprovados em vermelho.md). Não há achado bloqueante, mas restam 3 achados importantes (repetição pesada de trabalho que agrava o estouro de 180 s do portão/E2E-LIMITE; ausência de cobertura para os estados de erro e carregamento de API-EVIDENCIAS.md §Visor; risco de falso positivo de layout em 1280×720 em e2e/evidencias.spec.ts:1143-1156) e 3 menores. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:1-13 — candidato e2e/evidencias.spec.ts (commit 9660e76, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d, modelo pedido/observado gemini-4-neon-high, esforço pedido high não comprovado pela CLI). No Playwright à parte: 27 falhas (9 testes novos × 3 viewports) e 57 aprovados (suíte anterior intacta), 0 instáveis, 174 s. No portão (BOOT-completo-e95ef5a3): todas as etapas anteriores passaram e o passo e2e estourou o limite de 180 s (bloqueio de infraestrutura E2E-LIMITE registrado à parte; agravado pelas repetições apontadas nos achados). Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:234-308, 465-584, 653-783 — Teste 1 verifica ausência da seção nas etapas 1 e 7 (mantendo 'Ler o acordo' na etapa 1) e confere, de E00 a E14, a seção 'Evidências deste passo' com os documentos na ordem de eventos.json filtrados por available_documents de estados_esperados.json (8 em E00, 1 nos demais), exibindo referência, título intacto do manifesto, 'Disponível desde <instante>' em America/New_York e botões 'Abrir <ID> — <título>'. Teste 2 abre todos os 23 documentos conferindo título, Emissor, Disponível desde, 'Versão do cenário 2.0 · <sha12>', selo 'Documento sintético', ausência de img/link e todas as linhas do corpo canônico dos .md. Conferido por amostra contra dados/canonico/: E00 (D01, D02, D03, D04, D05, D06, D18, D21), E01/D07 (sha12 d4ed4fc14b1a, 03/12/2035, 11h, SIM-UM01-20351115 e 580 m3), E13/D16 (evento 14, etapa 5, sha12 15441e5b78c7, 14/12/2035, 11h) e E13B/D22 (evento 15, etapa 5, sha12 f83a45370c22, 14/12/2035, 16h). Skill regras-do-dominio aplicada."
    },
    {
      "id": "C3",
      "resultado": "parcial",
      "evidencia": "e2e/evidencias.spec.ts:586-651, 785-1369 — cobre fechamento por 'Fechar documento' e Escape com contenção e retorno de foco (785-866), troca de passo pelo histórico sem reabrir ao voltar (867-917), bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar (919-954), vazamento no DOM/atributos/região viva/rede sem hash (956-1116), sem rolagem nos 3 viewports (1118-1172), axe em E00 e E13 com prefers-reduced-motion (1174-1256) e alvos >= 44×44 px com foco visível (1258-1369). Resultado parcial devido a 3 achados importantes: (1) estados de carregamento (role='status') e erro (role='alert') de API-EVIDENCIAS.md:29 não exercitados; (2) restrição extra de layout em 1143-1156 com risco de falso positivo em 1280×720; (3) repetições desnecessárias que empurram a suíte acima do limite de 180 s do portão. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 87-308, 326-584 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright (sem dependências novas e sem importar jornada.spec.ts/bootstrap.spec.ts); TypeScript estrito sem any; toda localização usa papéis ARIA (region, button, dialog, heading, listitem, alert, link, main), nomes acessíveis, textos e atributos do contrato (nenhum seletor CSS de implementação); todos os dados derivam dinamicamente de dados/canonico/documentos_manifesto.json, eventos.json, estados_esperados.json e documentos/*.md."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:3-9 e e2e/evidencias.spec.ts:1-4 — somente e2e/evidencias.spec.ts (1.369 linhas) foi criado no candidato 9660e76; raiz intacta e todos os 57 testes existentes (incluindo e2e/jornada.spec.ts e e2e/bootstrap.spec.ts) seguiram aprovados sem alteração nem importação."
    }
  ],
  "achados": [
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Custo de tempo excessivo por trabalho repetido (e2e/evidencias.spec.ts:653-783, 956-1047, 1118-1172, 1174-1369), agravando o estouro do limite de 180 s do portão (vermelho.md:8-13, E2E-LIMITE): (a) o Teste 7 (linhas 1121-1171) faz um loop por 3 viewports (1280×720, 1440×900, 1920×1080) dentro de um teste que o Playwright já executa nos 3 projetos de viewport, gerando 9 navegações em vez de 3; (b) Testes 1, 2 e 5 percorrem separadamente os 16 eventos × 3 viewports, abrindo todos os 23 documentos 3 vezes (69 aberturas só no Teste 2; ~105 aberturas e ~45 page.goto no arquivo inteiro); (c) no Teste 5 (linhas 992-999), o loop executa await expect(page.getByRole('button', ...)).toHaveCount(0) para cada documento indisponível em cada passo (120 round-trips assíncronos por viewport = 360 nos 3 viewports); (d) Testes 8 e 9 repetem navegações para E00/E13 e chamam abrirEConferirVisorDocumento, revalidando todas as linhas canônicas. Sugestão para manter 100% da cobertura com menos custo: remover o loop de setViewportSize no Teste 7 (validar o viewport atual do projeto); fundir Teste 1 e Teste 2 em um único percurso Início→E00..E14→Conclusão e restringir a abertura integral dos 23 documentos e os testes independentes de viewport (rede/vazamento, teclado, histórico) a um único projeto/viewport (1280×720), mantendo os 3 viewports para ausência de rolagem, alvos 44 px e axe; no Teste 5, coletar os nomes acessíveis dos botões em uma única avaliação por passo; unir os setups de E00/E13 dos Testes 8 e 9 com helper leve de abertura."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacuna na cobertura dos estados de carregamento e erro do visor previstos em API-EVIDENCIAS.md:29 (e2e/evidencias.spec.ts:523-526 e resposta.md:1). O arquivo apenas confere que role='alert' não aparece no caminho nominal e justifica em resposta.md que forçar erro ou carregamento dependeria de nomes de chunk com hash. Essa justificativa não procede: após a página estar carregada em E01 (com todos os chunks iniciais já baixados), page.route('**/*.js', ...) intercepta exclusivamente o módulo dinâmico disparado ao clicar em 'Abrir D07 — ...', sem acoplar a nome ou hash de arquivo, permitindo testar tanto role='status' com 'Carregando o documento…' (segurando a resposta) quanto role='alert' com 'Não foi possível carregar o documento. Feche e tente novamente.' (abortando a requisição) e garantindo que o estado do caso não muda."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Risco de falso positivo de layout em 1280×720 no Teste 7 (e2e/evidencias.spec.ts:1143-1156): o teste exige rectSecao.top >= -1 e rectSecao.bottom <= viewport.height + 1 antes de qualquer rolagem interna. Contudo, API-JORNADA.md:9 permite rolagem contida dentro de uma coluna rotulada e API-EVIDENCIAS.md:22 exige ausência de rolagem do documento nos três tamanhos, com rolagem interna na região 'Evidências deste passo' se a lista não couber. Em 1280×720, se T-018 posicionar a seção na coluna direita após guia, acontecimento e os dois cartões de assuntos de E00, a seção pode começar ou terminar abaixo de 720 px dentro da coluna rolável — cumprindo o contrato, mas falhando em 1153-1156. A verificação deve focar na ausência de rolagem do documento (conferirSemRolagemDoDocumento) antes e depois de alcançar o 1º e o 8º documento via scrollIntoViewIfNeeded(), e em a seção estar contida horizontalmente no viewport sem overflow do documento."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Imprecisão na validação do campo Emissor (e2e/evidencias.spec.ts:152-161, 465-486): aceitar tanto o código issuer do manifesto quanto o nome legível em PT-BR do mesmo ator é uma leitura razoável de API-EVIDENCIAS.md:27, mas PADRAO_VALOR_EMISSOR.municipality (linha 154) inclui 'vale horizonte' solto, o que também casa com 'Serviço de Abastecimento de Vale Horizonte' (nome do ator supplier), contradizendo resposta.md quanto a não aceitar emissor de outro ator. Além disso, o lookahead de padraoCaptura (linha 472) não inclui 'Fechar documento' e os padrões terminam em '.*$', aceitando texto excedente se a ordem dos metadados no cabeçalho variar. Remover 'vale horizonte' solto de municipality (manter municipality|munic[ií]pio|fiscal) e incluir 'Fechar documento' no lookahead."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacunas sutis no teste de rede sob demanda (e2e/evidencias.spec.ts:181-185, 623-625, 1065-1088): no Teste 6, ao validar carregamento sob demanda de D05 em E00, o teste não verifica que D05 estava ausente da rede antes do clique (só confere passoE00.documentosIndisponiveis antes e a presença de D05 depois, deixando passar eventual carregamento ansioso dos documentos de E00 no bundle principal; para D07 em E01, a ausência prévia está corretamente garantida pela linha 1086). Em instalarMonitorDeRede (623-625), catch { return null; } descarta silenciosamente erros ao ler res.text(), e decodificarEscapesUnicode (181-185) decodifica \\uXXXX mas não \\xXX (relevante só para D03 na etapa 1, pois os demais 22 .md têm o primeiro parágrafo em ASCII puro)."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Afrouxamentos menores frente à Parte B e branding (e2e/evidencias.spec.ts:446, 548-551, 691-692): (a) em 691-692, se a implementação omitir listitem, o teste faz fallback silencioso para button em vez de exigir a lista semântica de API-EVIDENCIAS.md:19; (b) em 446, o teste de vazamento em atributos verifica apenas 5 atributos ARIA/acessibilidade e não atributos data-*; (c) em 548-551, confere o texto visível do selo 'Documento sintético', sem verificar a presença de ícone associado exigida em API-EVIDENCIAS.md:41 e na skill marca-pactum (aceitável para evitar acoplamento estrutural, mas convém manter registrado para a revisão de T-018)."
    }
  ]
}
{
  "veredito": "PRONTO_FRACO",
  "resumo": "Revisão independente T-017-R do candidato e2e/evidencias.spec.ts (commit 9660e76, branch tarefa/T-017, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1/ARQ-05; esforço pedido high, não comprovado pela CLI). O arquivo está em TypeScript estrito, sem dependências novas, sem seletores CSS de implementação, deriva corretamente todos os dados de dados/canonico/ (conferido por amostra em E00, E01 com D07/SIM-UM01-20351115, E13 com D16 e E13B com D22), não acopla o monitor de rede a hashes de arquivos do Vite e produz o vermelho esperado (27 falhas novas e 57 testes existentes aprovados em vermelho.md). Não há achado bloqueante, mas restam 3 achados importantes (repetição pesada de trabalho que agrava o estouro de 180 s do portão/E2E-LIMITE; ausência de cobertura para os estados de erro e carregamento de API-EVIDENCIAS.md §Visor; risco de falso positivo de layout em 1280×720 em e2e/evidencias.spec.ts:1143-1156) e 3 menores. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:1-13 — candidato e2e/evidencias.spec.ts (commit 9660e76, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d, modelo pedido/observado gemini-4-neon-high, esforço pedido high não comprovado pela CLI). No Playwright à parte: 27 falhas (9 testes novos × 3 viewports) e 57 aprovados (suíte anterior intacta), 0 instáveis, 174 s. No portão (BOOT-completo-e95ef5a3): todas as etapas anteriores passaram e o passo e2e estourou o limite de 180 s (bloqueio de infraestrutura E2E-LIMITE registrado à parte; agravado pelas repetições apontadas nos achados). Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:234-308, 465-584, 653-783 — Teste 1 verifica ausência da seção nas etapas 1 e 7 (mantendo 'Ler o acordo' na etapa 1) e confere, de E00 a E14, a seção 'Evidências deste passo' com os documentos na ordem de eventos.json filtrados por available_documents de estados_esperados.json (8 em E00, 1 nos demais), exibindo referência, título intacto do manifesto, 'Disponível desde <instante>' em America/New_York e botões 'Abrir <ID> — <título>'. Teste 2 abre todos os 23 documentos conferindo título, Emissor, Disponível desde, 'Versão do cenário 2.0 · <sha12>', selo 'Documento sintético', ausência de img/link e todas as linhas do corpo canônico dos .md. Conferido por amostra contra dados/canonico/: E00 (D01, D02, D03, D04, D05, D06, D18, D21), E01/D07 (sha12 d4ed4fc14b1a, 03/12/2035, 11h, SIM-UM01-20351115 e 580 m3), E13/D16 (evento 14, etapa 5, sha12 15441e5b78c7, 14/12/2035, 11h) e E13B/D22 (evento 15, etapa 5, sha12 f83a45370c22, 14/12/2035, 16h). Skill regras-do-dominio aplicada."
    },
    {
      "id": "C3",
      "resultado": "parcial",
      "evidencia": "e2e/evidencias.spec.ts:586-651, 785-1369 — cobre fechamento por 'Fechar documento' e Escape com contenção e retorno de foco (785-866), troca de passo pelo histórico sem reabrir ao voltar (867-917), bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar (919-954), vazamento no DOM/atributos/região viva/rede sem hash (956-1116), sem rolagem nos 3 viewports (1118-1172), axe em E00 e E13 com prefers-reduced-motion (1174-1256) e alvos >= 44×44 px com foco visível (1258-1369). Resultado parcial devido a 3 achados importantes: (1) estados de carregamento (role='status') e erro (role='alert') de API-EVIDENCIAS.md:29 não exercitados; (2) restrição extra de layout em 1143-1156 com risco de falso positivo em 1280×720; (3) repetições desnecessárias que empurram a suíte acima do limite de 180 s do portão. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 87-308, 326-584 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright (sem dependências novas e sem importar jornada.spec.ts/bootstrap.spec.ts); TypeScript estrito sem any; toda localização usa papéis ARIA (region, button, dialog, heading, listitem, alert, link, main), nomes acessíveis, textos e atributos do contrato (nenhum seletor CSS de implementação); todos os dados derivam dinamicamente de dados/canonico/documentos_manifesto.json, eventos.json, estados_esperados.json e documentos/*.md."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:3-9 e e2e/evidencias.spec.ts:1-4 — somente e2e/evidencias.spec.ts (1.369 linhas) foi criado no candidato 9660e76; raiz intacta e todos os 57 testes existentes (incluindo e2e/jornada.spec.ts e e2e/bootstrap.spec.ts) seguiram aprovados sem alteração nem importação."
    }
  ],
  "achados": [
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Custo de tempo excessivo por trabalho repetido (e2e/evidencias.spec.ts:653-783, 956-1047, 1118-1172, 1174-1369), agravando o estouro do limite de 180 s do portão (vermelho.md:8-13, E2E-LIMITE): (a) o Teste 7 (linhas 1121-1171) faz um loop por 3 viewports (1280×720, 1440×900, 1920×1080) dentro de um teste que o Playwright já executa nos 3 projetos de viewport, gerando 9 navegações em vez de 3; (b) Testes 1, 2 e 5 percorrem separadamente os 16 eventos × 3 viewports, abrindo todos os 23 documentos 3 vezes (69 aberturas só no Teste 2; ~105 aberturas e ~45 page.goto no arquivo inteiro); (c) no Teste 5 (linhas 992-999), o loop executa await expect(page.getByRole('button', ...)).toHaveCount(0) para cada documento indisponível em cada passo (120 round-trips assíncronos por viewport = 360 nos 3 viewports); (d) Testes 8 e 9 repetem navegações para E00/E13 e chamam abrirEConferirVisorDocumento, revalidando todas as linhas canônicas. Sugestão para manter 100% da cobertura com menos custo: remover o loop de setViewportSize no Teste 7 (validar o viewport atual do projeto); fundir Teste 1 e Teste 2 em um único percurso Início→E00..E14→Conclusão e restringir a abertura integral dos 23 documentos e os testes independentes de viewport (rede/vazamento, teclado, histórico) a um único projeto/viewport (1280×720), mantendo os 3 viewports para ausência de rolagem, alvos 44 px e axe; no Teste 5, coletar os nomes acessíveis dos botões em uma única avaliação por passo; unir os setups de E00/E13 dos Testes 8 e 9 com helper leve de abertura."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacuna na cobertura dos estados de carregamento e erro do visor previstos em API-EVIDENCIAS.md:29 (e2e/evidencias.spec.ts:523-526 e resposta.md:1). O arquivo apenas confere que role='alert' não aparece no caminho nominal e justifica em resposta.md que forçar erro ou carregamento dependeria de nomes de chunk com hash. Essa justificativa não procede: após a página estar carregada em E01 (com todos os chunks iniciais já baixados), page.route('**/*.js', ...) intercepta exclusivamente o módulo dinâmico disparado ao clicar em 'Abrir D07 — ...', sem acoplar a nome ou hash de arquivo, permitindo testar tanto role='status' com 'Carregando o documento…' (segurando a resposta) quanto role='alert' com 'Não foi possível carregar o documento. Feche e tente novamente.' (abortando a requisição) e garantindo que o estado do caso não muda."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Risco de falso positivo de layout em 1280×720 no Teste 7 (e2e/evidencias.spec.ts:1143-1156): o teste exige rectSecao.top >= -1 e rectSecao.bottom <= viewport.height + 1 antes de qualquer rolagem interna. Contudo, API-JORNADA.md:9 permite rolagem contida dentro de uma coluna rotulada e API-EVIDENCIAS.md:22 exige ausência de rolagem do documento nos três tamanhos, com rolagem interna na região 'Evidências deste passo' se a lista não couber. Em 1280×720, se T-018 posicionar a seção na coluna direita após guia, acontecimento e os dois cartões de assuntos de E00, a seção pode começar ou terminar abaixo de 720 px dentro da coluna rolável — cumprindo o contrato, mas falhando em 1153-1156. A verificação deve focar na ausência de rolagem do documento (conferirSemRolagemDoDocumento) antes e depois de alcançar o 1º e o 8º documento via scrollIntoViewIfNeeded(), e em a seção estar contida horizontalmente no viewport sem overflow do documento."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Imprecisão na validação do campo Emissor (e2e/evidencias.spec.ts:152-161, 465-486): aceitar tanto o código issuer do manifesto quanto o nome legível em PT-BR do mesmo ator é uma leitura razoável de API-EVIDENCIAS.md:27, mas PADRAO_VALOR_EMISSOR.municipality (linha 154) inclui 'vale horizonte' solto, o que também casa com 'Serviço de Abastecimento de Vale Horizonte' (nome do ator supplier), contradizendo resposta.md quanto a não aceitar emissor de outro ator. Além disso, o lookahead de padraoCaptura (linha 472) não inclui 'Fechar documento' e os padrões terminam em '.*$', aceitando texto excedente se a ordem dos metadados no cabeçalho variar. Remover 'vale horizonte' solto de municipality (manter municipality|munic[ií]pio|fiscal) e incluir 'Fechar documento' no lookahead."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacunas sutis no teste de rede sob demanda (e2e/evidencias.spec.ts:181-185, 623-625, 1065-1088): no Teste 6, ao validar carregamento sob demanda de D05 em E00, o teste não verifica que D05 estava ausente da rede antes do clique (só confere passoE00.documentosIndisponiveis antes e a presença de D05 depois, deixando passar eventual carregamento ansioso dos documentos de E00 no bundle principal; para D07 em E01, a ausência prévia está corretamente garantida pela linha 1086). Em instalarMonitorDeRede (623-625), catch { return null; } descarta silenciosamente erros ao ler res.text(), e decodificarEscapesUnicode (181-185) decodifica \\uXXXX mas não \\xXX (relevante só para D03 na etapa 1, pois os demais 22 .md têm o primeiro parágrafo em ASCII puro)."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Afrouxamentos menores frente à Parte B e branding (e2e/evidencias.spec.ts:446, 548-551, 691-692): (a) em 691-692, se a implementação omitir listitem, o teste faz fallback silencioso para button em vez de exigir a lista semântica de API-EVIDENCIAS.md:19; (b) em 446, o teste de vazamento em atributos verifica apenas 5 atributos ARIA/acessibilidade e não atributos data-*; (c) em 548-551, confere o texto visível do selo 'Documento sintético', sem verificar a presença de ícone associado exigida em API-EVIDENCIAS.md:41 e na skill marca-pactum (aceitável para evitar acoplamento estrutural, mas convém manter registrado para a revisão de T-018)."
    }
  ]
}
{
  "veredito": "PRONTO_FRACO",
  "resumo": "Revisão independente T-017-R do candidato e2e/evidencias.spec.ts (commit 9660e76, branch tarefa/T-017, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d; modelo pedido/observado gemini-4-neon-high em predefinição de cotas 1/ARQ-05; esforço pedido high, não comprovado pela CLI). O arquivo está em TypeScript estrito, sem dependências novas, sem seletores CSS de implementação, deriva corretamente todos os dados de dados/canonico/ (conferido por amostra em E00, E01 com D07/SIM-UM01-20351115, E13 com D16 e E13B com D22), não acopla o monitor de rede a hashes de arquivos do Vite e produz o vermelho esperado (27 falhas novas e 57 testes existentes aprovados em vermelho.md). Não há achado bloqueante, mas restam 3 achados importantes (repetição pesada de trabalho que agrava o estouro de 180 s do portão/E2E-LIMITE; ausência de cobertura para os estados de erro e carregamento de API-EVIDENCIAS.md §Visor; risco de falso positivo de layout em 1280×720 em e2e/evidencias.spec.ts:1143-1156) e 3 menores. Decisões orientadas pelas skills veredito, regras-do-dominio, marca-pactum e web-design-guidelines (ADAPTACAO-PACTUM.md).",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:1-13 — candidato e2e/evidencias.spec.ts (commit 9660e76, execução T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d, modelo pedido/observado gemini-4-neon-high, esforço pedido high não comprovado pela CLI). No Playwright à parte: 27 falhas (9 testes novos × 3 viewports) e 57 aprovados (suíte anterior intacta), 0 instáveis, 174 s. No portão (BOOT-completo-e95ef5a3): todas as etapas anteriores passaram e o passo e2e estourou o limite de 180 s (bloqueio de infraestrutura E2E-LIMITE registrado à parte; agravado pelas repetições apontadas nos achados). Skill veredito aplicada."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:234-308, 465-584, 653-783 — Teste 1 verifica ausência da seção nas etapas 1 e 7 (mantendo 'Ler o acordo' na etapa 1) e confere, de E00 a E14, a seção 'Evidências deste passo' com os documentos na ordem de eventos.json filtrados por available_documents de estados_esperados.json (8 em E00, 1 nos demais), exibindo referência, título intacto do manifesto, 'Disponível desde <instante>' em America/New_York e botões 'Abrir <ID> — <título>'. Teste 2 abre todos os 23 documentos conferindo título, Emissor, Disponível desde, 'Versão do cenário 2.0 · <sha12>', selo 'Documento sintético', ausência de img/link e todas as linhas do corpo canônico dos .md. Conferido por amostra contra dados/canonico/: E00 (D01, D02, D03, D04, D05, D06, D18, D21), E01/D07 (sha12 d4ed4fc14b1a, 03/12/2035, 11h, SIM-UM01-20351115 e 580 m3), E13/D16 (evento 14, etapa 5, sha12 15441e5b78c7, 14/12/2035, 11h) e E13B/D22 (evento 15, etapa 5, sha12 f83a45370c22, 14/12/2035, 16h). Skill regras-do-dominio aplicada."
    },
    {
      "id": "C3",
      "resultado": "parcial",
      "evidencia": "e2e/evidencias.spec.ts:586-651, 785-1369 — cobre fechamento por 'Fechar documento' e Escape com contenção e retorno de foco (785-866), troca de passo pelo histórico sem reabrir ao voltar (867-917), bloqueio de ArrowRight/ArrowLeft/Home com visor aberto e retomada após fechar (919-954), vazamento no DOM/atributos/região viva/rede sem hash (956-1116), sem rolagem nos 3 viewports (1118-1172), axe em E00 e E13 com prefers-reduced-motion (1174-1256) e alvos >= 44×44 px com foco visível (1258-1369). Resultado parcial devido a 3 achados importantes: (1) estados de carregamento (role='status') e erro (role='alert') de API-EVIDENCIAS.md:29 não exercitados; (2) restrição extra de layout em 1143-1156 com risco de falso positivo em 1280×720; (3) repetições desnecessárias que empurram a suíte acima do limite de 180 s do portão. Skills web-design-guidelines (ADAPTACAO-PACTUM.md) e marca-pactum aplicadas."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "e2e/evidencias.spec.ts:1-4, 87-308, 326-584 — importa apenas node:fs, node:path, @playwright/test e @axe-core/playwright (sem dependências novas e sem importar jornada.spec.ts/bootstrap.spec.ts); TypeScript estrito sem any; toda localização usa papéis ARIA (region, button, dialog, heading, listitem, alert, link, main), nomes acessíveis, textos e atributos do contrato (nenhum seletor CSS de implementação); todos os dados derivam dinamicamente de dados/canonico/documentos_manifesto.json, eventos.json, estados_esperados.json e documentos/*.md."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/T-017/vermelho.md:3-9 e e2e/evidencias.spec.ts:1-4 — somente e2e/evidencias.spec.ts (1.369 linhas) foi criado no candidato 9660e76; raiz intacta e todos os 57 testes existentes (incluindo e2e/jornada.spec.ts e e2e/bootstrap.spec.ts) seguiram aprovados sem alteração nem importação."
    }
  ],
  "achados": [
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Custo de tempo excessivo por trabalho repetido (e2e/evidencias.spec.ts:653-783, 956-1047, 1118-1172, 1174-1369), agravando o estouro do limite de 180 s do portão (vermelho.md:8-13, E2E-LIMITE): (a) o Teste 7 (linhas 1121-1171) faz um loop por 3 viewports (1280×720, 1440×900, 1920×1080) dentro de um teste que o Playwright já executa nos 3 projetos de viewport, gerando 9 navegações em vez de 3; (b) Testes 1, 2 e 5 percorrem separadamente os 16 eventos × 3 viewports, abrindo todos os 23 documentos 3 vezes (69 aberturas só no Teste 2; ~105 aberturas e ~45 page.goto no arquivo inteiro); (c) no Teste 5 (linhas 992-999), o loop executa await expect(page.getByRole('button', ...)).toHaveCount(0) para cada documento indisponível em cada passo (120 round-trips assíncronos por viewport = 360 nos 3 viewports); (d) Testes 8 e 9 repetem navegações para E00/E13 e chamam abrirEConferirVisorDocumento, revalidando todas as linhas canônicas. Sugestão para manter 100% da cobertura com menos custo: remover o loop de setViewportSize no Teste 7 (validar o viewport atual do projeto); fundir Teste 1 e Teste 2 em um único percurso Início→E00..E14→Conclusão e restringir a abertura integral dos 23 documentos e os testes independentes de viewport (rede/vazamento, teclado, histórico) a um único projeto/viewport (1280×720), mantendo os 3 viewports para ausência de rolagem, alvos 44 px e axe; no Teste 5, coletar os nomes acessíveis dos botões em uma única avaliação por passo; unir os setups de E00/E13 dos Testes 8 e 9 com helper leve de abertura."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacuna na cobertura dos estados de carregamento e erro do visor previstos em API-EVIDENCIAS.md:29 (e2e/evidencias.spec.ts:523-526 e resposta.md:1). O arquivo apenas confere que role='alert' não aparece no caminho nominal e justifica em resposta.md que forçar erro ou carregamento dependeria de nomes de chunk com hash. Essa justificativa não procede: após a página estar carregada em E01 (com todos os chunks iniciais já baixados), page.route('**/*.js', ...) intercepta exclusivamente o módulo dinâmico disparado ao clicar em 'Abrir D07 — ...', sem acoplar a nome ou hash de arquivo, permitindo testar tanto role='status' com 'Carregando o documento…' (segurando a resposta) quanto role='alert' com 'Não foi possível carregar o documento. Feche e tente novamente.' (abortando a requisição) e garantindo que o estado do caso não muda."
    },
    {
      "severidade": "importante",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Risco de falso positivo de layout em 1280×720 no Teste 7 (e2e/evidencias.spec.ts:1143-1156): o teste exige rectSecao.top >= -1 e rectSecao.bottom <= viewport.height + 1 antes de qualquer rolagem interna. Contudo, API-JORNADA.md:9 permite rolagem contida dentro de uma coluna rotulada e API-EVIDENCIAS.md:22 exige ausência de rolagem do documento nos três tamanhos, com rolagem interna na região 'Evidências deste passo' se a lista não couber. Em 1280×720, se T-018 posicionar a seção na coluna direita após guia, acontecimento e os dois cartões de assuntos de E00, a seção pode começar ou terminar abaixo de 720 px dentro da coluna rolável — cumprindo o contrato, mas falhando em 1153-1156. A verificação deve focar na ausência de rolagem do documento (conferirSemRolagemDoDocumento) antes e depois de alcançar o 1º e o 8º documento via scrollIntoViewIfNeeded(), e em a seção estar contida horizontalmente no viewport sem overflow do documento."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Imprecisão na validação do campo Emissor (e2e/evidencias.spec.ts:152-161, 465-486): aceitar tanto o código issuer do manifesto quanto o nome legível em PT-BR do mesmo ator é uma leitura razoável de API-EVIDENCIAS.md:27, mas PADRAO_VALOR_EMISSOR.municipality (linha 154) inclui 'vale horizonte' solto, o que também casa com 'Serviço de Abastecimento de Vale Horizonte' (nome do ator supplier), contradizendo resposta.md quanto a não aceitar emissor de outro ator. Além disso, o lookahead de padraoCaptura (linha 472) não inclui 'Fechar documento' e os padrões terminam em '.*$', aceitando texto excedente se a ordem dos metadados no cabeçalho variar. Remover 'vale horizonte' solto de municipality (manter municipality|munic[ií]pio|fiscal) e incluir 'Fechar documento' no lookahead."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Lacunas sutis no teste de rede sob demanda (e2e/evidencias.spec.ts:181-185, 623-625, 1065-1088): no Teste 6, ao validar carregamento sob demanda de D05 em E00, o teste não verifica que D05 estava ausente da rede antes do clique (só confere passoE00.documentosIndisponiveis antes e a presença de D05 depois, deixando passar eventual carregamento ansioso dos documentos de E00 no bundle principal; para D07 em E01, a ausência prévia está corretamente garantida pela linha 1086). Em instalarMonitorDeRede (623-625), catch { return null; } descarta silenciosamente erros ao ler res.text(), e decodificarEscapesUnicode (181-185) decodifica \\uXXXX mas não \\xXX (relevante só para D03 na etapa 1, pois os demais 22 .md têm o primeiro parágrafo em ASCII puro)."
    },
    {
      "severidade": "menor",
      "arquivo": "e2e/evidencias.spec.ts",
      "descricao": "Afrouxamentos menores frente à Parte B e branding (e2e/evidencias.spec.ts:446, 548-551, 691-692): (a) em 691-692, se a implementação omitir listitem, o teste faz fallback silencioso para button em vez de exigir a lista semântica de API-EVIDENCIAS.md:19; (b) em 446, o teste de vazamento em atributos verifica apenas 5 atributos ARIA/acessibilidade e não atributos data-*; (c) em 548-551, confere o texto visível do selo 'Documento sintético', sem verificar a presença de ícone associado exigida em API-EVIDENCIAS.md:41 e na skill marca-pactum (aceitável para evitar acoplamento estrutural, mas convém manter registrado para a revisão de T-018)."
    }
  ]
}

