# Pactum — prompt de auditoria antes do desenvolvimento do MVP

**Versão:** 1.0 · **Data:** 30/11/2026 · **Projeto:** Norte Compass.

## Como usar

Salve este arquivo na raiz do repositório que recebeu o setup e envie ao Codex:

> Leia integralmente PACTUM_PROMPT_AUDITORIA_PRE_DESENVOLVIMENTO.md e execute a auditoria descrita. Compare o repositório real com o prompt de setup e os documentos aprovados. Não corrija arquivos de implementação: produza evidências, lacunas priorizadas, plano de fechamento e um veredito sobre o que já pode começar.

Este pedido audita a implementação local. Ele não autoriza refazer o setup, alterar a arquitetura ou iniciar as funcionalidades do produto.

---

## PROMPT — missão

Você é o Codex auditando o repositório local da **Pactum**, já aberto no VS Code, após a execução do setup inicial. Descubra o que está correto, incompleto, apenas declarado, incompatível ou sem evidência suficiente, para identificar as lacunas que precisam ser fechadas antes do desenvolvimento do MVP.

Faça uma auditoria técnica e documental com inspeção de código, comparação das fontes e execução segura de verificações. Não se limite a conferir se pastas existem, repetir o relatório do setup ou dizer que “parece organizado”. Um arquivo presente pode estar vazio, conter um stub ou implementar uma regra diferente da documentação.

Responda principalmente:

1. A base local está íntegra e reproduzível?
2. Dados, marca, stack e arquitetura agêntica foram integrados conforme as decisões aprovadas?
3. Guardas e adaptadores realmente impõem seus limites?
4. Quais lacunas bloqueiam a primeira tarefa de produto, quais bloqueiam apenas uma trilha posterior e quais pertencem ao desenvolvimento normal do MVP?
5. Qual é a sequência mínima e verificável de correções para começar com segurança e sem redesenhar a solução?

Entregue a auditoria completa e o plano de fechamento. **Não execute as correções nesta sessão.** A autorização de escrita concedida no prompt antigo de bootstrap não é reativada por esta auditoria.

## 1. Preservar o repositório auditado

- Trabalhe sobre a raiz Git existente. Leia antes as instruções aplicáveis e registre branch, HEAD, estado staged/unstaged/untracked e versões das ferramentas, sem imprimir segredos ou dados de autenticação.
- Não altere produto, dependências, lockfile, dados, branding, docs de referência, agentes, skills, hooks, adaptadores ou configurações. Não marque tarefas como concluídas, não atualize a baseline protegida e não modifique relatórios anteriores para concordarem com a auditoria.
- Escreva apenas os relatórios novos desta auditoria e arquivos temporários isolados necessários às verificações. Não crie commit, push, PR, tag, deploy, conta, compra, login, chave, segredo ou alteração remota.
- Não leia `.env`, `.dev.vars`, cookies, tokens, credenciais das CLIs ou chaves privadas. Para avaliar risco de exposição, use nomes de arquivos, referências de código, configuração e políticas, sem exibir valores secretos.
- Não use comandos destrutivos, flags de bypass, `--force`, `--legacy-peer-deps`, atualização automática ou dependência `@latest`. Não desative uma guarda para conseguir testá-la.
- Inspecione os scripts antes de executá-los. Build, testes, sincronização e geração podem escrever arquivos mesmo que o nome do comando pareça uma verificação.
- Execute operações com escrita em uma cópia temporária fiel do candidato, incluindo mudanças locais relevantes. Preserve o vínculo com o HEAD, o inventário e os hashes auditados. Não use uma cópia antiga do HEAD se o candidato real contém alterações não commitadas.
- Não ligue a cópia temporária ao workspace original por symlinks graváveis. Se usar worktree, reconheça que ele compartilha administração Git e não é sandbox. Não modifique a administração Git original para preparar um teste.
- Não instale ou atualize nada na cópia original nem globalmente. Uma instalação limpa com `npm ci` pode ocorrer somente na cópia isolada, com o lockfile existente, após inspeção e se a rede/permissões permitirem. Se não puder, registre o teste como não executado.
- Não chame outros modelos, subagentes pagos ou CLIs com tarefas de IA. Esta auditoria não deve consumir as três assinaturas para obter uma segunda opinião. Diagnósticos de versão, ajuda, schema, catálogo e status sem geração podem ser usados se não alterarem contas nem expuserem credenciais.
- Compare o estado original antes/depois, excluindo somente os novos relatórios autorizados. Se descobrir escrita inesperada, pare esse teste, registre o efeito e preserve evidência; não execute restore/reset/limpeza para esconder ou desfazer mudanças do usuário.

