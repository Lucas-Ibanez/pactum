# RF-01 — verificação do layout

03/12/2026 · Origem Codex · candidato local sem commit, na branch `refino/RF-01-layout-jornada`.

Estado: verificação concluída, candidato local aguardando R3. Autorização de implementação: mensagem do Lucas para começar o layout e entregar acesso na porta 5174. O R3 do candidato pronto permanece separado dessa autorização.

## Resultado da implementação

- Cena e fala integral de Laura na coluna esquerda, com retrato e pose de cada passo preservados.
- Título e acontecimento no painel direito; assuntos e fontes compartilham o fluxo rolável. A lista de fontes não forma outra janela pequena rolável.
- Proporção geral 50/50; conta 42/58 para equilibrar a comparação com a fala longa.
- Reinício secundário à esquerda; voltar e avanço à direita, na mesma ordem do DOM e do teclado.
- Pista de rolabilidade em faixa própria do painel, condicionada ao excesso já detectado pelo hook existente; sem texto novo, botão falso, estado de domínio ou evento futuro.

## Identificação do candidato

Base: `6958af526ee87af917579d2ed4b019e018df7105`. Essa base não identifica, sozinha, os arquivos modificados sem commit. O conteúdo exato está identificado pelos hashes em [candidato-RF-01.json](candidato-RF-01.json), antes e depois das correções.

| Arquivo modificado | Mudança |
|---|---|
| `src/telas/Jornada.tsx` | Composição da cena/guia e dossiê; fontes no fluxo comum; indicador de rolabilidade |
| `src/estilos/app.css` | Grade, hierarquia, superfícies, ações, fluxo de leitura e pista visual de rolagem |
| `src/ui/ControlesHistoria.tsx` | Ordem das ações e composição de evento/conta compartilhada, com textos e callbacks existentes |
| `src/ui/EvidenciasPasso.tsx` | Remove rolagem/foco próprios; passa a integrar a região rolável dos assuntos |
| `src/ui/ContaProprietario.tsx` | Somente atributo técnico de rolabilidade, derivado do booleano do hook já usado |
| `e2e/jornada.spec.ts` | Nova geometria; fala/retrato integrais nos 19 passos; estados essenciais em quatro checkpoints; ações e pista de rolagem |
| `e2e/evidencias.spec.ts` | Substitui a janela própria de evidências pelo ancestral comum; confere cada um dos oito documentos acessível sem rolar o documento |

`aceitacao.spec.ts`, `economia.spec.ts` e `bootstrap.spec.ts` permanecem intactos, assim como domínio, replay, hooks sensíveis, gerados, tokens, dados, fontes, ativos, dependências e configurações.

## Execuções reais

| Candidato / verificação | Evidência | Resultado |
|---|---|---|
| Implementação inicial, portão rápido | `BOOT-rapido-b0aa1835-cb93-4c5f-8e6b-3afc203553a5` | Código 0, Vitest 79/79 |
| Implementação inicial, build | `BOOT-build-7ff2b8bf-676a-4aec-aaae-da595bc29d62` | Código 0 |
| Implementação inicial, C1 | `BOOT-completo-54f11dbb-2601-470a-a5ab-6d20c87841e3` | Código 0; Vitest 79/79, e2e 147/147, guardas 52/52 |
| Correção 1, rápido/build | `BOOT-rapido-35a29a34-398a-44ba-8603-e929c13f501e` / `BOOT-build-dc62716a-e64c-4da0-98dc-78fea5833b39` | Código 0; CSS da scrollbar passou, mas não tornou a pista perceptível nas capturas |
| Correção 2 final, rápido/build | `BOOT-rapido-94a53705-4cec-4575-840f-6d931e7e4704` / `BOOT-build-fa0dda2c-2e1e-4763-b31e-239da57fb00f` | Código 0; JS inicial 117.100 bytes gzip |
| Correção 2 final, C1 | `BOOT-completo-bdda6210-5ec6-4771-9a6d-91de8c9b4736` | Código 0; 14 etapas verdes, Vitest 79/79, e2e 147/147, guardas 52/52; JS inicial 117.100 bytes gzip |

