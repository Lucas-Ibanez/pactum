# Direção de refino da jornada (ARQ-07)

Atualização de 03/12/2026: Lucas autorizou a implementação da estrutura avaliada em `proposta-layout.md`, contratada em `lotes/RF-01.md`. Para esse lote, a nova composição (guia à esquerda sob a cena e painel de leitura à direita) substitui a proposta conservadora de posição da guia deste diagnóstico. Os demais lotes abaixo continuam propostas, a reavaliar após RF-01.

Estado: **proposta para aprovação do Lucas**, 03/12/2026. Não é autorização para implementar. Base: `main` em `6958af5`, build `BOOT-build-0ad40f41-30a6-4a81-989f-ad08218e1db1` e capturas em `.cache/capturas/RF-00-diagnostico/`, indexadas em `indice.json`. Foram geradas capturas dos 19 passos nas três larguras, com e sem redução de movimento; os 19 passos foram examinados visualmente a 1280 com movimento, com amostras nas demais larguras e em modo reduzido. Não se trata de auditoria manual exaustiva de todas as imagens ou diálogos.

## 1. Leitura da jornada hoje

A tela combina progresso por capítulo, título, mapa, fala, acontecimento, assuntos, evidências e ações. O esquema mantém uma identidade consistente e a relação entre fato, fonte e condição, mas o mesmo peso dado ao mapa em todas as etapas limita a área disponível para leitura.

| Passo (URL) | Funciona | Atrapalha / verificação necessária |
|---|---|---|
| Início (`/`) | Cenário fictício, acordo, dois assuntos e ação inicial aparecem juntos em 1280. | A introdução é bastante concentrada na coluna direita; mapa e fala disputam atenção (`1280-movimento/01-inicio.png`). |
| E00 (`?v=2.0&evento=E00`) | Data, acontecimento, ficha e evidência identificam o instante. | Em 1280 o cartão mostra apenas o início; evidências também têm recorte interno (`1280-movimento/02-E00.png`). |
| E01 (`?v=2.0&evento=E01`) | Fala, ator e evidência da leitura aparecem. | Os quadros de água ficam cortados (`03-E01.png`). |
| E02 (`?v=2.0&evento=E02`) | Ficha emitida e estado de alerta aparecem. | Detalhes dos quadros ficam cortados (`04-E02.png`). |
| E03 (`?v=2.0&evento=E03`) | A comunicação tem ator e documento identificados. | Detalhes da água ficam cortados (`05-E03.png`). |
| E04 (`?v=2.0&evento=E04`) | Fala e acontecimento identificam a notificação financeira. | O cartão de água ocupa o início da região e o restante exige rolagem (`06-E04.png`). |
| E05 (`?v=2.0&evento=E05`) | Contestação tem ator e documento identificados. | Quadros de água cortados (`07-E05.png`). |
| E06 (`?v=2.0&evento=E06`) | Parecer identificado por ator, data e documento. | Cartão de água cortado junto às evidências (`08-E06.png`). |
| E07 (`?v=2.0&evento=E07`) | Encaminhamento e evidência visíveis. | Cartão de água cortado (`09-E07.png`). |
| E08 (`?v=2.0&evento=E08`) | Estado financeiro e documento ajudam a situar a garantia. | Cartão financeiro truncado (`10-E08.png`). |
| E09 (`?v=2.0&evento=E09`) | Estado separa pedido de recebimento. | Parte inferior do cartão não aparece inicialmente (`11-E09.png`). |
| E10 (`?v=2.0&evento=E10`) | O aceite documental tem estado próprio. | Parte inferior do cartão não aparece inicialmente (`12-E10.png`). |
| E11 (`?v=2.0&evento=E11`) | Fala e evidência identificam o plano. | A primeira parte visível do assunto é financeira; detalhes adicionais ficam na rolagem (`13-E11.png`). |
| E12 (`?v=2.0&evento=E12`) | Ator, data e documento situam o registro. | O cartão fica truncado junto à evidência (`14-E12.png`). |
| E13 (`?v=2.0&evento=E13`) | O selo textual distingue honra de crédito em conciliação. | O bloco financeiro tem pouca área em 1280 (`15-E13.png`). |
| E13B (`?v=2.0&evento=E13B`) | O recebimento confirmado ganha estado e evidência próprios. | Comparar a apresentação com E13 para preservar a diferença entre marcos (`16-E13B.png`). |
| E14 (`?v=2.0&evento=E14`) | A condição de transição é identificada no cartão. | O cartão de continuidade é parcialmente visível em 1280 (`17-E14.png`). |
| A conta (`?v=2.0&tela=conta`) | Hipótese e economia equivalente são explicitadas. | A comparação começa fora da área visível em 1280; em 1440 aparece parcialmente (`1280-movimento/18-conta.png`, `1440-movimento/18-conta.png`). |
| Conclusão (`?v=2.0&tela=conclusao`) | A fala evita transformar o fim do caso em aprovação geral. | Em 1280 a síntese visual começa por água e o restante exige rolagem (`1280-movimento/19-conclusao.png`); conferir acesso aos outros assuntos. |

