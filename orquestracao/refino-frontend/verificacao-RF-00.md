# RF-00 — verificação da preparação

03/12/2026 · Origem Codex. Relatório consolidado pelo orquestrador a partir da execução real do `guardiao_qa` e da conferência dos artefatos. Modelo do QA configurado: `gpt-6-luna`, high; sem comprovante `/status` do modelo servido.

**Resultado: preparação concluída; direção proposta aguardando Lucas.** Nenhuma implementação de interface foi executada.

## Evidência executada

Comando: `./ferramentas/setup/npm.ps1 run portao`.

Arquivo: `orquestracao/execucoes/BOOT-completo-61c99635-90d6-406f-bf79-a48ee158dee6.json`.

- Código 0, primeira execução completa desta sessão, duração 168.434 ms.
- Candidato-fonte: `6958af526ee87af917579d2ed4b019e018df7105`.
- Node 26.13.1 / npm 11.19.0; execução com Windows Job Object.
- Vitest 79/79, e2e 144/144, guardas 52/52.
- Integridade, skills, agentes offline, tokens, dados, tipos, lint, varredura, build, orçamento e marca: código 0.
- JS inicial: 116.982 bytes gzip.
- Avisos de lint preexistentes permaneceram: um em teste Node e cinco em e2e; nenhum bloqueou o portão e nenhum arquivo foi alterado para ocultá-los.

As fontes do aplicativo, testes, configurações e dependências permaneceram iguais ao candidato-fonte durante e depois da execução. As últimas mudanças nos documentos apenas registram o resultado e encerram a preparação; não constituem outro candidato de interface.

## Conferências e limites

| Conferência | Resultado | Evidência / limite |
|---|---|---|
| Escopo manual | OK | Apenas documentos em `orquestracao/refino-frontend/` e registro em `processo/registro-ia.md`; diff de fontes, e2e, dependências e configurações vazio |
| Escritas automáticas | Esperadas | Build/C1 gravaram seus JSON, ponteiros `*-ultimo.json` e duas linhas de execução em `orquestracao/log.jsonl`; nenhum deles foi reescrito manualmente |
| Landing | OK, somente leitura | `main` em `d26420a` permaneceu limpa; capturas gravadas apenas no cache do MVP |
| Captura MVP | Completa | `indice.json` contém 114 registros, 19 por combinação de largura/modo; 228 PNG em `.cache/capturas/RF-00-diagnostico/` |
| Revisão visual | Diagnóstico realizado | Analista examinou os 19 passos em 1280 e amostras em outras larguras/modos; seis problemas e cinco lotes propostos em `direcao.md` |
| Referência da landing | Documentada com limite | 40 PNG da prévia preexistente; sem rebuild, não se comprova correspondência ao HEAD. Quatro seções desktop reduzido inspecionadas pelo revisor |
| Aceitações, tempo e dados | OK na regressão automatizada | `aceitacao.spec.ts` inalterado; C1 cobre as 12 aceitações e busca de vazamento. Nenhum motor, dado, gerado ou fato alterado |
| Teclado, foco, axe e movimento reduzido | OK nos testes executados | Cobertura e2e nas três resoluções; não equivale a teste manual completo, avaliação com leitor de tela ou certificação WCAG |
| Contrato visual de RF-01 | Coerente como proposta | Duas colunas, ordem DOM/visual, documento sem rolagem, Ficha técnica inteira e acesso ao restante preservados. Ganho de altura precisa expor estados completos, sem diminuir fonte; ganho nominal de pixels não basta |
| Visor, acordo e sensibilidades | Captura específica pendente do respectivo lote | Capturador automático da jornada não abre diálogos. Nenhum problema visual deles foi declarado comprovado nesta preparação |
| Modelo efetivamente servido | Não comprovado | Perfis foram lidos e papéis nativos acionados; identificadores de runtime não foram inventados a partir da configuração |

## Divergências preservadas

O JSON do C1 ainda traz `produto: nao_implementado`, enquanto Lucas informou nesta sessão que o P0 e as 12 aceitações foram demonstrados e aprovados. A instrução atual é a referência do escopo desta fase. Não foi alterado o pipeline, o campo automático ou o histórico para corrigir essa diferença; C1 é regressão técnica, não uma nova aprovação do produto.

O passo de agentes do pipeline verifica offline os perfis históricos de Claude/Gemini. Isso não significa que esses provedores tenham sido executados na RF-00. O trabalho desta sessão usou os papéis Codex da ARQ-07; não houve chamada a agy ou Claude Code.

## Encaminhamento

Lucas revisa [a direção](direcao.md) e autoriza ou ajusta RF-01. Depois, definir ficha com arquivos exatos e branch a partir da `main` atualizada e limpa. Não houve commit, merge, push ou deploy. Os seis problemas visuais permanecem como propostas de trabalho; não foram contados como correções entregues.
