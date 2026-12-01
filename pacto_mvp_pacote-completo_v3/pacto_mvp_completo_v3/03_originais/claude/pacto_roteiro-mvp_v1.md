# Pacto — roteiro do MVP do case (especificação narrativa, regras, dados e economia)

**Autor do case:** Lucas Ibanez · **Data de planejamento:** 29/11/2026, Brasília · **Base:** tese oficial v4 (`pacto_documento-oficial-da-tese_2035_v4.md`)
**Natureza:** especificação para construir uma demonstração funcional com dados sintéticos. Não é site, não comprova mercado, conformidade jurídica nem economia real.
**Arquivos que acompanham:** `gerar_cenario.py` (gera e confere dados), `leituras_um01_nov2035.csv`, `eventos.csv`, `lancamentos.csv`.

Rótulos: **[FATO]** fonte identificada · **[INFERÊNCIA]** · **[HIPÓTESE]** · **[DECISÃO]** escolha de construção adotada aqui · **[CENÁRIO]** ficção de 2035 · **[PENDENTE]** · **[MUDANÇA]** alteração rastreável em relação à v4.

---

## 0. Recomendação em uma página

**Construir um único caso guiado: "Campus Horizonte, novembro de 2035 a janeiro de 2036".** O avaliador acompanha a pessoa responsável pelo acordo no proprietário, avançando por seis cenas em 3–4 minutos. Em cada cena, um fato novo chega (aviso, leitura, pagamento, contestação, venda) e a Pacto mostra **qual regra vale, o que a evidência permite concluir, quem pode agir e o que ainda falta**.

A história em três tempos:
- **Problema:** o acordo promete duas coisas (um aporte de US$ 500 mil e um teto de água que muda durante escassez), mas a cláusula está num PDF, a leitura na fornecedora de água, o comprovante no banco e o poder de cobrar com outra parte.
- **Mudança:** em novembro de 2035, um aviso de conservação muda a regra por dez dias, um dia de leitura some, o aporte chega pela metade e, depois, o campus é vendido.
- **Consequência:** a Pacto não deixa o dado ausente virar "conforme", mostra que a média do mês esconderia o excesso do período de escassez, separa pedido de saque de dinheiro recebido, preserva o benefício devido apesar da falha de água e impede que a venda apague pendências.

**Mudanças rastreáveis em relação à v4** (detalhes na seção 1.3): o gatilho da escassez passa a ser um aviso da fornecedora de água fictícia, não uma "declaração de seca" estadual; a leitura de ciclo (fatura) permite um achado limitado por inferência antes do registro recuperado; a cronologia se estende a janeiro de 2036; o prazo de recomposição da garantia é 22/01/2036.

**Objeções que poderiam mudar esta decisão** estão na seção 14.

---

## 1. Leitura, decisões e natureza das afirmações

### 1.1 O que foi lido

| Arquivo | Situação |
|---|---|
| `pacto_documento-oficial-da-tese_2035_v4.md` | Lido integralmente nesta etapa. É a tese corrente. |
| `norte-compass_etapa-2-case.md`, `norte-ventures_contexto.md`, `norte-compass_manifesto.md`, `norte-compass_etapa-1-questions.md`, `lucas-ibanez_perfil-para-norte-compass.md` | Lidos integralmente mais cedo nesta mesma conversa. O projeto mostra que não foram alterados desde 28/11/2026, então a leitura continua válida. |
| Tese v3 e os dois suplementos (links `chatgpt.com/library`) | **Indisponíveis.** Não acessei esse conteúdo. Nada aqui depende deles além do que a v4 resume. |
| R01–R18 da v4 | Não reli. Li nesta conversa apenas o guia de Nova York (R10) e a página municipal de Lancaster, que não é o PDF R11. |
| `claude/pacto_fechamento-de-lacunas_etapa-1.md` | Documento anterior meu. Onde diverge da v4 (preço US$ 240 mil, nomeação só pelo município), **a v4 prevalece**. |

Não encontrei truncamento nos seis arquivos.

### 1.2 Decisões fechadas

| Decisão | Fundamento | Natureza |
|---|---|---|
| Um campus, um acordo, duas obrigações (A: aporte com garantia; B: água da rede) e um evento de continuidade (venda do ativo) | v4 §15–18; cabe em 3–4 min | [DECISÃO] |
| Pensilvânia, bacia do baixo Susquehanna (centro-sul), município e instalação fictícios | §2 | [DECISÃO] apoiada em [FATO] |
| Ano 2035, fuso America/New_York (EST, UTC−5, depois do fim do horário de verão em 04/11/2035), dólares constantes de 2026 | Coerência de datas e preços | [DECISÃO] |
| Comprador: Campus Horizonte LLC (proprietário/devedor). Canal: gestor da carteira | v4 §5 | [HIPÓTESE] comercial |
| Pacto nomeada em conjunto por Município e Fundo, paga pelo proprietário com rubrica do acordo, sem rescisão unilateral pelo pagador | v4 §7; precedente de Nova York: conta financiada pelo desenvolvedor para assessoria escolhida pelo município [FATO, R10] | [CENÁRIO] |
| Gatilho da escassez: aviso de conservação da fornecedora de água fictícia, adotado pelo acordo | §2.3 | [MUDANÇA] |
| Faixa sintética de ±2% por bloco; combinação conservadora para valores inferidos | v4 §17.3 + §5.2 | [CENÁRIO]; inferência = [MUDANÇA] |
| Preço de cenário: US$ 60 mil de implantação + US$ 120 mil/ano; custos retidos US$ 50 mil/ano; alternativa US$ 250 mil/ano; horizonte de 3 anos | v4 §11 | [HIPÓTESE] |
| Idioma da demo: PT-BR, revisável | v4 §20 recomenda PT-BR | [DECISÃO] pendente de confirmação de Lucas |

### 1.3 Mudanças rastreáveis em relação à v4

| # | v4 | Agora | Por quê |
|---|---|---|---|
| M1 | Gatilho: "declaração da autoridade fictícia" | Aviso de Período de Conservação da AAVH (fornecedora fictícia), publicado com ao menos 24 h de antecedência, adotado pela cláusula 7.3 | As declarações estaduais na Pensilvânia se baseiam em tendências de 3 a 12 meses e pedem redução **voluntária** [FATO, F03]. Uma janela de 10 dias combina mais com uma medida de conservação de uma fornecedora, e o DEP registra que sistemas públicos podem adotar suas próprias medidas [FATO, F03]. Deixa claro: orientação pública ≠ contrato. |
| M2 | Antes do registro, o bloco é inconclusivo | Igual, **mais um passo**: a leitura de ciclo (fatura) de 04/12 permite inferir 580 m³ em 15/11 e um achado limitado conservador; o registro recuperado de 07/12 confirma | O brief pede reconhecer quando outra fonte permite inferência. A conta conservadora fica acima do orçamento, sem revelar o total antes da evidência. |
| M3 | Eventos "após o período" sem datas | Cronologia completa de 09/11/2035 a 15/01/2036, com dias úteis conferidos em código | Coerência entre documento, dado e interface. |
| M4 | Recomposição sem prazo | 30 dias corridos após o saque honrado, prorrogados ao próximo dia útil: **22/01/2036** | 19/01/2036 cai num sábado e 21/01/2036 é feriado federal (MLK Day). |
| M5 | "Consequência: pedido de correção" | Determinação do Fiscal do Acordo após parecer do perito; plano até 11/02/2036 | Separa parecer técnico de decisão. |

Nenhum número da v4 foi alterado. Totais, saldos e faixas foram conferidos por `gerar_cenario.py`.

### 1.4 Críticas aos números de base, mantidos

- **Água por MW.** 450 m³/dia num campus de 100 MW equivale a ~0,19 L/kWh se a carga fosse plena e constante [INFERÊNCIA aritmética]. É plausível para resfriamento híbrido ou majoritariamente fechado e não entra em nenhuma fórmula. Para referência, Lancaster limita o consumo a 20.000 galões/dia por campus (~76 m³) [FATO, etapa 1]. O campus fictício usa ~6 vezes isso, o que é coerente com um campus maior e sem promessa de ciclo fechado.
- **Severidade do alerta.** 350/500 equivale a −30%, mais do que os 10–15% voluntários do aviso estadual de "drought warning" [FATO, F03]. É uma escolha contratual fictícia e precisa aparecer como tal.
- **Regra pública vs. cláusula.** A SRBC regula o **uso consumptivo** acima de 20.000 galões/dia em média de 30 dias [FATO, F01]. A cláusula fictícia mede **água entregue pela rede** em blocos de dias. São objetos diferentes. A demo não afirma a situação regulatória do campus fictício.

