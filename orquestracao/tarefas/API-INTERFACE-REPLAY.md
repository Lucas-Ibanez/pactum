# Contrato de UI do replay v1 — entre usabilidade (T-009) e interface (T-008)

Decisão do orquestrador em 01/12/2026, aprovada pelo Lucas junto com o T-008 e o T-009. Os e2e de usabilidade são escritos só a partir deste contrato, das expectativas e dos docs, sem ver a implementação. A interface o cumpre sem ler os e2e. Mudar este contrato exige atualizar as duas tarefas.

Fontes: design/branding/README.md (mestre), DESIGN.md §5–§7, SCREEN_BLUEPRINTS.md (Estrutura comum, Visão geral, Responsividade), CONTENT.md, COMPONENTS.md, ACCESSIBILITY.md e MOTION.md; docs/stack-v2.md §5.2, §6.3, §8.1–8.4, §8.6 e §13; docs/roteiro-v2.md §7 (tabela de cronologia) e §20.1; [API do replay v1](API-REPLAY.md) e [API do motor v1.1](API-MOTOR.md).

## Escopo desta versão

Só a **Visão geral** com o replay: cabeçalho, posição no cenário, controles da história, faixa de capítulos, acontecimento atual, quatro cartões de assunto e o acesso já existente ao extrato D01. Ficam para tarefas posteriores: Acordo, Evidências, Histórico e Custos como telas, `DetalheAssunto`, visor de documentos além do D01, cena isométrica e o diff "o que mudou neste evento".

## Regras de dados

- O estado do caso vem só de `projecaoDoCursor(estado)` (`src/replay/navegacao.ts`). Componentes não calculam regra; podem somar dias e calcular o percentual recebido para exibir, como formatação.
- Metadados do evento atual vêm de `pacote.eventos` (`src/gerado/pacote.ts`), só do evento do cursor e dos anteriores. Nada de evento posterior aparece em texto, `aria-label`, `alt`, `title`, região viva ou elemento oculto (stack §6.3; CONTENT.md).
- Ausência é ausência: `full_month_total_m3: null` aparece como "desconhecido", nunca como 0.
- Sem contador animado: valores trocam direto para o estado novo (MOTION.md).

## Formatos

| Dado | Formato | Exemplo em E00 |
| --- | --- | --- |
| Instante | `America/New_York`, `DD/MM/AAAA, HHh` quando os minutos são 00, senão `DD/MM/AAAA, HHhMM` | `03/12/2035, 09h` |
| Volume | `Intl.NumberFormat('pt-BR')` + ` m³` | `12.420 m³` |
| Dinheiro | centavos ÷ 100 com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 })` | `US$ 350 mil` |
| Percentual recebido | `Math.round(benefit_received × 100 ÷ benefit_due)` + `%` | `70%` |

Os e2e comparam texto com espaços normalizados, porque o `Intl` usa espaço não separável depois de `US$`.

## Estrutura e nomes acessíveis

| Elemento | Contrato |
| --- | --- |
| Pular | Primeiro link focável: "Pular para o conteúdo", leva a `main#conteudo` |
| Cabeçalho | `header` com a logo `img` de nome "Pactum" (SVG `pactum-horizontal-reverse.svg`), "Campus Horizonte", "Cenário fictício · 2035", "Período apurado: novembro de 2035" e "Posição: <instante> (Nova York)" |
| Navegação principal | `nav` com nome "Seções". "Visão geral" é link com `aria-current="page"`. Acordo, Evidências, Histórico e Custos aparecem como itens não interativos, com o texto visível "em etapa posterior" (COMPONENTS.md, Disabled com motivo visível) |
| Título | Uma única `h1`: "Visão geral do Campus Horizonte" |
| Posição | Texto "Evento <n> de <total>", com `total` = `ordemEventos.length` (16) e `n` = índice + 1 |
| Acontecimento atual | `h2` "Acontecimento atual", seguido de instante, ator e descrição do evento do cursor. Descrições vêm da coluna "Ator e acontecimento" do roteiro §7, com "Pactum" no lugar de "Pacto" |
| Região viva | `role="status"` com `aria-live="polite"`. Depois de cada troca de evento (não no primeiro render), anuncia `<instante>: <descrição>` do evento novo |
| Controles | Botões "Avançar história" (primário), "Voltar um evento" e "Reiniciar história" (secundários). Em E14, "Avançar história" fica `disabled` e o texto visível "Fim da história: este é o último evento." aparece fora do botão. Em E00, "Voltar um evento" fica `disabled` |
| Capítulos | `nav` com nome "Capítulos da história", com cinco botões: "Capítulo 1: Evidência incompleta", "Capítulo 2: Registro recebido", "Capítulo 3: Revisão", "Capítulo 4: Garantia" e "Capítulo 5: Continuidade". O capítulo do evento atual tem `aria-current="step"`. Clicar despacha `saltarCapitulo` |
| Cartões | Quatro `section`, cada uma com `aria-labelledby` apontando para a sua `h2`: "Água da rede" (foco `agua`), "Aporte comunitário" (`aporte`), "Garantia" (`garantia`) e "Continuidade" (`transicao`). Cada uma tem um botão "Destacar <título>" com `aria-pressed`, que despacha `focar` (`null` ao desligar). O cartão do foco atual recebe `data-foco="true"` e um contorno visível |
| Extrato D01 | O botão "Ler acordo e evidência" e o diálogo atual continuam funcionando |
| Aviso de URL | Quando `lerUrl` devolve aviso, aparece um `role="status"` com o texto da tabela abaixo; a URL é reescrita com `escreverUrl` do estado devolvido |

