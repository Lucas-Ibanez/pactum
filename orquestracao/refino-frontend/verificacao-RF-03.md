# RF-03 — verificação do balão de Laura e dos vínculos

04/12/2026 · branch `refino/RF-03-laura-conexao` · candidato sem commit.

## Resultado

Retrato ampliado para 112 px (96 px em 1280×720), com identidade à esquerda, separador curvo e fala à direita em 14/20 px. As 19 falas e poses permanecem canônicas. Falas extensas usam rolagem interna curta, com indicador visível, Tab/End/Home e retorno ao topo ao mudar de passo. A guia continua sobre o cartão único da cena e acompanha o enquadramento.

Uma faixa nomeia somente os assuntos disponíveis no passo. Ponteiro e foco em cada lado realçam o objeto do campus e o cartão correspondente; clique, Enter ou Espaço aproximam a câmera, mostram um marcador no ponto do assunto e focam o título na direita. O marcador só aparece após seleção explícita, evitando duplicar o pino padrão. O pino Acordo foi afastado da faixa em E09/E13/E13B. A seleção mantém o destaque ao sair do hover e é descartada ao mudar de visita. E13 preserva a honra no banco e crédito em conciliação; E13B só então confirma o crédito.

## Evidências

- **C1 final:** `orquestracao/execucoes/BOOT-completo-98213c8d-d1d8-4635-8bf0-42e9c0a902fe.json`, código 0, 14 passos verdes, 79/79 Vitest, 162/162 e2e, 52/52 guardas; duração 597.693 ms. As 12 aceitações rodaram sem alteração de `e2e/aceitacao.spec.ts`.
- **Direcionados:** 9/9 testes RF-03 em 1280/1440/1920, incluindo leitura longa, retrato/pose nos 19 passos, foco/ponteiro/clique/teclado, URL e valores preservados, redução de movimento e alvos.
- **Visual:** baseline RF-02 em `.cache/capturas/RF-02-final/`; 36 capturas depois em `.cache/capturas/RF-03-depois/` e seis complementares do último ajuste em `.cache/capturas/RF-03-final/`. Amostras E00, E13, E14 e conta, três larguras e dois modos, sem oclusão ou falha média/alta aberta. As capturas são amostra, não 228 imagens refeitas após o último ajuste.
- **Snapshot:** [candidato-RF-03.json](candidato-RF-03.json), 14 hashes cumulativos conferidos depois de C1; cinco arquivos diferem do snapshot RF-02: `e2e/jornada.spec.ts`, `src/cena/Palco.tsx`, `src/estilos/app.css`, `src/telas/Jornada.tsx`, `src/ui/GuiaAnalista.tsx`. Nenhum arquivo do domínio, replay, dados, textos canônicos, tokens, assets, dependências ou testes do oráculo foi editado neste lote. `git diff --check` limpo.
- **Local:** `http://127.0.0.1:5174/`, HTTP 200 após C1.

## Execução e limites

Os agentes de construção e e2e entregaram as partes atribuídas; o orquestrador integrou as correções e executou C1. O revisor visual detectou a pista fraca da fala da conta e o marcador redundante/coberto; essas questões foram corrigidas. O revisor visual e o guardião QA não concluíram parecer final por limite de uso dos agentes; o orquestrador fez a conferência visual e de escopo sobre o candidato final. Os modelos dos perfis são configurados, sem telemetria do modelo servido ou consumo financeiro nesta sessão.

O Graphify foi consultado por executável absoluto (`~/.graphify/venv/Scripts/graphify.exe`) para conferir a relação entre GuiaAnalista, Palco, Jornada e CartoesAssunto e atualizado com `graphify update .` após as edições. O comando curto não entrou no `PATH` deste terminal. Não há medição comparativa de tokens deste lote; a consulta final não sustenta atribuir economia numérica.

As alterações GRAPHIFY-01 em `AGENTS.md`, `.gitignore`, baseline e configuração do Codex ocorreram em paralelo e não fazem parte do delta RF-03. O C1 passou com o estado compartilhado encontrado. Sem commit, merge, push, tag ou deploy. R3 do Lucas pendente; o metadado automático `produto: nao_implementado` continua histórico e não altera o P0 informado como aprovado.
