# Fechamento local de infraestrutura — Pactum

30/11/2026 · Codex da sessão atual · autorização: solicitação do Lucas para executar as correções locais do plano, sem iniciar o MVP, mudar dados/marca/stack/modelos ou chamar outras IAs.

**As três falhas locais reproduzidas foram corrigidas e passaram nas verificações do mesmo candidato.** `portao` e `setup:verificar` terminaram com **código 0**, cada um com **43 testes: 5 Vitest, 6 E2E e 32 de guardas/executores**. As evidências da auditoria anterior e das tentativas que falharam foram preservadas. Nenhum outro modelo foi chamado.

**Isso não libera T-001 nem o MVP.** Continuam pendentes a homologação dos transportes autenticados e da sessão Claude, revisão independente/R3, plano/cotas de produto e aprovação das skills externas pertinentes. Os adaptadores, terminal de modelo e sessões de produto permanecem bloqueados.

## Candidato e autorização

| Item | Referência |
| --- | --- |
| Contrato local | [contrato.md](contrato.md) e [contrato.json](contrato.json), com autorização atual, arquivos exatos e três ciclos de correção utilizados |
| HEAD preservado | `bacea4df613425f62887f1e7e1234bf0cdfc35bb`, branch `main`; sem commit, stage, push ou integração |
| Hash final de fontes | `c15e5fcdbb9e3347291f50d155bbb82cfa636634e76eef530971703e20406219` |
| Inventário | [candidato-final.json](evidencias/candidato-final.json) e [inventario-candidato-final.json](evidencias/inventario-candidato-final.json) |
| Comparação final | [preservacao-final.json](evidencias/preservacao-final.json): 730 arquivos estáveis iguais entre original e cópia; nenhuma diferença inesperada |
| Alterações | 17 arquivos de infraestrutura/processo, incluindo cinco novos; [lista](evidencias/arquivos-alterados.json) e [diff](evidencias/alteracoes-locais.patch) |
| Runtime | Node 26.13.1 local conferido por hash; npm 11.19.0; ferramentas globais preservadas |

O hash de fontes usa o mapa ordenado UTF-8 de caminhos, tamanhos e SHA-256. Exclui caches, dependências/saídas, o log e as execuções variáveis e a pasta deste fechamento. Inclui a baseline protegida. O inventário integral anterior à execução também foi guardado, distinguindo fontes dos relatórios variáveis do pipeline.

A solicitação atual foi tratada como autorização específica para esse fechamento. Não foi reativado um privilégio permanente de bootstrap. O contrato não atribui revisão independente ou aprovação R3 ao Lucas. As regras e os papéis do projeto não foram alterados para contornar a ausência de outros modelos.

## Correções realizadas

**AUD-001 — encerrado localmente.** As fixtures criam seus diretórios pais por `testes/apoio/temporario.mjs`. O caso de cópia de pacote e os testes de ferramentas/executores não dependem de `.cache` ou do subdiretório WSL deixados por execução anterior. O Vitest passou em cópia sem caches e novamente nos dois portões finais.

**AUD-002 — encerrado para o runner Windows testado.** O processo nasce suspenso e é associado a um Job Object antes de executar seu código. O controlador mantém o único handle do job com `KILL_ON_JOB_CLOSE`, sem habilitar breakaway. Timeout fecha o controlador e a árvore; término normal também encerra descendentes remanescentes. Os códigos de saída continuam sendo conferidos, sem converter falha em sucesso. O alvo não é liberado se o controle estiver indisponível. As provas confirmam que filho/neto iniciaram e que as sentinelas não foram escritas depois do timeout ou término do pai.

O C# é compilado pelo PowerShell existente, em área temporária exclusiva por processo Node. O wrapper retém o hash da DLL em memória e o controlador o confere antes de carregar. Não foi instalada dependência ou ferramenta global. O código aguarda a drenagem dos três canais e usa saída normal do host PowerShell; a falha intermediária do CLR foi preservada.

