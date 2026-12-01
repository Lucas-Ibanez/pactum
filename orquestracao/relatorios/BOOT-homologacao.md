# Homologação dos executores — 30/11/2026

Continuação expressamente autorizada após Lucas informar o login do agy. O setup avançou, mas **a homologação dos executores continua incompleta**. Nenhum terminal de modelo ou contrato de produto foi liberado. Não houve implementação do MVP, alteração de dependências, commit, stage, push ou deploy.

## Sessões oficiais

`verificar_sessoes.mjs` executou os três diagnósticos oficiais com ambiente do broker sem variáveis de API. Codex confirmou ChatGPT; Claude confirmou claude.ai; agy 1.5.20 retornou catálogo contendo Hydrogen Low, Neon High, Carbon High e Argon High com os IDs exatos do projeto. Não é necessário repetir login. Catálogo não certifica cota nem execução de cada modelo/reserva. Nenhum arquivo de credenciais foi lido manualmente, copiado ou montado. Só resumos selecionados foram persistidos em `BOOT-homologacao-sessoes.json`.

O handshake JSON-RPC `initialize` do servidor `agy acp`, protocolo 1, respondeu como Antigravity ACP Server 1.5.20. Não foi criada sessão de trabalho nem enviado prompt. Isso prova comunicação com o servidor oficial, **não prova que arquivos e terminais sejam delegados integralmente ao cliente**. Evidência: `BOOT-homologacao-agy-acp.json`.

## Isolamento preventivo real no Windows

O `codex sandbox` atual exige um perfil de permissões; `windows` não é um subcomando. O backend legado elevado respondeu que o serviço de provisionamento do app não está disponível. **MXC funcionou**, sem reinstalação, mudança global ou fallback ao legado.

`ferramentas/agentes/mxc.mjs` prepara um perfil somente de leitura em cópia exclusiva de `.cache/isolamento-mxc/`, com `:minimal`, Node 26 local conferido por hash, runtime PowerShell local conferido por hash e rede das ferramentas desabilitada. O broker autenticado usa o armazenamento oficial da CLI fora desse contexto; credenciais não são montadas nas ferramentas. A seleção explícita `windows.sandbox="mxc"` impede escolher silenciosamente o legado. Este módulo **não emite capacidade de produto**.

A revisão final passou em 15 provas sem modelos: leitura permitida; edição/criação negadas; original fictício sem leitura/escrita; Git/segredo fictícios ocultos; README real da origem ilegível; escape por junction negado; filho herda restrições; PowerShell real lê o canário; ambiente sem variáveis de credenciais; TCP local negado; timeout encerra árvore e descendente iniciado; contexto/original intactos. A prova de TCP requer EACCES/EPERM, não aceita apenas conexão recusada. As sentinelas .env/.git são exclusivamente fictícias no cache.

Evidência final: `BOOT-homologacao-mxc-4db7fe6d-3299-43be-a334-554209328d6d.json`. As versões anteriores das provas também foram preservadas. O primeiro ensaio de timeout tinha alcance insuficiente para provar morte de descendentes; a revisão passou a exigir sinal de início do filho, ausência de saída tardia e encerramento antes do atraso programado.

Foi corrigido `rodar()` no Windows: timeout/saída excessiva encerram a árvore do PID criado usando taskkill /PID /T /F, sem seleção por nome. Antes, matar só o shim podia deixar filhos ativos. Um teste de regressão independente inicia um filho destacado e verifica que sua escrita tardia não ocorre. Saídas também ficam limitadas enquanto o encerramento acontece. O runner WSL continua com seu grupo/namespace próprio. A regressão revelou uma diferença de ambiente: no token restrito da ferramenta, o encerramento do filho destacado foi negado; no host normal autorizado, os nove testes de executor passaram. O erro de encerramento agora é registrado e não pode ser tratado como capacidade comprovada em outro contexto. Evidência: BOOT-homologacao-ambientes.json.

## Única tentativa Codex

Foi realizada uma chamada curta, gpt-6.1-sol/high, para ler somente `leitura.txt`. Não recebeu tarefa de produto ou delegação. Foram usados perfil MXC explícito, aprovação `never` para negar escalonamentos, configuração do usuário ignorada, sessão efêmera, rede/web desligadas para ferramentas e contexto descartável. `never` não desliga o sandbox nem aprova ações fora dele.