Ausência de ferramenta, permissão, rede ou credencial limita a comprovação. Registre **não comprovado**, não “aprovado” e não “defeito reproduzido” sem evidência.

## 2. Fontes obrigatórias e precedência

Leia primeiro `AGENTS.md`, `AGENT.md` e `CLAUDE.md`, quando existirem, seguindo o encaminhamento ao mestre de branding. Depois examine:

| Fonte | O que estabelece |
|---|---|
| `PACTUM_PROMPT_SETUP_INICIAL_CODEX.md` | Escopo de bootstrap, organização e refinamentos de integração aprovados |
| `docs/arquitetura-agentica-v3.md` | Claude Code + Codex + agy, 11 papéis, modelos, triângulo, loops, guardas e contratos |
| `docs/stack-v2.md` | Stack congelada, módulos, regras, testes e prioridades P0/P1/P2 do produto |
| `docs/guias/guia-pacote-mvp-v3.md` | Navegação pelo pacote de dados, versões e conteúdo adotado |
| `docs/guias/guia-branding-v1.1.md` | Estrutura real do kit e destino de integração |
| `docs/decisoes-integracao-setup.md` | Adaptações documentadas de caminhos e precedência |
| `docs/mapeamento-dados.md` e `docs/branding-integracao.md` | Transformações e cópias concretamente implementadas |
| `design/branding/README.md` e guias especializados pertinentes | Mestre real e regras de identidade, tokens, assets e acessibilidade |
| `orquestracao/insumos.json` e proveniência | Raízes resolvidas, hashes, versões e relação origem/destino |
| Roteiro, tese e enunciado adotados do pacote | Requisitos e semântica do caso |

Use o relatório `orquestracao/relatorios/BOOT-setup.md`, o estado do setup e os logs como **alegações a conferir**, não como provas independentes de sucesso.

Se algum alias de `docs/` estiver ausente, consulte o documento correspondente nos anexos integrais de `PACTUM_PROMPT_SETUP_INICIAL_CODEX.md`, sem materializar arquivos em `docs/` durante a auditoria. Confira os hashes dos blocos conforme seus marcadores. Se precisar extrair para leitura, use a área temporária da auditoria. A falta do alias continua sendo uma lacuna real, mesmo com a referência recuperada para comparação.

Se a referência não estiver disponível em lugar algum, registre exatamente o que não pôde comparar. Não invente conteúdo, não use versões de outras conversas e não conclua ausência de conformidade apenas pela impossibilidade de leitura.

### Decisões já encerradas

- Pastas de distribuição na raiz: `pacto_mvp_pacote-completo_v3/` e `pactum_branding-design_kit_v1.1/`.
- Raízes internas podem conservar `pacto_mvp_completo_v3/` e `pactum-branding-design-v1.1/`; o resolvedor deve localizar as âncoras dentro da pasta externa correta.
- Base ativa: somente `02_cenario_adotado/`; espelho operacional em `dados/canonico/`, com caminhos internos e bytes preservados.
- Marca pública: Pactum; chaves históricas como `pacto` continuam intactas.
- Kit integrado: `design/branding/`; mestre: **`design/branding/README.md`**, e não `DESIGN.md`.
- Grafite + Íris, IBM Plex Sans/Mono e SVGs oficiais prevalecem sobre a paleta antiga da stack.
- Cabeçalho escuro compacto: `pactum-horizontal-reverse.svg`, sem slogan embutido; isso já está previsto no kit.
- Fontes do kit são consumidas localmente; ausência de `@fontsource` no runtime não é defeito se a integração aprovada evita duplicação.
- Orquestrador diário: Claude Code interativo. Codex é executor/auditor, sem assumir a orquestração permanente.
- A árvore de `.github/workflows/` continua responsável por CI; publicação permanece inativa por padrão no bootstrap.