Esse mecanismo controla **ciclo de vida**. Não é sandbox de arquivos/rede nem homologação de agente de produto. Restrição preventiva de acesso e transporte autenticado continuam capacidades distintas e bloqueadas. O grupo POSIX e os backends WSL/MXC não receberam uma certificação geral nova a partir desse teste Windows.

O preview do Playwright passou a pertencer ao próprio runner, com encerramento pela API do Vite. Usa porta livre obtida pelo bind do sistema, transmitida aos workers; os testes comparam a origem exata da URL local. Não foi encerrado o processo desconhecido que ocupava 4173. As verificações de carregamento, fontes/logo locais, teclado, foco, tabela, axe, requisições externas/valores futuros, largura e movimento reduzido foram mantidas. O E2E agora termina normalmente.

**AUD-004 — encerrado localmente.** `execucao_vinculada.mjs` emite vínculo opaco de execução e cria diretório exclusivo. O processo retornado é imutável e associado ao vínculo pelo wrapper, sem confiar em IDs autodeclarados pelo modelo. São recusados processo fabricado, outro vínculo/candidato, IDs conflitantes, resultado preexistente, artefato extra/vazio, alias, nome reservado e alteração depois do término. Artefatos novos são conferidos por hash. O resultado não concede aprovação de integração: `aceitavelParaIntegracao` permanece falso, separado da aptidão para revisão.

O único consumidor histórico do validador foi adaptado à API. Seu marcador de tentativa consumida foi preservado e ele **não foi executado**. Nenhum smoke Codex ou reteste agy foi repetido.

**Launcher npm.** A verificação SHA-256 do Node usa .NET, evitando depender do cmdlet `Get-FileHash` indisponível na sessão restrita. O launcher foi executado na cópia: código 0 e npm 11.19.0. Conserva o hash obrigatório e altera PATH somente no próprio processo.

## Resultados reais

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| `npm ci` em instalação nova | 0; 248 pacotes; manifesto/lock intactos | [resumo](evidencias/npm-ci-elevado-resumo.json), [saída](evidencias/npm-ci-elevado.log) |
| `npm ci --offline` no candidato final, pelo cache exclusivo obtido | 0; 248 pacotes; sem caches de teste/build anteriores | [saída](evidencias/npm-ci-final-offline.log) |
| Node 26 `ferramentas/pipeline.mjs completo`, script de `portao` | **0; 52,97 s; 43 testes** | [resumo](evidencias/c1-limpo-resumo.json), [etapas](evidencias/pipeline-completo-final.json), [log](evidencias/c1-limpo.log) |
| Node 26 `ferramentas/pipeline.mjs setup`, script de `setup:verificar`, repetição no mesmo candidato | **0; 49,50 s; 43 testes** | [resumo](evidencias/setup-limpo-resumo.json), [etapas](evidencias/pipeline-setup-final.json), [log](evidencias/setup-limpo.log) |
| Argumentos/entrada e timeout Windows | Diagnóstico 0; Unicode/argumentos preservados e sentinela intacta | [saída](evidencias/job-argumentos-timeout.log) |
| Contrato T-001 proposto | Validação estrutural 0; rascunho sem autorização | [saída](evidencias/contrato-proposto-verificado.log) |
| Launcher npm na cópia | 0; 11.19.0, hash Node conferido | [saída](evidencias/launcher-npm-verificado.log) |
| Preservação de fontes/derivados | Nenhuma diferença inesperada após as duas execuções | [comparação](evidencias/preservacao-final.json), [grupos](evidencias/preservacao-grupos.json) |
| `git diff --check` | 0 | [saída](evidencias/git-diff-check.txt) |

Os dois portões executaram as 14 etapas: integridade, skills, agentes, tokens, dados, tipos, lint, Vitest, varredura, build, orçamento, marca, E2E e guardas. Nenhum teste foi pulado no host Windows. A repetição não alterou os bytes estáveis. JS inicial permaneceu em **91.563 bytes gzip**; hash normalizado do pacote: `7dd2cc84f2c192c57211e4340f9735308b27a2ce0609a8b5d0c44751405660c1`.