---

## 2. Geografia, instalação, tempo e moeda

### 2.1 Recorte: bacia do baixo Susquehanna, centro-sul da Pensilvânia

| Razão | Evidência |
|---|---|
| Há um regulador de bacia com atenção explícita a data centers e regras para quem usa água pública | A SRBC mantém página própria sobre data centers. Data centers abastecidos pela rede pública não precisam de aprovação de captação, mas o uso consumptivo acima de 20.000 gpd (média de 30 dias) exige aprovação, que pode ser uma ABR(e) [FATO, F01]. A SRBC também determinou audiência pública para data centers que buscam ABR(e) [FATO, F02]. |
| Água da rede é o arranjo realista para a Obrigação B | A SRBC descreve como comum o abastecimento pela rede pública, já regulada no sistema de abastecimento [FATO, F01]. |
| A região conhece declarações de seca e medidas de fornecedores | Condados como Lancaster, Dauphin e York já estiveram em drought watch, e York em drought warning [FATO, F04]. As declarações são voluntárias fora de emergência; fornecedores podem ter medidas próprias [FATO, F03]. |
| Há acordos reais na região para servir de molde | Lancaster: acordo com teto de água e aportes [FATO, etapa 1]. |
| Atividade de hyperscale na bacia | Até o início de 2026, a SRBC havia emitido uma única autorização para hyperscale na bacia [FATO, F01]. É sinal de começo, **não** de mercado validado. |

**O que não se afirma:** que a região é o melhor mercado; que SRBC, DEP, Lancaster ou qualquer banco real participam do acordo da demo; que a SRBC exigiria a Pacto.

### 2.2 Elementos fictícios

| Elemento | Nome no cenário |
|---|---|
| Município | Vale Horizonte (township fictício, bacia do baixo Susquehanna) |
| Campus | Campus Horizonte, 100 MW de contexto, uma ligação de água da rede (UM-01) |
| Devedor | Campus Horizonte LLC |
| Fornecedora de água | AAVH — Autoridade de Águas de Vale Horizonte |
| Beneficiário | Fundo Horizonte (entidade sem fins lucrativos fictícia) |
| Emissor da garantia | Banco Exemplar (fictício) |
| Perito | Painel Técnico do Acordo (perito hídrico nomeado no acordo) |
| Compradora anunciada | Ponte Alta Infra LLC (fictícia) |
| Acordo | Acordo de Benefícios Comunitários do Campus Horizonte (ABC-CH), assinado em 2033 [CENÁRIO] |

### 2.3 Tempo e moeda

- **Fuso:** America/New_York. Todos os horários da demo estão em EST (UTC−5). O horário de verão terminou em 04/11/2035.
- **Dia de medição:** 00:00–24:00, hora local.
- **Dia Útil (definição do acordo fictício):** segunda a sexta, exceto feriados federais dos EUA listados no anexo. No período: 12/11/2035 (Veterans Day observado), 22/11/2035 (Thanksgiving), 25/12/2035, 01/01/2036 e 21/01/2036 (MLK Day).
- **Moeda:** USD. Os valores do acordo são nominais do cenário. Preço e custos da Pacto estão em **dólares constantes de 2026**. A demo diz isso uma vez, no painel de negócio.

---

## 3. Papéis

| Papel | Quem, no cenário | Pode | Não pode |
|---|---|---|---|
| **Comprador** (paga a Pacto) | Campus Horizonte LLC, com patrocínio do gestor da carteira | Pagar o escopo, ver e contestar achados | Apagar achados, demitir a Pacto sozinho |
| **Usuário principal da demo** | Gerente de Obrigações da Campus Horizonte LLC (persona) | Consultar fichas, estados, prazos e documentos | Decidir controvérsia ou movimentar recursos |
| **Beneficiário jurídico** | Fundo Horizonte: credor do aporte e beneficiário da carta de crédito | Confirmar recebimento, notificar inadimplemento, autorizar saque | Decidir o achado de água |
| **Fiscal** | Fiscal do Acordo designado pelo Município | Receber relatórios, determinar plano corretivo conforme cláusula 11 | Criar multa não prevista, cancelar licença pelo acordo |
| **Produtor do dado** | AAVH (água, UM-01); Banco Exemplar (garantia); Fundo (recebimentos) | Emitir e retificar seus registros, com versão | Ter registro sobrescrito pela Pacto |
| **Verificador** | Pacto (rotina: recebe, reconcilia, calcula, comunica); Painel Técnico (divergências técnicas) | Emitir achado técnico e parecer | Decidir consequência |
| **Instância competente** | Painel Técnico para divergência técnica; Fiscal para a determinação contratual; arbitragem ou tribunal fora da demo | Decidir no seu âmbito | — |
| **Executor financeiro** | Banco Exemplar paga a demanda do titular; o banco do Fundo credita | Honrar ou recusar a apresentação conforme o instrumento | Agir pela cor de um painel |
| **Moradores** | Informação pública e canal de reclamação do Fundo/Município | Ver resumo público e reclamar | Não presumidos representados por um comitê único |

Na interface, isso cabe numa legenda de uma linha por papel. Não simular oito contas de usuário.

---

## 4. Sinopse e percurso principal (3–4 minutos)

**Sinopse.** Vale Horizonte recebeu o Campus Horizonte em troca de compromissos escritos num acordo. Em novembro de 2035, uma escassez local muda a regra de água por dez dias, um registro diário se perde e o aporte anual chega pela metade. Nas semanas seguintes, a evidência aparece aos poucos, o operador contesta, a garantia é usada e o campus é vendido. A Pacto mostra, em cada momento, o que se sabe, o que se pode concluir e quem pode agir.

**Não confundir** com o vídeo de processo de 3 minutos (como Lucas trabalhou com IA), que é obrigatório e separado.

O avaliador avança por **checkpoints de data** ("ir para 21/11/2035"). Cada cena tem uma pergunta que o painel responde.