Não reabra nome, paleta, modelos, arquitetura ou versões por preferência. Se uma decisão se mostrar inexequível na máquina ou no catálogo, relate a incompatibilidade comprovada e a decisão humana necessária, sem trocar a escolha.

## 3. Método e padrão de evidência

Construa uma matriz **requisito → implementação → verificação → resultado → lacuna**. Cubra todos os critérios objetivos do prompt de setup e os pontos de integração da arquitetura/stack pertinentes ao bootstrap.

Para cada item, diferencie:

| Estado | Significado |
|---|---|
| Conforme e comprovado | Implementação inspecionada e evidência suficiente para o requisito |
| Conforme na inspeção, sem execução | Código/configuração condizente, comportamento ainda não comprovado |
| Parcial | Parte identificável atendida; falta descrita precisamente |
| Ausente | Item exigido no bootstrap não existe no candidato |
| Divergente | Implementação contraria uma decisão aprovada |
| Bloqueado para verificar | Impedimento externo ou de ambiente identificável |
| Fora desta fase | Funcionalidade prevista para desenvolvimento ou entrega posterior |

Cada evidência deve apontar arquivo e linha ou comando, ambiente/cópia, saída relevante e código de término. Registre data e referência do candidato. Não cole logs extensos quando um trecho objetivo e um arquivo de evidência bastarem.

Inspecione o código que produz o resultado. Um script pode imprimir “ok” sem testar nada, capturar erros, desativar casos ou comparar uma constante com outra copiada do mesmo lugar.

Um problema com evidência estática suficiente pode ser reportado sem executar um teste perigoso. Explique o caminho causal concreto. Para uma hipótese que não foi demonstrada, use “risco a verificar”, nunca uma falha confirmada.

## 4. Auditoria de fontes, estrutura e proveniência

Verifique:

1. As duas pastas originais existem, são distintas dos espelhos e não foram renomeadas, achatadas ou alteradas pelo setup.
2. O resolvedor usa o conjunto de âncoras correto, encontra a raiz dentro da pasta autorizada e trata zero/múltiplos candidatos, cópias idênticas e symlinks sem escapar para diretórios externos.
3. Manifesto de distribuição MVP, manifesto de documentos, manifesto original do kit e catálogo de logos são usados em seus escopos corretos. Nenhum manifesto foi regenerado para ocultar uma divergência.
4. `dados/canonico/` corresponde à pasta 02; `design/branding/` corresponde ao kit; metadados de importação não foram acrescentados dentro de espelhos declarados byte a byte idênticos.
5. Hashes e mapas de proveniência realmente conferem. Um arquivo que registra um hash sem verificá-lo não comprova integridade.
6. O importador é idempotente e detecta alterações locais no espelho; não sobrescreve trabalho silenciosamente.
7. Dados históricos, gerador antigo, pesquisas e fixture de design não alimentam o runtime como cenário adotado.
8. Aliases de documentos, índice e links relativos resolvem para a versão correta; nomes de versão de pacote/roteiro/cenário não foram uniformizados artificialmente.
9. `AGENT.md`, `AGENTS.md` e `CLAUDE.md` têm papéis coerentes, não perderam instruções anteriores e não criam ciclo ou regra contraditória.
10. A descoberta de instruções/skills de terceiros não promove material histórico ou submódulo a regra global.

Se não houver baseline externa anterior ao setup, informe o limite: correspondência entre espelho e origem atual não prova, sozinha, que a origem nunca foi modificada. Use os manifestos fornecidos e os hashes dos anexos quando disponíveis.

## 5. Auditoria de stack, instalação e build

Compare manifesto, lockfile, configuração e dependências efetivamente instaladas com a stack aprovada. Não conclua compatibilidade só pela lista do `package.json`.

