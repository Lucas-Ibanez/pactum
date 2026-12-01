# Decisões

BOOT-01 — Aplicadas as dez integrações já decididas pelo prompt, registradas em docs/decisoes-integracao-setup.md. Sem renomear chaves ou alterar dados/identidade.

BOOT-02 — Preservar alvo Node 26 e registrar execução real Node 24.21.0; setup:verificar diferencia homologação do runtime dos checks que podem passar no ambiente disponível. Não substituir versões.

BOOT-03 — Sem capacidade preventiva de isolamento provisionada, nenhuma chamada externa de modelo é liberada. Testes simulados validam protocolo e negações, sem declarar agentes online. Terminal de modelos aguarda runner isolado.

BOOT-04 — D01 preservado integralmente; tabela adicional identificada como metadados do manifesto. Não fabricar uma tabela contratual ausente nos extratos recebidos.

BOOT-05 — Skills externas foram obtidas por commit em preparação. A referência apple-design foi resolvida para o SHA completo; nenhum submódulo/ativação antes da revisão humana. O kit não muda por consequência dessas skills.

SETUP-R3 — 30/11/2026. Lucas fez pessoalmente a revisão independente e aprovou o diff R3 do setup commitado (candidato 845b8fb; C1 verde em orquestracao/execucoes/BOOT-completo-d5097a79-241b-460d-a9b2-4e383f828a73.json). Registrado em estado-setup.json. Não aceita as 12 aceitações do MVP.

ARQ-01 — 30/11/2026, decisão do Lucas: a cota OpenAI acabou, então nenhum agente nem tarefa usa GPT/OpenAI/Codex. Somente Claude e Gemini. Frontend, interface e responsividade ficam com Claude (interface e usabilidade com Sonnet 5.5; revisor-claude e orquestrador com Opus 5.5). As demais tarefas ficam com Gemini via agy (dominio, oraculo, plataforma e juiz-gemini com Gemini 4 Neon; batedor com Hydrogen). Trilhas: executor → revisor-claude → juiz-gemini. Removidos revisor-openai e juiz-openai. usabilidade passou de Gemini para Claude; plataforma e dominio passaram para Gemini.

ARQ-02 — 30/11/2026, decisão do Lucas: o MVP é conduzido pelo chat do Claude Code no VS Code, que exerce o papel de orquestrador. A homologação interativa da CLI (roteiro 21h) foi substituída e não é pré-requisito. O pipeline do portão descarta CLAUDE_CODE_ENTRYPOINT para o C1 rodar a partir do chat. A execução real dos papéis Gemini continua bloqueada pelo adaptador até homologar o isolamento de escrita do agy.

ARQ-03 — 30/11/2026, por delegação expressa do Lucas ("Você tem poder de decisão aqui"): os papéis Gemini passam a executar de verdade pelo adaptador agy. O mecanismo combina workspace descartável com a leitura e a escrita do contrato, agente agy sem terminal, subagentes nem MCP, settings negando comando/rede/MCP, hook PreToolUse que decide antes da execução, hook PreInvocation com lease e limite de invocações, diff restrito aos arquivos exatos e raiz real intacta. A saída é um patch candidato aplicado só por aplicar_candidato.mjs. A capacidade é emitida pela homologação BOOT-agy-escrita, que passou na tentativa 2 com 21/21 checagens (Neon high para escrita; Hydrogen low para leitura). A tentativa 1 foi rejeitada por duas causas: o orquestrador editou a raiz durante a execução, o que a guarda detectou corretamente, e o parser não aceitou o JSON repetido. A capacidade fica vinculada aos hashes da política. Plano diário aprovado por delegação para BOOT-agy-escrita, T-001 (cadeia Gemini) e T-002 (cadeia Claude). Pendências fechadas: fins de linha, caminhos pessoais, portão pelo painel e bloqueio intermitente do Controle de Aplicativo (assembly carregado dos bytes conferidos).

R3-T001 — 30/11/2026: Lucas aprovou pessoalmente o diff exato do T-001 (22ef33e..cea1735, src/dominio/tipos.ts) e autorizou integrar T-001 e T-002. Merges --no-ff c162761 e ca3eaa2; conflitos só em orquestracao/log.jsonl, resolvido por união sem perda de linhas, e em BOOT-completo-ultimo.json, regravado pelo portão pós-merge. Portão na main integrada: código 0.

LIMPEZA-01 — 30/11/2026, pedido do Lucas para manter o repositório limpo. Removidos do versionamento os módulos sem uso depois de ARQ-01/02/03: adaptador e homologação Codex/MXC, prova BOOT agy por ponte MCP, adaptador agy legado, protocolo de vínculo antigo, preparo e roteiro da homologação da CLI 21h, além dos testes desses módulos. Preservados: insumos recebidos e espelhos (o portão confere a integridade deles), evidências e relatórios históricos, docs, guardas da CLI, runner WSL e preparação das skills externas. Localmente foram apagadas as sobras do .cache, mantendo ferramentas/ e npm/; as branches tarefa/T-001 e tarefa/T-002, já integradas, também foram apagadas. Os testes passaram a remover as próprias pastas temporárias.

R3-T004-T005 — 01/12/2026: Lucas aprovou o R3 do oráculo T-004 e do motor T-005 em conjunto (diff exato main..588b062 em src, ferramentas e testes) e autorizou a integração. Merge --no-ff 489acf6, sem conflitos; o código integrado é idêntico ao candidato aprovado. A trilha seguinte (replay + interface) não deve começar sem nova autorização.
