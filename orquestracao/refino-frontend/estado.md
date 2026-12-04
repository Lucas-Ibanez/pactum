# Refino de frontend — estado (ARQ-07)

Mantido pelo orquestrador Codex ao fim de cada etapa. Datas absolutas (DD/MM/AAAA).

## Fase

- Decisão: ARQ-07, Lucas, 03/12/2026.
- Preparação: orquestrador Claude Opus 5.5 (painel VS Code), 03/12/2026: `.codex/`, 4 skills importadas da landing, seção Codex no AGENTS.md, esta pasta e baseline revisada (`orquestracao/execucoes/ARQ-07/revisao-baseline.json` e `revisao-baseline-2.json`).
- Ponto de partida: `main` em 2a66884 mais o commit da preparação ARQ-07 (feito pelo Lucas).
- Etapa atual: **0 — diagnóstico**. Nenhum lote aberto; nenhum código alterado pelo Codex.

## Decisões do Lucas nesta fase

| Data | ID | Decisão |
|---|---|---|
| 03/12/2026 | ARQ-07 | Refino de UX/UI conduzido só pelo Codex, com subagentes e modelos próprios; sem agy e sem Claude Code. |

## Backlog (preencher depois da direção aprovada)

| Lote | Objetivo | Itens da direção | Arquivos | Estado | Branch | Portão (C1) | R3 |
|---|---|---|---|---|---|---|---|

Estados: planejado → em execução → em verificação → aguardando R3 → integrado (ou abandonado, com motivo).

## Menores herdados (técnicos; o Lucas decide se entram em algum lote)

Registrados como "para decisão futura" no R3-ACABAMENTO-01 (`orquestracao/decisoes.md`):

1. Tabela Markdown do visor sem e2e efetivo (nenhum documento tem tabela).
2. A conferência do ícone oculto do selo sobe até o contêiner do selo.
3. `useRegiaoRolavel` pressupõe que a montagem condicional mude a dependência.
4. A tabela do `DocumentoMarkdown` é recriada se os rótulos mudarem.

## Pendências para o Lucas

- Aprovar a direção e os lotes depois da etapa 0.