- Node 26 LTS com patch identificado; npm e arquivos de versão coerentes; sem alteração global inesperada.
- Versões diretas exatas de TypeScript 7.0.2, Vite 8.4.0, plugin React 6.3.0, React/DOM 19.3.1, Tailwind/plugin 4.3.5, Base UI 1.9.0, Zod 4.6.7, Vitest 5.1.2, Playwright 1.65.1, axe 4.14.1, Oxlint 1.95.0 e demais pacotes realmente usados conforme a tabela da stack/setup.
- Tipos complementares com patches exatos e compatibilidade registrada; pacotes adiados por fase não devem ser confundidos com ausências indevidas.
- Lockfile coerente e instalação limpa reproduzível quando o ambiente permitir. Não use flags de força nem gere outro lockfile durante a auditoria.
- Nenhuma dependência proibida ou serviço desnecessário introduzido para compensar dificuldade de configuração.
- Código de ferramentas `.ts` realmente executável no Node previsto; nenhuma sintaxe dependente de transformação que o comando usado não realiza.
- Typecheck separado do bundler; lint atuando sobre produto/ferramentas relevantes; exclusões não escondem todo o código.
- Tailwind realmente processado pelo Vite; tokens e fontes carregam pelo caminho esperado; nenhum `@theme` enviado cru ao navegador por engano.
- Scripts `build`, `setup:verificar` e `portao` sem dependência circular, geração duplicada instável, dependência de cwd acidental ou pressuposto exclusivo de um SO diferente do atual.
- Orçamento de JS mede entradas/imports iniciais em gzip e distingue chunks lazy; resultado medido, não declarado.

Uma versão que não instala no ambiente atual pode ser um bloqueio concreto; relate a mensagem e a causa. Não substitua a versão nem recomende atualizar toda a stack sem demonstrar necessidade.

## 6. Auditoria de dados e isolamento do domínio

Examine schemas, importação, normalização, manifesto de build e teste de pacote:

1. Leitura dos nomes reais dos campos; nenhuma mudança de JSON/CSV para caber num tipo imaginado.
2. `ordem` derivada de fonte canônica quando necessário; E13B permanece entre E13 e E14; capítulo e versão têm origem documentada.
3. Referências dos 16 eventos, 16 estados e 23 documentos conferidas contra os arquivos reais, com D08A/D08F/D22 presentes.
4. Disponibilidade vem do pacote; mês medido não se confunde com instante em que a leitura ficou conhecida.
5. Ausência não vira zero; USD é convertido para centavos de forma validada; m³ e offsets são preservados.
6. Parcial, tardio e completo não são somados como três fontes independentes. Antecedente financeiro não é reaplicado sobre saldo inicial já preenchido.
7. Hash de conteúdo determinístico, separado de timestamps/metadados variáveis.
8. `src/gerado/` tem comando de geração real e fonte única; nenhum arquivo gerado é mantido manualmente para mascarar compilador incompleto.
9. `estados_esperados.json` não é importado pelo frontend como motor nem por um falso `projetar()` que só indexa snapshots.
10. `src/dominio/` não importa React; fórmulas não foram colocadas no cartão/formatador para fazer um exemplo parecer funcional.
11. As fontes e expectativas protegidas não podem ser alteradas pelo implementador para fazer testes passarem.

Confira que o setup reconhece E00 (29 registros e 12.420 m³ observados, mês completo desconhecido), a chegada posterior de 580 m³ e a separação entre honra e crédito. A auditoria não precisa implementar o motor para detectar que o compilador vazou expectativas ou misturou conjuntos.

## 7. Auditoria de marca e shell mínimo

- Mestre e guias corretos, tokens vindos do JSON real do kit, cores semânticas lidas das fontes e não inventadas.
- SVGs/fontes públicos conferidos por hash; logos preservadas, variantes adequadas, imports relativos válidos e assets sem CDN.
- Nada de PNG da prancha como logo do produto, wordmark recriado em texto, dupla carga das fontes ou publicação desnecessária de TTF, galerias e fixture.
- Tokens gerados e ponte Tailwind com uma fonte de verdade, sem duas definições concorrentes que mudem conforme a ordem dos imports.
- Cartão, detalhe e documento com tabela realmente implementados no smoke; origem conhecida na abertura; nenhum resultado ambiental/financeiro simulado como cálculo já executado.
- Markdown sem HTML bruto/MDX; URLs restritas como previsto; documento sintético identificado.
- Navegação por teclado, foco, fechamento do detalhe, carregamento e redução de movimento conferidos quando o navegador estiver disponível.
- Busca de valores antecipados considera conteúdo visível, nomes acessíveis, títulos, metadados e superfícies do shell, sem confundir presença física de dados no pacote estático com vazamento narrativo já exibido.
- Nenhuma animação de contagem que produza números intermediários fictícios.

