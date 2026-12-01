# Pactum — arquitetura agêntica de desenvolvimento

**Versão:** final revisada v3 — Claude Code + CLIs oficiais · **Data:** 30/11/2026 · **Responsável:** Lucas · **Projeto:** Norte Compass

## Escopo e resultado da revisão integral

Esta versão atualiza a v2 apenas no que decorre da nova forma de execução: o **Claude Code é o orquestrador**, numa sessão interativa conduzida pelo Lucas no VS Code; os papéis Anthropic usam Claude Code; os papéis OpenAI usam Codex CLI/plugin oficial; os papéis Google usam Antigravity CLI (`agy`). Cada ferramenta autentica diretamente com a conta e a assinatura do próprio fornecedor. Não há gateway que reutilize os logins nem chave de API necessária para a orquestração de desenvolvimento.

Permanecem os mesmos **11 papéis**, modelos principais, listas de reserva e esforços; o triângulo de provedores; os níveis R1–R3; os contratos e critérios de PRONTO; o portão determinístico; os limites de correção e replanejamento; os pontos de decisão do Lucas; a stack do produto; e toda a identidade oficial da Pactum. Reservas indisponíveis no catálogo da CLI continuam registradas, mas não podem ser executadas ou substituídas silenciosamente.

As alterações necessárias são autenticação, mecanismos de chamada, localização de configurações e skills, registro das chamadas externas, controle de uso por assinatura e proteção dos processos filhos. O Copilot deixa de ser requisito do caminho principal. O repositório já clonado continua sendo a base de trabalho; `.github/workflows/` permanece responsável por CI e deploy.

**Avaliação preservada:** separar implementação, oráculo, revisão e julgamento é coerente com o risco de apresentar estados e contas incorretos. Concordância entre modelos não comprova correção nem qualidade visual. Testes independentes e avaliação das telas continuam necessários.

**Correções factuais na proposta de migração:** o plugin oficial `openai/codex-plugin-cc` foi confirmado; a localização de skills do `agy` já está documentada em `.agents/skills/`; a issue #76 sobre saída vazia está encerrada e registra correção histórica, devendo motivar teste de regressão, não a afirmação de um bug universal atual. A alegação de um saldo separado obrigatório para todo uso não interativo do Claude desde 15/06/2026 não foi confirmada nas fontes oficiais consultadas e não é adotada como regra de cobrança. A sessão principal continuará interativa por decisão operacional.

**Limites:** esta é uma atualização documental. As três assinaturas, seus modelos e as permissões não foram testados na máquina do Lucas. O pack de branding não está anexado a esta sessão: suas decisões de marca continuam fechadas, e a importação usa o pack existente, sem recriar assets. Exemplos de perfis e scripts abaixo especificam a implementação futura; não significam que esses arquivos já estejam instalados no repositório local.

## Decisão em uma página

**Implementar no VS Code com Claude Code interativo como orquestrador e 11 papéis: um orquestrador (Claude Opus 5.5), cinco especialistas, um batedor de leitura, dois revisores e dois juízes. Claude delega aos seus subagentes nativos e aciona Codex e `agy` por adaptadores locais controlados.** Toda tarefa passa primeiro por um portão determinístico de testes. Nas trilhas com revisão, implementação, revisão e julgamento usam três provedores diferentes; em R1, permanece a separação entre implementador e juiz.

Decisões preservadas em relação ao desenho do Excalidraw:

- **Modelo fixo por papel**, com lista de reserva preservada. O orquestrador escolhe o papel; os perfis nativos ou adaptadores aplicam modelo e esforço, sem seleção automática fora da lista.
- **PRONTO vira contrato verificável**, ligado aos critérios §20.1 do roteiro e aos testes §13 da stack. O juiz pode devolver um PRONTO fraco ao orquestrador.
- **Três camadas de verificação:** portão (máquina), revisor (outro provedor) e juiz (terceiro provedor). Opinião de modelo nunca substitui teste.
- **Loops com teto:** 3 ciclos por tarefa, 1 replanejamento e, depois disso, a decisão é do Lucas.
- **Guardas:** hooks do Claude Code e adaptadores externos devem bloquear edição fora de alçada, proteger dados, docs, branding e configuração e impedir deploy, push e dependências novas. A política precisa ser aplicada também aos processos Codex e `agy`.
- **Humano nos pontos irreversíveis:** Lucas aprova o plano do dia, os diffs de risco alto (R3), o merge e o deploy.
- **Implantação em fases:** 6 agentes hoje, 11 até 02/12; a arquitetura fica congelada a partir de 03/12.
- **Assinaturas separadas:** Claude Pro no Claude Code, ChatGPT no Codex e Google AI Pro no `agy`, com login oficial, limites próprios e sem fallback automático para API.
- **Interface presa à marca:** os agentes de interface seguem a pasta `branding/`, e o portão reprova cor, fonte ou logo fora dela. Sete skills externas de interface entram abaixo da marca, com adaptações.

## Revisão do desenho original

O desenho tinha a forma certa (orquestrador, especialistas, revisão, julgamento e dois loops), mas 16 lacunas. As mais graves: ninguém conferia o PRONTO, o julgamento não dependia de teste e os loops não tinham limite.

| # | Falha no desenho original | Por que importa | Correção adotada |
| --- | --- | --- | --- |
| 1 | Orquestrador escolhe modelo e esforço a cada chamada | Sem perfil fixo, a migração entre CLIs pode trocar o modelo ou o esforço sem registro | Modelos e esforços continuam fixados por papel; configuração nativa ou adaptador traduz a escolha para cada runtime e registra eventual reserva |
| 2 | O orquestrador define o PRONTO e também recebe os impasses | Um PRONTO fraco ou errado passa: o juiz só confere contra ele | PRONTO ligado ao roteiro e a IDs de teste. O juiz pode devolver "PRONTO fraco". Lucas aprova o plano do dia |
| 3 | Revisor e Crítico sem modelo definido | O mesmo modelo revisando o próprio código repete os mesmos pontos cegos | Triângulo de provedores: implementador, revisor e juiz de empresas diferentes |
| 4 | Crítico julga sem teste | Um juiz de modelo pode aprovar código que não passa | Portão determinístico antes de qualquer revisão. O juiz roda o portão e cita a saída |
| 5 | Revisor sem saída definida | Os achados do revisor não voltam a ninguém | Achados bloqueantes voltam ao especialista. Os demais seguem anexados para o juiz |
| 6 | Loops sem limite | Correção e replanejamento podem consumir as cotas sem fim | 3 ciclos por tarefa e 1 replanejamento; depois, escalada ao Lucas. Teto diário por fornecedor |
| 7 | "Limite ou impasse" sem classificação | Falta de dado ou ambiguidade de escopo não se resolvem replanejando | Quatro classes de impasse. Insumo ausente, conflito com os docs e ação irreversível vão direto ao Lucas |
| 8 | "Backend" num MVP sem backend | O núcleo é o motor de domínio em TS puro e o pacote de dados. Não há servidor no percurso | Trilhas renomeadas: Domínio, Oráculo, Interface, Usabilidade e Plataforma |
| 9 | Os testes são escritos por quem escreve o código | A stack exige que o teste não repita a fórmula do código testado (§13) | Agente Oráculo separado, de outro provedor. Ele lê só os tipos e o `estados_esperados.json` |
| 10 | Quatro implementadores em paralelo no mesmo repositório | Edições sobrepostas geram conflitos | Escopo de escrita por agente. Paralelo só com escopos disjuntos. Os tipos do domínio vêm primeiro |
| 11 | Agentes sem contexto compartilhado confiável | Subagentes Claude e processos Codex/agy não devem depender da conversa do orquestrador ou de uma sessão anterior | Estado em arquivos (`orquestracao/`), contrato autocontido por tarefa e uma sessão de orquestração por dia |
| 12 | Docs do projeto fora do alcance dos agentes | Os docs estão no Projeto do claude.ai; os agentes só leem o repositório | Cópias só para leitura em `docs/`, citadas por seção nos contratos |
| 13 | Dados e oráculo sem proteção | Um agente pode "consertar" um teste editando o valor esperado | Hooks negam escrita em `dados/`, `src/gerado/` e `docs/`. Mudança só por commit do Lucas |
| 14 | "Entrega" sem definição | Pode virar deploy automático de algo não revisado | Entrega = commit aprovado, merge pelo Lucas, CI verde e deploy pela pipeline |
| 15 | Nenhum registro do processo | O case exige vídeo de processo e `processo/registro-ia.md` | Log por hook para Claude e por adaptador para Codex/agy; consolidação diária pelo orquestrador |
| 16 | Montagem da arquitetura sem prazo | Faltam 4 dias para 04/12 | Fase 0 limitada a 90 min; plano B com menos agentes |

## Premissas operacionais verificadas em 30/11/2026

| Item | Base da operação | Consequência para o desenho |
| --- | --- | --- |
| Claude Code | Ferramenta oficial Anthropic com login de assinatura e suporte a IDE/terminal | A sessão principal roda no VS Code, sem harness Copilot no caminho principal |
| Autenticação Anthropic | Usar o fluxo oficial do Claude Code com a própria conta | Nenhum script coleta, lê ou encaminha tokens Claude.ai para outra ferramenta |
| Codex | A CLI aceita login com ChatGPT; o plugin oficial integra delegação e revisão ao Claude Code | Papéis OpenAI rodam no Codex, com seus limites de assinatura, sem converter a chamada em pedido à API |
| Plugin OpenAI | `openai/codex-plugin-cc` documenta `/codex:rescue` e `/codex:adversarial-review` | É uma opção oficial de transporte; não dispensa modelo fixo nem validação de escopo |
| Google | `agy -p` aceita `--model` e usa credenciais previamente salvas pela própria CLI | Papéis Google rodam no `agy` com o modelo explicitamente selecionado |
| Modelos e esforço | Cada runtime usa seus próprios campos, IDs e flags | Não copiar o YAML do Copilot literalmente; registrar a tradução e o modelo observado |
| Skills | Claude Code usa `.claude/skills/`; Codex e Antigravity CLI documentam `.agents/skills/` no projeto | Publicar o mesmo conteúdo fixado nos dois destinos, com hashes e sem edições divergentes |
| Guardas | Hooks de Claude não interceptam automaticamente operações internas de outra CLI | Toda chamada externa passa pelo adaptador, pelas permissões do executor e pela conferência de integridade |
| Logs | Uma chamada Codex/agy não é necessariamente um subagente nativo Claude | Os adaptadores registram início/fim/erro e evidências, sem depender de `SubagentStop` para chamadas externas |
| Continuidade | Processos e sessões pertencem a ferramentas diferentes | Contratos autocontidos e estado versionado continuam sendo a memória operacional |

