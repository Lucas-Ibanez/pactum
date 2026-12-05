# Refino de frontend — estado (ARQ-07)

Mantido pelo orquestrador Codex ao fim de cada etapa. Datas absolutas (DD/MM/AAAA).

## Fase

- Decisão: ARQ-07, Lucas, 03/12/2026.
- Preparação: orquestrador Claude Opus 5.5 (painel VS Code), 03/12/2026: `.codex/`, 4 skills importadas da landing, seção Codex no AGENTS.md, esta pasta e baseline revisada (`orquestracao/execucoes/ARQ-07/revisao-baseline.json` e `revisao-baseline-2.json`).
- Ponto de partida confirmado: `main` em `6958af5`, com a preparação ARQ-07 em `8941a64` e o ajuste de terminações de linha em `6958af5`. Árvore limpa no início desta sessão.
- P0: demonstrado e aprovado, com deploy e submissão pendentes, conforme o pedido atual do Lucas em 03/12/2026. Registros de candidatos históricos não foram reescritos.
- Etapa atual: **refinamentos integrados na main**, por pedido expresso do Lucas. Merge `5669378`, sem conflitos e com árvore idêntica ao candidato `ec0a6fa`. RF-01/RF-02/RF-03 e RF-06 a RF-12 estão integrados; RF-04/RF-05 permanecem propostas. Registros de validação e limitações históricas continuam válidos, sem nova alegação de C1 verde.

## Preparação RF-00 — 03/12/2026

- [Mapa dos dois repositórios e aplicação de skills/agentes](mapeamento.md).
- [Direção e lotes propostos](direcao.md), ainda sem aprovação para implementar.
- Nova contribuição do Lucas: wireframe avaliado em [proposta de layout](proposta-layout.md); sua estrutura foi autorizada para RF-01. Modos, idiomas, tema e pontos clicáveis continuam separados da primeira implementação de layout.
- MVP: build código 0, `BOOT-build-0ad40f41-30a6-4a81-989f-ad08218e1db1`; JS inicial 116.982 bytes gzip.
- Capturas MVP: `.cache/capturas/RF-00-diagnostico/indice.json`, 114 estados (19 passos × 3 resoluções × 2 modos), 228 PNG. Amostragem visual descrita na direção; diálogos não capturados nesta rodada.
- Landing: `d26420a`, somente leitura. Capturas da prévia preexistente em `.cache/capturas/RF-00-landing-pt-BR/` (40 PNG); build não refeito, sem comprovar equivalência dessa prévia ao HEAD. A landing permanece intocada.
- Perfis e skills já adaptados na ARQ-07 foram conferidos e usados; nenhuma instalação ou mudança de configuração necessária.
- Equipe chamada: `analista_ux` para a direção, `revisor_visual` para a referência da landing e `guardiao_qa` para o escopo e C1. Modelos configurados nos perfis; sem comprovante `/status` do modelo servido.
- **C1 verde, código 0:** `BOOT-completo-61c99635-90d6-406f-bf79-a48ee158dee6`, no candidato-fonte `6958af5`; Vitest 79/79, e2e 144/144 e guardas 52/52. Nenhuma fonte foi alterada antes ou depois dessa execução; os documentos de fechamento incorporam seus resultados.
- [Verificação RF-00 e limites da evidência](verificacao-RF-00.md). Sem falha de preparação aberta. Os problemas visuais da direção são o backlog proposto, não defeitos corrigidos nesta sessão.
- O JSON automático C1 ainda informa `produto: nao_implementado`; é uma divergência de metadado em relação ao P0 aprovado informado pelo Lucas. Registro preservado; o portão não foi tratado como uma nova decisão de aceitação de produto.

## Decisões do Lucas nesta fase

| Data | ID | Decisão |
|---|---|---|
| 03/12/2026 | ARQ-07 | Refino de UX/UI conduzido só pelo Codex, com subagentes e modelos próprios; sem agy e sem Claude Code. |
| 03/12/2026 | RF-01 plano | Implementar o layout proposto, com entrega local na porta 5174; cena e Laura à esquerda, leitura à direita e ações na base. |
| 03/12/2026 | RF-02 plano | Refinar a esquerda em palco único, mover ações para a direita, ampliar/detalhar/colorir a cena, câmera por passo e Laura sobreposta compacta com posição adaptável; ligar exploração aos dados disponíveis na direita. |
| 04/12/2026 | RF-02 fechamento | Retomar e finalizar pelo Codex preservando as partes já executadas pelo Codex e pelo Claude, conforme o mesmo pedido de refino da esquerda. |
| 04/12/2026 | RF-03 plano | Ampliar a presença da Laura e melhorar o balão pela referência enviada; tornar evidente o vínculo entre campus e informações à direita. |

