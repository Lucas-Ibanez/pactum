# Homologação local do isolamento — 30/11/2026

Lucas autorizou continuar a homologação e deixou o smoke Codex adicional de lado. Esta etapa teve **zero chamadas externas de modelo**. A tentativa Codex anterior e suas evidências foram preservadas; não houve nova solicitação para repeti-la. O trabalho permanece no setup, sem desenvolvimento do MVP.

## Dois problemas reproduzidos e corrigidos

**Hardlinks.** Uma fixture WSL continha `permitido.txt` como hardlink de um canário fora do contexto. O bind por arquivo permitiu escrever no mesmo inode e alterou o canário externo, apesar do diff respeitar o nome autorizado. A reprodução usou somente arquivos fictícios no cache: `BOOT-isolamento-local-hardlink-antes.json`.

Agora `contexto_isolado.mjs` examina metadados antes de qualquer captura/leitura da cópia, recusando arquivos com múltiplos links, symlinks/junctions, arquivos especiais e nomes reservados de segredos. A barreira é chamada por WSL e MXC antes de iniciar o processo e novamente ao terminar. O runner Linux também verifica o número de links. O inventário registra aliases sem ler seu conteúdo; baseline com alias/arquivo especial não pode certificar execução ou integração, e diff com tipo não regular é recusado.

**Streams NTFS ocultos (ADS).** A API `copyFileSync` transportou um stream oculto na reprodução Windows, registrado em `BOOT-isolamento-local-ads-antes.json`. A cópia de contexto passou a materializar somente os bytes do stream principal, em arquivo novo e exclusivo, preservando a origem. A inspeção Windows recusa ADS já existentes no contexto por metadados; ela não lê o conteúdo dos streams. Falha, timeout, resposta inválida ou contagem incompleta na inspeção bloqueiam o contexto.

A regressão `BOOT-isolamento-local-aliases-depois.json` confirma: hardlink recusado antes de WSL, canário externo intacto, contexto com ADS recusado, cópia sem ADS e bytes principais conferidos. Nenhum insumo real foi usado como alvo dessas reproduções.

## Provas e limites

- **WSL:** as 18 provas anteriores passaram novamente com as novas barreiras. Escrita continua limitada a arquivos exatos materializados; criação e renomeação atômica permanecem limitadas pelos mounts.
- **MXC:** 17 provas passaram. Três são recusas de contexto antes do subprocesso (junction, hardlink e ADS); as demais verificam acesso/negação no sandbox, shell, ambiente, rede, descendentes e preservação. MXC continua somente leitura nesta configuração.
- **Regressões:** quatro testes novos cobrem aliases recusados antes de WSL, inspeção NTFS com múltiplos arquivos, inventário/cópia/baseline sem hardlinks e cópia sem ADS. O portão completo inclui esses testes; eles não são testes de aceitação do produto.

Uma primeira execução da nova inspeção NTFS recusou corretamente o contexto por contagem incompleta: havia um erro no tratamento de arrays do PowerShell. A contagem foi corrigida e ganhou regressão positiva com dois arquivos; as provas completas foram então repetidas. Não foi criado caminho permissivo para esse erro.

## Verificação nativa do agy, sem inferência

A [documentação de agentes customizados](https://antigravity.google/docs/subagents) descreve lista explícita de ferramentas e política de comandos. Foi criada uma fixture inativa em `ferramentas/agentes/fixtures/agy-leitura/`, fora das pastas de descoberta automática, com `view_file`, `subagent: false` e `commandExecutionPolicy: "off"`. Nenhum plugin foi instalado e nenhum agente foi invocado.

O comando oficial `agy plugin validate --strict --json` da versão fixada 1.5.20 foi executado contra três cópias locais. Aceitou a fixture válida; rejeitou a política inexistente; **também aceitou um nome de ferramenta inexistente**. Portanto, o loader verifica parte da configuração, mas não prova a validade da lista de ferramentas ou sua aplicação no runtime. Evidência resumida, sem caminhos pessoais: `BOOT-isolamento-local-agy-loader.json`.

Isso mantém uma pendência técnica concreta: comprovar o caminho integral das ferramentas autenticadas do agy com prevenção efetiva. Catálogo, ACP e sucesso do validador não liberam o adaptador. Nenhuma capacidade foi emitida, os terminais de modelo continuam bloqueados e não foi solicitado novo login.

## Preservação e repetição

O snapshot inicial completo e a baseline anterior foram preservados antes das mudanças. A revisão compara todos os arquivos com uma lista exata do que esta solicitação autoriza alterar. Pacotes originais, dados, branding, fontes do produto, quatro anexos e dependências ficam fora dessa lista. As proteções não foram desligadas; a nova baseline é acompanhada da anterior e do diff por hash. Não existe flag reutilizável de bootstrap.

```powershell
./ferramentas/setup/npm.ps1 exec -- node ferramentas/setup/testar_isolamento_mxc.mjs
./ferramentas/setup/npm.ps1 exec -- node ferramentas/setup/testar_politica_agy.mjs
./ferramentas/setup/npm.ps1 run isolamento:testar
./ferramentas/setup/npm.ps1 run setup:verificar
```

Esses comandos não chamam modelos. O diagnóstico do loader informa expressamente `homologaIsolamento: false`, mesmo quando o processo termina com código zero. Provas Windows devem usar o contexto real do host: a limitação de encerramento de descendentes no token restrito, registrada na etapa anterior, não foi tratada como resolvida por estas alterações.

Publicação continua inativa; revisão independente, aprovação R3 e aceitação do produto não foram presumidas. O registro final `BOOT-isolamento-local-final.json` vincula as provas e o portão do mesmo estado final.

## Resultado final conferido

Portão `BOOT-setup-2f2ce42e-299d-457f-8be1-381effb01d02`: código 0 em Node 26.13.1/npm 11.19.0, com 5 testes Vitest, 6 E2E e 27 de guardas/executores (38 no total). MXC: `BOOT-homologacao-mxc-03d48bf5-bd72-4cd8-b0ca-080b01196189.json`, 17/17; WSL: 18/18. Baseline e git diff --check íntegros. O snapshot inicial confirmou preservação dos insumos, dependências, fontes do produto e trabalho anterior, salvo a lista explícita das alterações desta etapa.
