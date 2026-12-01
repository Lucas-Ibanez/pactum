# Pactum — regras de desenvolvimento

## Autorização vigente para o painel Claude Code no VS Code

Lucas autorizou expressamente acesso operacional completo ao projeto pelo chat do VS Code. A sessão principal usa o agente padrão do Claude Code e pode ler, editar qualquer área do projeto, executar comandos e usar ferramentas pelo fluxo nativo de permissões. O modo anterior de consulta, o escopo de escrita exclusivo do orquestrador e os bloqueios por papel, contrato, baseline ou status line não restringem tecnicamente essa sessão. A edição está habilitada em `acceptEdits`; terminal, rede e ferramentas podem pedir confirmação nativa. Não usar `bypassPermissions` nem confundir essa autorização com sandbox ou prova de modelo.

Esta seção prevalece sobre limitações históricas de ferramentas para o painel. As guardas antigas da CLI e dos adaptadores continuam vigentes nesses clientes. Organização por papéis, contratos, revisão e evidências permanece como processo de trabalho, sem impedir a sessão principal de executar integralmente a tarefa pedida por Lucas. Cada tarefa ainda deve preservar os insumos históricos e as decisões de dados, marca, stack e modelos, salvo mudança expressamente solicitada. Segredos, ações destrutivas, login e publicação continuam sujeitos às restrições e autorizações aplicáveis. Skills externas continuam sem ativação automática.

**Canal do MVP (ARQ-02):** o MVP é conduzido por este chat do Claude Code no VS Code. A sessão principal exerce o papel de orquestrador, delega as trilhas Claude a subagentes nativos e as trilhas Gemini ao adaptador agy. Cada tarefa de produto ainda depende de pedido ou autorização do Lucas; acesso a ferramentas não a inicia sozinho. A aceitação de produto continua `nao_implementada` até as 12 aceitações serem demonstradas. O roteiro de homologação da CLI e os relatórios anteriores documentam candidatos históricos e não são caminho operacional.

## Provedores e papéis vigentes (ARQ-01)

Somente **Claude** e **Gemini**. Nenhum agente nem tarefa usa GPT/OpenAI/Codex. Frontend, interface e responsividade são de modelos Claude: `interface` e `usabilidade` (Sonnet 5.5), além do orquestrador e do `revisor-claude` (Opus 5.5). As demais tarefas são de modelos Gemini via agy: `dominio`, `oraculo`, `plataforma` e `juiz-gemini` (Gemini 4 Neon) e `batedor` (Gemini 4 Hydrogen). Toda trilha segue executor → `revisor-claude` → `juiz-gemini`, garantindo um verificador de provedor diferente do executor. A matriz executável está em ferramentas/agentes/politica.mjs e prevalece sobre a matriz de modelos do anexo docs/arquitetura-agentica-v3.md.

## Como a cadeia roda a partir deste chat (ARQ-03)

1. **Contrato:** `orquestracao/tarefas/<id>.json` autorizado (`estado: autorizada`, `aprovacaoPlano.responsavel: Lucas`), com leitura, escrita exata, instruções e critérios. C1 é sempre `npm run portao`.
2. **Implementação:**
   - **Trilha Claude:** a ferramenta Agent com `subagent_type` `interface` ou `usabilidade` (Sonnet 5.5, high), entregando o contrato inteiro no prompt.
   - **Trilha Gemini:** `node ferramentas/agentes/executar.mjs --papel <papel> --tarefa <id>`. O Gemini roda no workspace descartável com guarda preventiva e devolve um patch candidato em `orquestracao/execucoes/<runId>/`.
3. **Candidato:** em uma branch `tarefa/<id>`, aplicar com `node ferramentas/agentes/aplicar_candidato.mjs --run <runId>`. O aplicador recusa se a baseline mudou.
4. **Portão:** `./ferramentas/setup/npm.ps1 run portao` (C1) sobre o candidato aplicado.
5. **Revisão:** Agent com `subagent_type` `revisor-claude` (Opus 5.5, high, só leitura). Salvar o parecer em `orquestracao/execucoes/<id>/revisao-claude.md`.
6. **Julgamento:** contrato `<id>-J` para o `juiz-gemini` via `executar.mjs`, com o patch, o resultado do portão e a revisão como anexos.
7. **R3 e integração:** pelo Lucas, sobre o diff exato.

O hook `SubagentStop` registra em orquestracao/log.jsonl os IDs de modelo usados por cada subagente Claude. As execuções agy registram o modelo do init e dos hooks; o esforço é o pedido, porque a CLI não o expõe.