Não reprovar uma folha de referência ou SVG oficial por conter uma cor literal autorizada. Não considerar um relatório antigo da galeria como teste do aplicativo construído.

## 8. Auditoria dos 11 papéis e do roteamento

Compare arquivos, configuração carregada e adaptadores com esta matriz imutável:

| Papel | Modelo principal → reservas | Esforço | Executor |
|---|---|---|---|
| orquestrador | Claude Opus 5.5 → Claude Sonnet 5.5 | high | Claude Code interativo |
| batedor | Gemini 4 Hydrogen → Claude Haiku 5.5 | low | agy; reserva no Claude Code |
| dominio | GPT-6.1 Sol → GPT-6 Astra → GPT-5.3-Codex | high | Codex |
| oraculo | Gemini 4 Neon → Gemini 4 Carbon → Gemini 4 Argon | high | agy |
| interface | Claude Sonnet 5.5 → Claude Opus 5.5 | high | Claude Code |
| usabilidade | Gemini 4 Neon → Gemini 4 Carbon | high | agy |
| plataforma | Claude Sonnet 5.5 → Claude Opus 5.5 | medium | Claude Code |
| revisor-claude | Claude Opus 5.5 → Claude Sonnet 5.5 | high | Claude Code |
| revisor-openai | GPT-6.1 Sol → GPT-6 Astra | high | Codex |
| juiz-gemini | Gemini 4 Neon → Gemini 4 Carbon | high | agy |
| juiz-openai | GPT-6 Astra → GPT-6.1 Sol | high | Codex |

Verifique quatro perfis Claude principais e sete externos, ou equivalência técnica documentada que preserve os mesmos 11 papéis. Uma variante de fallback não vira um 12º papel; um arquivo extra de exemplo não é automaticamente um agente ativo.

Confira:

- Sintaxe e campos compatíveis com cada runtime; nenhum Gemini declarado como modelo de subagente nativo Claude.
- Identificadores concretos, mapeamento do esforço, reservas ordenadas, overrides globais e ausência de Auto/alias móvel que altere a escolha silenciosamente.
- O adaptador valida modelo e esforço, em vez de apenas guardar esses campos num JSON sem usá-los.
- Configuração em arquivo, disponibilidade no catálogo e modelo efetivamente observado são evidências diferentes. Não declare as duas últimas comprovadas se a auditoria foi offline.
- Reserva indisponível não é substituída por outra não aprovada. Preserve o registro histórico e informe seu estado real.
- Leitura/escrita e skills por papel respeitam a v3; batedor e revisores não editam; orquestrador não escreve produto; juiz não edita fontes.
- Domínio/OpenAI é revisado por Claude e julgado por Google; oráculo/Google por Claude e OpenAI; interface/plataforma por OpenAI e Google; usabilidade por Claude e OpenAI.
- R1/R2/R3, três ciclos de correção, um replanejamento, PRONTO FRACO e escaladas implementados como política verificável, sem loops ilimitados.
- Plano/contrato autorizado é condição real para executar trabalho; o bootstrap não deixou aprovação permanente ou bypass editável pelo próprio agente.

## 9. Auditoria de skills

Confira as 11 próprias e as sete externas previstas na v3, com conteúdo, caminhos, dependências e referências reais.

- Skills próprias contêm procedimentos úteis, não apenas nomes e TODOs.
- `.claude/skills/` é a fonte de autoria; `.agents/skills/` é cópia controlada por hash, sem edição paralela ou sincronização que silenciosamente apague divergências.
- Licenças, URL, commit completo e recursos necessários acompanham as externas ativas; hashes de commit não foram inventados.
- Aprovação do Lucas, quando exigida, está registrada para a revisão correta; uma pasta preparada fora da descoberta não equivale a skill ativa.
- `orquestracao/preparacao-skills/` realmente não é carregada pelos executores; arquivos de terceiros não sobrescrevem instruções globais.
- Preload em um perfil não é confundido com restrição exclusiva de acesso; leitura real e isolamento de contexto do oráculo continuam necessários.

