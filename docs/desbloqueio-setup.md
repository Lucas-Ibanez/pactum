# Desbloqueio local do setup — 30/11/2026

**Atualização posterior ao login:** veja [BOOT-homologacao.md](../orquestracao/relatorios/BOOT-homologacao.md). As três sessões foram confirmadas; o agy retornou os quatro modelos Gemini do projeto. O MXC Windows passou nas provas locais, mas o único smoke Codex não confirmou a leitura e foi rejeitado. A homologação completa continua pendente. O texto abaixo preserva o registro da etapa anterior; a indicação de login agy pendente foi superada.

Esta continuação foi autorizada expressamente pelo pedido de resolver Node 26, agy e isolamento, preservando insumos e sem avançar no MVP. O relatório inicial BOOT-setup.md e a baseline anterior foram preservados. As alterações de configuração/proteção desta continuação têm revisão de baseline registrada em orquestracao/execucoes/; não existe uma flag reutilizável de bootstrap.

## Ferramentas locais

Node **26.13.1** foi obtido da [distribuição oficial](https://nodejs.org/dist/v26.13.1/SHASUMS256.txt), conferido por SHA-256 e extraído em .cache/ferramentas/node/. O Node global 24.21.0 foi preservado. .node-version agora fixa o patch 26.13.1. O launcher confere o hash do executável e usa o npm **11.19.0** já instalado, alterando PATH apenas durante o próprio processo.

```powershell
./ferramentas/setup/npm.ps1 ci
./ferramentas/setup/npm.ps1 run setup:verificar
./ferramentas/setup/npm.ps1 run portao
./ferramentas/setup/npm.ps1 run dev
```

agy **1.5.20** foi baixado pelo endereço do manifesto encontrado no [instalador oficial](https://antigravity.google/cli/install.ps1), depois de ler esse instalador. O SHA-512 do manifesto foi conferido, e o SHA-256 local está fixado em orquestracao/proveniencia/ferramentas-locais.json. O instalador não foi executado: ele escreveria staging em LOCALAPPDATA e chamaria `agy install`. Não alteramos PATH global, perfil de shell ou contas.

```powershell
./ferramentas/setup/agy.ps1 --version
./ferramentas/setup/agy.ps1 --help
```

--version e --help foram executados em um HOME/USERPROFILE temporário vazio; não houve login nem chamada de modelo. A ajuda real informa `plan` e `accept-edits`, portanto os argumentos do adaptador foram corrigidos para usar esses modos conforme o papel, em vez de presumir `default`. `--disable-slash-commands` limita expansão de comandos/skills no print mode. O launcher e o resolvedor recusam binário com hash alterado, inclusive após autoatualização; atualização exige nova revisão.

Depois, **Lucas**, em seu terminal interativo, pode executar `./ferramentas/setup/agy.ps1` para o fluxo oficial de login e conferir `models`. Essa ação não inicia automaticamente tarefa de produto nem libera o adaptador. O login da CLI Windows não será copiado para o WSL. Não enviamos tokens entre ferramentas nem provisionamos chaves de API.

As ferramentas volumosas ficam em .cache/ (ignorada). Scripts, versões, fontes e hashes ficam no repositório para reprodução. Para preparar novamente nesta máquina, use `./ferramentas/setup/preparar.ps1 -ComWsl`: o script baixa/confere os artefatos, verifica os caminhos do ZIP, compara o executável com a entrada do arquivo oficial e registra proveniência determinística. Cópias já íntegras são reutilizadas. Uma versão agy diferente de 1.5.20 é rejeitada até revisão. Não use outro pacote npm chamado agy ou instalação flutuante.

## Isolamento testado de verdade

O WSL2 existente possui a distribuição kali-linux e Bubblewrap 0.12.0. O Node **26.13.1 Linux** foi obtido da distribuição oficial, conferido por SHA-256 e extraído no cache do projeto; nenhum pacote foi instalado globalmente na distribuição e nenhuma configuração global WSL foi modificada. A sonda e o runner final usam Node/shell. Um ensaio exploratório anterior com Python ficou apenas como evidência histórica, sem dependência nova de Python na automação entregue.

`ferramentas/agentes/wsl_isolado.mjs` e `wsl_runner.mjs` executam processos Linux em cópia exclusiva dentro de .cache/isolamento-wsl/. A origem, administração Git, HOME pessoal, sockets/IPC do host e credenciais não são montados. O contexto inteiro é somente leitura e somente os arquivos exatos autorizados recebem bind de escrita. O ambiente é limpo, a rede fica sem rota externa e novos namespaces de usuário são bloqueados. `--cap-drop ALL`, `--new-session` e `--die-with-parent` complementam a política; o pai Node aplica timeout, limites via prlimit e mata somente o grupo criado, destruindo os processos do namespace. O runtime Linux também tem hash fixado antes de cada execução.

```powershell
./ferramentas/setup/npm.ps1 run isolamento:testar
```

São 18 provas reais, com Node 26/shell descartáveis, sem LLM: leitura/escrita permitidas; escrita protegida/arquivo extra negados; fórmula fora do contexto do oráculo oculta; sentinelas fictícias de Git e segredo ocultas; raiz real ausente; escapes por symlink e /proc negados; /usr somente leitura; escrita indireta via shell negada; novo user namespace negado; ambiente sem credenciais; rede sem rota externa; original da fixture inalterado; revisor sem escrita; timeout mata descendente antes da escrita tardia. O teste confirma que o descendente realmente iniciou e aguarda além do momento da escrita prevista para verificar que não sobreviveu. Evidência: orquestracao/execucoes/BOOT-desbloqueio-isolamento-real.json. Os arquivos chamados .env/.git nessa prova são exclusivamente canários fictícios em .cache/; nenhum segredo real foi lido.

O desenho segue as [propriedades documentadas do Bubblewrap](https://github.com/containers/bubblewrap/blob/main/README.md); a proteção vem dos argumentos e mounts testados, não do simples fato de usar WSL. Esses testes não se limitam a comparar um diff depois da execução. A comparação por hash/diff continua como verificação adicional.

## O que continua bloqueado

**O isolamento autenticado dos executores ainda não está resolvido.** O backend acima recebe processos Linux de prova; os binários Windows Codex/agy não passam automaticamente por ele. Ele não possui rede, credenciais ou um transporte autenticado habilitado. Não emitimos capacidade para invocar modelo e não liberamos terminal/delegação nativa. A escrita por arquivo exato também pode impedir ferramentas que dependam de criar/renomear arquivos atomicamente; isso deverá ser resolvido sem ampliar o escopo.

Ainda há um passo técnico de integração/homologação do transporte e separação de autenticação das ferramentas. **Não basta fazer login** ou mudar um booleano. Essa parte deve ser concluída com a sessão oficial do usuário disponível e provas de negação nas CLIs reais, preservando o contexto filtrado do oráculo e os mesmos modelos/esforços. Não é uma aprovação implícita deste trabalho nem uma validação comercial dos modelos.

Status consultados pelas próprias CLIs, sem persistir conta/endereço, tokens ou stdout bruto: **Codex já está autenticado via ChatGPT; Claude já está autenticado via claude.ai**. Não é necessário refazer esses logins. `agy models` retornou erro de autenticação e não forneceu catálogo; isso não prova ausência de modelos na conta.

O que depende de Lucas: **login interativo do agy**, confirmação de acesso aos modelos/cotas e sessão interativa Claude para o smoke de hooks/permissões. Não lemos nem copiamos manualmente arquivos de autenticação para antecipar essa etapa. Após essas condições, o trabalho técnico de transporte ainda precisa de implementação/validação antes de ativação. A revisão das skills externas segue pendente, fora deste recorte; nada foi ativado.

Docker Desktop também foi diagnosticado: estava parado, iniciou e respondeu 29.9.3. O antigo `docker sandbox` foi removido na instalação presente; não foi tratado como backend disponível. A tentativa nativa `codex sandbox windows --help` terminou com erro de Core/app registrado, sem executar um modelo ou alterar contas. Não se removeu/atualizou a instalação para contornar o erro. A rota usada nas provas é WSL/Bubblewrap.

Os resultados finais do portão, preservação de insumos e passos pendentes estão em [BOOT-desbloqueio.md](../orquestracao/relatorios/BOOT-desbloqueio.md). Publicação permanece inativa, aceitação do produto nao_implementada, sem commit/push/deploy.
