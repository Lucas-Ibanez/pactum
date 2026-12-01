# Auditoria pré-desenvolvimento da Pactum

Data: 30/11/2026, início da coleta às 17h12min34s de Brasília (20:12:34 UTC). Auditor: Codex, a pedido do Lucas. Escopo: implementação local do bootstrap, conforme `PACTUM_PROMPT_AUDITORIA_PRE_DESENVOLVIMENTO.md` integralmente lido. Nenhuma correção ou funcionalidade de produto foi executada.

**Veredito: NÃO APTO PARA INICIAR tarefas de produto pelo fluxo agêntico definido.** A primeira tarefa proposta continua sendo **T-001: conferir/ampliar somente os contratos em `src/dominio/tipos.ts`**. Ela depende de um portão reproduzível, transporte/runner homologado, hooks da sessão principal comprovados, limites de uso e plano autorizado. Esses pré-requisitos ainda não estão todos satisfeitos. Leitura dos insumos, análise e preparação de contratos podem continuar; esta auditoria não autoriza implementar o plano de fechamento.

Os dados e a marca estão íntegros em relação aos manifestos e às origens atuais. O shell, o compilador e as verificações possuem implementação real. Há, porém, **duas falhas de código reproduzidas** — fixtures dependentes de caches anteriores e aceitação de resultado/artefato antigo —, **uma falha de encerramento reproduzida neste ambiente** e pendências operacionais já reconhecidas pelo setup. Não foi identificado incidente de acesso indevido a dados reais. Os adaptadores gerais continuam negando produto antes da inferência.

## Candidato e preservação

| Item | Referência auditada |
| --- | --- |
| Branch | `main`, upstream `origin/main`, +0/-0 no status local; remoto não consultado |
| HEAD | `bacea4df613425f62887f1e7e1234bf0cdfc35bb` |
| Estado de trabalho | 0 staged, 1 unstaged (README), 772 untracked; inclui o bootstrap ainda não integrado |
| Identidade do conteúdo | `e1a5f4c9c3d8f8ce07ab06211e2d243de3b86c87afed6a82d6185dbae2e0ae74` |
| Inventário | 773 arquivos de conteúdo, antes dos relatórios desta auditoria |
| Método do digest | SHA-256 do JSON UTF-8 do mapa ordenado `caminho → {bytes, sha256}`, sem espaços, conforme `inventario-antes.json` |
| Ambientes | Original somente leitura; cópia temporária fiel com dependências existentes; cópia adicional sem caches; instalação descartável separada |
| Runtime dos testes | Node local 26.13.1, executável conferido contra a proveniência; Node global observado 24.21.0 preservado; npm local existente 11.19.0; Python 3.13.9 |

O inventário inclui os arquivos locais não commitados, fontes, origens, espelhos, configurações e evidências anteriores. Exclui `.git`, dependências, caches e saídas transitórias enumeradas no roteiro; nomes reservados a segredos foram filtrados antes da leitura. Não havia arquivos secretos encontrados no conjunto de conteúdo copiado. Não se leu armazenamento de autenticação.

A administração Git da cópia foi materializada separadamente, sem configuração remota, hooks ou vínculos graváveis ao original. Não foi usado worktree. As dependências e o runtime foram copiados como arquivos, sem symlinks para o workspace. Caches anteriores não foram copiados, exceto o runtime local necessário; outra cópia foi ensaiada sem `.cache` sequer existir. Comandos que geram dados, build, relatórios, fixtures e caches rodaram somente nessas áreas descartáveis. Os únicos novos arquivos persistentes no repositório são os desta pasta de auditoria.

Evidências: [candidato](evidencias/candidato.json), [inventário inicial](evidencias/inventario-antes.json), [Git inicial](evidencias/git-antes.txt) e [comparação final](evidencias/preservacao-final.json). A advertência de acesso negado ao ignore global do Git limita a descoberta pelo Git; o inventário independente do filesystem complementou o status.

## Cobertura e fontes

Foram lidos o roteiro de auditoria completo, as entradas `AGENTS.md`, `AGENT.md`, `CLAUDE.md`, o mestre de branding completo e as decisões de integração. Foram examinados o prompt de setup, os quatro anexos/aliases, arquitetura v3, stack v2, guias dos pacotes, roteiro/tese/enunciado adotados, mapeamentos, operação/desbloqueio, código do bootstrap, perfis, skills, guardas, adaptadores, testes e workflows.