| Cena (tempo) | Data no replay | Fala curta na tela | Interação do avaliador | Evidência mostrada | Estado antes → depois | O que o avaliador deve entender |
|---|---|---|---|---|---|---|
| **1. Do acordo à regra** (0:00–0:35) | 2034 (implantação) e 01/11/2035 | "Uma promessa só pode ser acompanhada se estiver claro como provar." | Abre a cláusula 7 e vê a ficha B ao lado; um trecho ambíguo ("uso moderado de água") aparece marcado pela IA como não testável e foi substituído na negociação | DOC-01 cláusulas 4, 5, 7; DOC-03 nomeação da Pacto | Cláusula em texto → ficha aprovada pelas partes (aprovação registrada em 2034) | A Pacto transforma texto em regra testável, e são as partes que aprovam. Cadastro não cria obrigação. |
| **2. A regra muda e um dia some** (0:35–1:10) | 09/11 → 21/11 | "Faltou um dia. Ainda não sabemos — e isso não é verde." | Clica no aviso da AAVH; o calendário pinta os dias 11–20 como alerta; em 21/11, abre "por que inconclusivo?" | DOC-04 aviso AC-2035-03; DOC-05 feed, 15/11 ausente | Normal → alerta (11/11 00:00) → normal (21/11 00:00). Bloco alerta: em apuração → **inconclusivo (9/10 dias, 3.420 m³)** | O aviso só vale porque o acordo o adota. Dado ausente não vira conformidade. Com 9 dias, o máximo da faixa (3.488 m³) ainda cabe no orçamento de 3.500, então não há prova de excesso. |
| **3. Vencimento pela metade** (1:10–1:35) | 30/11 → 03/12 | "Recebido é o que o Fundo confirma." | Abre a conta do benefício | DOC-08 confirmação de US$ 350 mil; DOC-09 notificação | Devido 500 / recebido 0 → recebido 350 / saldo 150 → **em prazo de cura até 17/12** | Pagamento informado ≠ recebido. O aporte segue devido, haja o que houver com a água. |
| **4. A evidência chega em duas etapas** (1:35–2:20) | 04/12 → 14/12 | "A fatura já permite um achado limitado. O registro recuperado confirma." | Vê a conta conservadora; depois o registro v2; compara com a "visão mensal" que mostraria 13.000 < 15.000; abre a contestação | DOC-06 leitura de ciclo de 13.000 m³; DOC-07 registro de 580 m³; DOC-10 achado; DOC-11 contestação | Inconclusivo → **achado limitado por inferência (≥ 3.560 m³)** → acima da regra (4.000; faixa 3.920–4.080) → comunicado (10/12) → **contestado (14/12)** | Uma segunda fonte pode bastar para um achado limitado. A média do mês esconderia o excesso do período de escassez. Contestar não apaga o resultado técnico, mas muda o estado do procedimento. |
| **5. A garantia cobre o saldo e fica menor** (2:20–2:50) | 17/12 → 20/12 | "Pedir não é receber. A garantia usada precisa ser recomposta." | Abre o expediente do saque (minuta da Pacto, assinatura do Fundo) e segue pedido → pagamento → crédito | DOC-13 autorização e demanda; DOC-14 aviso do banco; DOC-15 confirmação do Fundo | Saldo 150 → pedido apresentado (sem efeito no recebido) → banco paga → **recebido 500 / saldo 0 / cobertura 350 / a recompor 150 até 22/01/2036 (no prazo)** | Duas contas: benefício e cobertura. Três etapas do saque, um único recebimento. Garantia consumida não está intacta. |
| **6. Decisão e venda** (2:50–3:35) | 08/01 → 15/01/2036 | "O nome do novo dono não troca o devedor." | Lê o parecer e a determinação; abre o Pacote de Continuidade | DOC-12 parecer; DOC-16 determinação; DOC-17 notificação de venda; DOC-18 pacote | Contestado → parecer → **decidido: plano corretivo até 11/02/2036** → venda anunciada → **transição pendente** (devedor: Campus Horizonte LLC) | Parecer ≠ decisão. Plano recebido ≠ plano implementado. A venda do ativo exige assunção e consentimentos; as pendências seguem junto. |
| **Fecho** (3:35–3:50) | — | "O que a Pacto fez — e o que não fez." | Painel de negócio: quem paga, quanto, comparado com o quê, por que 2035 | Seção 10 | — | A empresa é compreensível: comprador, preço de cenário, alternativa e limites. |

---

## 5. Fichas das obrigações

### 5.1 Obrigação A — Aporte anual com garantia

| Campo | Conteúdo |
|---|---|
| Cláusula | ABC-CH, cláusula 4.2 (aporte) e 5 (garantia) — texto em DOC-01 |
| Devedor | Campus Horizonte LLC |
| Credor/beneficiário | Fundo Horizonte |
| Fronteira | Valores creditados na conta do Fundo indicada no Anexo B. Pagamentos a terceiros não contam. |
| Período e vencimento | Parcela de 2035: **US$ 500.000**, vencimento **30/11/2035 (sexta)**, até 23:59 EST |
| Fonte | Confirmação de crédito emitida pelo Fundo (fonte primária). Comprovante de envio do devedor é complementar. |
| Qualidade exigida | Valor, data de crédito, conta e referência da parcela |
| Gatilho | Saldo > 0 após o vencimento → notificação pelo Fundo → cura de 10 Dias Úteis |
| Responsável por agir | Devedor paga. O Fundo notifica e decide acionar a garantia. |
| Contestação | O devedor pode contestar o valor devido durante a cura. A contestação não suspende a garantia, salvo ordem da instância competente. |
| Consequência | Saque parcial da carta de crédito até o saldo, após a cura, por demanda do titular |
| Executor | Banco Exemplar paga ao Fundo em até 3 Dias Úteis após apresentação conforme |
| Garantia | Carta de crédito standby (DOC-02) de US$ 500.000, válida até 31/12/2036, saques parciais permitidos. Após saque, recomposição em 30 dias corridos (prorrogáveis a Dia Útil). |
| Invariantes | Achado de água **não** reduz o aporte devido. Pedido ≠ recebimento. Cobertura cai só com o saque honrado. |

### 5.2 Obrigação B — Água da rede com regra de escassez

| Campo | Conteúdo |
|---|---|
| Cláusula | ABC-CH, cláusula 7 — DOC-01 |
| Devedor | Campus Horizonte LLC (executa por meio de seu operador) |
| Fronteira | Água entregue pela AAVH na ligação UM-01. Não inclui outras fontes, consumo de terceiros, impacto na bacia ou uso consumptivo para fins da SRBC. |
| Unidade e período | m³ por Dia de Medição. Apuração mensal por **blocos**: dias normais e dias de conservação. |
| Regra normal | Volume do bloco normal ≤ 500 m³ × número de dias normais |
| Regra de conservação | Volume do bloco de conservação ≤ 350 m³ × número de dias de conservação |
| Gatilho | Aviso de Período de Conservação da AAVH com início e fim, publicado ≥ 24 h antes do início. Publicado com menos antecedência, vale a partir de 24 h após a publicação. |
| Proibição de compensação | Folga de um bloco não compensa excesso do outro. Não há limite instantâneo nem máximo diário. |
| Fonte | Feed diário da AAVH (D+1, 09:00). Leitura de ciclo mensal da AAVH, alinhada ao mês civil, para reconciliação. |
| Qualidade | Registro com data, versão, origem e estado. Dado ausente fica ausente, não vira zero. Retificação cria nova versão com motivo. |
| Faixa sintética | ±2% sobre o volume de cada bloco. Para valor inferido por diferença, combina-se o pior caso das faixas (seção 6.2). |
| Resultado | Dentro (topo da faixa ≤ orçamento) · Acima (base da faixa > orçamento) · Inconclusivo (faixa atravessa o orçamento ou faltam dados sem prova limitada) |
| Comunicação | A Pacto comunica achado em até 3 Dias Úteis após evidência suficiente |
| Contestação | Qualquer parte, em 10 Dias Úteis após a comunicação, para o Painel Técnico |
| Decisão | Parecer do Painel Técnico em até 15 Dias Úteis. Determinação do Fiscal do Acordo com base no parecer. |
| Consequência | Plano corretivo em 30 dias corridos e nova verificação no próximo período de conservação. **Sem multa** — o acordo fictício não prevê. |
| Executor | Operador do devedor executa correções físicas. O Fiscal acompanha. |
| Invariantes | Achado de água não altera a Obrigação A. Volume acima da regra ≠ dano ambiental. Plano recebido ≠ plano implementado ≠ infração desfeita. |

---

## 6. Cronologia

### 6.1 Emissão, vigência, medição, disponibilização e conhecimento

| Fato | Emitido | Vale para | Medido/ocorrido | Disponível | Conhecido pela Pacto |
|---|---|---|---|---|---|
| Aviso AC-2035-03 | 09/11 16:00 | 11/11 00:00 – 20/11 23:59 | — | 09/11 16:00 | 09/11 16:05 |
| Leitura de 14/11 | — | 14/11 | 14/11 | 15/11 09:00 | 15/11 09:00 |
| Leitura de 15/11 (v1) | — | 15/11 | perdida no registrador | 16/11 09:00 (ausente) | 16/11 09:00 |
| Leitura de ciclo de novembro | 04/12 14:00 | 01/11–30/11 | registro do medidor ao fim do ciclo | 04/12 14:00 | 04/12 14:00 |
| Leitura de 15/11 (v2) | 07/12 11:00 | 15/11 | 15/11 (recuperada) | 07/12 11:00 | 07/12 11:00 |
| Parcela de 2035 | 2033 (acordo) | vence 30/11 | crédito de 350 mil em 30/11 | 30/11 17:00 | 30/11 17:00 |

### 6.2 Prazos conferidos (`gerar_cenario.py`)

