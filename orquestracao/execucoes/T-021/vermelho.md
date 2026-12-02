# T-021 — vermelho documentado

Candidato: commit f3f1ea2 da branch tarefa/T-021 (parte de tarefa/T-023 em ae23fa6), run T-021-7fe45f23. Portão BOOT-completo-f77aca71-b43a-4674-a123-391658be103e: **código 1**, todos os passos até marca com código 0 (typecheck, lint, Vitest 79/79 verdes) e falha só no passo e2e, em 155 s, sem estouro de tempo: 33 passaram e 57 falharam (19 testes × 3 projetos).

Todas as falhas são em testes que exigem a etapa 7 "A conta", que ainda não existe: os 4 testes novos de e2e/economia.spec.ts, o teste da lista de evidências (etapa 7 com D18) e os testes de jornada.spec.ts que conferem o progresso com oito itens ("navegação de progresso deve conter "A conta"") ou percorrem a jornada até a etapa 7. Nenhuma falha fora desse motivo.

## Testes em vermelho (por teste: projeto e primeira linha do erro)

- economia.spec.ts › etapa 7 (A conta): chegada por Avançar história em E14 e por URL direta, cabeçalho sem Posição, progresso de 8
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- economia.spec.ts › diálogo Sensibilidades do cenário: texto, tabela Dez cenários na ordem com dez rótulos e valores do CSV, duas 
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- economia.spec.ts › controles Ir para a conclusão, Voltar e Reiniciar caso com pushState/popstate no mesmo documento e teclado Arr
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- economia.spec.ts › sem rolagem do documento, axe sem violação séria/crítica na etapa 7 e com diálogo aberto, alvos >= 44 px, movi
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- evidencias.spec.ts › lista Evidências deste passo (ausente nas etapas 1 e 8; ordem canônica de E00 a E14; só D18 na etapa 7) e aber
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › jornada inteira só com o botão primário (Início → E00..E14 → A conta → Conclusão), falas exatas, acontecimento
  - chromium-1280: Error: navegação de progresso deve conter "A conta"
  - chromium-1440: Error: navegação de progresso deve conter "A conta"
  - chromium-1920: Error: navegação de progresso deve conter "A conta"
- jornada.spec.ts › vazamento temporal em todos os passos e após reiniciar: corpo, atributos aria-label/alt/title e região viva nã
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › retrato da analista como img com alt do contrato, sem role redundante, nome e cargo visíveis e sem campo de ch
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › região viva silenciosa no carregamento e anuncia "<título>. <fala>" depois de cada passo (API-JORNADA §Estrutu
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › controles Voltar, Reiniciar caso e itens de progresso já visitados; etapas futuras não são clicáveis (API-JORN
  - chromium-1280: Error: expect(locator).toBeVisible() failed
  - chromium-1440: Error: expect(locator).toBeVisible() failed
  - chromium-1920: Error: expect(locator).toBeVisible() failed
- jornada.spec.ts › teclado ArrowRight, ArrowLeft, Home, exclusão de Alt+ArrowRight e diálogo aberto, e ArrowRight sem efeito na e
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › URL direta (?v=2.0&tela=inicio, ?v=2.0&tela=conclusao, ?v=2.0&evento=E09), recarregar mantendo passo, voltar d
  - chromium-1280: Error: navegação de progresso deve conter "A conta"
  - chromium-1440: Error: navegação de progresso deve conter "A conta"
  - chromium-1920: Error: navegação de progresso deve conter "A conta"
- jornada.spec.ts › palco com legenda Representação esquemática, SVG decorativo sem texto, dígitos nem cor literal, sem pinos inte
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › acessibilidade axe sem violação séria ou crítica e sem rolagem do documento nas oito etapas (API-JORNADA §Prin
  - chromium-1280: Error: navegação de progresso deve conter "A conta"
  - chromium-1440: Error: navegação de progresso deve conter "A conta"
  - chromium-1920: Error: navegação de progresso deve conter "A conta"
- jornada.spec.ts › Complemento v2.2 — retrato da analista nos 19 passos com alt exato, data-pose da tabela, carga completa, srcse
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › Complemento v2.2 — imagem do retrato da analista vem da mesma origem da página e não cria requisição a outra o
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › Complemento v2.2 — parâmetro foco na URL é ignorado sem aviso em ?v=2.0&foco=agua, ?v=2.0&foco=invalido e ?v=2
  - chromium-1280: Error: navegação de progresso deve conter "A conta"
  - chromium-1440: Error: navegação de progresso deve conter "A conta"
  - chromium-1920: Error: navegação de progresso deve conter "A conta"
- jornada.spec.ts › Complemento v2.2 — palco omite o rótulo de destaque UM-01 ou Acordo nas etapas 1, 6, 7 e 8 e exibe nas etapas 
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed
- jornada.spec.ts › Complemento v2.2 — composição com cabeçalho terminando antes do progresso (tolerância de 1 px) e controles da 
  - chromium-1280: Error: expect(locator).toHaveText(expected) failed
  - chromium-1440: Error: expect(locator).toHaveText(expected) failed
  - chromium-1920: Error: expect(locator).toHaveText(expected) failed

## Testes que passam (amostra única por título)

- bootstrap.spec.ts › shell da jornada na etapa 1, identidade local, foco visível e diálogo do D01 por teclado (API-JORNADA §Estrutu
- bootstrap.spec.ts › preferência de movimento reduzido zera transições e animações na jornada (API-JORNADA §Visual e acessibilidade
- evidencias.spec.ts › fechamento por botão e Escape com contenção e retorno de foco, bloqueio de ArrowRight/ArrowLeft/Home com visor
- evidencias.spec.ts › estados do visor em E01 / D07: role="status" durante carregamento lento e role="alert" em falha de rede sem al
- evidencias.spec.ts › vazamento temporal no DOM, atributos (ARIA e data-*), botões, região viva e rede: nenhum documento fora de ava
- evidencias.spec.ts › carregamento sob demanda na rede na amostra E00 (D05), E01 (D07) e E13B (D22): nenhum módulo é requisitado ant
- evidencias.spec.ts › sem rolagem do documento no viewport atual em E00 com os oito documentos alcançáveis na janela ou via rolagem 
- evidencias.spec.ts › acessibilidade do visor e da lista na amostra E00 (D05, D21) e E13 (D16): axe sem violação séria ou crítica co
- jornada.spec.ts › ordem do DOM igual à ordem visual do contrato (cabeçalho → progresso → título → palco → guia → acontecimento →
- jornada.spec.ts › Complemento v2.2 — diálogo do D01 fecha ao sair da etapa 1 pelo histórico e não reabre sozinho ao voltar pelo 
- jornada.spec.ts › Complemento v2.2 — com prefers-reduced-motion, a troca de passo não deixa animação ativa no retrato (API-JORNA