Os quatro anexos correspondem byte a byte aos blocos e hashes incorporados ao prompt. Os aliases de roteiro, tese e enunciado são conferidos pelo importador e pela proveniência. Não foi necessário recuperar referência ausente. A [matriz](matriz-conformidade.csv) contém 94 requisitos e cobre os critérios objetivos do setup e os grupos do roteiro de auditoria; distingue inspeção, execução, bloqueio de ambiente e trabalho futuro. O [índice das evidências](evidencias/LEIA-ME.md) explica comandos, ambientes e interpretação dos códigos.

A skill local `veredito` foi usada para organizar critério/evidência. Esta auditoria não é uma execução dos revisores/juízes do projeto, não consome as três assinaturas para obter segunda opinião e não constitui aprovação R3 ou revisão independente de outro provedor.

## Achados

### AUD-001 — Testes pressupõem caches de execuções anteriores

**Estado: confirmado. Severidade: alta.** Impede demonstrar C1 em uma instalação limpa e compromete a CI declarada. Fechar **antes de qualquer tarefa de produto**. Não envolve dependência indisponível ou necessidade de mudar a stack.

- **Requisito:** setup §§8, 14, 15 e 18; auditoria §§5 e 11: bootstrap reproduzível, testes reais e CI sem estado local oculto.
- **Implementação:** `testes/pacote.test.ts:23` chama `mkdtempSync` sob `.cache/` sem criá-la. `testes/ferramentas-locais.node.test.mjs:24` pressupõe `.cache/isolamento-wsl/`. O teste que cria essa segunda pasta aparece depois, na linha 45; execução prévia de provas WSL também a deixaria presente. `.gitignore` exclui `.cache/`.
- **Reprodução:** Node 26 executando `node_modules/vitest/vitest.mjs run`, em cópia fiel sem caches e com `node_modules` copiado, retornou **1**, quatro casos aprovados e um falho: `ENOENT ... mkdtemp '.cache/pacote-XXXXXX'`. Diagnóstico dirigido do teste de hardlink, com `.cache/` presente e o subdiretório WSL ausente, retornou **1**, `ENOENT ... isolamento-wsl/hardlink-negativo-XXXXXX`. A falha antecede qualquer chamada WSL.
- **Evidência:** [Vitest sem cache](evidencias/vitest-sem-cache.log), [resumo](evidencias/vitest-sem-cache-resumo.json), [hardlink sem cache](evidencias/hardlink-sem-cache.log). A suíte de guardas completa também reproduziu essa ausência.
- **Causa comprovada:** preparação incompleta das próprias fixtures, dependente de histórico/ordem de execução. Não é prova de corrupção dos insumos.
- **Correção mínima proposta:** cada fixture deve criar recursivamente seus diretórios pais na área temporária antes de `mkdtempSync`; nenhuma criação prévia manual deve ser requisito oculto. Preservar todas as asserções de integridade e os limites finitos.
- **Fechamento:** instalação pelo lockfile e portão completo em checkout/cópia sem `.cache`, `dist` ou resultados anteriores; Vitest 5/5 e guardas aplicáveis verdes, sem preparar diretórios manualmente. Registrar também o teste de hardlink isolado.
- **Responsável/rota:** plataforma em contrato específico de infraestrutura; revisão `revisor-openai`, julgamento `juiz-gemini`, R2 se limitado às fixtures. Alteração de guardas/proteções exige R3 e diff aprovado pelo Lucas. **Esforço: pequeno.** Independente das fontes; a aprovação pelo fluxo depende de AUD-003/AUD-005 e das skills pertinentes de AUD-007.

### AUD-002 — Encerramento da árvore falha neste ambiente; descendente sobrevive

**Estado: comportamento confirmado nesta sessão; causa externa completa não comprovada. Severidade: alta para o runner Windows usado aqui.** Fechar **antes de habilitar execução de processos/modelos nesse ambiente** e antes de certificar C1 nele. Não se extrapola a falha para todo Windows, WSL ou para as execuções históricas.