Fontes oficiais: [Claude Code — autenticação e condições de uso](https://code.claude.com/docs/en/legal-and-compliance.md), [plugin OpenAI](https://github.com/openai/codex-plugin-cc), [Codex CLI](https://developers.openai.com/codex/cli/) e [Antigravity headless](https://antigravity.google/docs/cli/headless.md).

## Assinaturas, autenticação e limites

**A nova operação usa três acessos independentes.** Uma assinatura não autentica a ferramenta de outra empresa nem libera seu catálogo. O caminho é viável desde que os modelos principais definidos estejam disponíveis nas contas e os testes locais de delegação passem.

| Ferramenta | Conta/assinatura prevista | Entrada oficial | Conferência local |
| --- | --- | --- | --- |
| Claude Code | Claude Pro | Login oficial da conta Claude na CLI ou extensão | Conta, modelo da sessão e uso do plano em `/status` e `/usage` |
| Codex CLI/plugin | ChatGPT com acesso ao Codex | `codex login`, escolhendo ChatGPT | Login ativo, modelo efetivo e limites do workspace/plano |
| Antigravity CLI | Google AI Pro | Login interativo no `agy` com a própria conta Google | `agy models`, modelo autorizado e cota no produto |

Não provisionar chaves de API para a orquestração. Recusar fallback para cobrança por API ou uso adicional não aprovado. Os adaptadores não leem arquivos de autenticação, não imprimem variáveis sensíveis e não copiam credenciais para o repositório; deixam a própria CLI usar sua sessão local. Conferir a configuração efetiva para evitar que uma chave ou um provedor alternativo já configurado substitua o login pretendido.

### Uso do Claude e condução interativa

A sessão principal é aberta pelo Lucas no Claude Code, dentro do VS Code, e recebe os comandos do plano do dia. Não criar um daemon, um cron, uma sessão `claude -p` ou um Agent SDK para substituir o orquestrador nesta implementação. Subagentes nativos continuam sendo o mecanismo normal para interface, plataforma e revisão Claude.

A documentação oficial consultada informa compartilhamento de limites entre as superfícies Claude e recomenda acompanhar a alocação da assinatura. Ela não confirma a regra citada de um saldo separado equivalente à mensalidade para todo uso não interativo desde 15/06/2026. Não usar essa afirmação para calcular orçamento. Medir o efeito de uma delegação curta antes/depois em `/usage`, sem atribuir precisão de cobrança a um contador que não a ofereça.

Fonte: [Claude Code nos planos individuais](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan), [limites de uso](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) e [acompanhamento de custos](https://code.claude.com/docs/en/costs.md).

### Disponibilidade dos modelos preservados

As listas da seção de agentes são decisões do projeto, não promessas de disponibilidade comercial. No `agy`, usar `agy models` para obter os slugs efetivos; `gemini-4-neon-high` é documentado para Neon em esforço alto e `gemini-4-hydrogen-low` para Hydrogen em baixo. A documentação de modelos consultada anuncia a retirada de Argon em 30/11/2026; por isso essa reserva histórica não pode ser presumida disponível. As demais reservas também só entram se a conta as oferecer.

Não selecionar o modo composto **Orchestrator** do Antigravity: ele pode combinar planejador e executor e desviaria do modelo fixo do papel. O orquestrador do projeto continua sendo Claude Code. Se nenhuma opção já prevista estiver disponível, registrar impedimento; não trocar modelo, família ou provedor sem decisão do Lucas.

Fonte: [modelos Antigravity](https://antigravity.google/docs/models) e [seleção em headless](https://antigravity.google/docs/cli/headless.md).

### Escopo de “sem chave de API”

A restrição desta migração vale para os **agentes que desenvolvem o MVP**. A funcionalidade de IA do produto prevista na stack §9 permanece intacta; assinaturas de ferramentas de código não devem ser tratadas como crédito automático das APIs usadas por essa funcionalidade. Esta revisão não altera a implementação ou o orçamento da IA do produto.

O Copilot estudantil deixa de bloquear este caminho, pois não participa da orquestração. Copilot Pro+ permanece uma alternativa de execução do desenho anterior, não uma nova assinatura necessária para a operação aqui descrita.

## Visão geral do fluxo

```mermaid
flowchart TD
    P["Plano aprovado e contrato"] --> I["Especialista implementa"]
    I --> G{"Portão verde?"}
    G -->|Não| C["Correção com teto de ciclos"]
    C --> I
    G -->|Sim| R{"R2 ou R3?"}
    R -->|Sim| V["Revisor de outro provedor"]
    V --> B{"Achado bloqueante?"}
    B -->|Sim| C
    B -->|Não| J["Juiz roda portão e confere PRONTO"]
    R -->|R1| J
    J --> D{"Veredito"}
    D -->|Reprovado| C
    D -->|PRONTO fraco ou impasse| O["Orquestrador aplica limites e escalada"]
    O -->|Dentro do limite| P
    O -->|Limite ou decisão humana| L["Lucas decide"]
    D -->|Aprovado| A["Aprovação R3 quando aplicável e commit"]
    A --> M["Lucas faz merge com CI verde"]
    M --> E["Pipeline publica"]
```

Toda falha volta ao especialista pelo mesmo caminho, até 3 ciclos. O impasse sobe ao orquestrador, e o segundo impasse vai ao Lucas.

## Agentes, modelos e escopo

Onze papéis lógicos, cada um com modelo fixo, lista de reserva e escopo de escrita definido. O orquestrador e os papéis Anthropic usam Claude Code; os demais têm perfis de execução para as CLIs externas. Os escopos amplos da tabela são delimitados por arquivo em cada contrato para impedir sobreposição. Revisores e juízes não têm ferramentas de edição: devolvem o resultado ao orquestrador, que grava o relatório.

| Agente (arquivo) | Papel | Modelo → reservas | Esforço | Escreve em | Skills |
| --- | --- | --- | --- | --- | --- |
| `orquestrador` | Lê o plano, divide em tarefas, escreve os contratos, chama os agentes e registra decisões. Não escreve código | Claude Opus 5.5 → Sonnet 5.5 | high | `orquestracao/`, `processo/registro-ia.md` | contrato-de-tarefa, registro-ia |
| `batedor` | Lê código e docs e devolve resumos com arquivo e linha, poupando o contexto do orquestrador | Gemini 4 Hydrogen → Claude Haiku 5.5 | low | nada (só leitura) | — |
| `dominio` | Motor em TS puro (água, financeiro, prazos, procedimento, continuidade, projeção e diff), `compilar_dados.ts` e, no P1, `gerar_propostas.ts` | GPT-6.1 Sol → GPT-6 Astra → GPT-5.3-Codex | high | `src/dominio/`, `src/replay/`, `ferramentas/*.ts` | regras-do-dominio, vazamento-temporal |
| `oraculo` | Testes Vitest a partir de `estados_esperados.json` e do roteiro, com os casos de borda da stack §13 | Gemini 4 Neon → Gemini 4 Carbon → Gemini 4 Argon | high | `testes/` | oraculo-independente, regras-do-dominio, vazamento-temporal |
| `interface` | Telas, componentes shadcn/Base UI, `DetalheAssunto`, cena SVG, visor de documentos e textos | Claude Sonnet 5.5 → Opus 5.5 | high | `src/telas/`, `src/ui/`, `src/cena/`, `src/textos/`, estilos | marca-pactum, interface-pactum, cena-isometrica, vazamento-temporal, shadcn, frontend-design, motion-design, vercel-react-view-transitions, vercel-composition-patterns, apple-design (modo de melhoria) |
| `usabilidade` | Playwright com axe, viewports, teclado e busca de valores proibidos no DOM. Relatório de compreensão com capturas de tela | Gemini 4 Neon → Gemini 4 Carbon | high | `e2e/` | marca-pactum, acessibilidade-e2e, vazamento-temporal, web-design-guidelines, apple-design, motion-design (revisão) |
| `plataforma` | CI, `wrangler.jsonc`, cabeçalhos e CSP, scripts do `package.json`, `README` e `ferramentas/varredura.ts` | Claude Sonnet 5.5 → Opus 5.5 | medium | `.github/workflows/`, `wrangler.jsonc`, `vite.config.ts`, scripts do `package.json`, `README.md` | seguranca-e-deploy |
| `revisor-claude` | Revisa diffs feitos por modelos OpenAI e Google | Claude Opus 5.5 → Sonnet 5.5 | high | nada | veredito, regras-do-dominio |
| `revisor-openai` | Revisa diffs feitos por modelos Claude | GPT-6.1 Sol → GPT-6 Astra | high | nada | veredito, marca-pactum, web-design-guidelines |
| `juiz-gemini` | Julga as trilhas de Claude e OpenAI: roda o portão e confere o PRONTO | Gemini 4 Neon → Gemini 4 Carbon | high | nada (terminal só para o portão) | veredito |
| `juiz-openai` | Julga as trilhas do Google | GPT-6 Astra → GPT-6.1 Sol | high | nada (terminal só para o portão) | veredito |

**Por que esta distribuição.** O domínio fica com a OpenAI, como o "Codex" do desenho original. O oráculo fica com o Google para que os testes venham de um provedor diferente do código testado. A interface segue com Claude e skills, e a orquestração com Opus 5.5 em esforço alto, como você desenhou.

Nenhum agente altera dependências. Pacote novo ou versão diferente da lista §12.1 da stack é decisão do Lucas.

### Executor e mecanismo de chamada por papel

| Papel | Executor | Entrada de configuração | Chamada pelo orquestrador |
| --- | --- | --- | --- |
| `orquestrador` | Claude Code · sessão interativa | `.claude/agents/orquestrador.md` e `CLAUDE.md` | Lucas inicia a sessão com o perfil; Opus 5.5, reserva Sonnet 5.5 |
| `interface` | Subagente Claude Code | `.claude/agents/interface.md` | Delegação nativa Claude com Sonnet 5.5 |
| `plataforma` | Subagente Claude Code | `.claude/agents/plataforma.md` | Delegação nativa Claude com Sonnet 5.5 |
| `revisor-claude` | Subagente Claude Code | `.claude/agents/revisor-claude.md` | Delegação nativa Claude com Opus 5.5 e ferramentas de leitura |
| `dominio` | Codex CLI | `orquestracao/perfis/dominio.json` | Adaptador `codex exec`; `/codex:rescue` somente integrado às mesmas guardas |
| `revisor-openai` | Codex CLI/plugin | `orquestracao/perfis/revisor-openai.json` | Adaptador de leitura; `/codex:adversarial-review` se modelo e escopo estiverem comprovados |
| `juiz-openai` | Codex CLI | `orquestracao/perfis/juiz-openai.json` | Adaptador do juiz com modelo em leitura e portão independente |
| `oraculo` | Antigravity CLI | `orquestracao/perfis/oraculo.json` | Adaptador `agy -p`, Neon alto, escrita só nos testes autorizados |
| `usabilidade` | Antigravity CLI | `orquestracao/perfis/usabilidade.json` | Adaptador `agy -p`, Neon alto, escrita só nos e2e autorizados |
| `juiz-gemini` | Antigravity CLI | `orquestracao/perfis/juiz-gemini.json` | Adaptador `agy -p`, Neon alto, modelo sem edição e portão independente |
| `batedor` | Antigravity CLI | `orquestracao/perfis/batedor.json` | Adaptador `agy -p`, Hydrogen baixo, somente leitura |

O fallback Haiku 5.5 do batedor permanece válido como execução Claude Code do mesmo papel, em leitura; não é um novo agente lógico. Reservas de outros papéis permanecem na tabela original e são aplicadas uma por vez, com registro, nunca como um array YAML presumidamente portátil. Os perfis JSON são configuração **do adaptador do projeto**, não um formato nativo do Codex ou do `agy`.

Não criar um `.claude/agents/juiz-gemini.md` com `model: Gemini`: a delegação nativa do Claude não transforma outro fornecedor em modelo Anthropic. Também não contar eventuais subagentes internos do plugin como novos papéis do projeto. São quatro perfis Claude principais e sete perfis externos para os mesmos 11 papéis.

**Delimitação de arquivos compartilhados:** `ferramentas/*.ts` não é uma autorização concorrente. `dominio` cuida de `compilar_dados.ts` e, no P1, `gerar_propostas.ts`; `plataforma` cuida de `varredura.ts` e da integração de `gerar_tokens.ts`. Cada contrato lista arquivos exatos. O agente `interface` edita os estilos de consumo, nunca o arquivo gerado `tokens.css`. A fonte canônica `estados_esperados.json` fica protegida; o agente `oraculo` pode escrever os testes em `testes/`, sem editar os valores esperados ou importar a implementação para reconstruí-los.

## Triângulo de provedores e níveis de risco

Em cada trilha, implementação, revisão e julgamento ficam com três empresas diferentes. Assim nenhum modelo aprova o próprio trabalho, e os pontos cegos de um provedor tendem a ser pegos por outro.

| Trilha | Implementa | Revisa | Julga |
| --- | --- | --- | --- |
| Domínio (motor, dados, ferramentas) | `dominio` · OpenAI | `revisor-claude` · Anthropic | `juiz-gemini` · Google |
| Oráculo (testes de domínio) | `oraculo` · Google | `revisor-claude` · Anthropic | `juiz-openai` · OpenAI |
| Interface e cena | `interface` · Anthropic | `revisor-openai` · OpenAI | `juiz-gemini` · Google |
| Usabilidade, acessibilidade e e2e | `usabilidade` · Google | `revisor-claude` · Anthropic | `juiz-openai` · OpenAI |
| Plataforma e segurança | `plataforma` · Anthropic | `revisor-openai` · OpenAI | `juiz-gemini` · Google |

O orquestrador classifica cada tarefa num de três níveis de risco. O nível define quantas camadas de verificação ela atravessa, o que poupa tempo e créditos onde o erro custa pouco.

| Nível | Exemplos | Verificação |
| --- | --- | --- |
| R1 · baixo | Textos, estilo, documentação, configuração sem efeito em regra | Portão + juiz |
| R2 · normal | Componentes, telas, testes e2e, CI | Portão + revisor + juiz |
| R3 · crítico | Água, financeiro, prazos, filtro temporal (`src/dominio/`), `compilar_dados.ts`, segurança, CSP e segredos | Portão + revisor + juiz + aprovação do diff pelo Lucas |

Na dúvida, a tarefa sobe de nível. Qualquer tarefa que toque o filtro de disponibilidade (o que o avaliador pode ver em cada evento) é R3.

## Ciclo de vida da tarefa e loops

Uma tarefa tem no máximo 3 ciclos de correção e 1 replanejamento. Passou disso, quem decide é o Lucas.

1. **Planejada.** O contrato está escrito e o plano do dia foi aprovado pelo Lucas.
2. **Em implementação.** O especialista trabalha só no seu escopo e roda `npm run portao:rapido` antes de devolver.
3. **Portão.** O orquestrador roda `npm run portao`. Se falhar, a tarefa volta ao especialista com a saída do comando, sem gastar revisor nem juiz.
4. **Revisão (R2 e R3).** O revisor lê o diff e o contrato. Um achado bloqueante devolve a tarefa ao especialista; os demais seguem para o juiz.
5. **Julgamento.** O juiz roda o portão de novo e confere cada critério com evidência. O veredito é APROVADO, REPROVADO, PRONTO FRACO ou IMPASSE.
6. **Aprovada.** O orquestrador faz o commit `T-NNN` na branch do dia. Tarefas R3 esperam o Lucas aprovar o diff.
7. **Entregue.** O Lucas faz o merge na `main`; a CI roda o portão completo e publica.

**Limites:**

- Cada volta ao especialista conta um ciclo. São no máximo 3; o quarto vira impasse.
- Um PRONTO FRACO volta ao orquestrador para reescrever o contrato. Não conta ciclo e só pode acontecer uma vez por tarefa.
- No impasse técnico, o orquestrador replaneja uma vez: divide a tarefa, redistribui o trabalho entre os papéis e reservas já definidos ou muda a abordagem, preservando os provedores de implementação, revisão e julgamento. Afrouxar o PRONTO não é permitido. Um segundo impasse na mesma tarefa vai ao Lucas.
- O Lucas define um teto diário de uso por fornecedor. Ao chegar a 80% do teto definido para um fornecedor/recurso, o orquestrador conclui a tarefa em curso somente se houver margem e para as chamadas dependentes, sem acionar cobrança adicional automaticamente.

| Classe de impasse | Exemplo | Destino |
| --- | --- | --- |
| Técnico | Testes continuam falhando depois de 3 ciclos | Orquestrador replaneja uma vez; depois, Lucas |
| Especificação | Roteiro e stack divergem, ou um critério é ambíguo | Lucas, direto |
| Insumo ausente | Pacote canônico ou documento D-xx faltando | Lucas, direto. Os agentes nunca reconstroem dados |
| Fora de alçada | Exigiria editar dados ou oráculo, adicionar dependência, fazer deploy, push ou tag | Lucas, direto |

Toda escalada entra em `orquestracao/escaladas.md` com a pergunta, as opções, a recomendação do orquestrador e o que fica bloqueado enquanto ela não é respondida. O orquestrador segue com as tarefas que não dependem da resposta.

## Contrato de tarefa e definição de PRONTO

Cada tarefa é um arquivo `orquestracao/tarefas/T-NNN.md` autocontido, porque nem o subagente nativo nem a CLI externa devem depender da conversa do orquestrador. O adaptador recebe esse contrato e as skills necessárias como arquivos, sem concatenar seu conteúdo em comandos de shell. O PRONTO é uma lista de critérios que uma máquina ou um leitor confere sem interpretar.

**Regras do PRONTO:**

1. Todo critério é conferido por um comando com resultado esperado, por um ID de teste ou por arquivo e linha. Critério subjetivo só é aceito em usabilidade, acompanhado de checklist explícito derivado do design §7 e §10, da identidade oficial e do guia mestre de branding.
2. Todo contrato começa com C1: portão verde.
3. Critérios de domínio citam o item do roteiro §20.1 ou o grupo da stack §13.2 que cobrem.
4. Nunca "os testes passam" sem dizer quais.
5. **Vermelho primeiro:** uma tarefa de domínio só começa quando os testes do oráculo que a cobrem já existem e falham.

Exemplo de contrato:

```markdown
# T-007 · Projeção financeira de E00 a E13B
- Trilha: dominio · Risco: R3
- Especialista: dominio · Revisor: revisor-claude · Juiz: juiz-gemini
- Ciclos: 0/3 · Replanejamentos: 0/1

## Objetivo
Projetar recebido, pedido em curso, conciliação, cobertura e exposição por evento.

## Contexto
- docs/stack-v2.md §6.1 (tipos) e §7.2 (marcos e fórmula de exposição)
- docs/roteiro-v2.md §9 e §20.1, itens 7 e 8
- src/dominio/tipos.ts já existe (T-001)

## Escopo de escrita
- src/dominio/financeiro.ts
- src/dominio/projecao.ts (só a parte financeira)

## Proibido
- dados/**, testes/**, src/gerado/**, docs/**
- Dependências novas

## PRONTO
- [ ] C1 `npm run portao` termina com código 0
- [ ] C2 `npx vitest run testes/financeiro.oraculo.test.ts` passa em E00, E09, E10, E13 e E13B (§20.1-7)
- [ ] C3 Exposição é 0 de E09 a E13B; marco repetido não muda saldo (§20.1-8)
- [ ] C4 Chave de idempotência = `${escopo}:${referencia}:${tipo}` (stack §6.1)
- [ ] C5 Nenhum import de React em src/dominio/ (varredura)

## Devolver
O que mudou, arquivos tocados, saída do portao:rapido e dúvidas abertas.
O adaptador anexa ID da execução, executor, modelo pedido/observado, esforço,
baseline, diff completo e validação de escopo. Não incluir credenciais.
```

O veredito do juiz segue um formato fixo. Critério sem evidência colada conta como não atendido, e o relato do implementador não serve de prova.

```markdown
# Veredito T-007 · juiz-gemini (Gemini 4 Neon)
Resultado: REPROVADO

| Critério | Atendido | Evidência |
|---|---|---|
| C1 | sim | `npm run portao` → código 0 (última linha colada) |
| C3 | não | teste "E13 exposição": esperado 0, obtido 15000000 |

Correções (cada uma ligada a um critério):
1. C3: o valor em conciliação não entra no cálculo da exposição.

PRONTO fraco: não
```

## Portão determinístico

O portão é o mesmo pipeline da stack §14, rodado localmente antes de qualquer opinião de modelo. Ele para no primeiro passo que falhar, e a CI roda exatamente o mesmo script.

`npm run portao`:

1. `node ferramentas/compilar_dados.ts`: Zod no pacote inteiro, referências, `ordem` crescente e SHA-256.
2. `tsc --noEmit`.
3. `oxlint`.
4. `vitest run`: domínio contra `estados_esperados.json`, prazos recalculados com Temporal e casos de borda.
5. `node ferramentas/varredura.ts`, que é novo: `src/dominio/` sem import de React; dependências só da lista §12.1; nenhuma variável `VITE_` com cara de segredo; nada de `rehype-raw` ou `dangerouslySetInnerHTML`; nenhum termo proibido (multa, dano causal, suspensão) nos textos; varredura de marca (cores, fontes e logos só da pasta branding/).
6. `vite build` e orçamento de JS: alerta acima de 200 KB gzip, falha acima de 300 KB.
7. `playwright test` contra `vite preview`, depois que `e2e/` existir.

`npm run portao:rapido` roda os passos 1 a 4 e é o que o especialista usa entre iterações. O orquestrador e o protocolo do juiz sempre exigem uma execução independente do portão completo. Para um juiz externo em leitura, o adaptador executa o portão numa cópia isolada do candidato e entrega a saída ao juiz; o modelo não ganha permissão genérica de escrita para gerar o build. O relatório liga comando, saída, código de término e hash do candidato avaliado. O relato do implementador continua sem valer como prova.

Ninguém pula um passo, nem com `--force`, nem com `.skip` em teste. Um teste desativado aparece na varredura e reprova a tarefa.

**Ordem do bootstrap e do vermelho primeiro:** a Fase 0 cria a infraestrutura mínima para os comandos existirem. A tarefa do oráculo registra a falha esperada do teste novo antes da implementação; esse registro é evidência de preparação, não de entrega aprovada. A unidade oráculo + implementação só recebe aprovação de entrega com o portão completo verde. Não se altera C1, não se aceita teste permanentemente vermelho e não se desativa teste para integrar código incompleto.

**Artefatos e saída limpa:** o compilador e o gerador de tokens podem produzir seus destinos gerados pelos comandos fixos do portão, sem liberar edição direta por agentes. O resultado deve ser reproduzível; dados e assets de origem permanecem intactos. A comparação dos logos de `dist/` ocorre depois do build, como conclusão da verificação de marca. O portão registra o diff de arquivos protegidos antes/depois para detectar alteração de fonte. Fontes tipográficas e SVGs oficiais são entradas permitidas para seus validadores, não código de produto a ser rejeitado por conter cores ou declaração de fonte.

## Guardas e segurança

Os hooks do Claude Code protegem chamadas feitas por Claude. Quando Claude inicia Codex ou `agy`, as operações internas desses processos não passam automaticamente pelos hooks de Claude. A mesma política de escopo precisa existir no adaptador e nas permissões do executor externo. Não presumir que uma permissão `workspace-write` limita escrita a `testes/`: ela pode liberar todo o workspace.

### Configuração do Claude Code

Os hooks saem de `.github/hooks/` e entram no campo `hooks` de `.claude/settings.json`. Eventos e payloads são do Claude Code, com capitalização própria. Exemplo de estrutura a integrar às permissões do projeto:

```json
{
  "hooks": {
    "SessionStart": [{
      "hooks": [{ "type": "command", "command": "node ferramentas/guardas/inicio.mjs", "timeout": 10 }]
    }],
    "PreToolUse": [{
      "matcher": "",
      "hooks": [{ "type": "command", "command": "node ferramentas/guardas/pre.mjs", "timeout": 10, "onFailure": "block" }]
    }],
    "SubagentStop": [{
      "hooks": [{ "type": "command", "command": "node ferramentas/guardas/registrar.mjs", "timeout": 10 }]
    }]
  }
}
```

O exemplo não é uma configuração completa de permissões. Os scripts devem localizar a raiz corretamente, validar a identidade do papel e negar explicitamente uma ação proibida segundo o contrato de `PreToolUse`. O campo `onFailure` e o comportamento de erro/timeout devem ser conferidos na versão instalada; não transportar a semântica do Copilot. Se a versão não suportar um requisito de guarda, bloquear o uso correspondente até haver uma configuração equivalente validada.

| Mecanismo | Responsabilidade |
| --- | --- |
| `PreToolUse` → `pre.mjs` | Bloquear edição fora do escopo e de fontes protegidas; impedir alteração das próprias guardas; validar que chamadas externas passam pelo adaptador aprovado |
| `SessionStart` → `inicio.mjs` | Injetar cabeçalho do plano, escaladas e último portão |
| `SubagentStop` → `registrar.mjs` | Registrar conclusão de subagente nativo Claude, com ID de execução |
| Adaptador de Codex/agy | Registrar o processo externo e verificar modelo, permissões, saída, diff e integridade; não depender do hook de subagentes Claude |

Fontes: [hooks Claude Code](https://code.claude.com/docs/en/hooks.md) e [subagentes Claude Code](https://code.claude.com/docs/en/sub-agents.md).

### Política comum a todos os executores

Continuam protegidos `dados/**`, as fontes de valores esperados, `docs/**`, `branding/**`, `package-lock.json`, `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, definições de agentes, skills fixadas, perfis de execução e os scripts de guardas/adaptadores. Os especialistas editam somente os arquivos autorizados no contrato. `testes/` continua editável pelo oráculo; o JSON canônico de resultados esperados não é editável.

O arquivo gerado `src/estilos/tokens.css` e `src/gerado/**` não recebem edição direta. Os comandos determinísticos do portão podem gerar seus destinos, sem autorização para alterar as fontes ou o próprio gerador fora de uma tarefa aprovada.

Continuam bloqueados para os agentes: deploy, `git push`, tags, alterações destrutivas de Git, remoções destrutivas, dependências novas ou versões diferentes, leitura de `.env`/`.dev.vars`, download livre e bypass de permissões. Não usar `--dangerously-bypass-approvals-and-sandbox` do Codex, `--dangerously-skip-permissions` do Claude/agy ou equivalente para contornar um teste de fumaça que falhou.

### Adaptador obrigatório para chamadas externas

O executável de entrada do projeto será `ferramentas/agentes/executar.mjs`, que despacha para `codex.mjs` ou `agy.mjs`. Esses arquivos são especificação a implementar na Fase 0; não são comandos oficiais dos fornecedores. Cada chamada deve:

1. Ler o perfil e o contrato aprovados, fixar papel/modelo/esforço e registrar a referência exata do candidato. Capturar o estado prévio da cópia do Lucas, incluindo mudanças locais, staged, untracked e arquivos ignorados relevantes; não limpar essa cópia.
2. Preparar uma cópia de execução isolada a partir do candidato e dos insumos explicitamente autorizados. O agente não trabalha diretamente sobre a pasta com mudanças pessoais. Um worktree organiza o trabalho, mas não é, por si, uma barreira de segurança: aplicar sandbox/permissões também aos processos filhos e à escrita via terminal, sem liberar o diretório original ou a administração Git compartilhada.
3. Dar leitura apenas do contexto necessário. O oráculo continua recebendo tipos, fontes esperadas e docs, sem o código que implementa as fórmulas. Modelos de revisão e julgamento ficam sem edição; implementadores recebem o escopo exato da tarefa. Permissões nativas de arquivo precisam ser complementadas por restrição do ambiente para que um comando de terminal não as contorne.
4. Iniciar a CLI oficial com argumentos estruturados e configuração revisada, usando seu login local. Não executar texto do contrato via shell nem deixar que o modelo escolha flags de bypass. A política precisa preservar o acesso da ferramenta à sua própria autenticação sem expor os arquivos de credenciais como contexto ao modelo.
5. Capturar stdout, stderr, código de término, status estruturado, duração e o modelo observado quando informado. O código 0 não equivale a sucesso da tarefa. O wrapper grava os logs e o relatório, com os segredos removidos; um revisor em leitura não precisa ganhar edição para salvar a própria resposta.
6. Comparar o estado completo antes/depois, incluindo arquivos rastreados, não rastreados, ignorados relevantes, exclusões, renomes e symlinks. Usar `git diff` para os rastreados e inventário/hashes para o que ele não mostra; normalizar caminhos e impedir escapes por symlink. Conferir os hashes dos arquivos protegidos.
7. Rejeitar integralmente a tentativa se houver alteração fora do escopo, violação de fonte protegida, resultado vazio, ação essencial negada ou modelo divergente. Preservar as evidências na área isolada; **não executar restore, checkout, reset ou limpeza automática na cópia de trabalho do Lucas**. Não basta apagar o trecho indevido e considerar a tentativa aprovada.
8. Produzir um patch candidato apenas com mudanças autorizadas. Aplicá-lo ao fluxo de integração somente após conferir que a baseline permanece compatível. O patch continua sujeito ao portão, à revisão, ao julgamento e à aprovação R3 antes do commit; conflito com trabalho concorrente não é resolvido sobrescrevendo arquivos.

Quando o juiz é chamado, o adaptador também executa o portão em uma cópia isolada do **mesmo candidato**, guardando a evidência. A escrita de build/cache pertence a esse runner determinístico; o modelo julgador permanece sem editar fontes. Relatórios e logs são gravados pelo adaptador, não pelo juiz.

Esses controles implementam a separação de escopos já definida. Uma checagem posterior não substitui a restrição preventiva de acesso; se o sistema não demonstrar o isolamento exigido, a execução externa fica bloqueada e a limitação vai ao Lucas.

### Particularidades do `agy` headless

Fixar o modelo e a política de permissões; não confiar no modo padrão, que pode variar por versão. A documentação registra que uma ação dependente de aprovação pode ser negada sem interromper a execução, com aviso em stderr e código 0. O adaptador deve cruzar a saída estruturada, os avisos e os artefatos exigidos pelo contrato, distinguindo negação irrelevante de operação essencial não executada.

Capturar preferencialmente `--output-format json` ou `stream-json`, validar conteúdo e resultado final e gravar o relatório pelo próprio adaptador. Se a versão local apresentar a regressão histórica de stdout vazio, um arquivo de resultado na área isolada pode ser usado apenas para papéis já autorizados a escrever, com caminho exclusivo e criação nesta execução. Para batedor e juiz, manter leitura e não ampliar permissões apenas para contornar um bug de saída.

A [issue #76](https://github.com/google-antigravity/antigravity-cli/issues/76) está encerrada e registra uma correção em versão histórica. Testar a versão instalada antes de depender de um workaround. Saída ausente nunca vira veredito aprovado.

Fonte: [headless e permissões do Antigravity](https://antigravity.google/docs/cli/headless.md).

### Camadas preservadas

1. A aprovação manual continua ativa para ações não cobertas pelos comandos e adaptadores exatos já revisados. Não liberar genericamente `Bash`, `node`, `npm run` ou qualquer CLI externa.
2. Proteger a `main` no GitHub com PR e CI verde, verificando bypass e disponibilidade das regras na conta/repositório. A CI continua determinística; não recebe logins pessoais das três ferramentas.
3. Segredos da eventual IA do produto ficam nos mecanismos previstos pela stack; credenciais das CLIs ficam no armazenamento oficial local, fora de commits, contratos, prints e logs.

O teste de fumaça usa fixtures descartáveis para conferir bloqueio de arquivo, escrita indireta, comando proibido, falha de hook, saída vazia e alteração fora do escopo. Não experimentar essas violações nos dados canônicos ou disparar push real.

## Skills do projeto

São dez skills próprias, mais a marca-pactum descrita na seção da marca. O conteúdo, a precedência e a distribuição por papel permanecem os mesmos. A fonte de autoria fica em `.claude/skills/<nome>/SKILL.md`; uma sincronização determinística publica o conteúdo portátil em `.agents/skills/<nome>/SKILL.md` para Codex e `agy`. Manter um manifesto de hashes e rejeitar divergências; não editar as duas árvores de forma independente.

Nos perfis Claude, `skills` pode pré-carregar conteúdo necessário, sem constituir uma barreira exclusiva de acesso. Nos perfis externos, o adaptador informa os caminhos e fornece as skills exigidas pelo contrato; não presumir que campos extras de frontmatter do Claude tenham o mesmo efeito nas outras ferramentas. A sincronização é feita no bootstrap pelo Lucas ou por comando fixo revisado; agentes de produto não alteram skills nem suas cópias.

Fontes: [skills Claude Code](https://code.claude.com/docs/en/skills.md), [skills Codex](https://developers.openai.com/codex/skills/) e [skills Antigravity CLI](https://antigravity.google/docs/skills).

| Skill | O que ensina | Usada por | Base nos docs |
| --- | --- | --- | --- |
| `regras-do-dominio` | Centavos e m³ inteiros, faixa por multiplicação cruzada, chave de idempotência composta, exposição com pré-condições, datas civis, eixos separados, `ordem` explícita | dominio, oraculo, revisor-claude | Stack §6 e §7; roteiro §5, §6 e §9 |
| `vazamento-temporal` | Filtrar por disponibilidade antes de escolher a versão; todas as superfícies (histórico, `aria-label`, alt, IA); valores proibidos por checkpoint | dominio, oraculo, interface, usabilidade, juízes | Stack §6.3; roteiro §6.2 e §20.1-2 |
| `oraculo-independente` | Testar a partir de `estados_esperados.json` e do roteiro; ler só os tipos; nunca reimplementar a fórmula; vermelho primeiro | oraculo | Stack §13 |
| `interface-pactum` | Grade de quatro regiões, `DetalheAssunto` com seis blocos, componente `Estado` (texto + ícone + cor), tokens, `Intl`, sem contador animado, Markdown seguro | interface | Stack §8; design v1; identidade visual v1 |
| `cena-isometrica` | Primitiva `caixa()`, pinos HTML, nenhum número na arte, limite de 90 min e opção B | interface | Stack §8.3 |
| `acessibilidade-e2e` | Playwright com axe em E00, E06 e E14; viewports 1440, 1280 e 390; teclado; `aria-live` | usabilidade | Stack §8.6 e §13.2 |
| `seguranca-e-deploy` | `VITE_` é público, CSP sem `unsafe-eval`, *secrets* do Wrangler, congelamento e tag | plataforma | Stack §10, §11 e §14 |
| `contrato-de-tarefa` | Modelo do contrato, regras do PRONTO, níveis de risco e roteamento do triângulo | orquestrador | Este documento |
| `veredito` | Formato do veredito e da revisão, evidência obrigatória, quando declarar PRONTO FRACO | revisores, juízes | Este documento |
| `registro-ia` | Como registrar tarefa, agente, modelo, problema encontrado e decisão em `processo/registro-ia.md` | orquestrador | Stack §9.6; roteiro §20.3 |

### Skills externas de interface

Sete skills externas entram, todas abaixo da pasta de marca e das regras do roteiro. A versão original registra avaliação das sete fontes. A instalação deve usar a revisão fixada e lida pelo Lucas; esta revisão documental não executou nem reauditorou os repositórios externos. A coluna da direita corrige os pontos em que a skill contradiz o projeto.

| Skill (fonte, licença) | Para quê | Agentes | Adaptação obrigatória |
| --- | --- | --- | --- |
| `motion-design` ([LottieFiles](https://github.com/lottiefiles/motion-design-skill), MIT) | Tempo, curvas e coreografia de movimento | interface; usabilidade na revisão | Personalidade "Corporate". Transições de 150 a 250 ms (stack §8.6). Sem camada "ambiente" nem loops, apesar da regra da skill. Nenhum número animado. Nada de Lottie nem do Creator MCP. Com movimento reduzido, desativar as animações e transições, conforme a stack §8.6 |
| `apple-design` ([dickwu](https://github.com/dickwu/apple-design-skill), MIT; páginas da HIG da Apple) | Revisão por princípios e fundamentos: acessibilidade, cor, tipografia, layout e texto | usabilidade; interface no modo de melhoria | É um app web: só princípios e fundamentos, como a própria skill manda para web. Nada de Liquid Glass nem de convenções de iOS ou macOS. O modo de melhoria não cria paleta nem fonte. Caixa de frase do PT-BR, como manda a identidade v1 |
| `shadcn` ([shadcn/ui](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn), oficial) | Compor componentes shadcn sobre Base UI com tokens semânticos | interface | CLI fixada em `shadcn@4.23.1` (stack §12.1), nunca `@latest`. Nunca `init --preset`, que sobrescreve o tema. `add` só sem dependência nova |
| `frontend-design` ([Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design), Apache 2.0) | Evitar telas com cara de modelo pronto: hierarquia, tipografia e texto | interface | A própria skill manda seguir o briefing quando ele fixa a direção visual: paleta e fonte vêm da marca. A crítica antimodelo vale só para layout, composição e texto |
| `web-design-guidelines` ([Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines), MIT) | Auditoria de interface com regras empacotadas e saída em `arquivo:linha` | usabilidade, revisor-openai | Nenhuma. As regras vêm fixadas num commit e não são buscadas na rede |
| `vercel-react-view-transitions` ([Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-view-transitions), MIT) | `<ViewTransition>` do React 19.3, já previsto na stack §8.6 | interface | Só transições de mudança de estado no replay e no painel. Ignorar a ordem de "implementar todos os padrões" e as partes de Next.js |
| `vercel-composition-patterns` ([Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns), MIT) | Composição de componentes React 19 sem excesso de props booleanas | interface | Nenhuma |

**Avaliadas e descartadas:**

- `impeccable` (pbakaus): muito usada, mas roda um binário baixado na primeira execução, o que as guardas proíbem.
- `ui-ux-pro-max`: gera paletas e estilos prontos, o que compete com a marca.
- `vercel-react-best-practices`: centrada em Next.js e em busca de dados no servidor, com pouco ganho numa SPA estática.

**Instalação:**

- Cópia fixada por commit em `.claude/skills/<nome>/`, publicada também em `.agents/skills/<nome>/` pelo sincronizador, com a licença e um `FONTES.md` (URL, commit e data). Nada de `npx skills add` sem versão: uma atualização silenciosa mudaria o comportamento dos agentes no meio do prazo.
- `apple-design` entra como submódulo git fixado no commit `ab027f0` (27/11/2026). São 1,3 MB de páginas da Apple, e o submódulo evita copiar esse texto para o repositório do case.
- O repositório da `apple-design` traz `AGENTS.md` e `GEMINI.md` próprios. Conferir a descoberta de instruções em cada executor e não promover esses arquivos a regras globais. A cópia portátil deve conter apenas os arquivos aprovados, com origem e hashes registrados; lançar as tarefas a partir da raiz do projeto e testar o contexto realmente carregado.
- Skill de terceiros é instrução executada pelos agentes; a do shadcn, por exemplo, traz um comando de shell embutido. Toda skill nova passa pela leitura do Lucas antes de entrar.
- A `apple-design` carrega de 8 a 12 páginas por revisão. A revisão completa roda uma vez por tela principal (E00, E06 e E14), não a cada tarefa.

### Ordem de precedência

1. **Piso do roteiro e da stack:** WCAG 2.2 AA como meta, nada do futuro antes da hora, nenhum número animado, orçamento de JS.
2. **Pasta de marca** (`branding/`), seu guia mestre e identidade visual v1. A paleta antiga da stack não faz parte do piso funcional do item 1.
3. **Skills do projeto:** `marca-pactum`, `interface-pactum` e `cena-isometrica`.
4. **Skills externas**, na ordem da tabela acima.

Primeiro, usar a combinação ou o token acessível já previsto no pack. Um conflito que realmente permaneça entre requisito funcional/acessível e identidade vai ao Lucas; não autoriza o agente a trocar a paleta. A substituição da paleta antiga pela Grafite + Íris já está decidida.

## Identidade oficial e pasta de marca como fonte de verdade

### Decisões de marca encerradas

O nome oficial é **Pactum**. Não depende de nova confirmação. Os arquivos históricos com `pacto_` no nome continuam válidos como fontes do case; referências técnicas, IDs, dados, organizações, regras e cronologia não são renomeados por esse motivo.

| Elemento | Definição vigente |
| --- | --- |
| Nome | Pactum |
| Slogan principal | Compromissos em operação. |
| Assinatura complementar | Clareza para acompanhar. Evidência para agir. |
| Direção visual | Minimalismo Técnico / Swiss Tech e Futurismo Sóbrio |
| Paleta | Grafite + Íris |
| Fonte principal | IBM Plex Sans |
| Referências técnicas curtas | IBM Plex Mono |
| Composição curta na interface | Nome e slogan principal |
| Composição institucional | A assinatura complementar pode acompanhar o nome e o slogan; preservar as frases |
| Layout | Grade de 8 px, cantos discretos, linhas finas, respiro e hierarquia clara |
| Cena | Campus isométrico esquemático, volumes minerais e seleção em íris |
| Movimento | Transições funcionais breves; sem loops decorativos ou contagem animada de valores |

**Paleta oficial confirmada na identidade v1:**

| Função | Valor | Uso |
| --- | --- | --- |
| Fundo principal | `#F6F5FA` | Área de trabalho |
| Superfície de leitura | `#FFFFFF` | Documentos, tabelas e cartões |
| Texto principal | `#221F33` | Títulos, conteúdo e valores |
| Texto secundário | `#635E73` | Descrições e metadados |
| Íris profunda | `#5B46B2` | Marca, botões principais e links |
| Lilás mineral | `#B8A6FF` | Pequenos destaques sobre fundos escuros |
| Grafite profundo | `#171522` | Cabeçalho e superfícies de apresentação |
| Divisórias | `#D6D1E2` | Separações discretas e decorativas |

**Hierarquia tipográfica confirmada — tamanho/entrelinha em px:**

| Uso | Fonte | Desktop | Peso |
| --- | --- | --- | --- |
| Chamada de apresentação | IBM Plex Sans | 56/64 | 500 |
| Título de página — H1 | IBM Plex Sans | 32/40 | 600 |
| Título de seção — H2 | IBM Plex Sans | 24/32 | 500 |
| Título de cartão — H3 | IBM Plex Sans | 18/26 | 500 |
| Valor principal de indicador | IBM Plex Sans | 32/40 | 500 |
| Corpo e documentos | IBM Plex Sans | 16/24 | 400 |
| Tabelas e navegação | IBM Plex Sans | 14/20 | 400–500 |
| Botões e rótulos | IBM Plex Sans | 14/20 | 500 |
| Metadados secundários | IBM Plex Sans | 12/18 | 400 |
| IDs e referências técnicas | IBM Plex Mono | 12/18 | 400 |

No celular, usar chamada em 36/44 e H1 em 28/36; manter corpo em 16/24. A chamada é própria da abertura editorial/pitch. IDs como `UM-01` e `D07` usam Mono; indicadores financeiros e hídricos seguem Sans com números tabulares. Títulos à esquerda, caixa de frase e valores alinhados à direita nas tabelas. Informações essenciais não ficam no tamanho de metadados.

### Precedência e navegação do pack

**A decisão visual mais recente prevalece nos temas de identidade.** A paleta marfim/verde/ocre da stack §8.1 e da direção preliminar §7 foi substituída pela identidade oficial Grafite + Íris. Os componentes, a grade da interface, a cena, os seis blocos de detalhe e todas as regras de domínio desses documentos permanecem válidos. Não é necessário reabrir essa decisão ou editar os originais para que os agentes a respeitem.

A navegação segue a arquitetura de documentação já solicitada pelo Lucas:

1. O arquivo de instruções na raiz aponta para o guia mestre da pasta de design/branding.
2. O guia mestre explica a estrutura do pack, a precedência dos documentos, os tokens, os assets oficiais e os critérios de aplicação.
3. Interface, usabilidade e revisão de frontend leem esse guia antes dos arquivos específicos necessários à tarefa.

Neste documento, `branding/` representa a pasta do pack já produzido, e `branding/DESIGN.md` representa seu guia mestre por convenção de integração. Esses caminhos não são uma alegação sobre a árvore interna do ZIP não anexado. Ao importar o pack, preservar os arquivos e usar no ponteiro da raiz o caminho real do mestre; não reorganizar a pasta nem recriar assets apenas para encaixar esta notação.

Para a descoberta de instruções no ambiente de desenvolvimento, manter `AGENTS.md` na raiz, como já previsto pela arquitetura. Se o pack trouxer `AGENT.md` no singular, preservar o arquivo e fazer `AGENTS.md` apontar para ele e/ou para o mestre real, sem duplicar regras divergentes. O nome oficial do produto independe do nome físico do diretório Git já clonado.

### Aplicação dos tokens e dos logos

- **Pack como entrada controlada:** importar o pack existente e tratá-lo como só leitura para os agentes. Não solicitar nova escolha de paleta, fonte, slogan ou logo.
- **Tokens gerados:** `ferramentas/gerar_tokens.ts` consome o arquivo de tokens real do pack e produz `src/estilos/tokens.css`, com `@theme` do Tailwind 4 e variáveis semânticas do shadcn. Registrar a origem e validar as funções e os valores da paleta acima; não presumir nomes de chaves que não foram inspecionados.
- **Cores de estado:** consumir exclusivamente os tokens semânticos definidos no pack validado para atenção, revisão e confirmação, sempre com rótulo e ícone. A cor da marca não indica cumprimento. Esta revisão não inventa valores de tokens ausentes na identidade v1.
- **Bordas e foco:** `#D6D1E2` é divisória decorativa. Usar os tokens funcionais e de foco do pack, validados nas superfícies reais. Não usar a divisória como único indicador necessário para reconhecer campos ou foco.
- **Logos SVG intactos:** usar os SVGs e suas variantes oficiais do pack conforme o fundo e a aplicação; copiar para o build e conferir SHA-256. Não redesenhar, vetorizar o PNG de referência, recolorir ou otimizar automaticamente um logo.
- **Fontes:** IBM Plex Sans e IBM Plex Mono auto-hospedadas, com pesos necessários, como previsto pela stack. Não substituir por fontes sugeridas pelas skills externas.
- **Movimento:** CSS e `<ViewTransition>` primeiro, 150–250 ms; biblioteca Motion apenas nas condições já autorizadas pela stack. `prefers-reduced-motion` desativa animações e transições. Preservar foco e leitura durante mudanças do replay; nenhum estado intermediário inventa um valor do caso.

Verificar se os arquivos necessários estão presentes é uma conferência de integridade da instalação. Se faltar um SVG ou um token funcional exigido, registrar o arquivo/chave ausente e o trecho dependente; não reconstruir o pack nem transformar ausência de insumo em liberdade para alterar a marca. As decisões de identidade acima continuam encerradas.

### Verificação de marca no portão

1. Proibir cores literais em código/estilos de consumo e classes de cor arbitrárias ou da paleta padrão do Tailwind fora dos tokens oficiais. A regra não deve rejeitar cores contidas nos próprios SVGs oficiais imutáveis.
2. Proibir declarações de fonte fora da camada de tokens e das declarações controladas necessárias para carregar as fontes oficiais.
3. Conferir tokens gerados contra a fonte e logos do build contra os SVGs do pack. Repetir o mesmo processo na CI.
4. Capturar E00, E06 e E14 em 1440, 1280 e 390 px. Usar axe e inspeção manual para contraste, foco, teclado, tipografia e leitura. Os testes automatizados cobrem apenas parte da avaliação.
5. Exigir “varredura de marca verde” e evidência visual em cada contrato de interface que afete apresentação.

O portão detecta violações codificadas, mas não garante sozinho beleza, compreensão ou conformidade WCAG integral. O guia mestre e a avaliação das telas completam essa verificação.

**Skill `marca-pactum`:** aponta para o guia mestre real e para os arquivos oficiais, resumindo caixa de frase, números tabulares, grade de 8 px, íris com moderação, tipografia e separação entre identidade e estado de cumprimento. `interface-pactum` mantém o papel da antiga `interface-pacto`; a mudança é de nomenclatura da solução, sem alteração de responsabilidade.

## Estado compartilhado, registro e custos

Todo o estado vive em arquivos versionados, porque nenhum agente guarda memória entre chamadas. O mesmo material vira a prova do processo para o vídeo.

| Arquivo | Quem escreve | Para quê |
| --- | --- | --- |
| `AGENTS.md` | Lucas | Regras globais: stack congelada, fontes de verdade, proibições, idioma PT-BR, convenção de commit |
| `CLAUDE.md` | Lucas | Entrada Claude Code que importa `AGENTS.md` e aponta ao mesmo mestre de branding, sem duplicar regras |
| `orquestracao/perfis/*.json` | Lucas no bootstrap | Papéis externos, modelos/reservas, esforço, skills e política de acesso do adaptador |
| `docs/*.md` | Lucas | Cópias só para leitura do roteiro v2, da stack v2, da direção de design v1 e da identidade visual v1 |
| `orquestracao/plano.md` | Orquestrador; Lucas aprova | Tarefas do dia ligadas ao portão diário da stack §16 |
| `orquestracao/tarefas/T-NNN.md` | Orquestrador | Contrato, ciclos usados, estado atual |
| `orquestracao/relatorios/T-NNN-*.md` | Orquestrador, a partir do que os agentes devolvem | Relato do especialista, revisão e veredito |
| `orquestracao/escaladas.md` | Orquestrador; Lucas responde | Perguntas abertas e o que cada uma bloqueia |
| `orquestracao/decisoes.md` | Orquestrador | Decisões técnicas novas, no formato das ADRs da stack §19 |
| `orquestracao/log.jsonl` | Hook `SubagentStop` para Claude; adaptador para Codex/agy | Eventos de início/fim/erro, papel, executor, modelo, baseline, relatório e consumo disponível, sem duplicar a mesma chamada |
| `processo/registro-ia.md` | Orquestrador, no fim do dia | Tarefa, agente e modelo, problema encontrado e decisão |

**Sessões.** Uma sessão de orquestração por dia, que começa lendo o plano, as escaladas e o log. A continuidade depende dos processos Claude Code, Codex e agy e do terminal/ambiente local; não presumir trabalho ativo após fechar o VS Code ou suspender a máquina. Registrar IDs de sessões sem depender deles para reconstruir o estado da tarefa. O estado versionado deve permitir retomar a sessão.

**Paralelismo.** Só com escopos de escrita disjuntos. A ordem é tipos do domínio (T-001), depois os testes do oráculo em vermelho, depois a implementação. A interface pode avançar em paralelo lendo apenas `src/dominio/tipos.ts`. Subagentes nativos e processos externos só rodam em paralelo com áreas isoladas e escopos disjuntos; a integração é serial e verifica a baseline. Se a configuração local não garantir isso, usar a mesma ordem em sequência.

**Commits.** Branch `dia/AAAA-MM-DD`, um commit por tarefa aprovada: `T-007: projeção financeira`, e a identificação do agente/modelo registrada no relatório da tarefa e em `processo/registro-ia.md`. Seguir a política de atribuição já configurada no repositório, sem adicionar trailers automaticamente.

**Custos e cotas.** Não há mais um saldo comum de GitHub AI Credits no caminho principal. O Lucas define um orçamento operacional por fornecedor, incluindo cota da assinatura, janelas de renovação e eventual uso adicional permitido. Manter a regra de alerta em 80% do teto definido, aplicada a cada recurso relevante; se o consumo não puder ser medido com precisão, registrar isso e usar um limite conservador de chamadas/tempo, sem inventar créditos.

- Acompanhar Claude por `/usage` e pelo uso do plano; as demais ferramentas pelos seus indicadores disponíveis. Tokens reportados não são, sozinhos, um valor faturado da assinatura.
- Manter desativada a transição automática para API ou uso pago adicional não autorizado.
- O orquestrador recebe relatórios curtos; o trabalho pesado fica nos especialistas. Reduzir uso paralelo de claude.ai ajuda a preservar a cota compartilhada do Claude.
- Ao apertar a cota de Opus, usar apenas a reserva **Sonnet 5.5** já definida para o orquestrador, registrando a troca. Não mudar os modelos das outras trilhas por consequência.
- Tarefas R1 continuam sem revisor; o batedor continua usando modelo rápido; o portão barra falhas antes de consumir revisão/julgamento.
- Ao atingir o limite de um executor, não emprestar o provedor de outro papel para aprovar a tarefa. Parar a trilha dependente e registrar a escalada; trabalhos independentes podem continuar conforme o plano.

## Papel do Lucas

O Lucas decide tudo o que é irreversível, ambíguo ou que mexe na verdade do case. Os agentes preparam e recomendam, mas não decidem nada disso.

| Momento | O que o Lucas faz |
| --- | --- |
| Antes de começar | Autentica as três CLIs pelos fluxos oficiais; confere modelos e cotas; revisa plugin/adaptadores e permissões; importa pacote canônico, pack e docs no repositório já clonado; define os tetos por fornecedor |
| Início de cada dia | Aprova ou ajusta `orquestracao/plano.md` |
| Durante o dia | Responde `orquestracao/escaladas.md` e aprova os diffs R3 |
| Fim de cada dia | Faz push da branch, abre o PR e faz merge com a CI verde; o merge dispara o deploy; confere o portão diário da stack §16 |
| Só ele | Muda `dados/`, `docs/`, `branding/`, `AGENTS.md`, `CLAUDE.md`, configurações/perfis/guardas e dependências; revisa as respostas de referência da IA (stack §9.4); escolhe a opção A ou B da cena; grava o vídeo; cria a tag `entrega-2026-12-04` e envia o case |

## Estrutura do repositório

A migração muda a configuração dos agentes e acrescenta adaptadores. As pastas do produto, seus dados e testes permanecem nos lugares definidos pela stack §14. `.github/workflows/` **não** é substituída: CI e deploy continuam no GitHub Actions.

```text
repositorio-existente/
├─ AGENTS.md                        # regras globais e ponteiro ao mestre real de branding
├─ CLAUDE.md                        # importa AGENTS.md; entrada do Claude Code
├─ branding/                        # pack oficial existente, só leitura
│  └─ DESIGN.md                     # ilustrativo: usar o caminho real do mestre do pack
├─ docs/                            # roteiro-v2, stack-v2, design-v1, identidade-v1
├─ .claude/
│  ├─ agents/                       # orquestrador, interface, plataforma, revisor-claude
│  ├─ skills/                       # fonte das 11 próprias + 7 externas fixadas
│  │  ├─ FONTES.md
│  │  └─ apple-design/              # revisão fixada do documento anterior
│  └─ settings.json                 # hooks e permissões Claude Code
├─ .agents/skills/                  # cópia portátil controlada para Codex e agy
├─ .github/workflows/ci.yml         # portão e deploy; permanece
├─ orquestracao/
│  ├─ perfis/                       # 7 JSONs do adaptador; não são agentes Claude
│  ├─ execucoes/                    # metadados sanitizados de cada execução
│  └─ plano, tarefas, relatorios, escaladas, decisoes, log.jsonl
├─ ferramentas/
│  ├─ compilar_dados.ts  varredura.ts  gerar_tokens.ts  gerar_propostas.ts
│  ├─ guardas/                      # inicio.mjs, pre.mjs, registrar.mjs
│  └─ agentes/                      # executar.mjs, codex.mjs, agy.mjs, integridade.mjs, sincronizar_skills.mjs
├─ src/estilos/tokens.css            # gerado; nunca editar diretamente
├─ dados/  src/  testes/  e2e/  processo/  worker/   # como na stack §14
└─ package.json                     # portao e portao:rapido preservados
```

Os diretórios de execução volumosos e as cópias isoladas ficam fora dos arquivos de produto e fora da pasta original do Lucas. Versionar somente metadados sanitizados úteis ao processo, não credenciais, caches, cópias integrais ou transcrições com material sensível.

`CLAUDE.md` pode conter a importação `@AGENTS.md` e o ponteiro ao guia mestre real. A precedência continua a mesma da seção da marca. Não manter uma segunda versão das regras ou dos tokens nesse arquivo.

### Exemplo de perfil nativo Claude

`.claude/agents/orquestrador.md` — formato Claude Code, sem o frontmatter do Copilot:

```markdown
---
name: orquestrador
description: Planeja o dia, escreve contratos T-NNN e coordena os três executores oficiais.
model: claude-opus-5-5
effort: high
tools: Read, Glob, Grep, Edit, Write, Bash, Agent, Skill
skills:
  - contrato-de-tarefa
  - registro-ia
---
Você coordena o desenvolvimento do MVP Pactum. Não escreve código de produto.
Leia AGENTS.md, o plano e as escaladas. Cada tarefa recebe contrato autocontido.
Delegue interface, plataforma e revisão Claude aos perfis nativos correspondentes.
Para papéis OpenAI/Google, use exclusivamente o adaptador aprovado e o contrato.
Rode o portão; chame revisor (R2/R3) e juiz conforme o triângulo.
Só edite orquestracao/ e processo/registro-ia.md; guardas validam o escopo real.
Limites: 3 ciclos, 1 replanejamento e escalada ao Lucas nos casos definidos.
Reserva do orquestrador: Claude Sonnet 5.5, registrada e verificada antes de retomar.
```

Iniciar esse perfil como **sessão principal interativa**, por exemplo com `claude --agent orquestrador` no terminal integrado. Conferir o modelo 5.5 efetivo, o esforço alto e as permissões; a versão instalada precisa suportar os campos usados. Os perfis nativos de interface, plataforma e revisão usam seus próprios modelos e esforços já listados. Não usar aliases móveis ou `inherit` para esconder uma troca de versão.

Fonte: [CLI Claude Code](https://code.claude.com/docs/en/cli-reference.md), [modelos](https://code.claude.com/docs/en/model-config.md) e [subagentes](https://code.claude.com/docs/en/sub-agents.md).

### Exemplo de perfil externo do adaptador

`orquestracao/perfis/juiz-gemini.json` — esquema interno do projeto a implementar e validar:

```json
{
  "papel": "juiz-gemini",
  "executor": "agy",
  "modeloPrincipal": "Gemini 4 Neon",
  "reservas": ["Gemini 4 Carbon"],
  "esforco": "high",
  "modeloCli": "gemini-4-neon-high",
  "podeEditarFontes": false,
  "escopoEscrita": [],
  "skills": ["veredito"],
  "portaoIndependente": true,
  "relatorioGravadoPor": "adaptador"
}
```

Os outros seis perfis externos seguem o mesmo contrato, com os modelos/reservas e o esforço da tabela preservada. Para `dominio`, a escrita é a lista exata de arquivos da tarefa dentro dos escopos permitidos; para oráculo/usabilidade, somente os testes/e2e autorizados. `escopoEscrita` vazio restringe o modelo; não impede o runner determinístico de gerar artefatos na sua cópia isolada.

### Entradas oficiais e entradas do projeto

| Mecanismo | Uso previsto | Condição |
| --- | --- | --- |
| `/plugin marketplace add openai/codex-plugin-cc` e `/plugin install codex@openai-codex` | Instalação oficial do plugin, feita no bootstrap | Lucas revisa a versão e as capacidades; instalação global não altera dependências do MVP |
| `/codex:setup` | Conferir disponibilidade do plugin/Codex | Autenticar com ChatGPT; não aceitar instalação ou faturamento alternativo silencioso |
| `/codex:rescue` | Delegar domínio ao Codex | Modelo/esforço e execução dentro da área isolada devem coincidir com o perfil; transporte passa pelas mesmas guardas |
| `/codex:adversarial-review` | Revisão OpenAI em leitura | Revisar exatamente o candidato e conferir o modelo; o padrão do plugin não pode substituir o perfil |
| `codex exec` | Execução Codex controlada pelo adaptador | `--model`, configuração de esforço e sandbox explícitos; leitura para revisão/julgamento |
| `agy -p` | Execução Google controlada pelo adaptador | `--model` explícito, política de permissões revisada e validação de saída/artefatos |
| `node ferramentas/agentes/executar.mjs --papel dominio --tarefa T-007` | Interface a implementar no projeto | O script resolve contrato/perfil e executa o protocolo; não é comando oficial de fornecedor |

Os comandos slash do plugin pertencem ao Claude Code e não devem ser enviados como se fossem executáveis do shell. O uso direto do plugin só substitui o transporte do adaptador quando sua versão demonstrar os mesmos controles. Caso contrário, usar `codex exec` pelo adaptador, preservando autenticação, papel e modelos.

Formas oficiais de chamada, ilustrativas e **insuficientes sem as guardas**: `codex exec --sandbox read-only --model gpt-6-astra ...` para julgamento OpenAI; `agy -p "Leia o contrato fornecido e devolva o veredito" --model gemini-4-neon-high --output-format json` para julgamento Google. O adaptador fornece caminhos, argumentos e configuração reais, sem interpolar texto não confiável no shell.

Fonte: [plugin oficial OpenAI](https://github.com/openai/codex-plugin-cc), [Codex não interativo](https://developers.openai.com/codex/noninteractive/) e [Antigravity headless](https://antigravity.google/docs/cli/headless.md).

## Implantação faseada até 04/12

O cronograma abaixo explicita a sequência já prevista no documento e na stack §16. Datas em horário de Brasília; as estimativas de horas da stack não representam disponibilidade confirmada do Lucas.

| Fase / data | Arquitetura agêntica | Produto / portão diário |
| --- | --- | --- |
| Fase 0 · 30/11 · até 90 min de montagem | Conferir as três contas, modelos, docs, pack, hooks, adaptadores, isolamento e saída estruturada; instalar seis perfis iniciais conforme as trilhas do plano do dia, priorizando domínio, oráculo e seus verificadores | Infraestrutura mínima, dados e hashes; tipos antes do oráculo e do motor. Não executar o ciclo de aprovação de uma trilha sem seu juiz correto |
| Fase 1 · 01/12 | Entram interface, usabilidade, revisor-openai e juiz-openai conforme as tarefas; completar o triângulo de cada trilha antes de aprová-la, preservando os que já tiverem sido antecipados | Replay, URL, teclado, painel, cartões, detalhe e documentos; Playwright E00→E14 sem valores proibidos |
| Fase 2 · 02/12 | Completar os 11 perfis com plataforma, antecipando sua entrada se CI/bootstrap exigir; manter as responsabilidades da tabela | Cena com teto de 90 min, Custos, propostas de IA e primeiro deploy; URL pública passa no Playwright |
| Fase 3 · 03/12 | Arquitetura congelada; usar os perfis existentes | axe, celular, textos, leitura guiada, vídeo e deploy final |
| Fase 4 · 04/12 | Sem redesenho da orquestração; tratar apenas bloqueios de entrega | Margem, link em janela anônima, tag e envio conforme prazo do case |

A contagem inicial de seis agentes não dispensa o triângulo por trilha. A aprovação do oráculo requer `juiz-openai` para julgar a contribuição Google; não fazer `juiz-gemini` aprovar trabalho do mesmo provedor para cumprir a contagem inicial. Antecipar os perfis necessários à tarefa preserva os papéis e o total de 11, sem inventar novos agentes.

Cada agente entra no dia em que sua trilha começa, e cada dia fecha no portão já definido na stack §16. O recuo temporário para orquestrador, domínio, oráculo e um juiz, mencionado no original para uma Fase 0 acima de 90 minutos, permanece registrado como contingência; não autoriza aprovar trilhas com verificadores ausentes.

## Riscos, contingências e preparação operacional

O maior risco não é técnico: é a montagem da arquitetura consumir o tempo do produto. Por isso há um limite de 90 minutos e dois recuos prontos.

| Risco | Sinal | Resposta |
| --- | --- | --- |
| Montagem consome o prazo | Fase 0 passa de 90 min | Registrar o recuo de quatro perfis já previsto como contingência; Lucas decide sua ativação, sem apresentar o fluxo reduzido como a arquitetura completa |
| Assinatura ou modelo indisponível | Claude, Codex ou agy não autentica com a conta ou não oferece o modelo previsto | Bloquear a trilha; manter a lista de modelos e usar apenas reservas já previstas e disponíveis |
| Liberação gradual dos modelos | Neon ou Carbon indisponíveis | Aplicar apenas as reservas já listadas no perfil de cada papel. Argon só consta como reserva histórica de `oraculo`, sujeito à retirada anunciada; não acrescentá-lo aos demais |
| Executor troca o modelo ou o esforço | Runtime/plugin mostra modelo diferente, alias móvel ou configuração herdada | Fixar IDs/configuração; comparar pedido e observado; bloquear divergência sem aceitar autodeclaração |
| Hooks ou isolamento falham | Fixture protegida é alterada por ferramenta nativa ou processo filho | Rejeitar a tentativa isolada e corrigir guardas antes de liberar o executor; manter proteção da main e CI |
| agy devolve sucesso sem concluir | Status/código sem relatório válido ou ferramenta essencial negada | Conferir stderr, saída estruturada e artefatos; rejeitar resultado insuficiente |
| Patch externo atropela mudanças locais | Baseline diverge ou há arquivo extra no inventário | Não aplicar o patch; preservar o trabalho do Lucas e registrar o conflito |
| Subagentes não rodam em paralelo | Chamadas sempre em sequência | Mesma ordem, em sequência; nada muda no desenho |
| Juiz aprova sem prova | Veredito sem saída de comando colada | O orquestrador rejeita o veredito; a CI barra o merge |
| Erros correlacionados entre modelos | Todos leram os mesmos docs | O oráculo vem do pacote, não dos modelos; concordância não é validação (stack §13) |
| Cota de um fornecedor se aproxima do teto | 80% do limite operacional definido | Parar chamadas dependentes; reserva já prevista quando aplicável, sem ativar API/uso adicional |

**Contingência do caminho de execução:** o desenho anterior em Copilot Pro+ pode ser retomado se o Lucas optar por essa alternativa. Ele exigiria restaurar a configuração própria do harness Copilot e conferir o acesso aos mesmos modelos. Não manter simultaneamente dois orquestradores ativos sobre a mesma tarefa.

**Contingências de redução preservadas:** o recuo temporário de quatro perfis e o plano mínimo com implementador + portão + revisão do Lucas continuam registrados, mas não representam a arquitetura completa. Ativá-los exige decisão do Lucas e registro da redução. O antigo plano “somente Claude, retirando Gemini” não foi ativado: o caminho principal desta versão usa Claude Code **com Codex e Google**, preservando o triângulo.

### Instalação no repositório já clonado

Não criar outro projeto ou clonar novamente. Aplicar a configuração na pasta Git que já está aberta no VS Code, conferindo antes a branch e eventuais mudanças locais para preservá-las. Este Markdown é a especificação revisada; a criação dos arquivos no computador do Lucas é a etapa seguinte.

1. **Conferir entradas:** localizar o roteiro, stack, direção de design, identidade oficial, pacote canônico e pack de branding já existente. Copiar os docs para os aliases de `docs/` usados nos contratos, mantendo a origem registrada. Importar o pack sem redesenhá-lo e ligar o ponteiro da raiz ao mestre real.
2. **Instalar a configuração:** criar `CLAUDE.md`, os perfis nativos `.claude/agents/`, os sete perfis externos, as skills e suas cópias portáteis, `.claude/settings.json`, os adaptadores e guardas. Manter `.github/workflows/` e os scripts do portão. Desativar a antiga configuração de agentes Copilot no fluxo ativo para evitar dupla execução. Os exemplos não substituem a implementação dos 11 papéis.
3. **Conferir os executores:** autenticar diretamente nas três ferramentas, validar modelos/esforços e fazer uma chamada curta por papel. Restringir revisores e juízes à leitura; o portão do juiz é disparado pelo adaptador numa cópia isolada. Conferir o consumo do plano, a identidade do candidato e o contexto entregue ao oráculo.
4. **Testar as guardas:** usar fixtures para negar edição direta/indireta, escape do escopo e comandos proibidos nos três executores. Simular saída vazia, soft-denial do agy, erro/timeout e patch com arquivo extra; conferir rejeição sem alterar a cópia do Lucas. Permitir apenas as gerações determinísticas previstas.
5. **Montar o bootstrap:** compilação mínima, gerador de tokens e teste do portão; ligar CI e conferir a proteção da `main`. Proteger a configuração aprovada antes de iniciar as tarefas do produto.
6. **Começar o plano do dia:** tipos → oráculo em vermelho documentado → implementação → portão verde → revisão/julgamento pelas trilhas corretas. Lucas aprova plano, diffs R3 e integração conforme as regras preservadas.

### Conferências operacionais antes da primeira tarefa

- [ ] Claude Code, Codex e agy instalados em versões registradas; logins oficiais das três contas conferidos, sem API como fallback.
- [ ] Modelos e esforços principais/reservas conferidos no catálogo real; nenhuma dependência de alias móvel ou autodeclaração.
- [ ] Pacote canônico no repositório, com SHA-256, conforme stack §3.
- [ ] Docs e pack existentes importados; ponteiro da raiz resolve o mestre real; tokens e assets necessários passam na validação de integridade.
- [ ] Tetos por fornecedor e janelas de renovação registrados; `/usage` conferido no Claude e indicadores equivalentes nas demais ferramentas.
- [ ] Teste de fumaça registra o modelo observado e os bloqueios de ferramenta, sem depender de autodeclaração do agente.
- [ ] Hooks do Claude e políticas Codex/agy testados, incluindo processos filhos, escrita via terminal e erros/timeouts.
- [ ] Skills sincronizadas entre `.claude/skills/` e `.agents/skills/`; ponteiros de instruções e hashes conferidos.
- [ ] Logs de chamadas externas, saída estruturada, relatório válido e baseline do patch conferidos.
- [ ] Proteção da `main` e CI verificadas, incluindo disponibilidade das regras na conta/repositório.
- [ ] As sete skills externas e suas licenças/revisões foram conferidas antes de instalar.

Nome, slogan, paleta, fontes, hierarquia e direção de movimento **não são pendências de decisão**. As conferências acima comprovam acesso e instalação dos insumos já definidos.

## Fontes

**Base preservada:** `pactum_arquitetura-agentica-de-desenvolvimento_final-revisada_v2.md`, derivada do Markdown original anexado. Este documento atualiza o mecanismo de execução, preservando papéis, modelos, verificação, stack e identidade. O quadro Excalidraw e o ZIP de branding não foram reabertos.

**Documentos do projeto, sem alteração de conteúdo nesta migração:**

- `pacto_arquitetura-e-stack_definitiva_v2.md`: stack, regras, pipeline e cronograma.
- `pacto_roteiro-mvp_consolidado_v2.md`: percurso e critérios de construção.
- `pacto_direcao-de-design_e-benchmarks_v1.md`: apresentação e layout; paleta preliminar superada pela identidade oficial.
- `pactum_identidade-de-marca-e-visual_v1.md`: nome, assinaturas, cores, tipografia e hierarquia.
- Pack oficial existente: importar preservando estrutura, tokens e SVGs; não auditado nesta sessão.

**Fontes oficiais consultadas em 30/11/2026 para esta migração:**

| Tema | Fonte |
| --- | --- |
| Claude Code, autenticação e uso de credenciais | [Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance.md) |
| Claude Pro e limites compartilhados | [Use Claude Code with your Pro, Max, or Ultra plan](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan) e [Usage and length limits](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) |
| Acompanhamento Claude | [Manage costs effectively](https://code.claude.com/docs/en/costs.md) |
| Agentes, modelos e comandos Claude | [Subagents](https://code.claude.com/docs/en/sub-agents.md), [Model configuration](https://code.claude.com/docs/en/model-config.md) e [CLI reference](https://code.claude.com/docs/en/cli-reference.md) |
| Instruções, skills e hooks Claude | [Memory](https://code.claude.com/docs/en/memory.md), [Skills](https://code.claude.com/docs/en/skills.md) e [Hooks](https://code.claude.com/docs/en/hooks.md) |
| Integração oficial OpenAI/Claude Code | [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) |
| Codex e autenticação | [CLI](https://developers.openai.com/codex/cli/) e [Authentication](https://developers.openai.com/codex/auth/) |
| Codex, execução e permissões | [Non-interactive mode](https://developers.openai.com/codex/noninteractive/) e [Security](https://developers.openai.com/codex/security/) |
| Skills Codex | [Skills](https://developers.openai.com/codex/skills/) |
| Antigravity headless | [Headless mode](https://antigravity.google/docs/cli/headless.md) |
| Modelos, skills e permissões Google | [Models](https://antigravity.google/docs/models), [Skills](https://antigravity.google/docs/skills) e [Permissions](https://antigravity.google/docs/permissions?tab=cli) |
| Regressão histórica de saída agy | [Issue #76 no repositório oficial](https://github.com/google-antigravity/antigravity-cli/issues/76) — encerrada; conferir a versão local |

As URLs de skills externas e suas licenças permanecem na seção correspondente, conforme a versão anterior. Esta migração não reaudita essas dependências. Documentação e catálogos mudam: registrar versões e o comportamento observado na máquina antes de considerar a integração operacional.