| Prazo | Regra fictícia | Data |
|---|---|---|
| Fim da cura | 10 Dias Úteis após notificação de 03/12 | **17/12/2035 (seg)** |
| Comunicação do achado | ≤ 3 Dias Úteis após 07/12 | até 12/12 (emitido em **10/12**) |
| Fim da contestação | 10 Dias Úteis após 10/12 | **24/12/2035 (seg)** (contestação em 14/12) |
| Pagamento pelo banco | ≤ 3 Dias Úteis após apresentação de 18/12 | até 21/12 (pago em **20/12**) |
| Parecer | ≤ 15 Dias Úteis após 14/12 (exclui 25/12 e 01/01) | **08/01/2036 (ter)** |
| Recomposição da garantia | 30 dias corridos após 20/12 → 19/01 (sáb), prorrogado; 21/01 é feriado | **22/01/2036 (ter)** |
| Plano corretivo | 30 dias corridos após 10/01 → 09/02 (sáb), prorrogado | **11/02/2036 (seg)** |

Todos os prazos são do **acordo fictício**. Nenhum é regra legal.

### 6.3 Eventos estruturados (`eventos.csv`)

| id | quando (EST) | ator | ação | doc | obr. | estado antes | estado depois | obs. |
|---|---|---|---|---|---|---|---|---|
| E01 | 2035-11-09 16:00 | AAVH (fornecedora de água) | publica Aviso de Período de Conservação AC-2035-03 (11/11 00:00–20/11 23:59) | DOC-04 | B | regra normal | regra de alerta agendada para dias 11–20 |  |
| E02 | 2035-11-11 00:00 | Sistema (regra do Acordo) | inicia bloco de alerta conforme cláusula 7.3 | DOC-01 | B | bloco normal | bloco de alerta ativo |  |
| E03 | 2035-11-16 09:00 | AAVH | feed diário chega sem o valor de 15/11 | DOC-05 | B | 9 dias esperados | 15/11 ausente |  |
| E04 | 2035-11-16 10:00 | Pacto | registra ausência e solicita recuperação à AAVH | DOC-05 | B | ausente | ausente — recuperação solicitada |  |
| E05 | 2035-11-21 09:00 | Pacto | fecha leitura do bloco de alerta com 9/10 dias | DOC-05 | B | em apuração | inconclusivo — evidência insuficiente (3.420 m³ em 9 dias) |  |
| E06 | 2035-11-30 15:10 | Campus Horizonte LLC | transfere US$ 350 mil ao Fundo (parcela de US$ 500 mil vencida hoje) | DOC-08 | A | devido 500.000; recebido 0 | pagamento informado (ainda não confirmado) |  |
| E07 | 2035-11-30 17:00 | Fundo Horizonte | confirma recebimento de US$ 350 mil | DOC-08 | A | recebido 0 | recebido 350.000; saldo aberto 150.000 |  |
| E08 | 2035-12-03 10:00 | Fundo Horizonte | envia notificação de inadimplemento; cura até 17/12 | DOC-09 | A | saldo aberto | em prazo de cura (até 17/12/2035) |  |
| E09 | 2035-12-04 14:00 | AAVH | emite leitura de ciclo/fatura de novembro: 13.000 m³ | DOC-06 | B | inconclusivo | achado limitado por inferência (bloco alerta ≥ 3.560 m³ conservador) | inferência: 13.000 − 12.420 = 580 m³ em 15/11 |
| E10 | 2035-12-07 11:00 | AAVH | entrega registro recuperado de 15/11 = 580 m³ (v2) | DOC-07 | B | inferido | evidência direta completa: alerta 4.000 m³ (faixa 3.920–4.080) |  |
| E11 | 2035-12-10 10:00 | Pacto | emite Comunicação de Achado Técnico CAT-2035-11-B | DOC-10 | B | acima da regra (não comunicado) | comunicado; prazo de contestação até 24/12 |  |
| E12 | 2035-12-14 15:00 | Campus Horizonte LLC (devedor) | contesta validade do registro recuperado, com dados do operador | DOC-11 | B | comunicado | contestado — em revisão técnica |  |
| E13 | 2035-12-17 23:59 | Sistema (regra do Acordo) | prazo de cura termina sem pagamento do saldo | DOC-09 | A | em prazo de cura | inadimplemento persistente — titular pode decidir acionar garantia |  |
| E14 | 2035-12-18 10:00 | Fundo Horizonte (titular) | assina autorização e demanda de saque parcial de US$ 150 mil (minuta preparada pela Pacto) | DOC-13 | A | saldo aberto 150.000 | pedido autorizado e apresentado ao banco |  |
| E15 | 2035-12-20 11:00 | Banco Exemplar (emissor) | honra a demanda e paga US$ 150 mil ao Fundo; reduz cobertura | DOC-14 | A | cobertura 500.000 | cobertura 350.000; pagamento informado pelo banco |  |
| E16 | 2035-12-20 16:00 | Fundo Horizonte | confirma crédito de US$ 150 mil | DOC-15 | A | recebido 350.000 | recebido 500.000; saldo 0; recomposição de 150.000 até 22/01/2036 |  |
| E17 | 2036-01-08 12:00 | Perito do Painel Técnico | emite parecer: registro válido; excesso de 500 m³ no bloco de alerta segundo a regra | DOC-12 | B | contestado — em revisão | parecer técnico emitido (não é decisão jurídica) |  |
| E18 | 2036-01-10 10:00 | Fiscal do Acordo (Município) | determina plano corretivo em 30 dias e nova verificação no próximo período de conservação | DOC-16 | B | parecer emitido | decidido — plano corretivo pendente (até 11/02/2036) |  |
| E19 | 2036-01-14 09:00 | Campus Horizonte LLC | notifica assinatura de contrato de venda do ativo à Ponte Alta Infra LLC (fictícia) | DOC-17 | Continuidade | devedor: Campus Horizonte LLC | mudança anunciada; devedor inalterado |  |
| E20 | 2036-01-15 17:00 | Pacto | entrega Pacote de Continuidade às partes | DOC-18 | Continuidade | mudança anunciada | transição pendente: 3 documentos e 2 pendências |  |

Conferido em código: eventos em ordem cronológica.

---

## 7. Documentos sintéticos

Todo documento leva, no topo e no rodapé:

> **DOCUMENTO SINTÉTICO — cenário fictício do case Pacto (2035). Sem validade jurídica. Nenhuma pessoa, autoridade, empresa ou banco real participa deste acordo.**

Sem logotipos, sem assinaturas manuscritas, sem nomes de pessoas reais. Assinaturas aparecem como "[assinado eletronicamente — papel: Fundo Horizonte, Diretoria]".

### 7.1 Inventário

| ID | Documento | Emissor | Data | Conteúdo mínimo |
|---|---|---|---|---|
| DOC-01 | Excerto do ABC-CH (cl. 4, 5, 7, 9, 11, 14) | Partes | 2033 | Texto em 7.2 |
| DOC-02 | Carta de crédito standby nº SB-2033-017 | Banco Exemplar | 2033; vigente até 31/12/2036 | Beneficiário Fundo; ordenante Campus LLC; US$ 500.000; saques parciais; documentos exigidos; prazo de 3 DU; recomposição pelo ordenante |
| DOC-03 | Termo de nomeação e escopo da Pacto | Município + Fundo; ordenante Campus LLC | 2034 | Escopo (A e B), preço, acesso a dados, publicidade dos achados, substituição só por Município + Fundo ou por decisão da instância |
| DOC-04 | Aviso de Período de Conservação AC-2035-03 | AAVH | 09/11/2035 16:00 | Texto em 7.2 |
| DOC-05 | Extrato do feed diário UM-01, novembro (v1) | AAVH | diário | CSV de leituras; 15/11 com estado "ausente" |
| DOC-06 | Leitura de ciclo / fatura de novembro | AAVH | 04/12/2035 | Ciclo 01/11 00:00–30/11 24:00; 13.000 m³; nº do medidor; leituras inicial e final do registrador |
| DOC-07 | Nota técnica de recuperação do registro de 15/11 (v2) | AAVH | 07/12/2035 | 580 m³; método (memória do datalogger); trilha de auditoria; certificado de verificação do medidor válido |
| DOC-08 | Confirmação de recebimento parcial | Fundo | 30/11/2035 17:00 | US$ 350.000; data de crédito; referência "Parcela 2035"; saldo informado US$ 150.000 |
| DOC-09 | Notificação de inadimplemento | Fundo → Campus LLC | 03/12/2035 | Texto em 7.2 |
| DOC-10 | Comunicação de Achado Técnico CAT-2035-11-B | Pacto | 10/12/2035 | Texto em 7.2 |
| DOC-11 | Contestação | Campus LLC | 14/12/2035 | Alega possível corrupção do registro recuperado; pede revisão do Painel; não discute a regra |
| DOC-12 | Parecer do Painel Técnico | Perito nomeado | 08/01/2036 | Registro íntegro (trilha de auditoria e verificação do medidor); excesso de 500 m³ segundo a regra; "não avalia dano nem responsabilidade jurídica" |
| DOC-13 | Autorização e demanda de saque parcial | Fundo (minuta Pacto) | 18/12/2035 | Texto em 7.2 |
| DOC-14 | Aviso de pagamento e redução de cobertura | Banco Exemplar | 20/12/2035 | Pago US$ 150.000; cobertura remanescente US$ 350.000; exigência contratual de recomposição a cargo do ordenante |
| DOC-15 | Confirmação de crédito | Fundo | 20/12/2035 | US$ 150.000 recebidos; parcela 2035 quitada (US$ 500.000) |
| DOC-16 | Determinação do Fiscal do Acordo | Município | 10/01/2036 | Plano corretivo até 11/02/2036; nova verificação no próximo período de conservação; nenhuma penalidade monetária |
| DOC-17 | Notificação de venda do ativo | Campus LLC | 14/01/2036 | Contrato de compra e venda **de ativos** com Ponte Alta Infra LLC; fechamento condicionado; pedido de consentimento ao Município |
| DOC-18 | Pacote de Continuidade | Pacto | 15/01/2036 | Texto em 7.2 |