- **Requisito:** setup §12.10 e §14; auditoria §10.11: timeout deve encerrar os recursos pertencentes à execução e preservar evidência.
- **Implementação:** `ferramentas/lib/processos.mjs:33` tenta `taskkill /PID <filho> /T /F`; nas linhas 34–35, falha/negação cai em `child.kill()`, que encerra apenas o pai. O erro é registrado; não há falso sucesso nessa saída. O caso de teste está em `testes/executores.node.test.mjs:81`.
- **Reprodução:** a suíte retornou **1**, incluindo a asserção `Filho não pode sobreviver ao timeout do pai`. Uma prova adicional independente da asserção criou somente pai/filho e sentinela descartáveis: o filho anunciou `PRONTO`, o wrapper registrou `timeout:true` e `Encerramento da árvore negado ou não confirmado`, e a sentinela mudou para `sobreviveu` depois do timeout. Nenhum arquivo do usuário foi alvo.
- **Evidência:** [guardas](evidencias/guardas.log), [prova adicional](evidencias/probes-adicionais.log), [fonte da prova](evidencias/probe-descartavel.mjs.txt). Comando da prova retornou **0** por concluir o diagnóstico; o resultado documenta a falha, não uma aprovação do controle.
- **Limite/causa:** a falha de `taskkill` e o fallback insuficiente são observados. A razão específica da negação do host não foi identificada; stdout/stderr desse subprocesso são descartados pelo wrapper. A hipótese de que a mesma restrição causa o travamento de encerramento do Playwright não foi comprovada.
- **Correção mínima proposta:** garantir posse e encerramento da árvore no ambiente efetivamente suportado, ou bloquear esse backend antes de iniciar trabalho quando essa capacidade não existir. Capturar diagnóstico sanitizado da falha. Não aumentar timeout, remover sandbox ou desativar a asserção para obter verde.
- **Fechamento:** prova real com descendente já iniciado, aguardo além da escrita tardia e sentinela intacta; nenhuma árvore sobrevivente; suíte de guardas verde no host escolhido e Playwright encerrando com código 0. Evidência histórica de outro ambiente não substitui essa homologação.
- **Responsável/rota:** plataforma/infraestrutura, `revisor-openai` → `juiz-gemini`, **R3 + Lucas**. **Esforço: médio**, dependente das capacidades do host e ligado à homologação de AUD-003.

### AUD-003 — O caminho geral de execução e aprovação de produto permanece indisponível

**Estado: parcial confirmado, com negação preventiva correta. Severidade: alta como bloqueio operacional.** Fechar **antes da trilha T-001/domínio e de cada executor necessário à sua revisão/julgamento**. Não é uma alegação de evasão de sandbox.

- **Requisito:** setup §§10, 12, 13 e 17; arquitetura v3, “Adaptador obrigatório” e “Conferências operacionais”; auditoria §§8 e 10.
- **Implementação:** `ferramentas/agentes/isolamento.mjs:5` retorna `disponivel:false`; `executar.mjs:24` permite somente diagnóstico e, nas linhas 34–35, o caminho real termina bloqueado. Não há integração geral entre chamada de modelo, cópia por contrato, runner independente, resultado, diff e patch nessa entrada. `codex.mjs`/`agy.mjs` exigem capacidade não emitida. `politica-hook.mjs` mantém delegação nativa e runner de terminal indisponíveis. `T-001.md:6` reconhece que não existe JSON executor autorizado.
- **Evidência:** dry-run real de `dominio/BOOT-diagnostico`, sem modelo, retornou CLI Codex `0.171.0-alpha.13.2`, `contratoAutorizado:false`, `prontoParaModelo:false`, `ISOLAMENTO_NAO_COMPROVADO`; inventário antes/depois do dry-run igual. Ver [prova](evidencias/probes-adicionais.log). A suíte conferiu rejeição de capacidades fabricadas, modelos/esforços/escopos inválidos, comandos proibidos e alterações fora do escopo.
- **Alcance histórico:** `BOOT-agy-reteste-1.md` e o estado atual restringem a homologação a uma ponte BOOT fixa de leitura com Hydrogen; esforço efetivo não foi confirmado independentemente. Esse resultado não libera escrita, oráculo, demais modelos ou Codex. O smoke adicional Codex consta como adiado e o reteste agy como consumido. Nenhum deles foi repetido nesta auditoria.
- **Restrição preventiva:** a tentativa atual com contexto e sentinela fictícios pelo runner WSL foi **bloqueada para verificar** em `Conversão WSL indisponível`. A sentinela permaneceu intacta, mas o processo isolado não iniciou: isso não comprova negação de escrita pelo SO. Argumentos/mounts, preflights de links/streams e provas históricas foram inspecionados; a capacidade atual não foi homologada.
- **Causa comprovada:** implantação/homologação geral ainda não concluída, explicitamente bloqueada; os módulos auxiliares e testes de componentes não equivalem a despacho completo. O comportamento fechado atende à exigência de não fingir isolamento quando ele falta.
- **Correção mínima proposta:** concluir um caminho contratual mínimo para T-001 e seus verificadores, preservando modelos e provedores. Integrar cópia filtrada, capacidade preventiva, limites, resultado vinculado, diff integral, baseline e runner do mesmo candidato. Manter todos os outros papéis/escopos fechados até homologação própria. Não basta mudar um booleano.
- **Fechamento:** teste integral com processos controlados sem modelos cobrindo contrato inválido antes do filho, leitura/escrita por arquivo, contexto do oráculo sem fórmulas, original/Git ocultos, saída vazia/negação/timeout, resultado antigo, diff extra e baseline concorrente. Posterior comprovação real do transporte só em etapa explicitamente autorizada, respeitando os smokes adiados/consumidos. Juiz permanece sem escrita; wrapper/runner produzem relatório/portão do mesmo hash. Conferir política de ciclos, PRONTO FRACO e aprovação R3 no caminho integrado, pois hoje há validação parcial de campos e regras documentais, sem ciclo executável completo.
- **Responsável/rota:** infraestrutura autorizada pelo Lucas; plataforma, `revisor-openai` → `juiz-gemini`, **R3 + Lucas**. **Esforço: grande.** Depende de AUD-002, AUD-004, AUD-005 e AUD-006; AUD-007 afeta verificadores com skills externas obrigatórias.