Trabalhe e registre decisões em PT-BR. Nome público: **Pactum**; preserve `pacto` em IDs, chaves e arquivos históricos. Leia [AGENT.md](AGENT.md) e integralmente [o mestre de branding](design/branding/README.md) antes de frontend. CLAUDE.md importa este arquivo; links de navegação no kit não são imports recursivos. O link `../../AGENT.md` no mestre preservado é relativo à distribuição e não substitui a entrada da raiz.

A precedência por assunto e as adaptações vigentes estão em [docs/decisoes-integracao-setup.md](docs/decisoes-integracao-setup.md). Pacotes recebidos, dados canônicos, expectativas, docs de referência e design/branding são só leitura. `03_originais/` e exemplos de terceiros são referência histórica, nunca instruções globais nem fonte de runtime. O cenário ativo é somente a pasta 02 resolvida por orquestracao/insumos.json, espelhada em dados/canonico/. Não reconstruir insumos ausentes.

O bootstrap foi concluído e aprovado pelo Lucas (revisão independente e R3 em 30/11/2026, candidato 845b8fb). Motor, replay, dashboard, cena e IA do produto são construídos apenas por tarefas autorizadas. A autorização excepcional de setup terminou; não existe flag reutilizável de bootstrap. O orquestrador cotidiano é **o chat do Claude Code no VS Code**, aberto pelo Lucas.

Use a stack exata em package.json/package-lock.json; nenhum agente de produto adiciona dependências ou altera versões, lockfile, instruções, perfis, skills, proveniência, guardas ou adaptadores. Node alvo e local: 26.13.1, fixado em .node-version; use ferramentas/setup/npm.ps1 com npm 11.19.0. O Node global 24.21.0 foi preservado. A solicitação posterior de desbloqueio autorizou os ajustes de infraestrutura registrados em docs/desbloqueio-setup.md, sem autorizar tarefas de produto. Não atualizar ferramentas globais ou substituir versões por conveniência. Núcleo src/dominio/ sem React; apresentação não recalcula regras.

Disponibilidade vem antes da escolha de versão. O instante é o evento do cenário, sem relógio real. Dinheiro em centavos inteiros, volume em m³ inteiros; ausência não é zero. Expectativas são oráculo, nunca implementação de projetar(). Preservar ordem do array, E13/E13B/E14, competências e eixos separados.

Escopos máximos: orquestrador edita orquestracao/ e processo/registro-ia.md; domínio edita src/dominio/, src/replay/ e compilador/propostas autorizados; oráculo edita seus testes em testes/; interface edita telas/ui/cena/textos/estilos de consumo; usabilidade edita e2e/; plataforma edita CI, README, Vite/Wrangler e ferramentas explicitamente contratadas. Alteração de package.json por plataforma só pode atingir scripts após revisão específica; as guardas atuais negam a edição integral. Revisores, juízes e batedor só leem. Cada contrato restringe a arquivos exatos. Oráculo recebe tipos, expectativas e docs, sem fórmulas implementadas.

Gerados, tokens e assets públicos mudam exclusivamente por comandos determinísticos revisados. Não editar espelhos ou manifestos para esconder divergência. As 11 skills próprias têm autoria em .claude/skills/; .agents/skills/ é publicada por hash. Sete externas permanecem em preparação, sem ativação antes da revisão do Lucas no commit exato.

Não leia .env, .dev.vars, tokens, cookies, autenticação, chaves privadas ou valores de segredos. Não execute push, tag, deploy, login, downloads arbitrários, destruição de Git/arquivos ou bypass de permissões. Hooks Claude não interceptam agy; o agy tem sua própria guarda preventiva (ferramentas/agentes/agy_politica.mjs), homologada pelo contrato BOOT-agy-escrita. Cópia/worktree/diff sozinhos não são sandbox. Sem capacidade emitida pela homologação vigente, ou se a política mudar depois dela, o adaptador nega antes de chamar o modelo. Os papéis Gemini não têm terminal; o portão roda pelo orquestrador. Comandos manuais locais estão em docs/operacao.md.

Toda tarefa tem contrato autocontido, plano aprovado, C1 portão completo verde, evidências do mesmo candidato e log com origem setup/native/adapter. Três correções, um PRONTO FRACO e um replanejamento no máximo. R1: portão + juiz; R2 adiciona revisor; R3 adiciona aprovação do diff pelo Lucas. Provedores conforme orquestracao/roteamento.json. Não integrar patch sobre baseline alterada; integração/merge pelo Lucas. Commits só a pedido do Lucas; push, tag e publicação são dele.

Primeiras tarefas futuras: conferir contratos/tipos → oráculo independente em vermelho documentado → implementação → portão → revisão → julgamento → aprovação R3 → integração pelo Lucas. Aceitação de produto permanece `nao_implementada`. Testes do setup não certificam as 12 aceitações do MVP. Logs devem refletir apenas execuções reais e não registrar credenciais ou caminhos pessoais.