Os caminhos de captura sem prefixo de largura na tabela correspondem a `1280-movimento/`. Capturas estáticas não comprovam teclado, contraste, ausência de vazamento, comportamento durante animação nem compreensão por pessoas. Diálogos de acordo, documento e sensibilidades não são abertos pelo script: precisam de capturas próprias antes de qualquer lote nessas áreas.

## 2. Princípios do refino

1. **Orientar antes de ornamentar.** Primeiro, etapa atual, acontecimento, resultado delimitado e próxima ação; depois aprofundamento. Fontes: `design/branding/DESIGN.md` e `SCREEN_BLUEPRINTS.md`.
2. **Usar o espaço conforme a tarefa.** O mapa situa o caso, mas não deve competir com dados e evidências em toda etapa. Ajustar proporções e agrupamentos dentro das duas colunas e da ordem visual e DOM existentes, sem exigir que todo conteúdo caiba sem rolagem. A página continua sem rolagem de documento. Fontes: `DESIGN.md`, `e2e/jornada.spec.ts` e capturas E00/conta.
3. **Trazer a clareza editorial da landing para um instrumento de trabalho.** Hierarquia, alinhamentos compartilhados, superfícies discretas e aprofundamento progressivo são referências de `PactumPage/pactum.ai/design/DNA.md`; a aprovação final visual da landing ainda está pendente. O kit de marca e os dados do MVP prevalecem.
4. **Fazer o movimento servir à mudança.** Transições curtas e discretas, usando os tokens existentes e CSS/WAAPI; valores aparecem diretamente, sem interpolação. Redução de movimento mostra o estado final imediatamente. Fontes: `design/branding/MOTION.md` e `$motion-system`.
5. **Manter leitura examinável e acessível.** Estados por texto, ícone e cor semântica; fontes e limitações próximas; foco, teclado, contraste, ordem e acesso às regiões roláveis preservados. O futuro não aparece em texto, atributos ou animação. Fontes: `COMPONENTS.md`, `ACCESSIBILITY.md` e `$vazamento-temporal`.

## 3. Problemas priorizados

Referências de captura abaixo são relativas a `.cache/capturas/RF-00-diagnostico/`. Gravidade é uma avaliação de projeto, não resultado de teste com usuários.