### 7.2 Textos-modelo dos documentos centrais

**DOC-01 — Excerto do Acordo (ABC-CH)**

> **4.2 Aporte anual.** A Devedora pagará ao Fundo Horizonte US$ 500.000 até 30 de novembro de cada ano de 2034 a 2048, na conta indicada no Anexo B. Considera-se pago o valor creditado e confirmado pelo Fundo.
> **4.4 Independência.** A obrigação de aporte não será reduzida, suspensa ou compensada em razão de descumprimento, controvérsia ou achado relativo a qualquer outra obrigação deste Acordo.
> **5.1 Garantia.** A Devedora manterá carta de crédito standby em favor do Fundo, de US$ 500.000, admitidos saques parciais.
> **5.3 Acionamento.** Persistindo saldo após 10 Dias Úteis da notificação do Fundo, o Fundo poderá apresentar demanda ao emissor até o valor do saldo.
> **5.4 Recomposição.** Honrado um saque, a Devedora recomporá a cobertura ao valor de 5.1 em até 30 dias corridos, prorrogados ao Dia Útil seguinte quando o prazo cair em dia não útil.
> **7.1 Água da rede.** O consumo de água entregue pela AAVH na ligação UM-01 será apurado por Dia de Medição.
> **7.2 Condição normal.** Em cada mês, a soma dos dias normais não excederá 500 m³ multiplicados pelo número desses dias.
> **7.3 Período de conservação.** Quando a AAVH publicar Aviso de Período de Conservação com início e fim, a soma dos dias abrangidos não excederá 350 m³ multiplicados pelo número desses dias. Aviso publicado com menos de 24 horas de antecedência produz efeito 24 horas após a publicação.
> **7.4 Apuração por blocos.** Os blocos são apurados separadamente; folga de um não compensa excesso do outro.
> **7.5 Dados.** Dados ausentes não serão presumidos. Retificações conservam a versão anterior e seu motivo.
> **9.1 Acompanhamento.** O Município e o Fundo nomeiam conjuntamente o Administrador de Obrigações, cujo custo é suportado pela Devedora. A Devedora não poderá substituí-lo unilateralmente.
> **11.1 Contestação.** Qualquer Parte pode contestar um achado técnico em 10 Dias Úteis, perante o Painel Técnico, que emitirá parecer em 15 Dias Úteis.
> **11.3 Determinação.** Com base no parecer, o Fiscal do Acordo poderá determinar plano corretivo e nova verificação. Nada neste Acordo cria penalidade monetária pela Obrigação 7 nem afeta licenças ou direitos de terceiros.
> **14.1 Cessão.** A transferência do Campus a terceiro exige instrumento de assunção de todas as obrigações e pendências, registrado, e consentimento escrito do Município, não negado sem razão. Até isso, a Devedora permanece responsável.
> **14.2 Mudança de controle.** A transferência de participações da Devedora não altera a Devedora e deve ser notificada em 10 Dias Úteis.

**DOC-04 — Aviso de Período de Conservação**

> AAVH — Aviso AC-2035-03 · Publicado em 09/11/2035, 16:00 EST.
> Em razão da redução de reservação, a AAVH declara Período de Conservação para grandes consumidores de 11/11/2035 00:00 a 20/11/2035 23:59 EST. Este aviso é uma medida operacional da AAVH. Ele não modifica contratos de terceiros, que só o adotam quando assim preveem.

**DOC-09 — Notificação de inadimplemento**

> Fundo Horizonte → Campus Horizonte LLC · 03/12/2035.
> Referência: ABC-CH, cl. 4.2 e 5.3. Parcela de 2035: devido US$ 500.000; recebido e confirmado US$ 350.000 (30/11/2035); saldo US$ 150.000. Prazo de cura: 10 Dias Úteis, até 17/12/2035. Persistindo o saldo, o Fundo poderá apresentar demanda à carta de crédito SB-2033-017. Esta notificação não trata da cláusula 7.

**DOC-10 — Comunicação de Achado Técnico CAT-2035-11-B**

> Pacto → Campus LLC, Fiscal do Acordo, Fundo · 10/12/2035.
> Obrigação: ABC-CH cl. 7.3 — período de conservação de 11 a 20/11/2035 (Aviso AC-2035-03).
> Evidência: feed diário UM-01 (DOC-05); leitura de ciclo (DOC-06); registro recuperado de 15/11, v2 (DOC-07).
> Resultado técnico: bloco de conservação = 4.000 m³ (10/10 dias); orçamento = 3.500 m³; faixa do teste [3.920; 4.080] → **acima da regra em 500 m³ nominais**. Bloco normal = 9.000 m³ (20/20 dias); orçamento 10.000 m³ → dentro da regra.
> Histórico: em 21/11, inconclusivo (9/10 dias). Em 04/12, achado limitado por inferência a partir da leitura de ciclo (≥ 3.560 m³).
> Este achado **não** é decisão, não avalia dano ambiental e não altera a Obrigação 4. Prazo de contestação: 24/12/2035.

**DOC-13 — Autorização e demanda de saque parcial**

> Fundo Horizonte (titular) → Banco Exemplar · 18/12/2035, 10:00.
> Pela carta de crédito SB-2033-017, demandamos o pagamento de US$ 150.000. Declaramos que: (i) a parcela de 2035 do ABC-CH tem saldo devido de US$ 150.000; (ii) a Devedora foi notificada em 03/12/2035; (iii) o prazo de cura terminou em 17/12/2035 sem pagamento. Anexos: DOC-08 e DOC-09.
> [assinado eletronicamente — papel: Fundo Horizonte, Diretoria]. Minuta preparada pela Pacto. A Pacto não assina nem recebe valores.

**DOC-18 — Pacote de Continuidade**

> Pacto → Município, Fundo, Campus LLC, Ponte Alta Infra LLC · 15/01/2036.
> Evento: venda **de ativos** anunciada em 14/01/2036. Devedora atual: **Campus Horizonte LLC** (inalterada até o cumprimento da cl. 14.1).
> Obrigações vigentes: Aporte (próxima parcela 30/11/2036); Água (cl. 7).
> Situação: parcela 2035 quitada (US$ 500.000 confirmados); achado de água decidido, plano corretivo pendente até 11/02/2036; garantia com cobertura de US$ 350.000, recomposição de US$ 150.000 pendente, **no prazo** até 22/01/2036.
> Para habilitar a transição: (1) instrumento de assunção registrado; (2) consentimento escrito do Município; (3) carta de crédito recomposta ou substituída em favor do Fundo.
> Histórico completo (versões, leituras, achados, decisões) exportável à nova proprietária e a qualquer substituto da Pacto.

