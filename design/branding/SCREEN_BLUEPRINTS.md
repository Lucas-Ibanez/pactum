# Blueprints de interface

São orientações de composição, não novas regras de negócio. A aplicação consome os documentos e eventos canônicos do projeto.

## Estrutura comum

Cabeçalho grafite com marca horizontal, contexto Campus Horizonte e navegação: **Visão geral, Acordo, Evidências, Histórico e Custos**. Mostrar **Cenário fictício · 2035** e distinguir o período apurado da posição atual na história. O cabeçalho não precisa ficar fixo se isso reduzir o espaço útil.

## Visão geral

1. Contexto curto: quem é o cliente, o que é acompanhado e a pergunta da tarefa.
2. Identificação de novembro de 2035 e posição do cenário: 03/12/2035, 09h de Nova York em E00.
3. Cena isométrica esquemática à esquerda e cartões de água/aporte à direita no desktop.
4. Próximo acontecimento e botão **Avançar história**; ação de reinício disponível sem competir com a principal.
5. Cinco capítulos do replay. A contagem dos eventos vem do motor, sem criar uma etapa extra por estilo visual.

Em tela estreita: contexto → cartões/ações → cena recolhível → capítulos. O botão deve permanecer acessível por fluxo normal, sem cobrir conteúdo em uma barra fixa.

## Acordo

Resumo das partes, escopo das duas obrigações, responsáveis e cláusulas. O padrão de ficha liga compromisso, regra, evidência necessária e encaminhamento. Se a proposta assistida por IA estiver incluída, a condição de proposta e revisão humana deve estar explícita.

Não incluir um editor contratual de produção ou um botão “aprovar regra” para o avaliador. Evidências e fontes são abertas por referência real do pacote de dados.

## Evidências

Lista por obrigação com nome, origem, versão, período e disponibilidade. A seleção abre o extrato com trecho aplicável e acesso ao documento completo. Documento só é revelado se já estiver disponível no instante selecionado.

O agente não deve inventar o conteúdo de D07 ou de outros arquivos ausentes para preencher a tela. Um estado de indisponibilidade deve explicar a limitação.

## Histórico

Data, ator e acontecimento por evento disponível. Abrir detalhes sob demanda. A ordem é a ordem explícita canônica; não ordenar apenas os nomes E13/E13B/E14. Não usar o relógio do computador como “agora” do caso.

## Custos

Separar honorários/custos da Pactum de aporte comunitário e garantia. Rotular hipóteses, horizonte da conta e base monetária. Não inventar receita operacional validada, clientes ou ROI real para decorar a tela.

## Detalhe de obrigação

Sequência invariável: **Compromisso → Regra → Evidência → Resultado delimitado → Quem pode agir → Histórico**. O detalhe hídrico mantém a revisão e as limitações. O financeiro mantém pedido, aceite, honra, conciliação e crédito como marcos distintos.

## Campus

SVG esquemático fixo com ligação de rede UM-01 e ponto Acordo. Elementos clicáveis são botões HTML com posicionamento relativo ao desenho efetivamente exibido; não posicionar pinos sobre o contêiner inteiro ignorando `object-fit`. Toda informação tem equivalente na lista.

Representar casas e vegetação apenas como contexto. Sem associação a um campus de empresa real. Sem captação de rio, lago ou telemetria ao vivo. O desenho não demonstra gêmeo digital nem causalidade ambiental.

## Responsividade

| Largura | Organização de referência |
|---|---|
| 320–639 px | Uma coluna; corpo 16 px; ações quebram linha; cena opcional/recolhível |
| 640–1023 px | Uma ou duas colunas conforme comprimento do texto; navegação quebra/reorganiza |
| 1024 px ou mais | Cena/painel lado a lado; detalhe lateral quando houver espaço |
| 1440 px ou mais | Conteúdo limitado em largura; respiro cresce, texto não se estica indefinidamente |

Os valores são especificações operacionais. O conteúdo e a legibilidade determinam quando uma coluna deve se empilhar. Tabelas que exigem comparação horizontal podem ter região de rolagem rotulada, mantendo o restante da página sem overflow.
