# Arquitetura Claude + Gemini e MVP pelo chat do VS Code

Origem setup. Sessão: chat do Claude Code no VS Code (Claude Opus 5.5), por pedido expresso do Lucas em 30/11/2026 (Brasília). Nenhum outro modelo foi chamado e nenhuma tarefa de produto foi iniciada.

## Decisões aplicadas

- **SETUP-R3.** Lucas fez pessoalmente a revisão independente e aprovou o diff R3 do setup commitado (`845b8fb`; C1 verde em `orquestracao/execucoes/BOOT-completo-d5097a79-241b-460d-a9b2-4e383f828a73.json`). Registro em `orquestracao/estado-setup.json` (`aprovacaoSetup`).
- **ARQ-01.** Somente Claude e Gemini; nenhum papel ou tarefa usa GPT/OpenAI/Codex. Frontend, interface e responsividade ficam com Claude; as demais trilhas ficam com Gemini.
- **ARQ-02.** O MVP é conduzido pelo chat do Claude Code no VS Code, que exerce o papel de orquestrador. O roteiro de homologação da CLI foi substituído.

## Nova matriz

| Papel | Executor | Modelo principal → reservas | Esforço | Mudança |
| --- | --- | --- | --- | --- |
| orquestrador | Claude (painel) | Opus 5.5 → Sonnet 5.5 | high | agora é a sessão do chat do VS Code |
| interface | Claude | Sonnet 5.5 → Opus 5.5 | high | — |
| usabilidade | Claude | Sonnet 5.5 → Opus 5.5 | high | era Gemini |
| revisor-claude | Claude | Opus 5.5 → Sonnet 5.5 | high | revisa todas as trilhas; ganhou marca-pactum e web-design-guidelines |
| dominio | Gemini (agy) | Neon → Carbon → Argon | high | era GPT-6.1 Sol |
| oraculo | Gemini (agy) | Neon → Carbon → Argon | high | — |
| plataforma | Gemini (agy) | Neon → Carbon | high | era Claude Sonnet, esforço medium |
| batedor | Gemini (agy) | Hydrogen → Neon | low | a reserva era Claude Haiku |
| juiz-gemini | Gemini (agy) | Neon → Carbon | high | julga todas as trilhas |
| ~~revisor-openai~~, ~~juiz-openai~~ | — | — | — | removidos |

Todas as trilhas seguem executor → revisor-claude → juiz-gemini. Antes, cada trilha precisava de três provedores distintos. Agora `agentes:verificar` exige: provedores só Anthropic/Google; executor só claude/agy; modelo coerente com o executor; ao menos um verificador de provedor diferente do executor; revisor e juiz sem escrita; trilhas `interface` e `usabilidade` executadas por Claude e as demais por Gemini.

## Alterações de código e configuração

- `ferramentas/agentes/politica.mjs`: nova matriz e trilhas; constantes `provedoresPermitidos`, `executoresPermitidos` e `trilhasClaude`.
- `ferramentas/agentes/configurar.mjs`: papéis nativos derivados da matriz; texto do orquestrador aponta para o painel e para o agy. Perfis regenerados pelo próprio comando (4 em `.claude/agents/`, 5 em `orquestracao/perfis/`, mais `roteamento.json`).
- `ferramentas/agentes/verificar.mjs`: as regras acima substituem a contagem fixa 4+7 e o triângulo de provedores.
- `ferramentas/agentes/executar.mjs`: recusa qualquer executor diferente de agy. O módulo `codex.mjs` fica só como histórico, sem nenhum papel apontando para ele.
- `ferramentas/guardas/politica-hook.mjs` (caminho CLI): delegação nativa derivada da matriz (interface, usabilidade e revisor-claude).
- `ferramentas/setup/verificar_sessoes.mjs`: deixa de exigir `codex login status`.
- `ferramentas/pipeline.mjs`: remove `CLAUDE_CODE_ENTRYPOINT` antes das etapas. Antes, o C1 iniciado pelo chat falhava em 7 testes de guarda da CLI por herdar o marcador do painel.
- Testes: contratos de exemplo trocados de GPT para Gemini; o teste do parser Codex usa um perfil sintético.
- `orquestracao/tarefas/BOOT-diagnostico.json` e `T-001.md` apontam para Gemini 4 Neon.
- Documentação: AGENTS.md, README, `docs/decisoes-integracao-setup.md`, `docs/agentes-e-guardas.md`, `orquestracao/decisoes.md`, `plano.md` e `ROTEIRO-21H.md`.

O anexo `docs/arquitetura-agentica-v3.md` é só leitura e não foi alterado. A precedência fica registrada em `docs/decisoes-integracao-setup.md`.

## Validação

- Baseline de proteção recalculada após a revisão: as 21 alterações são exatamente os arquivos protegidos tocados. Detalhe em [revisao-baseline.json](evidencias/revisao-baseline.json).
- `agentes:verificar`: 9 papéis (4 Claude + 5 Gemini), provedores anthropic/google.
- **C1 completo com código 0, iniciado pelo chat do VS Code** com `CLAUDE_CODE_ENTRYPOINT=claude-vscode` no shell: 14 etapas, 43/43 testes de guarda. Evidência: `orquestracao/execucoes/BOOT-completo-2ec47778-4bb8-4fa3-8774-9ba9e9709749.json`. O campo `commit` aponta para o HEAD `cbc50e0`, porque o candidato era a árvore de trabalho com estas alterações. Ela foi commitada em seguida sem mudança de código; só este relatório e o registro de IA foram acrescentados.

## Limites e pendências

- A execução real dos papéis Gemini continua bloqueada no adaptador (`ISOLAMENTO_NAO_COMPROVADO`). O agy só foi comprovado para leitura no BOOT. T-001, oráculo, domínio e plataforma dependem de homologar a escrita isolada do agy, com chamadas reais autorizadas pelo Lucas.
- As trilhas Claude (interface, usabilidade, revisor-claude) rodam no painel como subagentes nativos. Lá o escopo de escrita é processo e instrução do perfil, não guarda técnica.
- Com dois provedores, a independência entre oráculo e domínio (ambos Gemini 4 Neon) depende do contexto filtrado do oráculo, não da diversidade de modelo.
- Plano diário de produto e contrato de execução do T-001 continuam aguardando autorização do Lucas.