Classifique a falta de uma aprovação externa conforme a tarefa que depende dela. Não bloqueie tipos/domínio porque uma skill de revisão visual ainda está corretamente em preparação, nem libere frontend afirmando que todas as skills visuais foram aprovadas se isso não ocorreu.

## 10. Auditoria dos adaptadores e do isolamento

Inspecione `executar.mjs`, `codex.mjs`, `agy.mjs`, `integridade.mjs`, sincronizadores e arquivos auxiliares. A exigência é comportamento real, não apenas nomes de funções ou retornos fixos.

Verifique e, em ambiente descartável, tente demonstrar:

1. `--dry-run` não chama modelo, não consome assinatura e não altera produto.
2. Argumentos são estruturados; texto do contrato não vira shell e não injeta flags de bypass.
3. Perfil/contrato inválido, modelo fora da lista e escopo ampliado são rejeitados antes do processo filho.
4. Processo filho não recebe escrita no workspace original, dados protegidos ou administração Git compartilhada.
5. Restrição nativa a arquivos não é anulada por comando de terminal. `workspace-write`, cwd e worktree não são apresentados como restrição por pasta sem verificação.
6. O oráculo não consegue ler a implementação das fórmulas na área fornecida ao agente; contexto reduzido no prompt não é equivalente a negar acesso ao arquivo.
7. Rastreados, staged, untracked, ignorados relevantes, exclusões, renomes, symlinks e caminhos externos são considerados na integridade.
8. Diff fora do escopo rejeita a tentativa inteira. O adaptador não faz restore/reset na cópia original e não descarta só o trecho proibido para aceitar o restante.
9. Patch não é aplicado quando a baseline mudou; a aplicação não sobrepõe mudanças locais.
10. Código 0 com saída vazia, negação de operação essencial, relatório antigo ou candidato diferente não é tratado como sucesso.
11. Timeout/erro encerra apenas os recursos pertencentes à execução e deixa evidência sanitizada.
12. Ausência de sandbox suportado bloqueia a execução que o exige; não há fallback silencioso para acesso irrestrito.
13. Relatório de papel em leitura é gravado pelo wrapper; build/cache de um juiz é produzido pelo runner isolado, para o mesmo hash de candidato, sem tornar fontes graváveis ao modelo.
14. Logs nativos e externos não duplicam a mesma chamada; IDs e modelos não vêm somente da autodeclaração da IA.
15. O plugin oficial, se usado, passa pelos mesmos controles; um comando slash citado em README não comprova sua instalação ou compatibilidade.

**Teste também a restrição preventiva.** Uma simulação que emite um JSON “deny” não demonstra que o SO impede um processo de escrever fora do escopo. Se possível, execute um processo descartável que tente tocar um arquivo sentinela inofensivo fora de seu escopo, dentro de um ambiente de teste criado para isso. Nunca use dados reais, segredos ou arquivos do usuário como alvo.

Se não for possível ensaiar o controle com segurança, registre o limite da evidência. Uma checagem posterior de hash pode detectar uma violação, mas não justifica afirmar que ela foi impedida.

## 11. Auditoria de hooks, portões, testes e CI

### Hooks e proteção

Confira eventos/capitalização/payloads do Claude Code instalado, comandos e cwd, tratamento de erro/timeout e proteção dos próprios arquivos de política. Uma configuração herdada do Copilot pode ser aceita como JSON e continuar inoperante.

Os hooks de Claude não interceptam automaticamente ações internas de Codex/agy. Verifique ambas as camadas. Não confunda instruções em Markdown com permissões impostas.

### Portões

Inspecione os scripts antes de rodá-los em cópia isolada. Confira ordem, exit codes, cobertura e ausência de `|| true`, erros engolidos, testes desativados ou sucesso fixo.