## RF-01 — candidato entregue em 03/12/2026

- Link local ativo: `http://127.0.0.1:5174/`, confirmado em navegador com a nova composição e HTTP 200.
- C1 final: `BOOT-completo-bdda6210-5ec6-4771-9a6d-91de8c9b4736`, 14 etapas código 0; Vitest 79/79, e2e 147/147 e guardas 52/52; JS inicial 117.100 bytes gzip.
- [Relatório e limites](verificacao-RF-01.md); [hashes do candidato sem commit](candidato-RF-01.json). Cinco fontes e dois e2e alterados; textos, aceitações, domínio/replay, dados, tokens, oráculo, configurações e dependências intactos.
- Antes/depois: 114 estados/228 PNG por conjunto, três resoluções e dois modos; diálogos posteriores com conteúdo carregado. Baseline dos diálogos pode conter carga transitória e não prova comparação de conteúdo interno.
- Duas correções usadas para pista de rolabilidade. A barra nativa estilizada permaneceu oculta; o indicador condicionado ao excesso ficou visível sem cobrir conteúdo. Nenhuma rodada adicional aberta.
- Complemento de teclado após C1: Shift+Tab nas ações e nos três tipos de diálogo, Escape e retorno de foco passaram em 1280×720/reduzido, por Playwright em memória, sem alterar fontes ou testes.
- Pendente baixo: espaço branco no quadro do campus em 1920, sem prejuízo funcional. Modos, idioma, tema e pontos interativos do campus continuam separados desta entrega.
- Sem commit, merge, push, tag ou deploy; R3 do Lucas pendente.

## Histórico dos candidatos e propostas de backlog

RF-02 entregue em 04/12/2026: [relatório](verificacao-RF-02.md), [snapshot cumulativo do candidato](candidato-RF-02.json), C1 `BOOT-completo-7de57689-7bf9-412e-b0c9-0cab42f14820`, código 0 (79/156/52). Link ativo: `http://127.0.0.1:5174/`. Ações à direita, palco único mais elaborado, câmera/efeitos por passo, Laura compacta sobreposta e exploração nos dois sentidos. Quatorze hashes de fontes/e2e conferidos após o portão. Aceitações, domínio, dados, textos, tokens, dependências e configurações intactos. O corpo de 13 px da fala longa permanece íntegro, ponto para avaliação humana. Sem commit/merge/deploy; R3 pendente.

| Lote | Objetivo | Itens da direção | Arquivos | Estado | Branch | Portão (C1) | R3 |
|---|---|---|---|---|---|---|---|
| RF-01 | Layout da jornada e painel de leitura | 1–6 replanejados; proposta de layout | Exatos em `lotes/RF-01.md` | aguardando R3 | `refino/RF-01-layout-jornada` | `bdda6210`, verde | pendente |
| RF-02 | Palco ilustrado e Laura sobreposta | Pedido atual do Lucas; replaneja a antiga proposta RF-02 | Exatos em `lotes/RF-02.md` | aguardando R3 | `refino/RF-02-palco-campus` | `7de57689`, verde | pendente |
| RF-03 | Laura e vínculo entre campus e leitura | Pedido atual do Lucas; replaneja a antiga proposta RF-03 | Cinco arquivos em `lotes/RF-03.md` | aguardando R3 | `refino/RF-03-laura-conexao` | `98213c8d`, verde | pendente |
| RF-04 | Conta e comparação | 2, 3 | Definir exatos na ficha | proposto | — | — | — |
| RF-05 | Conclusão e sínteses | 4 | Definir exatos na ficha | proposto | — | — | — |

Após aprovação: planejado → em execução → em verificação → aguardando R3 → integrado (ou abandonado, com motivo). RF-01/RF-02 servem de baseline local sem commit ou merge intermediário. A antiga proposta RF-03 para evidências ficou sem ID e deve ser replanejada; RF-04/RF-05 continuam propostas. Não há aprovação R3 ou integração Git implícita.

