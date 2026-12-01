# Decisões de integração do bootstrap

Aplicação da precedência por assunto da seção 2 do prompt, sem editar os anexos arquivados.

| Decisão vigente | Origem e motivo |
| --- | --- |
| Nome público Pactum, IDs/chaves pacto preservados | Prompt §2.1; marca posterior, sem migrar o cenário |
| Nomes externos recebidos e camadas internas preservados | Prompt §2.2 e §4; resolução por conjuntos de âncoras |
| Mestre design/branding/README.md | Prompt §2.3; DESIGN.md é especializado, branding/DESIGN.md na v3 era ilustrativo |
| Grafite + Íris | Prompt §2.4 e kit real; supera marfim/verde/ocre de stack §8.1, preservando layout/acessibilidade |
| Horizontal reverse sem slogan no cabeçalho escuro | Prompt §2.5 e LOGOS.md; slogan em texto próprio |
| Fontes WOFF2 do kit, sem Fontsource/CDN | Prompt §2.6; versões Fontsource 5.3.0 registradas como referência, sem instalar/carregar duplicatas |
| SPA estática | Prompt §2.7; sem Next, router, estado externo, banco, autenticação ou endpoint de IA |
| Movimento reduzido desliga animações/transições | Prompt §2.8; regra de consumo mais restritiva preserva o kit |
| Pacote atual validado resolve ausência de insumos da stack §3 | Prompt §2.9; 68/67 arquivos/entradas conferidos, históricos preservados em vez da antiga ordem de removê-los |
| Dados em dados/canonico/, com subárvore dados/ preservada | Prompt §2.10 e §5; refina árvore ilustrativa da stack, sem CSV imaginário |
| Setup sem motor e sem orquestrador Codex permanente | Prompt missão e §9; pedidos de frontend completo nos anexos não ampliam este bootstrap |
| Cinco capítulos derivados de S1–S5 | cenario.json scenes, roteiro §4 e kit DESIGN.md §5 concordam; S0/S6 são apresentação/economia sem evento |
| D01 intacto com tabela de metadados identificada | Os 23 extratos são prosa; requisito de documento com tabela atendido por metadados do manifesto, sem fabricar conteúdo do extrato |
| Fonte CSS incorporada pelo gerador com URL pública adaptada | Import absoluto do CSS público não foi resolvido pelo Tailwind; gerador adapta somente URLs na camada de consumo, mantendo bytes dos assets e kit |
| Proteção bloqueia terminal/delegação ainda não homologados | Prompt §12.12 e §13; sem isolamento preventivo comprovado, não fingir sandbox com diff/worktree |
| **ARQ-01** — somente Claude e Gemini; nenhum papel ou tarefa usa GPT/OpenAI/Codex | Decisão do Lucas em 30/11/2026, porque a cota OpenAI acabou. Substitui a matriz de modelos e o triângulo de provedores da arquitetura v3. Frontend, interface e responsividade ficam com Claude (`interface`, `usabilidade`); domínio, oráculo, plataforma, batedor e julgamento ficam com Gemini via agy. Toda trilha é executor → `revisor-claude` → `juiz-gemini`. `revisor-openai` e `juiz-openai` foram removidos; matriz em ferramentas/agentes/politica.mjs |
| **ARQ-02** — o MVP é conduzido pelo chat do Claude Code no VS Code | Decisão do Lucas em 30/11/2026. A sessão do painel é o orquestrador; o launcher `claude --agent orquestrador` e o roteiro de homologação da CLI ficam como histórico. O portão remove o marcador do painel antes das etapas, para que o C1 rode a partir do chat |
| **ARQ-03** — execução integral dos papéis Gemini e cadeia completa a partir do chat | Decisão delegada pelo Lucas em 30/11/2026. A guarda preventiva do agy (workspace descartável, hooks `PreToolUse`/`PreInvocation`, settings sem terminal/rede/MCP, diff restrito e raiz intacta) substitui a ponte MCP fixa da prova BOOT. A capacidade é emitida pela homologação real BOOT-agy-escrita e vinculada aos hashes da política. Cadeia: implementação → portão → revisor-claude → juiz-gemini → R3 do Lucas |

O mestre preservado contém um link de retorno `../../AGENT.md` que aponta para design/AGENT.md após integração. Não foi alterado por ser espelho. A navegação operacional usa o AGENT.md da raiz e este índice; não foi criado arquivo de instrução extra em design/. Também não se executa verify_package.py na raiz integrada: o manifesto original continua na distribuição.

Node alvo 26 foi preservado em engines/CI; o executado 24.21.0 está fixado em .node-version. Isso é divergência de ambiente pendente, sem recuo de stack aprovado. Reservas/modelos permanecem os originais e não foram trocados com base em catálogos modernos, exceto a remoção dos modelos OpenAI determinada pela ARQ-01. Nas trilhas que eram OpenAI, os novos modelos Gemini são os já usados pelo projeto e observados no catálogo do agy.