---

## 8. Dados

### 8.1 Leituras diárias UM-01 (`leituras_um01_nov2035.csv`)

| data | bloco | versao | valor_m3 | estado | disponivel_em | doc |
|---|---|---|---|---|---|---|
| 2035-11-01 | normal | 1 | 450 | válido | 2035-11-02 09:00 | DOC-05 |
| 2035-11-02 | normal | 1 | 450 | válido | 2035-11-03 09:00 | DOC-05 |
| 2035-11-03 | normal | 1 | 450 | válido | 2035-11-04 09:00 | DOC-05 |
| 2035-11-04 | normal | 1 | 450 | válido | 2035-11-05 09:00 | DOC-05 |
| 2035-11-05 | normal | 1 | 450 | válido | 2035-11-06 09:00 | DOC-05 |
| 2035-11-06 | normal | 1 | 450 | válido | 2035-11-07 09:00 | DOC-05 |
| 2035-11-07 | normal | 1 | 450 | válido | 2035-11-08 09:00 | DOC-05 |
| 2035-11-08 | normal | 1 | 450 | válido | 2035-11-09 09:00 | DOC-05 |
| 2035-11-09 | normal | 1 | 450 | válido | 2035-11-10 09:00 | DOC-05 |
| 2035-11-10 | normal | 1 | 450 | válido | 2035-11-11 09:00 | DOC-05 |
| 2035-11-11 | alerta | 1 | 380 | válido | 2035-11-12 09:00 | DOC-05 |
| 2035-11-12 | alerta | 1 | 380 | válido | 2035-11-13 09:00 | DOC-05 |
| 2035-11-13 | alerta | 1 | 380 | válido | 2035-11-14 09:00 | DOC-05 |
| 2035-11-14 | alerta | 1 | 380 | válido | 2035-11-15 09:00 | DOC-05 |
| 2035-11-15 | alerta | 1 |  | ausente | 2035-11-16 09:00 | DOC-05 |
| 2035-11-15 | alerta | 2 | 580 | recuperado-validado | 2035-12-07 11:00 | DOC-07 |
| 2035-11-16 | alerta | 1 | 380 | válido | 2035-11-17 09:00 | DOC-05 |
| 2035-11-17 | alerta | 1 | 380 | válido | 2035-11-18 09:00 | DOC-05 |
| 2035-11-18 | alerta | 1 | 380 | válido | 2035-11-19 09:00 | DOC-05 |
| 2035-11-19 | alerta | 1 | 380 | válido | 2035-11-20 09:00 | DOC-05 |
| 2035-11-20 | alerta | 1 | 380 | válido | 2035-11-21 09:00 | DOC-05 |
| 2035-11-21 | normal | 1 | 450 | válido | 2035-11-22 09:00 | DOC-05 |
| 2035-11-22 | normal | 1 | 450 | válido | 2035-11-23 09:00 | DOC-05 |
| 2035-11-23 | normal | 1 | 450 | válido | 2035-11-24 09:00 | DOC-05 |
| 2035-11-24 | normal | 1 | 450 | válido | 2035-11-25 09:00 | DOC-05 |
| 2035-11-25 | normal | 1 | 450 | válido | 2035-11-26 09:00 | DOC-05 |
| 2035-11-26 | normal | 1 | 450 | válido | 2035-11-27 09:00 | DOC-05 |
| 2035-11-27 | normal | 1 | 450 | válido | 2035-11-28 09:00 | DOC-05 |
| 2035-11-28 | normal | 1 | 450 | válido | 2035-11-29 09:00 | DOC-05 |
| 2035-11-29 | normal | 1 | 450 | válido | 2035-11-30 09:00 | DOC-05 |
| 2035-11-30 | normal | 1 | 450 | válido | 2035-12-01 09:00 | DOC-05 |

### 8.2 O que se sabe em cada momento (água)

| Momento | Dias com dado | Normal | Conservação | Total conhecido | Resultado normal | Resultado conservação |
|---|---|---:|---:|---|---|---|
| 21/11 09:00 | 9/10 no bloco | — | 3.420 (9 dias) | — | em apuração | **Inconclusivo**: faixa [3.351,6; 3.488,4] não prova excesso, e falta 1 dia |
| 01/12 09:00 | 29/30 | 9.000 (20/20) | 3.420 (9/10) | 12.420 observados; **completo desconhecido** | Dentro (faixa 8.820–9.180 ≤ 10.000) | Inconclusivo |
| 04/12 14:00 | 29/30 + leitura de ciclo | 9.000 | inferido: 13.000 − 9.000 = 4.000 | 13.000 (fonte: ciclo) | Dentro | **Achado limitado por inferência**: base conservadora 0,98 × 13.000 − 1,02 × 9.000 = **3.560 > 3.500** |
| 07/12 11:00 | 30/30 | 9.000 | 4.000 | 13.000 (diário reconcilia com o ciclo) | Dentro | **Acima da regra**: faixa [3.920; 4.080] |

Visão mensal só com a regra normal: 13.000 ≤ 15.000. Aparece apenas como "o que uma apuração mensal mostraria", para expor o erro de escopo, **não** como uma alternativa incompetente atribuída a alguém.

### 8.3 Lançamentos financeiros (`lancamentos.csv`)

| evento | conta | tipo | valor_usd | confirmado |
|---|---|---|---|---|
| E06 | beneficio | pagamento informado pelo devedor | 350000 | não |
| E07 | beneficio | recebimento confirmado pelo Fundo | 350000 | sim |
| E14 | garantia | pedido de saque apresentado | 150000 | não |
| E15 | garantia | saque honrado pelo emissor | 150000 | sim |
| E16 | beneficio | recebimento confirmado pelo Fundo (origem: garantia) | 150000 | sim |

---

## 9. Matriz de autorização

| Ação | Ator autorizado | Evidência necessária | Efeito permitido | Bloqueio/limite |
|---|---|---|---|---|
| Aprovar ou alterar ficha | Partes do acordo (Município, Fundo, Campus LLC) | Texto da cláusula; aditivo assinado | Ativar ou versionar regra | Pacto e IA só propõem. Regra nova não vale para o passado. |
| Publicar período de conservação | AAVH | Aviso com início e fim | Ativar a regra 7.3 pelo acordo | Sem o acordo, o aviso não cria obrigação privada |
| Registrar ou retificar leitura | AAVH | Registro do medidor; motivo | Nova versão | A Pacto não edita valores; versão anterior é preservada |
| Calcular teste | Pacto (automático, reproduzível) | Leituras + ficha vigente | Resultado técnico | Sem dados suficientes → inconclusivo; nunca "dentro" por falta |
| Registrar achado limitado por inferência | Pacto | Segunda fonte que permita limite conservador | Estado "achado limitado" | Indica método; não aciona consequência |
| Comunicar achado | Pacto | Evidência suficiente | Abre prazo de contestação | Não é decisão |
| Contestar | Qualquer Parte; moradores pelo canal público (reclamação, não contestação formal) | Fundamento escrito | Estado "contestado" | Não apaga o resultado técnico |
| Emitir parecer técnico | Painel Técnico | Documentos, trilha de auditoria | Parecer | Não decide responsabilidade jurídica nem dano |
| Determinar plano corretivo | Fiscal do Acordo | Parecer | Obrigação de apresentar plano | Sem multa; sem efeito sobre licenças |
| Notificar inadimplemento | Fundo | Confirmação de recebimento parcial | Inicia cura | Só o Fundo |
| Autorizar e apresentar saque | Fundo (titular) | Fim da cura; saldo | Pedido ao banco | Até o saldo; Pacto só redige minuta |
| Honrar ou recusar saque | Banco Exemplar | Apresentação conforme o instrumento | Pagamento; redução de cobertura | Recusa mantém saldo aberto e cobertura intacta |
| Confirmar recebimento | Fundo | Crédito em conta | Recebido acumulado | Único lançamento que soma ao benefício recebido |
| Recompor garantia | Campus LLC, via banco | Aditivo ou nova carta | Cobertura volta a 500 mil | "Atrasada" só depois de 22/01/2036 |
| Anunciar venda | Campus LLC | Contrato de compra e venda | Estado "mudança anunciada" | Não troca o devedor |
| Habilitar transição | Município (consentimento) + Campus LLC e compradora (assunção) | Itens 1–3 do DOC-18 | Troca do devedor no registro | Nunca por edição de cadastro |
| Exportar histórico | Partes; substituto da Pacto | Pedido | Arquivo completo | Sem aprisionar dados |
| **Avançar o replay** | **Espectador (avaliador)** | — | Mostra o próximo evento já roteirizado | **Não confere poder algum.** O espectador não aprova, contesta, saca nem decide. Os botões dizem "ver próximo evento", nunca "aprovar". |