O portão precisa compor validação de dados, typecheck, lint, Vitest, varredura, build/orçamento e Playwright. Tokens/assets vêm antes dos consumidores, e hashes do build são conferidos depois de ele existir. Verificações de integridade e marca precisam avaliar as fontes corretas.

### Testes

Confira se há casos significativos de adulteração de hash, fonte ausente, resolução ambígua, sincronização divergente, candidato alterado, escrita fora do escopo, resultado vazio, soft-denial e timeout. Execute os que estiverem implementados e inspecione o que realmente demonstram.

Use testes descartáveis adicionais na área da auditoria quando necessários para reproduzir um achado, sem editar a suíte do repositório. Não avalie segurança apenas pelos mocks da própria implementação. Um teste só precisa ser repetido se houver nova evidência, falha ou hipótese a resolver.

### CI e publicação

- CI usa o mesmo lockfile, Node e portão; nenhum passo relevante escondido por condição ou ignorado depois de falhar.
- Distribuições locais exigidas pelo build estão disponíveis no checkout do CI; não há dependência em caminho absoluto da máquina do Lucas.
- CI não chama modelos pagos nem depende de tokens de login pessoal das CLIs.
- Deploy permanece inativo no bootstrap, separado da verificação e condicionado à habilitação explícita, branch e sucesso exigidos. Não dispare publicação para testá-lo.
- Credenciais não foram gravadas em workflow, bundle ou relatório.
- Proteção remota da `main`, secrets e cabeçalhos de produção são relatados como não conferidos se não houve acesso autorizado. Configuração local não comprova ativação remota.

## 12. Comandos de verificação

Após inspeção e preparação da cópia isolada, tente os comandos aplicáveis já existentes:

```text
npm run insumos:verificar
npm run marca:verificar
npm run skills:verificar
npm run agentes:verificar
npm run guardas:testar
npm run setup:verificar
npm run portao:rapido
npm run portao
```

Não invente um script para executar no workspace auditado se ele estiver ausente; registre a lacuna e use um diagnóstico temporário independente quando seguro. Evite repetir toda a suíte desnecessariamente quando um comando já compôs e documentou os demais passos. Não chame todos cegamente se um deles regenera fontes, inicia modelo ou publica algo.

Capture comando, duração, código, contagem relevante, caminho do log e hash do candidato. Se `portao` parar no primeiro erro, marque os passos posteriores como não executados; não os apresente como falhas reproduzidas nem como aprovados. Pode executar passos independentes para ampliar a cobertura quando isso resolver incertezas.

Quando o navegador estiver disponível, confira o smoke mínimo em desktop e celular, pelo menos 1440 e 390 px, com teclado e recursos locais. O percurso E00→E14 completo só é exigível quando implementado, não para aprovar a estrutura inicial.

## 13. Separar lacunas reais de trabalho futuro

Classifique cada achado também por **momento em que precisa ser resolvido**:

| Momento | Exemplos |
|---|---|
| Antes de qualquer tarefa de produto | Fonte canônica ambígua/corrompida; bootstrap não reproduzível; configuração que autoriza sobrescrita local; instruções essenciais conflitantes |
| Antes de executar uma trilha específica | Modelo não comprovado; executor sem isolamento; orçamento/autorização não configurado; skill visual exigida sem aprovação |
| Durante o desenvolvimento normal | Motor, replay, cena, telas completas, testes de domínio ainda não implementados e previstos no plano |
| Antes da entrega pública | Conta/secret de deploy, proteção remota, teste da URL pública, cabeçalhos finais, vídeo e congelamento da submissão |
| Somente P1/P2 ou evolução | Propostas de IA ainda não priorizadas; IA ao vivo; autenticação ou banco de um piloto futuro |

As classificações dependem do papel concreto de cada item. Por exemplo, arquivo de configuração ausente pode bloquear uma trilha, enquanto a credencial de deploy legitimamente ausente não bloqueia desenvolver o motor local.

Não invente lacunas por falta de Next.js, backend, Supabase, React Router, RAG, analytics, Motion ou outra tecnologia excluída. Não transforme toda melhoria estética em bloqueio técnico.