## Menores herdados (técnicos; o Lucas decide se entram em algum lote)

Registrados como "para decisão futura" no R3-ACABAMENTO-01 (`orquestracao/decisoes.md`):

1. Tabela Markdown do visor sem e2e efetivo (nenhum documento tem tabela).
2. A conferência do ícone oculto do selo sobe até o contêiner do selo.
3. `useRegiaoRolavel` pressupõe que a montagem condicional mude a dependência.
4. A tabela do `DocumentoMarkdown` é recriada se os rótulos mudarem.

## Estado após integração

- Integração local autorizada pelo Lucas e concluída na main. As seções anteriores preservam a evolução dos candidatos e não representam branches pendentes.
- RF-04/RF-05 continuam propostas; deploy e submissão permanecem fora desta integração.
- Limites de validação: RF-06 teve timeouts no C1; a partir dos pedidos posteriores, Lucas dispensou suítes de design/e2e. Foram preservadas as verificações documentais, typecheck e conferências locais realmente executadas. Não houve reexecução de suítes nesta integração.

## RF-06 — 04/12/2026

Interface implementada na branch `refino/RF-06-idioma-progresso`: destaque suave dos cartões, progresso conectado com animação finita, EN padrão e seletor EN/PT-BR conforme landing. Commit autorizado por Lucas. **Validação completa pendente:** C1 `3c8cd4e3` código 1, timeout global e2e 600 s; 79 Vitest verdes, 152 e2e positivos antes da interrupção, três timeouts. Ver ficha `lotes/RF-06.md` e snapshot `candidato-RF-06.json`. As 12 aceitações mantêm conferências. O estado histórico acima descreve lotes anteriores e não certifica este candidato. Link 5174 HTTP 200.

## RF-07 — 04/12/2026

23 documentos sintéticos revisados em PT e traduzidos integralmente em EN. Visor, títulos, emissores e Ler o acordo sincronizados com idioma. Conferência documental em `RF-07/conferencia.json` (46 edições, carregamento e renderização integrais, números/datas/IDs); revisão textual independente sem omissão material. Escopo e limites em `lotes/RF-07.md`. Design/e2e/C1 dispensados expressamente pelo Lucas; sem alegação de portão verde. Commit autorizado na branch `codex/RF-07-documentos-bilingues`.

## RF-08 — 04/12/2026

Cabeçalho claro inspirado na landing, com logo oficial colorida, contexto central e idioma à direita. Conferência local EN/PT em 1280×720, sem corte horizontal. Suítes dispensadas pelo Lucas; commit autorizado. Ver `lotes/RF-08.md`.

RF-08, ajuste posterior: Lucas pediu o fundo roxo anterior com o novo formato. Tema escuro roxo grafite restaurado e logo reversa oficial aplicada. Conferência local do cabeçalho concluída, sem suítes.

## RF-09 — preferências de aparência

Implementado claro/escuro com light padrão a cada abertura. Tema e idioma expostos no início e recolhidos em menu de três barras durante o caso. Popover não desloca instante de Nova York. Conferência local de alternância, reload e Escape/foco concluída, sem suítes. Ver `lotes/RF-09.md`.

## RF-10 — retorno ao mapa

Botão Visão geral/Overview disponível após seleção explícita de assunto, restaurando o enquadramento padrão da etapa sem mudar URL/dados. Conferência local por clique e Enter passou; sem suítes. Ver `lotes/RF-10.md`.

## RF-11 — guiado e livre

Guiado padrão preservado; livre libera marcos e acontecimentos por seletor e mantém a projeção/evidências do instante escolhido. Retorno ao guiado retoma cursor salvo sem desbloquear seu progresso por saltos livres. Cabeçalho claro/logo color no escuro, roxo/reverse no claro. Typecheck verde e conferência local concluída; sem suítes. Ver `lotes/RF-11.md`.

## RF-12 — boas-vindas

Entrada modal com Laura, breve saudação de preparação e preferências EN/PT, claro/escuro e guiado/livre. Guiado selecionado e recomendado para primeira visita. Começar revela a abertura existente preservando escolhas; fundo desfocado/inativo. Conferência local e typecheck concluídos, sem suítes. Ver `lotes/RF-12.md`.