| Aviso | Texto |
| --- | --- |
| `versao_diferente` | "Este link é de outra versão do cenário. Mostrando a abertura (E00)." |
| `evento_desconhecido` | "Este link aponta para um evento que não existe neste cenário. Mostrando a abertura (E00)." |
| `foco_desconhecido` | "O destaque pedido no link não existe. O evento foi mantido, sem destaque." |

## Conteúdo dos cartões

Rótulos de código (texto + ícone; a cor só apoia):

| Campo | Código → texto |
| --- | --- |
| Status de bloco de água | `within_rule` → "Dentro da regra"; `above_rule` → "Acima da regra"; `insufficient_evidence` → "Evidência insuficiente"; `inconclusive` → "Inconclusivo" |
| `water_procedure` | `not_communicated` → "Sem comunicação de achado"; `communicated` → "Achado comunicado"; `contested` → "Contestação em revisão"; `technical_review_complete` → "Revisão técnica concluída"; `corrective_plan_requested` → "Plano corretivo solicitado"; `plan_submitted` → "Plano apresentado"; `implementation_pending` → "Implementação em acompanhamento" |
| `financial_status` | `partial_receipt` → "Recebimento parcial"; `cure_period` → "Prazo de cura em curso"; `cure_expired_balance_open` → "Cura vencida, saldo em aberto"; `draw_authorized_not_received` → "Pedido à garantia autorizado, sem recebimento"; `bank_documents_accepted_not_received` → "Documentos aceitos pelo banco, sem recebimento"; `bank_honored_credit_pending` → "Honrado pelo banco, crédito em conciliação"; `benefit_received` → "Aporte recebido" |
| `transition` | `not_announced` → "Nenhuma transição anunciada"; `conditions_not_attested` → "Condições de transição não atestadas" |

- **Água da rede:** dois blocos separados, sem compensação entre eles (stack §7.1). "Período normal" e "Janela de alerta", cada um com status, "<observed_days> de <expected_days> dias" e "<observed_m3> m³ observados". Depois: "Cobertura: <soma observed_days> de <soma expected_days> dias", "Volume observado: <observed_total_m3> m³", "Total completo do mês: desconhecido" (ou o volume, quando não nulo) e "Procedimento: <rótulo>".
- **Aporte comunitário:** status; "Recebido: <benefit_received> de <benefit_due>"; percentual com barra (`role="meter"` ou `progress`, com nome acessível "Recebimento confirmado"); "Ainda devido: <benefit_open>". Quando forem maiores que zero: "Pedido à garantia em curso: <draw_pending>" e "Em conciliação: <payment_in_reconciliation>".
- **Garantia:** "Saldo da garantia: <guarantee_remaining>"; "Exposição para novo pedido: <financial_exposure_for_new_draw>"; quando `guarantee_replenishment_due` > 0, "Recomposição devida: <valor>"; quando `replenishment_deadline` não é nulo, "Prazo de recomposição: <instante>" com "No prazo" ou "Vencido" conforme `replenishment_overdue`.
- **Continuidade:** "Transição: <rótulo>" e "Devedor vigente: <debtor>".

E00 esperado, para conferência: período normal "Dentro da regra" 20 de 20 dias e 9.000 m³; janela de alerta "Evidência insuficiente" 9 de 10 dias e 3.420 m³; "Cobertura: 29 de 30 dias"; "Volume observado: 12.420 m³"; "Total completo do mês: desconhecido"; "Recebimento parcial"; "Recebido: US$ 350 mil de US$ 500 mil"; "70%"; "Ainda devido: US$ 150 mil"; "Saldo da garantia: US$ 500 mil"; "Devedor vigente: Campus Horizonte LLC".

## Navegação, URL e teclado

- O estado de navegação começa por `lerUrl(location.search)` e é mantido com `reduzirNavegacao`.
- Troca de evento usa `history.pushState` com `escreverUrl`; troca só de foco usa `history.replaceState`. O evento `popstate` relê a URL. Recarregar a página mantém o evento e o foco.
- Teclado: `keydown` no documento passa por `acaoDaTecla`; a ação só é aplicada, com `preventDefault`, quando o alvo não é campo editável (`input`, `textarea`, `select`, `[contenteditable]`) nem está dentro de `[role="tablist"]`, `[role="menu"]`, `[role="listbox"]` ou de um diálogo aberto.
- Mudar o foco nunca muda valor exibido de cartão (stack §5.2).

## Visual e acessibilidade

- Tokens de `src/estilos/tokens.css`, IBM Plex local, cabeçalho grafite com a marca em íris (DESIGN.md §4–§6). Sem a paleta verde/marfim antiga.
- Desktop (≥ 1024 px): cartões em grade, com controles e capítulos visíveis sem rolagem horizontal. Celular (390 px): uma coluna, na ordem contexto → acontecimento e controles → cartões → capítulos, sem barra fixa cobrindo conteúdo (SCREEN_BLUEPRINTS.md).
- Foco visível em todos os controles; alvos de 44 px; `prefers-reduced-motion` desliga transições; transições de 150 a 250 ms quando ativas.
- Sem rolagem horizontal da página em 390, 1280 e 1440 px; axe sem violação séria ou crítica em E00, E06 e E14 (stack §13.2).