O lint retornou 0 com um aviso `no-empty-pattern` na assinatura de fixture do Playwright. Não foi desabilitada a regra nem escondida a saída. O npm informou scripts de esbuild/workerd sem aprovação em `allowScripts`; a política padrão foi mantida, sem aprovar scripts ou modificar o manifesto para silenciar o aviso. A instalação assim obtida compilou e passou nos portões.

A primeira instalação restrita falhou por EACCES no registro. A repetição solicitada fora do sandbox não conseguiu acessar o script temporário privado; foi preparada uma área descartável compartilhada em `.cache/fechamento-20261130T203347Z/`. Somente ali ocorreu a instalação autorizada. `node_modules` da raiz e configurações globais não foram alterados. Os comandos usaram configurações npm temporárias vazias, sem ler autenticação do usuário.

## Preservação

Foram comparados por SHA-256, entre outros: **114 arquivos de dados/distribuição MVP, 189 de marca/distribuição/cópias públicas, quatro de stack, 12 de modelos/roteamento, 12 fontes de produto e 40 da auditoria anterior**. Nenhum deles mudou. Não houve motor, replay, cena, nova tela ou IA de produto. Os testes certificam infraestrutura e smoke, não as 12 aceitações do MVP.

A baseline anterior está em [baseline-protecao-anterior.json](evidencias/baseline-protecao-anterior.json). O diff autorizado foi registrado em [revisao-baseline.json](evidencias/revisao-baseline.json), com refinamento em [revisao-baseline-drenagem.json](evidencias/revisao-baseline-drenagem.json) e predecessor [baseline-antes-drenagem.json](evidencias/baseline-antes-drenagem.json). São registros técnicos da autorização atual, não aprovação R3. A baseline passou antes/depois nos dois portões.

As falhas foram preservadas:

- [Tentativa 1](evidencias/c1-tentativa-1.log): typecheck da união `HttpServer`, corrigido com guarda de tipo.
- [Tentativa 2](evidencias/c1-tentativa-2-porta-ocupada.log): porta 4173 ocupada. Essa validação intermediária usou a cópia anterior enquanto o candidato final era preparado; [foi identificada](evidencias/c1-tentativa-2-contexto.txt) e não certifica o hash final.
- [Tentativa 3](evidencias/c1-tentativa-3-clr.log): código CLR `2148732969` no controlador após a saída do compilador. O código não foi mapeado para 0; drenagem e encerramento foram corrigidos antes da repetição.

## Pendências

A [matriz dos sete achados](fechamento-dos-achados.csv) distingue correção local de homologação real. O [registro de pendências](pendencias-operacionais.json) conserva os limites:

- **AUD-003:** transporte preventivo/autenticado, runner independente e ciclo de aprovação de produto continuam sem homologação. `capacidadeIsolamento()` permanece falsa; não foi alterado um booleano para liberar modelos.
- **AUD-005:** host Claude real não exercitado. O Lucas informou limite semanal até 21h de hoje, em Brasília; o horário não foi confirmado por inferência e não dispara chamada automática. Há [procedimento futuro](procedimento-claude.md), sem troca de conta/modelo ou consumo de assinatura.
- **AUD-006:** esta sessão tem [zero chamadas externas autorizadas](limites-da-sessao.json). A [proposta T-001](T-001-proposta.json) é válida estruturalmente, mas está fora de `orquestracao/tarefas/`, em rascunho e sem aprovação. Lucas ainda define orçamento/janelas e aprova plano de produto.
- **AUD-007:** sete externas continuam em preparação, com hashes preservados. Não foram inventadas licenças ou aprovação humana; nenhuma foi ativada.
- Revisão independente, julgamento por outro provedor e aprovação do diff R3 continuam pendentes, respeitando a proibição atual de outras IAs. Publicação, CI remota, proteção de branch e cabeçalhos públicos não foram acionados ou certificados.

O estado local aponta para este relatório e mantém `aceitacaoProduto:nao_implementada`, `terminalModeloHabilitado:false`, sessões autorizadas vazias, plano diário não aprovado e publicação inativa. Nenhuma tarefa do MVP foi iniciada.