---

## 10. Contas financeiras

| Momento | Devido | Recebido confirmado | Saldo devido | Pedido em curso | Cobertura da garantia | A recompor |
|---|---:|---:|---:|---:|---:|---:|
| 29/11 | 500.000 | 0 | 500.000 (não vencido) | 0 | 500.000 | 0 |
| 30/11 17:00 | 500.000 | 350.000 | 150.000 | 0 | 500.000 | 0 |
| 03/12–17/12 | 500.000 | 350.000 | 150.000 (em cura) | 0 | 500.000 | 0 |
| 18/12 10:00 | 500.000 | 350.000 | 150.000 | 150.000 | 500.000 | 0 |
| 20/12 11:00 (banco paga) | 500.000 | 350.000 | 150.000 | 0 (honrado; crédito a confirmar) | **350.000** | 150.000 |
| 20/12 16:00 (Fundo confirma) | 500.000 | **500.000** | **0** | 0 | 350.000 | 150.000 — no prazo até 22/01/2036 |

Regras de tela:
- "Recebido" soma apenas confirmações do Fundo: 350 + 150 = 500 (conferido em código).
- Pedido, pagamento do banco e confirmação do Fundo são **um** recebimento em três etapas.
- O dinheiro do banco é recebimento do benefício; não é receita da Pacto nem pagamento do devedor. O ressarcimento do banco pelo ordenante fica fora da demo.

---

## 11. Economia

### 11.1 A alternativa equivalente (US$ 250 mil/ano, hipótese)

A alternativa entrega **o mesmo escopo, com competência**. O que muda é a falta de reuso e de procedimentos já montados — esse é o ponto que a hipótese da Pacto precisa provar.

| Componente da alternativa | US$ mil/ano |
|---|---:|
| Coordenação interna de obrigações (0,6 pessoa, com encargos) | 90 |
| Assessoria jurídica externa (fichas, notificações, minutas) | 40 |
| Especialista hídrico para rotina e divergências | 45 |
| Administração do fundo e da garantia (terceiro) | 35 |
| Ferramentas e conferência de dados | 15 |
| Apoio ao acesso e à contestação do anfitrião e moradores | 25 |
| **Total** | **250** |

**Com a Pacto, custos retidos de US$ 50 mil/ano:** coordenação interna de 0,25 pessoa (~37,5) e jurídico pontual (~12,5).

### 11.2 Conta principal (horizonte de 3 anos, USD constantes de 2026, sem desconto)

| | Ano 1 (caixa) | Anos 2 e 3 (caixa, cada) | Total em 3 anos | Média anual equivalente |
|---|---:|---:|---:|---:|
| Com Pacto | 60 + 120 + 50 = **230** | 120 + 50 = **170** | **570** | **190** |
| Alternativa | 250 | 250 | 750 | 250 |
| Diferença | **+20** | **+80** | **+180** | **+60** |

A diferença de US$ 60 mil/ano é média. No primeiro ano ela é de apenas US$ 20 mil, por causa da implantação. Com alternativa de 250, o teto de assinatura que ainda empata é 250 − 50 − 20 = **US$ 180 mil**.

### 11.3 Sensibilidade (saída de `gerar_cenario.py`)

| Caso | Pacto (anual equivalente) | Alternativa | Diferença |
|---|---:|---:|---:|
| Base | 190,0 | 250 | +60,0 |
| Alternativa custa 190 | 190,0 | 190 | 0 |
| Alternativa custa 130 | 190,0 | 130 | −60,0 |
| Custos retidos de 80 | 220,0 | 250 | +30,0 |
| Implantação de 120 | 210,0 | 250 | +40,0 |
| Horizonte de 2 anos | 200,0 | 250 | +50,0 |
| Desconto de 10% a.a. | 194,1 | 250 | +55,9 |
| Extraordinários de 30/ano | 220,0 | 250 | +30,0 |
| Assinatura 150 e retidos 70 | 240,0 | 250 | +10,0 |
| **Conjunto desfavorável** (retidos 80, implantação 120, alternativa 220) | 240,0 | 220 | **−20,0** |

**Lado da Pacto** (v4 §11.3): com custo direto de 90, a contribuição é 30 (25%); com 120, zero. Nenhum custo foi cotado.

**O que a demo diz:** "Cenário de preço: US$ 60 mil de implantação + US$ 120 mil/ano, comparado a uma alternativa hipotética de US$ 250 mil/ano. Economia não validada." Fundo, garantia e capex nunca aparecem como receita.

---

## 12. Escopo, casos adversos, critérios de aceite e narração

### 12.1 Escopo

| Essencial | Opcional (se sobrar tempo) | Fora |
|---|---|---|
| Replay com 6 checkpoints e 20 eventos | Ficha assistida por IA ao vivo (só se acrescentar algo; senão pré-processada e rotulada) | Login, contas, sensores, conexão bancária, custódia |
| Ficha A e ficha B com cláusula ao lado | Alternância de visão: proprietário / anfitrião (resumo público) | Vários campi, mineração, Brasil operacional |
| Calendário de blocos e "por que inconclusivo?" | Painel de casos adversos (12.2) como toggles | Multas, cálculo de dano, decisão automatizada |
| Contas financeiras em duas colunas | Exportar pacote em PDF sintético | Integração real com fornecedora de água |
| Documentos sintéticos abríveis (ao menos DOC-01, 04, 09, 10, 13, 18) | Narração em áudio | Identidade visual elaborada antes do fluxo |
| Painel de negócio: comprador, preço de cenário, alternativa, 2035, limites | | |
| Selo permanente "dados sintéticos" | | |

### 12.2 Casos adversos e tratamento

| Caso | O que muda | Estado correto |
|---|---|---|
| Banco recusa a demanda por discrepância documental | Sem pagamento | Saldo segue 150 mil; cobertura segue 500 mil; Fundo pode reapresentar |
| Devedor paga os 150 mil durante a cura | Sem saque | Recebido 500 mil; cobertura intacta; nada a recompor |
| Registro de 15/11 nunca é recuperado e o ciclo não é alinhado ao mês | Sem inferência | Bloco segue inconclusivo; a Pacto registra pendência de dados, sem "dentro" |
| Painel acolhe a contestação (registro inválido) | 15/11 volta a "sem dado válido" | Resultado "não calculável" ou limitado ao que outra fonte provar; sem determinação |
| Bloco perto do limite (ex.: 3.480 m³) | Faixa [3.410; 3.550] atravessa 3.500 | Inconclusivo — revisão técnica |
| Aviso publicado com menos de 24 h | Efeito postergado | Regra de conservação começa 24 h após a publicação |
| Venda de **ações** em vez de ativos | Pessoa jurídica igual | Devedor inalterado; notificação pela cl. 14.2; sem assunção |
| Recomposição não ocorre até 22/01/2036 | Prazo vence | "Em atraso" **somente a partir de 23/01/2036** |
| Plano corretivo recebido em 05/02 | Plano protocolado | "Plano recebido — implementação a verificar"; achado de novembro permanece no histórico |
| Fiscal tenta aplicar multa | Ação não prevista | Bloqueada: o acordo não prevê penalidade monetária pela cl. 7 |

### 12.3 Critérios de aceite verificáveis

