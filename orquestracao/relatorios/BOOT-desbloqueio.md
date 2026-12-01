# BOOT-desbloqueio — Node 26, agy e isolamento

30/11/2026 · continuação expressamente solicitada pelo usuário. **Resultado parcial: Node 26 e agy resolvidos localmente; isolamento de processos Linux validado; transporte autenticado dos executores ainda bloqueado.** Sem avanço no MVP, inferências, login iniciado pelo agente, cópia de credenciais, commit, push ou deploy.

## Entregue e verificado

- Node **26.13.1 Windows** no cache do projeto, ZIP oficial SHA-256 `e2edda75bfb089654705cf65a13b58933bfd5f57148e8ebda916f58a2474f1f7`, executável SHA-256 `f5109dc868ec38703ad8f305e0aceece717cb60d4889873f434017af4e96cccb`. Node global 24.21.0 preservado. .node-version/CI agora fixam o patch 26.13.1; npm permanece 11.19.0.
- Node **26.13.1 Linux** local para o WSL, arquivo oficial SHA-256 `5c063e46bab0fbc1c17cc445d7ff129cbdcd0471be6ed83b6ab864f8143bc864` e executável `d931c649850ffa7155b8ceffb400dc916ef325866e509cc52ae36e33e8fbb9a9`. Sem instalação global no Linux.
- agy **1.5.20 Windows** no cache, SHA-512 oficial `6211afaf34960ef8b25650297d160362e1cc3fdab13747f84da1c33f32869a44165666f3fdbf813dc11796fcb9bbe7f7c0eac43d1ccee535bce86b95d0ad3fc5`. Instalador oficial foi lido, sem executá-lo; não houve mudança global de PATH ou conta. --version/--help passaram em perfil temporário vazio. O adaptador encontra o binário local e recusa hash alterado.
- Modos agy corrigidos conforme a ajuda instalada: plan para leitura, accept-edits para escrita sob política; sem expansão de slash commands em print mode. Modelos, reservas e esforços dos 11 papéis foram preservados.
- Preparação reexecutável por ferramentas/setup/preparar.ps1, com downloads fixados, conferência dos arquivos oficiais, reaproveitamento de binários íntegros e manifesto determinístico. Binários ficam fora do Git, em .cache/; proveniência fica em [ferramentas-locais.json](../proveniencia/ferramentas-locais.json).

## Resultados reais

| Comando | Código | Evidência |
| --- | --- | --- |
| ferramentas/setup/preparar.ps1 -ComWsl | 0 | downloads/manifestos/hashes em [proveniência](../proveniencia/ferramentas-locais.json) e [aquisição](../execucoes/BOOT-desbloqueio-downloads.json) |
| ferramentas/setup/npm.ps1 ci | 0 | npm 11.19.0 sob Node 26.13.1; 248 instalados, 255 auditados, zero vulnerabilidades reportadas pelo npm; sem EBADENGINE |
| ferramentas/setup/npm.ps1 run setup:verificar | 0 | [transcript sanitizado](../execucoes/BOOT-setup-39a1efa7-12f0-4c83-aba0-83c0a216144d.json) |
| ferramentas/setup/npm.ps1 run portao | 0 | [transcript sanitizado](../execucoes/BOOT-completo-11c798ba-dc1e-40ae-b6eb-439e1c37a812.json) |
| ferramentas/setup/npm.ps1 run isolamento:testar | 0 | [18 provas reais](../execucoes/BOOT-desbloqueio-isolamento-real.json) |
| agy --version / --help locais | 0 / 0 | [diagnóstico sem perfil pessoal](../execucoes/BOOT-desbloqueio-agy.json) |
| codex login status / claude auth status | 0 / 0 | [resumo sem conta/tokens/stdout bruto](../execucoes/BOOT-desbloqueio-sessoes.json) |
| agy models | 1 | exigiu autenticação; catálogo não retornado, sem inferência |

Passos do setup final em Node 26.13.1, npm 11.19.0:

| Passo | Código |
| --- | --- |
| integridade | 0 |
| skills | 0 |
| agentes | 0 |
| tokens | 0 |
| dados | 0 |
| typecheck | 0 |
| lint | 0 |
| test | 0 |
| varredura | 0 |
| vite | 0 |
| orcamento | 0 |
| marca | 0 |
| e2e | 0 |
| guardas | 0 |

Foram executados 5 testes Vitest, 22 testes Node de guardas/infraestrutura e 6 execuções Playwright. Build, fontes, logo, documento, tipos, lint, schemas e orçamento passaram. Os 33 casos do portão validam o bootstrap; nenhuma aceitação de motor/replay foi declarada. O novo runner também passou separadamente nas 18 provas de kernel abaixo. O primeiro relatório BOOT-setup.md permanece como histórico da execução em Node 24, sem apagar seus bloqueios/erros originais.

## Alcance preciso do isolamento