### AUD-004 — Validador aceita relatório e artefato anteriores como resultado atual

**Estado: confirmado no helper; sem caminho de integração de produto ativo observado. Severidade: alta antes da ativação.** Fechar **antes de aceitar resultados externos ou emitir capacidade de produto**.

- **Requisito:** setup §12.5–9 e §14; auditoria §10.9–10: relatório, artefatos e portão devem corresponder à execução/tarefa/candidato exatos; relatório antigo não é sucesso.
- **Implementação:** `ferramentas/agentes/resultado.mjs:13` aceita qualquer artefato existente e não vazio; linha 14 só exige que os IDs fornecidos pelo chamador sejam verdadeiros; linha 15 coloca esses IDs no retorno e considera integração aceitável quando modelo/esforço existem. Não confronta identidade anterior eventualmente presente no resultado nem comprova criação do artefato nesta execução. Os testes atuais verificam ID vazio/arquivo ausente, não esse caso.
- **Reprodução mínima:** fixture entregou resultado com `runId:ANTERIOR`, `tarefa:T-ANTERIOR`, `candidato:hash-anterior`, relatório antigo e arquivo não vazio com mtime de 2020; o contexto esperado era `ATUAL/T-ATUAL/hash-atual`. A função retornou **`aceitavelParaIntegracao:true`**, rotulando o conteúdo como atual. Processo diagnóstico terminou **0**. Ver [saída](evidencias/resultado-antigo.log) e [fonte](evidencias/resultado-antigo-probe.mjs.txt).
- **Causa comprovada:** campos de vínculo são atribuídos a partir da chamada ao validador, sem uma prova da procedência/frescor do material validado. Conferir presença não confere pertencimento. Não se propõe confiar no ID autodeclarado pelo modelo; o vínculo deve vir do wrapper e do transporte.
- **Correção mínima proposta:** materializar uma área exclusiva por execução, vincular processo e artefatos ao ID/candidato capturado pelo wrapper, recusar identidades conflitantes e materiais preexistentes; validar manifesto/hashes dos artefatos esperados e vínculo do portão ao candidato. Timestamp sozinho também não basta. Preservar rejeição de modelo/esforço divergentes e de negações.
- **Fechamento:** testes adversos de relatório antigo, candidato divergente, arquivo preexistente não vazio e evidência de portão de outro hash devem rejeitar a tentativa; resultado novo da fixture controlada, no diretório exclusivo, deve passar. Demonstrar uso desse validador no fluxo integral, não somente chamadas unitárias.
- **Responsável/rota:** plataforma em contrato de infraestrutura, `revisor-openai` → `juiz-gemini`, **R3 + Lucas**. **Esforço: médio.** Deve preceder a ativação de AUD-003; nenhum incidente real é inferido da fixture.

### AUD-005 — Efeito dos hooks e identidade nativa Claude ainda não comprovados no host

**Estado: risco ainda não comprovado; pendência confirmada. Severidade: média.** Fechar **antes de usar Claude como orquestrador efetivo/delegar perfis nativos**. A falta de prova não demonstra que o hook permite uma ação proibida.

