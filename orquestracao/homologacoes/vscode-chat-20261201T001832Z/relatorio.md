# Correção local do chat Claude Code no VS Code

Origem setup; autorização: pedido atual do Lucas. Candidato SHA-256 `3a8bf8998d29e1f182c0a2921c4f00f47ba295c967b2e205a7a3f66824e2aa9a`. Nenhum outro modelo chamado, nenhuma externa ativada e MVP não iniciado.

O bloqueio era da guarda local Pactum: uma sessão comum do painel podia omitir o papel nativo exigido, e a política privilegiada dependia de uma status line da CLI2.1.326. A extensão instalada tem seu próprio binário2.1.332. Não foi necessário remover hooks nem alterar instruções globais ou a extensão.

A configuração do projeto agora explicita orquestrador, claude-opus-5-5 e high, os mesmos valores da matriz. Para o marcador público claude-vscode foi criado um estado de consulta vinculado a UUID, raiz, baseline e configuração protegida. Ausência de papel/modelo observado continua ausente no registro; não vira identidade/modelo comprovado. Esse marcador não é autenticação e não concede capacidade de escrita.

O painel permite conversa, planejamento e Read/Glob/Grep sob a política existente de caminhos seguros. Qualquer escrita, terminal, Agent, Skill e MCP é recusado, inclusive escrita de coordenação. Não depende da status line. Sessão inválida/revogada, subagente, papel/modelo/esforço divergentes declarados, modo bypass, segredos e escape de caminho continuam bloqueados. A CLI preserva a quarentena, a versão/telemetria exigidas e o prazo de5s das capacidades anteriores.

## Como usar agora

1. No VS Code: Ctrl+Shift+P → Developer: Reload Window.
2. Abra uma nova conversa no painel Claude Code, com a pasta Pactum aberta. Evite retomar o chat que recebeu a negativa anterior.
3. Envie: “Leia integralmente orquestracao/ROTEIRO-21H.md e explique o que depende de mim, sem executar nem alterar arquivos.”

A leitura do roteiro pelo painel serve à preparação. Os ensaios históricos da CLI são manuais e pertencem ao candidato anterior; não autorizam execução pelo chat nem escrita na raiz real. Autenticação e cota são as já existentes do usuário, sem intervenção desta correção.

## Evidências

| Prova | Resultado | Artefato |
| --- | --- | --- |
| Testes dirigidos dos hooks |15/15; prompt/leitura permitem, ações não revisadas/segredos/escape negam |[log](evidencias/guardas-dirigidas.log) |
| Binário2.1.332 da extensão, --init-only |0; defaults carregaram agent_type orquestrador; estado consulta seguido de revogação no fim; modelo permaneceu ausente |[coleta nativa](evidencias/native-init-only.json) |
| Portão completo em cópia limpa |14 passos verdes;5 Vitest+6 E2E+43 guardas=54; Node26.13.1/npm11.19.0 |[C1](evidencias/c1-resumo.json) |
| Escopo e preservação |11 arquivos autorizados; fonte estável e igual à cópia testada, exceto logs gerados na cópia; stack/modelos/dados/marca/originais/evidências/skills preservados |[preservação](evidencias/preservacao-final.json) |
| Diff e proteção |Baselines anterior e atual conservadas, diferenças protegidas revisadas dentro do contrato; baseline final íntegra |[patch](evidencias/candidato.patch), [revisão](evidencias/revisao-baseline.json) |

A cópia foi criada sem node_modules e recebeu npm ci offline pelo launcher fixado. As duas tentativas interrompidas por configuração do ambiente de teste foram preservadas e explicadas em [ajustes do ambiente](evidencias/ajustes-ambiente-teste.json); não houve mudança de código para repetir o portão. O Git da cópia é independente e vazio, por isso commitCopia é null; o HEAD da fonte está preservado e o vínculo do candidato é por inventário SHA-256.

## O que depende do Lucas ou de etapa futura

- Lucas: recarregar a janela e confirmar a conversa real no painel. Essa confirmação não foi simulada: os testes de prompt/ferramentas executaram os scripts deterministicamente, e init-only não envia pedido a modelo. Confiança da pasta, se solicitada pelo host, é decisão manual do Lucas.
- Claude no painel, iniciado pelo Lucas: ler o roteiro e responder dentro do canal de consulta. Não executar os ensaios de CLI nem tentar reparar negativas.
- Homologação privilegiada da CLI, revisão/julgamento independentes e aprovação pessoal R3 do diff exato continuam pendentes. A [autorrevisão](evidencias/autorrevisao.json) é local e não se apresenta como revisão independente. Nenhuma integração, commit, publicação ou liberação de produto foi realizada.

Referências oficiais consultadas: [defaults de agente](https://code.claude.com/docs/en/settings-reference.md#agent), [VS Code](https://code.claude.com/docs/en/vs-code.md), [hooks](https://code.claude.com/docs/en/hooks.md). O marcador efetivamente instalado e os hashes estão no [inventário da extensão](evidencias/extensao-observada.json).