WSL2 já instalado, distribuição kali-linux existente, Bubblewrap **0.12.0**. O runner final usa **Node 26.13.1**, sem nova dependência Python. O helper exploratório Python criado nesta continuação foi substituído; a prova inicial foi preservada como histórico, sem mudar os scripts Python dos insumos.

Root/mount/user/PID/network namespaces separados; origem/Git/HOME pessoal/credenciais/sockets não montados. Contexto somente leitura; binds graváveis apenas de arquivos exatos em cópia exclusiva. Ambiente limpo, capacidades removidas e novos user namespaces negados. O pai Node aplica limites via prlimit e mata seu grupo no timeout; a destruição do namespace encerra descendentes.

As 18 provas reais passaram: leitura permitida; escrita permitida; escrita protegida negada; arquivo extra negado; fórmula fora do contexto oculta; administração Git fictícia oculta; segredo canário oculto; raiz real ausente; escape por /proc negado; escape por symlink negado; /usr somente leitura; terminal indireto sem escrita extra; novo user namespace negado; ambiente sem credenciais; ausência de rota de rede externa; fonte protegida inalterada; revisor sem escrita; timeout encerrou descendente que comprovadamente iniciou, antes de sua escrita tardia. Canários .env/.git eram apenas fixtures novas em .cache/, sem segredo real.

**Isso ainda não executa Codex/agy Windows autenticados nesse backend Linux.** O transporte compatível, a separação da autenticação das ferramentas do modelo e o comportamento real das CLIs precisam de integração/homologação adicionais. Credenciais não foram montadas; rede de provedores não foi liberada; nenhuma capacidade de chamar modelo foi emitida. Os adaptadores continuam rejeitando execução real. Escrita por bind de arquivo também exige avaliar ferramentas que usam renome atômico, mantendo escopo preciso.

Docker Desktop foi diagnosticado, iniciado e encerrado após confirmar zero containers em execução; não virou dependência. O comando antigo docker sandbox havia sido removido. Uma tentativa diagnóstica da sandbox nativa Codex retornou erro de Core/app registrado e não foi usada para afirmar impossibilidade universal ou relaxar permissões. O backend provado é exclusivamente o WSL/Bubblewrap descrito.

## O que depende de Lucas e o que continua técnico

1. **Lucas:** executar `./ferramentas/setup/agy.ps1` em terminal interativo, concluir o login oficial Google e verificar a conta/cota/modelos. Codex já está autenticado via ChatGPT e Claude via claude.ai; não refazer esses logins por causa deste setup. Nenhuma informação de conta ou token foi persistida.
2. **Lucas:** disponibilizar sessão Claude interativa para o smoke real de hooks/permissões, além de conferir cotas e acesso aos modelos originais. Status de login não prova catálogo, esforço efetivo ou margem da assinatura.
3. **Trabalho técnico pendente:** integrar e homologar transporte autenticado que preserve a barreira já provada, contexto do oráculo e escrita por papel; preparar evidência do mesmo candidato e então realizar no máximo um smoke curto por fornecedor. **Login sozinho não libera os executores.** Nenhum campo de aprovação foi inventado e terminal/delegação permanecem bloqueados.

Skills externas continuam em preparação e publicação continua inativa; essas aprovações não foram ampliadas por esta continuação. Não se criaram contas, chaves, serviços pagos ou políticas remotas.

## Preservação e arquivos alterados

MVP: 68/67 arquivos/entradas, hash de árvore `3690d2633311b95310f7e06c8b428fb9d935298e2d52647c8cc6c192b721837a`. Branding: 93/92, hash `456e44b23648ca85bd8647011075b06cbd2a8faab772fcd89752dedc6f0e91c6`. Distribuições, manifestos, anexos, dados e espelhos passaram novamente. Hash do pacote normalizado permanece `7dd2cc84f2c192c57211e4340f9735308b27a2ce0609a8b5d0c44751405660c1`.

Foram ajustados .node-version, launchers/preparadores em ferramentas/setup/, resolução local agy e runner WSL em ferramentas/agentes/, dois testes Node novos, scripts de qualidade, CI para ler a versão exata e documentação/estado/escaladas. Não houve alterações funcionais em src/ nem novas dependências de runtime do produto. package-lock.json foi preservado.

Baseline anterior preservada em [BOOT-desbloqueio-baseline-anterior.json](../execucoes/BOOT-desbloqueio-baseline-anterior.json). Revisões com diferenças explícitas estão nos arquivos BOOT-desbloqueio-revisao-baseline*.json; originais/dados/branding/expectativas/lockfile não constam das permissões de alteração. Scripts de setup e bibliotecas usadas pelas guardas agora também são protegidos. A autorização veio do pedido atual, sem flag permanente de exceção e sem simular revisão independente/R3.

Para repetir os comandos e consultar a arquitetura operacional, leia [desbloqueio-setup.md](../../docs/desbloqueio-setup.md). O estado atual é [estado-setup.json](../estado-setup.json); a aceitação de produto continua nao_implementada.