- **Requisito:** setup §§10 e 13; auditoria §§8 e 11: configuração carregada, identidade/modelo/esforço reais e bloqueio de erro/timeout.
- **Implementação/evidência:** `.claude/settings.json:19–21` configura exec-form com `args`, três eventos corretos, timeout e `onFailure:block`; `inicio.mjs`/`pre.mjs` verificam identidade e baseline. `orquestracao/escaladas.md:9` registra que o efeito no host interativo não foi exercitado. Os testes de scripts passaram nesta auditoria; o teste de timeout de um processo isolado não ensaia a decisão do host Claude.
- **Compatibilidade:** a [referência oficial de hooks](https://code.claude.com/docs/en/hooks.md#configuration), consultada nesta auditoria, confirma `args` sem shell e `onFailure:block` a partir de 2.1.295. Isso sustenta a inspeção sintática; não certifica o carregamento da configuração local. Não foi encontrado o suposto defeito de transportar cegamente o formato Copilot.
- **Causa/limite:** homologação interativa pendente; não foi iniciada sessão de IA. Modelos/reservas em arquivo, catálogo histórico e modelo observado continuam evidências distintas.
- **Correção mínima proposta:** procedimento curto na sessão principal do Lucas, com fixtures descartáveis e transcript sanitizado, conferindo perfil, esforço/overrides e negação de ações, falha/timeout do hook e descoberta de instruções/skills. Não consumir inferência nesta auditoria nem reabrir escolhas de modelo.
- **Fechamento:** evidência do host real mostrando a ação bloqueada quando o hook nega, falha ou expira, e a ação permitida somente dentro do contrato; confirmar identidade/modelo/esforço e impedir terminal/delegação não homologados.
- **Responsável/rota:** Lucas na interação; plataforma prepara procedimento sob contrato de infraestrutura, revisão OpenAI e julgamento Google, **R3 + Lucas**. **Esforço: médio.** Relacionado a AUD-003, sem substituir sua homologação externa.

### AUD-006 — Plano, limites de uso e contrato executor da primeira tarefa não estão autorizados

**Estado: pendência operacional confirmada, preservada corretamente. Severidade: média.** Resolver **antes de qualquer chamada de desenvolvimento**. Não é um pedido para implementar o motor ou inventar uma aprovação.

- **Requisito:** arquitetura v3, “Custos e cotas”, “Contrato de tarefa” e “Conferências operacionais”; setup §§16–17; auditoria §§8 e 13.
- **Implementação:** `orquestracao/plano.md:5` declara teto/janela ainda não definidos e aprovação diária pendente; `estado-setup.json` mantém sessões vazias e plano não aprovado; `tarefas/T-001.md:6–8` é proposta sem JSON executor autorizado. O dry-run confirma ausência de autorização. O roteiro atual de auditoria não concede aprovação de produto.
- **Causa comprovada:** decisões e registro operacional ainda pendentes; não há evidência de consumo indevido. Uma referência textual “Lucas” não deve ser criada pelo executor como substituto da aprovação real.
- **Correção mínima proposta:** Lucas define tetos/janelas ou limites conservadores de chamadas/tempo, sem fallback de API; orquestrador prepara contrato autocontido T-001 com arquivos exatos, fontes, C1–Cn, ciclos e roteamento, para aprovação registrada. Preservar o vermelho primeiro para implementação posterior; a tarefa de tipos não implementa fórmulas.
- **Fechamento:** plano aprovado com referência real, limites por fornecedor/recurso e comportamento no limiar de 80%, JSON consistente com Markdown e perfil, dry-run indicando autorização e mantendo capacidade falsa enquanto AUD-003 não fechar. Aprovação final e integração continuam do Lucas.
- **Responsável/rota:** Lucas e orquestrador; conferência contratual pelos revisores/juízes da trilha domínio, com R3 de T-001. **Esforço: pequeno.** Não depende de ativar todas as skills visuais; depende da infraestrutura e evidências anteriores.

### AUD-007 — Skills externas ainda em preparação; três recortes sem licença incorporada

**Estado: pendência confirmada; isolamento da preparação conforme. Severidade: média, limitada às trilhas dependentes.** Resolver **antes de ativar as skills ou usar papéis que as exijam**, sem bloquear tipos/domínio por uma dependência visual alheia à trilha.

- **Requisito:** setup §11; arquitetura v3, “Skills externas”; auditoria §9.
- **Implementação/evidência:** `orquestracao/preparacao-skills/README.md:11–17` identifica licença não recebida nos três recortes Vercel e aprovação integral pendente do Lucas. As sete revisões têm commits completos e inventários; a conferência independente validou os hashes atuais dos **207 arquivos** preparados. Nenhuma externa está nas duas árvores ativas; há 11 próprias sincronizadas. Ver [conferência](evidencias/conferencia-independente.json).
- **Causa/limite:** obtenção/revisão/licença não encerradas. Existência dos commits nos servidores remotos não foi reconsultada; não há evidência de SHA inventado, mas os registros locais não são uma prova independente da história remota. Direitos das páginas HIG também permanecem para revisão, sem conclusão jurídica nesta auditoria.
- **Impacto:** interface/usabilidade e `revisor-openai` têm skills externas na matriz. O adaptador geral marca skills pendentes e nega a chamada. A primeira trilha de tipos/domínio usa próprias, revisor Claude e juiz Gemini e não depende de ativar a coleção visual completa. Já a rota de plataforma exige resolver as skills pertinentes do seu revisor antes da aprovação agêntica dessa contribuição, ou uma decisão humana explícita que delimite o contrato de infraestrutura sem alegar homologação inexistente.
- **Correção mínima proposta:** comprovar fonte/commit, completar licença/recursos necessários, revisar adaptações e registrar a aprovação do Lucas da revisão exata antes de publicação determinística. Não ativar preparação para eliminar a pendência por nome.
- **Fechamento:** licença/proveniência completas das skills efetivamente necessárias, aprovação exata e hashes/recursos iguais nos destinos ativos, com rejeição de revisão não aprovada. Outras skills podem permanecer em preparação até sua trilha.
- **Responsável/rota:** Lucas na aprovação; plataforma prepara publicação controlada; revisão OpenAI e julgamento Google, R3 se alterar descoberta/permissões. **Esforço: médio.** Não bloqueia o trabalho conceitual de T-001.

## Conformidades relevantes

**Fontes e proveniência.** Conferência independente por Python, além do verificador do projeto: MVP com 68 arquivos e 67 entradas no manifesto; kit com 93 arquivos e 92 entradas; nenhum extra não manifestado. As distribuições são distintas dos espelhos. `dados/canonico/` contém os mesmos 45 arquivos da pasta 02; `design/branding/` os mesmos 90 da subárvore original, sem metadados intrusos. Quatro anexos iguais aos hashes dos marcadores. O resolvedor rejeita zero candidatos, diferenças entre candidatos e symlinks; escolhe duplicata idêntica deterministicamente. Os testes correspondentes passaram. Duas execuções do importador foram idempotentes e não alteraram os 158 arquivos de fontes/derivados monitorados. O conflito local foi detectado nos testes sem sobrescrever o arquivo adulterado.

**Limite da integridade histórica.** Correspondência atual e manifestos fornecidos não provam que a distribuição nunca foi modificada antes do primeiro snapshot. Não existe nesta auditoria uma baseline externa anterior ao setup. Nenhum manifesto foi regenerado aqui. O retorno `../../AGENT.md` no mestre integrado é a adaptação de caminho já documentada; não foi tratado como import recursivo ou motivo para editar o espelho.

**Stack.** As 20 dependências diretas e os três complementos de tipos dentro desse total coincidem entre manifesto, lockfile e instalação existente: React/DOM 19.3.1; TS 7.0.2; Vite 8.4.0/plugin 6.3.0; Tailwind/plugin 4.3.5; Base UI 1.9.0; Zod 4.6.7; Vitest 5.1.2; Playwright 1.65.1/axe 4.14.1; Oxlint 1.95.0; Markdown 10.1.0/GFM 4.0.1; Lucide 1.84.0; Wrangler 4.169.1; tipos Node 26.6.11, React 19.3.3 e DOM 19.3.0. Pares/engines instalados foram registrados em [dependencias.json](evidencias/dependencias.json). Não se confundiu par opcional com dependência faltante. Fontsource/shadcn não foram exigidos no runtime; SDKs P1 e Hono P2 continuam adiados por decisão aprovada.

**Build e portão rápido.** Node 26 executou os `.ts` com sintaxe removível e typecheck separado; lint cobriu `src`, ferramentas, testes e E2E; Vitest com cache-pai existente passou 5/5. Tailwind foi processado pelo Vite; ponte única e fontes locais. Build concluído. JS inicial medido em **91.563 bytes gzip** pelo fechamento transitivo dos imports estáticos, excluindo o chunk lazy do documento. Não é estimativa ou soma indiscriminada de todos os chunks. Não houve circularidade entre scripts inspecionados.

**Dados e separação do domínio.** Schemas conferem campos reais, IDs, hashes narrativos, offsets de Nova York, ordem do array e capítulos S1–S5; E13B permanece entre E13/E14. Só o CSV completo é normalizado, com disponibilidade por linha: 29/12.420 em E00 e 580 em E01; não há soma tripla das exportações. USD usa conversão decimal inteira com BigInt e rejeita precisão indevida/overflow. Cinco lançamentos preservam antecedente e marcos distintos, sem projetar saldos na UI. A validação dos 16 estados esperados é de pacote; snapshots não compõem a saída runtime. `src/dominio/` tem somente tipos e nenhum React. Ausência de motor/replay é trabalho futuro autorizado pela fase, não falha do bootstrap.

**Marca e smoke.** Tokens vêm do JSON real, ponte única; SVG e dois WOFF2 públicos iguais por hash ao kit; somente seis assets publicados, sem TTF/galeria/fixture. Logo reverse oficial, aviso fictício, cartão com origem D01, Base UI, documento sintético conhecido em E00, tabela de metadados identificada, Markdown com HTML ignorado/URLs e imagens desabilitadas. As seis asserções E2E concluíram em 1440/1280/390: fonte/logo locais, teclado, foco/retorno, Escape, tabela, axe sem impacto sério/crítico, sem requisições externas observadas, sem overflow horizontal e movimento reduzido. As quatro capturas de desktop/celular foram examinadas. A tabela é alcançada pela rolagem do detalhe. Não se afirmou WCAG integral, compreensão humana ou percurso E00→E14 completo.

O processo E2E, contudo, **não encerrou com sucesso**: houve timeout; por isso o smoke observado não certifica C1 completo. As buscas existentes de vazamento cobrem corpo/aria/alt/title para os valores de abertura implementados; não constituem cobertura universal de todo valor, metadado e futura superfície. A inspeção dos imports e do conteúdo E00 complementou as buscas; não foi observado fato futuro exibido como resultado já calculado.

**Papéis, roteamento e guardas.** Configuração preserva exatamente 4+7 papéis e triângulos. Perfis JSON são do adaptador, não formatos nativos. Validações recusam modelo/esforço/escopo ampliados, comandos injetados, perfil inválido, diff extra e baseline alterada; testes usaram processos controlados, sem inferência. Cópia de contexto do oráculo omite fórmula e segredos; hardlinks, junctions e ADS têm verificações reais de metadados. Hash posterior não foi apresentado como sandbox. Baseline protegida conferida no pipeline. Logs distinguem origens; a deduplicação nativa é por ID de conclusão. Não foi comprovada a contabilidade integral de futuras chamadas reais, pois não há transporte geral ativo. Plugin oficial está documentado, sem instalação/compatibilidade alegada.

| Papel | Principal → reservas | Esforço | Estado comprovado nesta auditoria |
| --- | --- | --- | --- |
| orquestrador | Opus 5.5 → Sonnet 5.5 | high | Configuração inspecionada; host interativo pendente |
| batedor | Hydrogen → Haiku 5.5 | low | Configuração; BOOT histórico de leitura Hydrogen tem escopo limitado |
| dominio | GPT-6.1 Sol → GPT-6 Astra → GPT-5.3-Codex | high | Perfil e dry-run; produto bloqueado |
| oraculo | Neon → Carbon → Argon | high | Perfil/escopo offline; produto e catálogo atual não homologados |
| interface | Sonnet 5.5 → Opus 5.5 | high | Configuração; nativo/skills pendentes |
| usabilidade | Neon → Carbon | high | Configuração; executor/skills pendentes |
| plataforma | Sonnet 5.5 → Opus 5.5 | medium | Configuração; nativo pendente |
| revisor-claude | Opus 5.5 → Sonnet 5.5 | high | Leitura configurada; host pendente |
| revisor-openai | GPT-6.1 Sol → GPT-6 Astra | high | Perfil em leitura; executor/skill pendentes |
| juiz-gemini | Neon → Carbon | high | Perfil em leitura; runner independente não integrado |
| juiz-openai | GPT-6 Astra → GPT-6.1 Sol | high | Perfil em leitura; runner independente não integrado |

Reservas continuam ordenadas, sem Auto/fallback novo. Não foi comprovado acesso atual a todos os principais ou reservas; Argon histórico não foi substituído. Modelo em arquivo não foi confundido com modelo observado. Os limites de três correções/um replanejamento são validados em contratos externos; PRONTO FRACO, R1–R3 e escaladas têm documentação, mas o ciclo integral permanece na pendência AUD-003.

**CI e publicação.** `ci.yml` usa `.node-version`, npm 11.19.0, lockfile, Playwright e o mesmo portão; não chama modelos. As distribuições não são ignoradas, mas ainda precisam integrar o commit pelo Lucas para existir no checkout remoto. A falha de cache de AUD-001 é concreta mesmo sem executar a CI. Publicação é manual, condicionada a main, variável explícita, validação prévia e secrets; não foi disparada. `_headers`/CSP preparados sem `unsafe-eval`; preview não comprova aplicação pública. Proteção remota, secrets, cota de serviços, cabeçalhos reais e URL pública continuam **não conferidos**, para a etapa de entrega.

## Execuções e limites

Todos os códigos abaixo são dos comandos efetivamente executados na cópia; o código de um diagnóstico não deve ser confundido com o resultado do controle diagnosticado. Durações exatas dos comandos principais estão nos resumos JSON e no transcript do pipeline.

| Comando/etapa | Resultado | Evidência |
| --- | --- | --- |
| Inventário independente + manifestos/espelhos/anexos/preparação | 0; hashes e contagens conferidos | `conferencia-independente.json` |
| `./ferramentas/setup/npm.ps1 run portao` | 1 antes do npm: `Get-FileHash` indisponível no subprocesso PowerShell desta sessão | `portao.log`, `portao-resumo.json` |
| Node 26 verificado `ferramentas/pipeline.mjs completo` | 1; 190,29 s no invocador; etapas até marca verdes; E2E expira; guardas posteriores não executadas nesse comando | `portao-direto.log`, `pipeline-completo.json` |
| `insumos:verificar`, `skills:verificar`, `agentes:verificar`, `marca:verificar` | 0 como etapas do portão; sem modelo | Mesmo transcript; não repetidos cegamente como scripts npm separados |
| Node 26 `ferramentas/pipeline.mjs rapido` | 0, cinco testes Vitest | `rapido.log`, `verificacoes-adicionais.json` |
| `guardas:testar`, por comando Node idêntico ao script | 1; **27 aprovados, 2 falhos, 29 total**; hardlink/cache e descendente/timeout | `guardas.log`, `guardas-resumo.json` |
| Vitest em cópia sem cache | 1; 4/5 | `vitest-sem-cache.log` |
| Teste de hardlink dirigido, sem cache WSL | 1; ENOENT antes do runner | `hardlink-sem-cache.log` |
| Importador em modo de sincronização, duas execuções | 0/0; sem alteração de fontes/derivados monitorados | `insumos-idempotente-1.log`, `insumos-idempotente-2.log` |
| Geradores de tokens e dados com `--verificar` | 0/0 | `tokens-conferir.log`, `gerados-conferir.log` |
| Provas independentes de timeout, dry-run e tentativa WSL | Diagnóstico 0; filho sobreviveu; dry-run sem mudança; WSL indisponível | `probes-adicionais.log` |
| Prova de relatório/artefato antigo | Diagnóstico 0; aceitação indevida `true` | `resultado-antigo.log` |
| npm 11.19.0 `ci --offline`, cache e configs exclusivos, lock original | 1, **ENOTCACHED**; lock intacto; instalação limpa não comprovada nesta sessão | `npm-ci-offline.log` |
| `setup:verificar` | Não repetido: mesma sequência do portão completo e mesma falha; requisito Node 26 atendido, C1 completo não | `ferramentas/pipeline.mjs` e transcript |

O launcher foi contornado apenas para **selecionar diretamente o mesmo executável Node cujo hash foi conferido**, sem alterar arquivo, permissão ou guarda. Não se conclui defeito do launcher no terminal normal do Lucas a partir do cmdlet indisponível neste host restrito.

O ensaio de `npm ci` foi deliberadamente offline, em diretório separado sem dependências prévias, com cache próprio e configurações vazias para não ler autenticação do usuário. ENOTCACHED não prova versão inexistente, lock inválido ou incompatibilidade de pares. Não houve tentativa de instalação online nesta auditoria; reprodutibilidade da instalação pelo registro continua **não comprovada aqui**. A execução do build utilizou a instalação existente copiada, cujas versões foram confrontadas com manifesto/lock. Scripts de lifecycle aplicáveis foram inspecionados; nenhum pacote global foi instalado/atualizado.

As provas do SO/host têm limites próprios: WSL não iniciou no ensaio atual; MXC e o transporte BOOT autenticado não foram reexecutados; nenhum modelo, subagente, login ou API de IA foi chamado. Nenhum smoke adiado foi agendado. Todos os resultados históricos foram usados como alegações/documentação de escopo, sem converter seu verde em aprovação do candidato atual.

## Plano e liberação

O [plano de fechamento](plano-de-fechamento.md) ordena as ações mínimas sem redesenho: corrigir reprodutibilidade; garantir encerramento e vínculo de resultados; homologar o caminho contratual/host necessário; fechar plano/cotas; obter portão completo do candidato final; liberar apenas T-001. A primeira implementação de regras continua dependente de oráculo independente em vermelho documentado, depois portão verde, revisão, julgamento e aprovação R3.

Motor, replay, cena, dashboard, aceitação das 12 regras do MVP e IA do produto permanecem **fora desta fase**. Deploy, proteção remota, vídeo, URL pública e congelamento pertencem à entrega. Skills visuais pendentes restringem suas trilhas, sem exigir sua ativação indiscriminada para começar os tipos. A auditoria encerra com relatórios; nenhum achado foi corrigido e nenhuma aprovação humana foi presumida.