| # | Passo (URL) | Largura / modo | Problema e impacto | Gravidade | Evidência | Proposta | Arquivos prováveis |
|---|---|---|---|---|---|---|---|
| 1 | E00, E01, E02, E05, E08, E14 (`?v=2.0&evento=…`) | 1280; E00 também 1440 | Cartão de assunto aparece em faixa curta, cortando contexto e exigindo descobrir rolagem interna; dificulta conferir o acontecimento. | Alta | `1280-movimento/02-E00.png`, `04-E02.png`, `10-E08.png`, `17-E14.png`; `1440-movimento/02-E00.png` | Redistribuir altura e largura entre narrativa, assunto e evidência, evidenciando continuação; manter todos os dados acessíveis por rolagem interna e, quando aplicável, a linha Ficha técnica inteira sem rolar. | `src/telas/Jornada.tsx`, `src/estilos/app.css`, possivelmente `src/ui/CartoesAssunto.tsx` e `src/ui/EvidenciasPasso.tsx` |
| 2 | Conta (`?v=2.0&tela=conta`) | 1280 e 1440 | O resumo aparece, mas a comparação central fica fora ou cortada na primeira vista; a relação entre valor e premissas demanda busca. | Alta | `1280-movimento/18-conta.png`, `1440-movimento/18-conta.png` | Dar prioridade visual à comparação e suas premissas, com região rolável identificável e números existentes; não exigir tabela integral sem rolar. | `src/ui/ContaProprietario.tsx`, `src/estilos/app.css` |
| 3 | E00 e conta (`?v=2.0&evento=E00`, `?v=2.0&tela=conta`) | 1280, 1440, 1920 | O mapa mantém uma área visual dominante enquanto a leitura fica comprimida; em telas altas há espaço livre no quadro do mapa. | Média | `1280-movimento/18-conta.png`, `1920-movimento/02-E00.png`, `1920-reduzido/18-conta.png` | Estudar proporção mais equilibrada por contexto, sem esconder mapa, destaques ou legenda; testar junto ao item 1. | `src/telas/Jornada.tsx`, `src/cena/Palco.tsx`, `src/estilos/app.css` |
| 4 | E00 e conclusão (`?v=2.0&evento=E00`, `?v=2.0&tela=conclusao`) | 1280; conclusão 1440 | Abrupto fim visível de cartões não comunica claramente que existem outros conteúdos na mesma região. | Média | `1280-movimento/02-E00.png`, `1280-movimento/19-conclusao.png`, `1440-movimento/19-conclusao.png` | Melhorar pistas de continuidade e separação dos blocos com recursos acessíveis; não inserir rótulo novo sem aprovação. | `src/estilos/app.css`, `src/ui/CartoesAssunto.tsx` |
| 5 | E00 (`?v=2.0&evento=E00`) | 1280 e 1440 | A lista de evidências também é truncada e seu início parece visualmente uma lista completa; pode dificultar a descoberta dos demais documentos disponíveis. | Média | `1280-movimento/02-E00.png`, `1440-movimento/02-E00.png` | Clarificar a área rolável e melhorar o ritmo entre título, botão e metadados, mantendo a lista e suas disponibilidades. | `src/ui/EvidenciasPasso.tsx`, `src/estilos/app.css` |
| 6 | Início e eventos (`/`, `?v=2.0&evento=E02`) | 1280 / movimento e reduzido | Progresso, título e caixas sucessivas têm bordas de ênfase parecidas; a informação atual disputa leitura com navegação e mapa. | Baixa | `1280-movimento/01-inicio.png`, `1280-reduzido/04-E02.png` | Refinar apenas hierarquia de progresso, título e acontecimento com espaçamento e peso já existentes no kit; sem mudar rótulos ou revelar etapas futuras. | `src/ui/ProgressoJornada.tsx`, `src/estilos/app.css` |

Não se constatou falha funcional apenas por haver rolagem. A hipótese de menor visibilidade de rolagem deve ser reavaliada com teclado e capturas antes/depois. As telas reduzidas observadas permanecem visíveis, mas capturas estáticas não verificam ausência de movimento durante a transição.

## 4. Lotes propostos

Cada lote depende da aprovação da direção, de ficha com arquivos exatos e das verificações C1, revisão visual e QA da ARQ-07. `src/estilos/app.css` tem um único responsável por rodada; a ordem permite evitar edições paralelas no mesmo arquivo. Não há branch, lote executado nem rótulo aprovado ainda.