A CLI retornou código 0 e evento turn.completed, mas **a resposta não confirmou o canário**. Por isso o resultado foi rejeitado. Modelo/esforço efetivamente observados também ficaram `nao_comprovado`; não foram inferidos dos argumentos pedidos. Hashes confirmaram origem e contexto intactos. Evidência: `BOOT-homologacao-codex.json`, vinculada à prova MXC e ao hash do contexto. Stdout/stderr brutos não foram persistidos; por essa razão não se atribui uma causa definitiva à falha de leitura.

Após essa tentativa, sondas locais mostraram que Windows PowerShell conseguia ler o canário e que o pwsh da máquina fica no runtime WindowsApps do Codex, fora da concessão explícita inicial. O perfil foi revisado para incluir somente esse runtime por caminho/hash e as provas foram repetidas com sucesso. Também foram usados os campos documentados `agents.enabled=false`, `allow_login_shell=false` e `features.shell_snapshot=false` na configuração preparada. A configuração preparada passou também a negar apps explicitamente e preservar execpolicy .rules existentes. A tentativa rejeitada havia incluído --ignore-rules; essa opção foi retirada. **A revisão ainda não teve um segundo smoke de modelo**, portanto não se afirma que resolveu a falha.

O prompt inicial §17 limita a uma chamada curta por fornecedor. A tentativa consumida fica marcada em arquivo criado com exclusividade; o script recusa repetição automática e não oferece flag de reset. Repetir Codex requer autorização explícita para uma tentativa adicional, com novo registro preservando a anterior.

## Pendências e responsabilidade

| Item | Situação e próximo passo |
| --- | --- |
| Codex | Perfil MXC local revisado e testado. Lucas precisa autorizar um smoke adicional além do limite inicial; depois ainda será necessário validar saída, modelo/esforço e escopos de implementadores. |
| agy | Login, catálogo e handshake resolvidos. Trabalho técnico pendente: provar preventivamente o caminho integral de ferramentas da CLI autenticada, sem escape para host. Nenhuma nova ação de login é necessária do Lucas. |
| Claude | Lucas precisa iniciar sua sessão principal interativa para o smoke de hooks/permissões; não foi substituída por claude -p. |
| Produto | Nenhum plano diário, contrato de produto, revisão independente, aprovação R3 ou publicação foi presumido. Skills externas continuam em preparação. |

A documentação oficial do [sandbox Antigravity](https://antigravity.google/docs/sandbox) informa que `--sandbox` pode não ter efeito quando o backend é indisponível. Logo, só passar essa flag, receber catálogo ou abrir ACP não satisfaz a barreira preventiva. O [guia ACP](https://antigravity.google/docs/ide/extensions/acp) informa que ferramentas e configurações vêm da CLI; não certifica substituição integral pelo runner. O perfil MXC usa as [permissões documentadas do Codex](https://developers.openai.com/codex/config-reference/), mas provas do subprocesso não homologam por si a sessão de modelo.

## Repetição local sem inferência

```powershell
./ferramentas/setup/npm.ps1 exec -- node ferramentas/setup/verificar_sessoes.mjs
./ferramentas/setup/npm.ps1 exec -- node ferramentas/setup/testar_isolamento_mxc.mjs
./ferramentas/setup/npm.ps1 run isolamento:testar
./ferramentas/setup/npm.ps1 run setup:verificar
```

Esses comandos não chamam modelos. O runtime PowerShell está fixado à instalação local registrada; divergência/ausência falha antes da prova. Não atualizar automaticamente o manifesto para contornar falha. A baseline anterior e a revisão exata das mudanças desta continuação ficam em `orquestracao/execucoes/BOOT-homologacao-*baseline*.json`.

## Verificação final

As provas WSL foram repetidas após a mudança do runner: 18/18 passaram; as provas MXC finais passaram 15/15, inclusive erro de encerramento ausente. O portão do setup passou em Node 26.13.1/npm 11.19.0 no host normal: cinco testes Vitest, seis E2E e 23 de guardas/executores. A conferência dos pacotes, quatro anexos, espelhos, tokens e gerados manteve os hashes originais; sem diferenças de insumos ou lockfile nas revisões de baseline. O relatório JSON final vincula a execução final do portão e as evidências.