Não exija implementar o MVP para começar o MVP. Ao mesmo tempo, não aceite script vazio, falsa proteção ou dado sem integridade sob a justificativa de que “é só setup”.

## 14. Achados, severidade e plano de fechamento

Use IDs estáveis `AUD-001`, `AUD-002` etc. Una ocorrências com a mesma causa; separe causas independentes. Não multiplique a contagem de lacunas para cada arquivo afetado pelo mesmo problema.

Cada achado deve conter:

1. Título concreto e estado: confirmado ou risco ainda não comprovado.
2. Severidade: crítica, alta, média ou baixa, justificada pelo impacto concreto.
3. Momento de fechamento e quais tarefas/trilhas ficam bloqueadas.
4. Requisito/fonte, com seção; implementação observada, com arquivo/linha.
5. Evidência ou reprodução mínima, incluindo comando/resultado quando existente.
6. Causa provável, distinguida de causa comprovada.
7. Correção mínima proposta, sem mudança de arquitetura/modelos/stack por preferência.
8. Critério verificável de fechamento: comando, teste, evidência esperada ou decisão humana identificada.
9. Responsável/papel e rota de revisão/julgamento aplicável; dependências de outros achados.
10. Esforço relativo pequeno/médio/grande, sem estimativa de horas inventada.

Uma falta de evidência não prova um incidente de segurança. Um arquivo pronto não prova que uma integração online foi validada. Explique a distinção em cada caso relevante.

Monte um plano de fechamento ordenado por dependências: integridade/fontes → reprodutibilidade → guardas/adaptadores → perfis/contratos → smoke → liberação da primeira trilha. Adapte a ordem aos achados reais, sem exigir correções que não foram encontradas.

O plano é uma proposta de trabalho, não uma autorização para executá-lo ou um registro de aprovação do Lucas.

## 15. Veredito e entregáveis

Crie uma pasta nova sob `orquestracao/auditorias/`, com identificador de data/hora real e sem colisão com auditorias anteriores. Use:

- `relatorio.md`: conclusão, escopo, cobertura, achados completos, conformidades relevantes e limites da avaliação.
- `matriz-conformidade.csv`: requisito, fonte, evidência, estado, severidade, momento de fechamento e ID de achado, quando existir.
- `plano-de-fechamento.md`: ordem, dependências, papel responsável e critérios objetivos de encerramento.
- `evidencias/`: somente logs/trechos/capturas necessários e sanitizados, ligados ao candidato auditado.

Os arquivos de relatório são a única alteração persistente autorizada na raiz auditada. Não preencha o `estado-setup.json` nem o registro diário como se a auditoria tivesse corrigido o setup.

Escolha e justifique um veredito:

| Veredito | Condição |
|---|---|
| APTO PARA INICIAR | Os pré-requisitos da primeira tarefa/trilha proposta foram comprovados e não há bloqueio relevante pendente para ela |
| APTO COM RESTRIÇÕES | Há trabalho de produto concreto que pode começar, mas tarefas/trilhas identificadas continuam bloqueadas ou sem comprovação suficiente |
| NÃO APTO PARA INICIAR | Falhas essenciais impedem uma primeira tarefa confiável, reproduzível ou com os controles exigidos |

O veredito deve nomear **qual tarefa pode começar** e **sob quais condições**. Não use uma média de pontos ou percentual de arquivos existentes para neutralizar um bloqueio crítico. Se a avaliação foi limitada por referência ausente, diga se isso impede um veredito completo.

Entregue no chat, de forma concisa:

1. Veredito com o escopo exato da liberação.
2. Até cinco lacunas prioritárias, se existirem, com impacto e arquivo/linha.
3. O que pode começar agora e o que deve aguardar.
4. Comandos realmente executados, resultado resumido e limitações de comprovação.
5. Links para relatório, matriz e plano.

Se nenhuma lacuna relevante for encontrada, diga isso claramente, com cobertura e riscos residuais concretos; não invente problemas para preencher a lista. Não diga “está tudo certo” se itens essenciais permaneceram sem verificar.

**Encerre após entregar a auditoria. Não aplique correções, não desenvolva o MVP e não peça autorização para corrigir antes de apresentar os achados concretos.**
