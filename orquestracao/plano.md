# Plano — bootstrap e sequência futura

Bootstrap BOOT-setup: estrutura, fontes/espelhos, importação tipada, marca, shell mínimo, 11 perfis, 11 skills próprias, preparação das sete externas, guardas offline, testes e CI preparados. Resultados finais em relatorios/BOOT-setup.md. Não há aprovação independente nem aceitação do MVP.

Referência da arquitetura v3: até 90 min para a Fase 0; tempo desta execução registrado no relatório, sem reduzir guardas/provedores para caber no teto. Aprovação do plano diário pelo Lucas: pendente. Teto por fornecedor/janela: ainda não definido; sem autorização para uso adicional/API.

Próximos passos, sem executá-los nesta sessão:

1. Resolver Node 26, agy, sandbox/runner e smoke dos hooks/modelos; revisar skills externas fixadas.
2. T-001: conferir e ampliar somente os contratos/tipos de domínio contra os dados reais, após plano aprovado; contrato inicial em tarefas/T-001.md. Não implementar motor nessa tarefa.
3. Oráculo independente recebe somente tipos, expectativas e docs; registra testes novos em vermelho contra o candidato exato, com referência às aceitações reais do roteiro §20.1.
4. Implementação dos módulos → portão verde → revisão → julgamento de terceiro provedor → aprovação R3 do diff → integração pelo Lucas.
5. Replay/interface/usabilidade e depois P1/P2 seguem stack §16, sem assumir a agenda do Lucas. E00/E06/E14 do produto e as 12 aceitações ainda não existem como testes de motor/fluxo completo.

Sem paralelismo de produto neste bootstrap. Eventual paralelismo futuro requer escopos disjuntos e isolamento preventivo comprovado; integração serial verifica baseline.

## Planejamento delegado em 30/11/2026

Lucas solicitou definir cotas/janelas e aprovar o plano futuro. A sequência foi aprovada por delegação, condicionada aos portões do processo; registro em orquestracao/homologacoes/sessionstart-20261130T213831Z/plano-futuro.json e cotas-janelas.json. Hoje21h–21h45: somente quatro casos manuais de homologação em fixtures, tetoClaude5 turnos com parada em4, zero outras CLIs/modelos, zero cobrança adicional. Nenhuma chamada ou lembrete automático. O plano diário de produto e sessões de execução permanecem desativados; aprovação de planejamento não inicia T-001/MVP.

## Atualização de 30/11/2026 — setup aprovado e nova arquitetura

Lucas aprovou o setup (revisão independente e R3; SETUP-R3) e decidiu ARQ-01 (somente Claude e Gemini) e ARQ-02 (MVP conduzido pelo chat do Claude Code no VS Code). A sequência continua a mesma: T-001 (contratos/tipos) → oráculo independente em vermelho → implementação → portão → revisão Claude → julgamento Gemini → R3 → integração pelo Lucas. T-001, oráculo, domínio e plataforma são trilhas Gemini e dependem de homologar a execução de escrita do agy pelo adaptador. Interface e usabilidade são trilhas Claude e podem rodar por subagentes nativos do painel assim que houver contrato autorizado. O plano diário de produto ainda precisa da aprovação do Lucas.

## Atualização ARQ-03 — Gemini integral e cadeia completa

Execução Gemini homologada (BOOT-agy-escrita). Primeiras cadeias: T-001 (dominio Gemini → portão → revisor-claude → juiz-gemini → R3 do Lucas) e T-002 (usabilidade Claude Sonnet → portão → revisor-claude → juiz-gemini). Cada uma roda em branch `tarefa/<id>`; a integração em main é do Lucas. Próximo passo de produto depois do R3 do T-001: oráculo independente em vermelho documentado.

**ARQ-04 (01/12/2026):** todas as trilhas, Claude e Gemini, rodam por `node ferramentas/agentes/executar.mjs`. Interface e usabilidade usam Claude Sonnet e o revisor usa Claude Opus, pelo agy e com cotas Google. A revisão passa a ter contrato próprio `<id>-R`. Só o orquestrador consome a assinatura Claude; subagentes Claude nativos estão negados.

**ARQ-05 (01/12/2026):** três predefinições de cotas (1 `gemini`, 2 `google`, 3 `ambas`), trocadas por `node ferramentas/agentes/predefinicao.mjs --ativar <1|2|3>`. Ativa: 1, com todos os agentes em Gemini pelas cotas Google. Próximos passos de produto: refazer a revisão T-006-R com o modelo da predefinição ativa (novo contrato ou campo `modelo` atualizado); depois, o contrato do T-007 (implementação do replay), que depende de aprovação do Lucas.