| Lote | Objetivo | Itens | Arquivos prováveis | Critério de pronto verificável | E2e / decisão |
|---|---|---|---|---|---|
| RF-01 | Redistribuir o espaço de leitura dos eventos dentro das duas colunas existentes | 1, 3, 4 | `src/telas/Jornada.tsx`, `src/ui/CartoesAssunto.tsx`, `src/cena/Palco.tsx`, `src/estilos/app.css` | Em E00, E02, E08 e E14 a 1280, aumentar a altura útil medida da região de assunto em relação ao antes. O ganho deve permitir ver inicialmente o cabeçalho e os estados completos dos dois blocos de água em E00/E02, e o cabeçalho e estado atual completo do primeiro assunto em E08/E14; ganho nominal de pixels não basta. Preservar título, fala, acontecimento, ficha inteira sem rolar quando aplicável, evidência e controles acessíveis. Não encolher a tipografia para obter espaço. Sem recorte de foco; restante alcançável por teclado e rolagem interna. Comparar 1440/1920. Manter ordem DOM/visual, duas colunas e documento sem rolagem; não exigir todos os dados sem rolar. | `e2e/jornada.spec.ts`, `e2e/aceitacao.spec.ts`; nenhuma aceitação alterada. |
| RF-02 | Hierarquia e orientação de progresso, título e acontecimento | 6 | `src/ui/ProgressoJornada.tsx`, `src/estilos/app.css` | Etapa atual e ação principal identificáveis nas três larguras; textos, foco, navegação e anúncio preservados; capturas antes/depois com e sem movimento. | Conferir `e2e/jornada.spec.ts`; não alterar rótulos. |
| RF-03 | Melhorar lista de evidências e indicação de continuidade | 5 | `src/ui/EvidenciasPasso.tsx`, `src/estilos/app.css` | Evidências disponíveis e metadados alcançáveis por teclado, sem itens futuros; foco não recortado; continuidade perceptível em E00 e ao menos um passo de evidência única nas três larguras. | `e2e/evidencias.spec.ts`, aceitação temporal; sem novo rótulo não aprovado. |
| RF-04 | Hierarquia da conta e legibilidade da comparação | 2, 3 | `src/ui/ContaProprietario.tsx`, `src/estilos/app.css` e, se ficha explicitar, `src/telas/Jornada.tsx` | Hipótese e resumo continuam visíveis; comparação é descoberta e acessível com teclado nas três larguras, unidades e premissas preservadas; capturar também sensibilidades antes de qualquer mudança nelas. | `e2e/economia.spec.ts`, `e2e/evidencias.spec.ts`; não alterar números. |
| RF-05 | Revisar conclusão e acesso às sínteses | 4 | `src/ui/CartoesAssunto.tsx`, `src/estilos/app.css` | Água, aporte, garantia e continuidade permanecem acessíveis em ordem, com indicação de continuação, sem supor conformidade geral; checar 1280/1440/1920. | `e2e/jornada.spec.ts`, `e2e/aceitacao.spec.ts`. |

Os arquivos são estimativas para planejar; cada ficha definirá propriedade exata. Os lotes são sequenciais onde compartilham estilos e podem ser ajustados depois da revisão do candidato anterior. Melhorias do visor e dos diálogos só devem ser planejadas após capturas próprias e evidência do problema.

## 5. Fora do escopo

Fatos, falas, números, documentos, dados, regras, projeção, cronologia, navegação por URL, stack, dependências, identidade e as 12 aceitações permanecem intactos. A landing usa Motion, efeitos e cenas para comunicação editorial: não transportar biblioteca, loops, paralaxe, revelação por rolagem, CSS literal, telas ou dados de marketing para o MVP. Cores, fontes, logos e movimento seguem o kit e tokens existentes. Não mexer em arquivos protegidos, nem implementar antes da aprovação.

## 6. Decisões do Lucas

1. Aprovar ou ajustar esta direção e a ordem dos cinco lotes, começando pela densidade dos eventos em RF-01.
2. Confirmar se a conta pode receber prioridade visual maior que o mapa em sua etapa, preservando o acesso e o contexto do campus.
3. Se for necessário texto novo para indicar rolagem, aprovar o rótulo específico no backlog antes de qualquer alteração; a proposta atual não depende de texto novo.
4. Decidir separadamente se os quatro menores técnicos herdados listados em `estado.md` entram em algum lote; esta direção não os trata como defeitos visuais comprovados.
5. Caso a redistribuição não seja suficiente, qualquer proposta de mudar a ordem visual ou DOM, remover as duas colunas ou permitir rolagem do documento exige decisão explícita antes de alterar os testes que hoje protegem essas características.
