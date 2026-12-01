# Decisões

BOOT-01 — Aplicadas as dez integrações já decididas pelo prompt, registradas em docs/decisoes-integracao-setup.md. Sem renomear chaves ou alterar dados/identidade.

BOOT-02 — Preservar alvo Node 26 e registrar execução real Node 24.21.0; setup:verificar diferencia homologação do runtime dos checks que podem passar no ambiente disponível. Não substituir versões.

BOOT-03 — Sem capacidade preventiva de isolamento provisionada, nenhuma chamada externa de modelo é liberada. Testes simulados validam protocolo e negações, sem declarar agentes online. Terminal de modelos aguarda runner isolado.

BOOT-04 — D01 preservado integralmente; tabela adicional identificada como metadados do manifesto. Não fabricar uma tabela contratual ausente nos extratos recebidos.

BOOT-05 — Skills externas foram obtidas por commit em preparação. A referência apple-design foi resolvida para o SHA completo; nenhum submódulo/ativação antes da revisão humana. O kit não muda por consequência dessas skills.

SETUP-R3 — 30/11/2026. Lucas fez pessoalmente a revisão independente e aprovou o diff R3 do setup commitado (candidato 845b8fb; C1 verde em orquestracao/execucoes/BOOT-completo-d5097a79-241b-460d-a9b2-4e383f828a73.json). Registrado em estado-setup.json. Não aceita as 12 aceitações do MVP.

ARQ-01 — 30/11/2026, decisão do Lucas: a cota OpenAI acabou, então nenhum agente nem tarefa usa GPT/OpenAI/Codex. Somente Claude e Gemini. Frontend, interface e responsividade ficam com Claude (interface e usabilidade com Sonnet 5.5; revisor-claude e orquestrador com Opus 5.5). As demais tarefas ficam com Gemini via agy (dominio, oraculo, plataforma e juiz-gemini com Gemini 4 Neon; batedor com Hydrogen). Trilhas: executor → revisor-claude → juiz-gemini. Removidos revisor-openai e juiz-openai. usabilidade passou de Gemini para Claude; plataforma e dominio passaram para Gemini.

ARQ-02 — 30/11/2026, decisão do Lucas: o MVP é conduzido pelo chat do Claude Code no VS Code, que exerce o papel de orquestrador. A homologação interativa da CLI (roteiro 21h) foi substituída e não é pré-requisito. O pipeline do portão descarta CLAUDE_CODE_ENTRYPOINT para o C1 rodar a partir do chat. A execução real dos papéis Gemini continua bloqueada pelo adaptador até homologar o isolamento de escrita do agy.