Não houve alteração de timeout, retry, dependência ou conferência de aceitação. Os seis avisos de lint conhecidos não impediram o portão. QA conferiu depois da execução que os sete hashes dos arquivos de fonte/e2e correspondem ao candidato final registrado. Nenhuma fonte mudou após o C1 final; somente documentos de fechamento receberam seus resultados.

## Revisão visual e disponibilidade

- Antes da implementação: `.cache/capturas/RF-01-antes/`, três resoluções e dois modos, 114 estados/228 PNG.
- Depois final: `.cache/capturas/RF-01-depois/`, três resoluções e dois modos, 114 estados/228 PNG no build congelado; revisão visual concluída sem alto/médio aberto nas amostras examinadas.
- Diálogos: 18 estados por conjunto em `RF-01-antes-dialogos/` e `RF-01-depois-dialogos/`. As imagens anteriores podem conter carregamento transitório; não foram usadas para declarar igualdade do conteúdo interno. As posteriores aguardam tabela/artigo carregado.
- Correção 1: barra nativa colorida continuou imperceptível no Chromium/Windows. O achado não foi contado como resolvido apenas por haver CSS.
- Correção 2: indicador confirmado visualmente em E00, E14 e conta a 1280, sem sobrepor texto/foco; água e Ficha técnica permanecem inteiras, assim como a tabela comparativa e a fala da conta.
- Baixo herdado de acabamento: espaço branco no quadro do mapa em 1920, sem prejuízo funcional. Nenhuma ampliação de escopo para outra rodada.
- Porta solicitada confirmada em navegador Playwright: `http://127.0.0.1:5174/`, HTTP 200, aplicativo PT-BR, layout e indicador corretos em E00. Captura `.cache/capturas/RF-01-dev/1280-reduzido-E00.png`.

Os e2e incluem axe, teclado, foco, Escape, retorno ao acionador e movimento reduzido. Isso não equivale a uma certificação de acessibilidade, leitura integral com leitor de tela ou teste de compreensão por uma pessoa.

QA apontou ausência de prova específica de Shift+Tab na suíte persistida. O orquestrador complementou após o C1 com Playwright em memória, sem editar fontes/testes, no dev 5174 a 1280×720 e movimento reduzido, código 0: Avançar → Shift+Tab → Voltar → Shift+Tab → Reiniciar; Shift+Tab contido nos diálogos D01, visor E00 e sensibilidades, seguido de Escape e retorno ao acionador em cada um. Esse complemento não é apresentado como cobertura de todos os viewports ou teste manual com leitor de tela.

## Equipe e processo

Subagentes: `construtor_ui` e `guardiao_e2e` (`gpt-6.1-sol`, medium), `revisor_visual` (`gpt-6.1-terra`, high) e `guardiao_qa` (`gpt-6-luna`, high). Identificadores registrados como modelos configurados, sem comprovante `/status` do modelo servido. Sessão principal Codex responsável por integração, documentação e comandos locais.

Duas rodadas de correção usadas, ambas para a pista de rolabilidade. Nenhuma fonte foi alterada durante ou após o C1 final. Os documentos de fechamento apenas incorporam seus resultados. O pipeline grava seus próprios artefatos/logs, sem edição manual desses registros.

O lançador npm consumiu os argumentos extras de porta na primeira tentativa de iniciar o dev; o processo iniciado por esta sessão foi identificado e encerrado, preservando outros servidores. A versão final foi iniciada com o mesmo Node 26.13.1 fixado e argumentos Vite explícitos `--host 127.0.0.1 --port 5174 --strictPort`, sem mudar ferramentas ou configurações.

O metadado automático `produto: nao_implementado` continua preservado nos artefatos de setup. Ele não reabre o P0 aprovado informado pelo Lucas. A validação de agentes legados no pipeline é offline; não houve execução agy ou Claude Code.

## Entrega

Acesso local na porta 5174; fontes sem commit, para R3 do Lucas. Nenhum merge, push, tag ou deploy. Modos, idioma, tema e pontos interativos do campus permanecem nos lotes posteriores.