1. Antes de 04/12 14:00 no replay, o total mensal de 13.000 m³ não aparece em nenhum lugar. O total mostrado é "12.420 observados, completo desconhecido".
2. Entre 16/11 e 07/12, 15/11 aparece como "ausente" e nunca como 0.
3. Em 21/11, o bloco de conservação mostra "inconclusivo" e o botão "por que?" exibe a faixa [3.351,6; 3.488,4] e "falta 1 dia".
4. Em 04/12, aparece "achado limitado por inferência", com a conta 0,98 × 13.000 − 1,02 × 9.000 = 3.560.
5. Em 07/12, o bloco mostra 4.000 m³, faixa [3.920; 4.080], "acima da regra", e a versão v1 de 15/11 continua visível no histórico.
6. A visão mensal (13.000 ≤ 15.000) é rotulada como "apuração mensal — não é a regra do acordo".
7. Nenhuma tela soma pedido, pagamento do banco e confirmação: "recebido" passa de 350 a 500 apenas em 20/12 16:00.
8. A cobertura mostra 500.000 até 20/12 11:00 e 350.000 depois.
9. Em 15/01/2036, a recomposição aparece como "pendente — no prazo até 22/01/2036", nunca "atrasada".
10. Em 15/01/2036, o devedor exibido continua "Campus Horizonte LLC", com "transição pendente (0/3 itens)".
11. O achado de água nunca altera valores da Obrigação A.
12. Todo documento aberto exibe o selo sintético no topo e no rodapé.
13. Nenhum botão do espectador tem rótulo de ação de ator (aprovar, contestar, sacar, decidir).
14. `gerar_cenario.py` roda sem erro e os CSVs da demo são os mesmos que ele gera.
15. Uma pessoa que não conhece o projeto consegue responder, depois de 4 minutos: quem paga a Pacto, o que ela não decide e por que o dado ausente não ficou verde.

### 12.4 Texto de narração (~2 minutos)

> Este é o Campus Horizonte, um data center fictício de 100 megawatts num município da Pensilvânia, em 2035. Para ser construído, ele assinou um acordo com a cidade e com um fundo comunitário: pagar 500 mil dólares por ano e limitar a água que recebe da rede, com um limite mais apertado quando a fornecedora declara um período de conservação.
>
> A Pacto é contratada pelo proprietário, mas nomeada pela cidade e pelo fundo. O trabalho dela é manter essas promessas operáveis: saber qual regra vale, o que a evidência permite concluir e quem pode agir.
>
> Em 9 de novembro, a fornecedora anuncia dez dias de conservação. O acordo adota esse aviso, então a regra muda só nesses dias. No dia 15, a leitura do medidor se perde. A Pacto não preenche o buraco: com nove dias, ainda não dá para dizer se houve excesso — e isso não é verde.
>
> No dia 30, o aporte chega pela metade. Recebido é o que o fundo confirma, e o aporte continua devido, aconteça o que acontecer com a água.
>
> Em dezembro, a fatura da fornecedora já permite um achado limitado. Depois, o registro perdido aparece: 580 metros cúbicos. O período de conservação fechou 500 acima da regra — algo que a média do mês esconderia. O proprietário contesta. Um perito revisa. A Pacto não decide.
>
> Sem o saldo do aporte, o fundo aciona a garantia. Pedir não é receber: o dinheiro só conta quando o fundo confirma, e a garantia fica menor até ser recomposta.
>
> Em janeiro, o campus é vendido. O nome do comprador não apaga nada: as pendências seguem junto até que o novo dono assuma por escrito.
>
> Essa é a Pacto em 2035: compromissos que continuam valendo durante a operação.

---

## 13. O que a demo demonstra e o que não demonstra

| Demonstra | Não demonstra | Ainda é decisão de construção | Validação empresarial posterior |
|---|---|---|---|
| Coerência entre cláusula, dado, estado e ação em 20 eventos | Validade jurídica das cláusulas na Pensilvânia | Forma visual do replay; densidade de cada cena | Disposição a pagar de proprietários |
| Tratamento correto de dado ausente, inferência, retificação e faixa | Precisão de medidores reais ou fidelidade de feeds de fornecedoras | Se a ficha assistida por IA é ao vivo ou pré-processada | Aceitação por municípios e fundos da nomeação conjunta |
| Separação benefício × cobertura; pedido × recebimento | Comportamento de bancos reais | Idioma final (PT-BR recomendado) | Custo real de servir (hoje há premissa de 90 mil) |
| Separação técnico × decisão × consequência | Aceitação comunitária ou redução de conflito | Quantos documentos abríveis | Existência de alternativas mais baratas |
| Continuidade numa venda de ativos | Redução de custo de capital ou prazo de aprovação | Painel de casos adversos | Universo de acordos elegíveis e retenção |
| Uma conta econômica explícita com sensibilidade | Que a economia de US$ 60 mil/ano existe | — | Responsabilidade por erro e seguro |

**Ponto crítico.** O que mais convence na demo — a regra por blocos revelando o excesso — também pode ser feito por uma equipe competente com planilha. A demo deve dizer isso e apostar no conjunto: procedimento aceito entre partes, histórico versionado, consequência encaminhada e continuidade. Não deve apostar no cálculo.

---

## 14. Recomendação e objeções que poderiam mudar a decisão

**Construir:** o replay de seis cenas descrito na seção 4, com os dados da seção 8, a matriz da seção 9 como regra de interface e o painel de negócio da seção 11. Esforço estimado com base na v4 §22: ~3 h para dados, regras e textos (este documento já cobre a maior parte); ~8 h para o replay; ~3 h para verificar os critérios de 12.3; o restante para vídeo e margem.

**Objeções que realmente poderiam mudar a escolha:**

1. **Densidade.** Seis cenas com inferência, contestação, garantia e venda podem passar de 4 minutos ou confundir. *Se o teste de 12.3 (item 15) falhar com uma pessoa,* corte a cena 4 de duas etapas para uma (sem a inferência) antes de cortar a venda.
2. **Originalidade percebida.** Um avaliador pode ver "software de compliance com dashboard". *Se isso aparecer no red team,* traga para a primeira tela a frase "nomeada pela cidade, paga pelo dono, não decide" e o momento do dado ausente.
3. **Credibilidade da alternativa de 250 mil.** Se a composição de 11.1 parecer inflada, a economia vira propaganda. *Mitigação:* mostrar a sensibilidade na mesma tela, incluindo o caso desfavorável de −20.
4. **Por que 2035 fraco na demo.** O replay mostra o funcionamento, não o porquê do horizonte. *Se faltar,* o painel de negócio precisa de três linhas sobre obrigações duradouras, mudanças de dono e reuso por carteira (v4 §9), com [FATO] separado de [CENÁRIO].
5. **Idioma.** Se Lucas preferir inglês, os documentos sintéticos e a narração precisam ser traduzidos. É ~1–2 h a mais; decidir antes de escrever os textos finais.

**Pergunta só para você:** o idioma final da demo (PT-BR, como a v4 recomenda, ou inglês). O resto foi fechado aqui e pode ser revisto.

---

## 15. Fontes desta etapa

| Ref. | Fonte | Uso | Limite |
|---|---|---|---|
| F01 | SRBC — Data Centers (página regulatória), publicada/atualizada em 2026: https://www.srbc.gov/regulatory/data-centers/ | Limiar de 20.000 gpd (média de 30 dias); ABR(e) para água pública; uma autorização hyperscale até o início de 2026 | Não detalha relato ou medição exigidos |
| F02 | SRBC — Public Hearing Requirement for Data Centers Seeking ABR(e): https://www.srbc.gov/regulatory/data-centers/docs/ABR(e)-determination.pdf | Exigência de audiência pública | Data da determinação não confirmada |
| F03 | PA DEP — "DEP Declares Drought Conditions in 25 Counties", 06/10/2025: https://www.pa.gov/agencies/dep/newsroom/2025-10-06-dep-declares-drought-conditions-in-25-counties | Watch/warning voluntários (5–10%, 10–15%); emergência pelo Governador; medidas próprias dos sistemas públicos | Comunicado; não é o regulamento |
| F04 | PA DEP — "Drought Watch Remains for 13 Counties, Clinton County moved to Drought Warning": https://www.pa.gov/agencies/dep/newsroom/drought-watch-remains-for-13-counties-clinton-county-moved-to-drought-warning | Lancaster, Dauphin e York em watch/warning no passado recente | Episódio histórico |
| R10 | ESD — CIF Guidance (via v4) | Pagador ≠ escolhedor da assessoria | Voluntário |
| Etapa 1 | Página municipal de Lancaster (lida em 29/11/2026) | Molde de cláusulas | Resumo, não a íntegra |
