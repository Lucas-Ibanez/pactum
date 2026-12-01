# Pacto — roteiro fechado do MVP do case

**Versão:** 1.0 do roteiro, baseada na tese oficial v4.  
**Data de preparação:** 29/11/2026, Brasília.  
**Autor do case:** Lucas Ibanez.  
**Objetivo:** especificar uma demonstração funcional da empresa imaginada em 2035. Não constitui produto de produção ou experimento comercial.

**Leitura dos rótulos:** [FATO] identifica fonte externa; [DECISÃO] fecha uma escolha de construção; [CENÁRIO] é ficção; [HIPÓTESE] é premissa não validada; [PENDENTE] é trabalho ainda não realizado. Todos os dados, atores, documentos, poderes e acontecimentos do caso são sintéticos, salvo as fontes externas explicitamente separadas.

## 1. Decisão central

**[DECISÃO] O MVP contará a história do fechamento de um acordo em um campus: a água exige revisão, o benefício continua devido e uma venda anunciada precisa carregar as pendências.**

Pergunta que orienta a experiência:

> O que este campus prometeu, o que conseguimos comprovar e quem pode agir agora?

Avaliador acompanha uma responsável pelos compromissos do proprietário. A visão do fiscal e da entidade beneficiária torna o mesmo processo examinável. Não haverá oito logins: cada ação da história informa qual ator fictício a praticou.

**O que queremos tornar compreensível:** Pacto é um serviço de acompanhamento de acordos. Conecta regra, evidência, responsável e consequência; não termina na publicação de um indicador.

**Percurso principal:** aproximadamente 3–4 minutos. Documentos e detalhes são opcionais para exploração. O vídeo obrigatório de processo é outra entrega, de até três minutos; o roteiro da demo não o substitui.

## 2. Região e instalação escolhidas

| Elemento | Decisão |
|---|---|
| País | Estados Unidos |
| Estado | Pensilvânia |
| Referência regional | Condado de Lancaster |
| Município narrativo | Vale Horizonte, fictício; não é a cidade real de Lancaster |
| Instalação | Campus Horizonte, fictício, em terreno industrial requalificado no cenário |
| Dimensão de contexto | 100 MW, sem participar da conta de água ou definir automaticamente preço |
| Momento observado | Fechamento de novembro de 2035, com eventos até 17/12/2035 |
| Fuso operacional | America/New_York; datas de volume são dias civis locais |
| Língua do artefato | PT-BR; nomes e explicações adaptados ao leitor do case |
| Base monetária | USD constantes de 2026 em todas as contas, mesmo dentro da narrativa de 2035 |

### 2.1 Por que essa região

**[FATO]** O resumo oficial do CBA de Lancaster descreve compromissos financeiros e ambientais, relatórios e meios de exigir cumprimento. É um precedente concreto para as perguntas do caso [G01].

**[INFERÊNCIA]** A região permite manter a âncora documental já escolhida e desenvolver o mecanismo sem abrir um segundo sistema institucional. Não demonstramos que seja o melhor mercado comercial. Não há previsão de seca em uma localidade real em novembro de 2035.

**[DECISÃO]** Sem endereço real, coordenadas, polígono cadastral, nome de morador ou associação do campus a uma empresa existente. Um mapa só deve indicar a referência regional e rotular a localização narrativa como fictícia. Brasil permanece aplicação futura a investigar, sem uma segunda operação no MVP.

### 2.2 Correção regulatória incorporada

**[FATO]** O DEP da Pensilvânia distingue avisos informativos de seca e declaração de emergência com requisitos obrigatórios e aprovação final do governador [G02].

**[DECISÃO]** O gatilho do exemplo será um **boletim operacional da prestadora fictícia SAVH**, identificada expressamente no acordo. A obrigação deriva da cláusula fictícia, não de suposta lei estadual que imponha 350 m³/dia. O boletim não será apresentado como decreto real ou como mudança de regra feita pela Pacto.

O cenário não reproduz valores, prazos ou poderes do CBA real de Lancaster. Não é minuta para assinatura ou implementação em uma instalação real.

## 3. Cliente, papéis e legitimidade

**[CENÁRIO]** Campus Horizonte LLC é proprietária e devedora. Contrata a Pacto para o acompanhamento delimitado e financia honorários separados do benefício. Seu gestor é possível caminho de expansão por carteira, não um segundo pagador pela mesma entrega.

| ID no pacote | Ator fictício | Função e limite |
|---|---|---|
| owner | Campus Horizonte LLC | Devedor; paga serviço; responde por correção e recomposição |
| operator | Horizonte Operações LLC | Fornece acesso; apresenta questão técnica; não substitui o devedor |
| municipality | Município de Vale Horizonte | Fiscal do acordo; encaminha a obrigação hídrica no âmbito assumido pelo cenário |
| foundation | Fundação Horizonte Comunitário | Pessoa jurídica que administra o programa Fundo Horizonte; recebe o aporte e é beneficiária da garantia |
| supplier | Serviço de Abastecimento de Vale Horizonte, SAVH | Emite boletim e registros de volume de UM-01 |
| pacto | Pacto | Prepara fichas, examina rotina, calcula e coordena encaminhamentos |
| expert | Núcleo Verifica Água | Especialista externo designado para divergência técnica |
| bank | Banco Demonstrativo do Vale | Emite garantia e confirma exame documental e liquidação |
| buyer | Nova Horizonte LLC | Pretendente à aquisição do ativo; ainda não devedora |
| viewer | Avaliador | Navega o replay; não representa um ator ou autoriza recursos |

**Refinamento frente à v4:** “Fundo Horizonte” é um programa de destinação. A beneficiária jurídica é a Fundação. Isso evita tratar um fundo sem pessoa jurídica identificada como titular de conta, direito e garantia.

No cenário, as partes aceitam a designação da Pacto e do especialista. O pagador não pode apagar achados. O fiscal e a Fundação acessam os documentos pertinentes. Moradores têm canal de informação e reclamação; não se presume que um comitê os represente integralmente. Qualificação técnica e poderes jurídicos dos personagens são premissas de ficção, não credenciais demonstradas.

## 4. Arquitetura narrativa

```mermaid
flowchart TD
    A["Mesmo acordo"] --> W["Obrigação de água"]
    A --> F["Obrigação de aporte"]
    W --> R["Revisão e plano"]
    F --> P["Recebimento e garantia"]
    R --> T["Continuidade com pendências"]
    P --> T
```

O desenho preserva dois fluxos. Um achado hídrico não impede automaticamente o benefício. O fechamento do aporte não encerra a obrigação ambiental.

### 4.1 Sequência principal de cenas

| Cena | Pergunta e fala principal | Ação visível | Evidência/resultado |
|---|---|---|---|
| S0 — Contexto | “Uma infraestrutura que opera por anos precisa demonstrar os compromissos que assumiu.” | Apresentar campus, cliente e oferta em uma frase | Um acordo; duas obrigações; serviço remunerado |
| S1 — Fechamento incompleto | “Há uma leitura faltando e uma parcela recebida só em parte.” | Abrir obrigações e ficha da regra | 29/30 dias; total observado 12.420 m³; US$ 350 mil recebidos de US$ 500 mil |
| S2 — A regra muda o teste | “O mês inteiro não é a janela certa para verificar o período de escassez.” | Receber complemento; separar normal e alerta | 13.000 m³ no mês; alerta de 4.000 perante orçamento de 3.500 |
| S3 — Contestar é parte do processo | “O operador questionou a janela. O resultado precisa de revisão identificada.” | Abrir alegação e parecer; encaminhar pedido de plano | Parecer mantém leitura; fiscal solicita plano; direitos de recurso permanecem |
| S4 — Benefício e garantia | “O aporte continua devido. Preparar um pedido não significa receber.” | Mostrar prazo, titular, aceite e confirmação em etapas | Fundação recebe os US$ 150 mil faltantes; garantia remanescente US$ 350 mil |
| S5 — Mudança de proprietário | “A venda foi anunciada. As obrigações e pendências continuam identificadas.” | Conferir pacote de continuidade | Assunção e acessos pendentes; US$ 150 mil a recompor, ainda no prazo |
| S6 — A empresa e a conta | “Pacto é contratada se seu escopo custa menos ou entrega a qualidade necessária frente à alternativa.” | Abrir exemplo econômico e condições de 2035 | Economia apenas hipotética e custos retidos visíveis |

Evitar começo com painel cheio de indicadores. A abertura precisa explicar empresa, comprador e tarefa antes de pedir interpretação das contas.

### 4.2 O que o avaliador faz

Controles principais: **começar caso**, **avançar história**, **ver regra**, **ver evidência**, **ver quem pode agir**, **ver custos** e **reiniciar caso**.

“Avançar história” revela um evento já escrito, com ator e data. Não será rotulado “pagar”, “sacar garantia” ou “aprovar transferência” como se o avaliador tivesse competência. Visões de proprietário, beneficiário e público são filtros demonstrativos, sem autenticação de produção.

As evidências aparecem em contexto, com detalhes sob demanda. O leitor não precisa abrir 22 arquivos para compreender a empresa.

## 5. Acordo e duas obrigações

**[CENÁRIO]** Acordo HZ-2031-01, de 01/01/2031 a 31/12/2045. Extratos didáticos no documento D01. A Pacto atua no escopo aprovado em D02; vigência do acordo não significa contrato comercial de 15 anos com a Pacto.

### 5.1 F1 — aporte

- Parcela principal de US$ 500 mil, vencimento em 30/11/2035, 17h local.
- Recebedora: Fundação, conta segregada do programa Fundo Horizonte.
- Recebimento inicial confirmado: US$ 350 mil.
- Saldo principal devido: US$ 150 mil.
- O exemplo não calcula juros ou outros encargos; não supõe que todas as obrigações reais os dispensem.
- A parcela não depende do resultado hídrico ou da concordância da comunidade com o empreendimento.

### 5.2 G1 — garantia vinculada a F1

- Instrumento SIM-GAR-500, emitido em 02/01/2035, vigente até 31/03/2036.
- Cobertura inicial de US$ 500 mil; não cobre dano hídrico.
- Beneficiária/titular: Fundação. Pacto prepara expediente; Fundação autoriza e banco examina.
- Notificação financeira recebida em 03/12, 14h05. Cinco dias úteis, contados do dia útil seguinte: 4, 5, 6, 7 e 10/12. Cura até 10/12, 17h.
- Antes do pedido: comprovação atualizada do instrumento e declaração do titular de que o saldo continua devido.
- Pedido de US$ 150 mil em 11/12; aceite documental em 12/12; crédito e baixa confirmados em 14/12.
- Recomposição de US$ 150 mil até 21/12, 17h: cinco dias úteis após o crédito.

Calendário didático: segunda a sexta, sem feriados nos intervalos usados. Não é calendário bancário oficial. Os prazos são inventados e não transpostos da lei ou do CBA real.

### 5.3 W1 — água da rede

| Campo | Definição executável do cenário |
|---|---|
| Ponto | Uma ligação UM-01; volume fornecido pela rede nessa fronteira |
| Período | 01 a 30/11/2035, dias civis de America/New_York |
| Regra normal | 500 m³ × quantidade de dias normais |
| Regra de alerta | 350 m³ × quantidade de dias abrangidos pelo boletim |
| Boletim D04 | Emitido em 10/11; vale de 11/11 00h até 21/11 00h, fim exclusivo |
| Apuração | Somar cada categoria de dias separadamente; sem compensação entre normal e alerta |
| Fonte | Exportação SAVH identificada e examinada no protocolo do cenário |
| Falta | Evidência parcial; não completar com zero ou interpolação sem fundamento |
| Contestação | Janela e sobreposição de leitura, com especialista designado |
| Consequência | Comunicação e encaminhamento contratual para plano; sem multa inventada por m³ |

Trata-se de média por bloco, expressa como orçamento de volume. Não é máximo de cada dia, de cada hora ou de toda captação. Não prova ausência de impacto causal.

## 6. Leituras consistentes e ordem de conhecimento

### 6.1 Distribuição final

| Dias | Quantidade | Volume por dia | Total |
|---|---:|---:|---:|
| 1–10 e 21–30, normal | 20 | 450 m³ | 9.000 m³ |
| 11–14 e 16–20, alerta | 9 | 380 m³ | 3.420 m³ |
| 15/11, alerta | 1 | 580 m³ | 580 m³ |
| Mês completo | 30 | — | 13.000 m³ |

Orçamento normal: `20 × 500 = 10.000`. Orçamento do alerta: `10 × 350 = 3.500`. Excesso nominal no alerta: `4.000 − 3.500 = 500 m³`.

A comparação com `30 × 500 = 15.000` serve só para explicar o erro de usar uma janela inadequada. Equipe competente ou concorrente também pode aplicar o teste correto; essa comparação não prova superioridade da Pacto.

### 6.2 O que existe antes do complemento

Na abertura de 03/12, 9h, só há 29 leituras. Normal soma 9.000 e alerta soma 3.420. Total **observado**: 12.420. O total mensal completo é **desconhecido**.

O pacote inicial não contém uma fatura completa, acumulados adjacentes ou outras fontes que permitam inferir os 580 m³. Se contivesse, a inferência teria de ser examinada; não seria correto fingir desconhecimento. O arquivo completo existe no pacote para o construtor, mas não pode alimentar o estado inicial da interface.

### 6.3 Complemento e contestação

D07 chega em 03/12, 11h: início do contador em 106.020 m³ e fim em 106.600 m³; período 15/11 00h a 16/11 00h, fuso −05:00. Diferença 580 m³ em 24h. A ausência era de exportação recebida, não prova de falha física do medidor.

Trata-se de um registro recebido tardiamente, não de alteração silenciosa de uma leitura existente. Preservar exportação v1 e complemento/v2.

Em 04/12, operador alega que o registro abrange 48h. É uma alegação, sem substituir o valor no banco de dados. Em 06/12, especialista verifica timestamps e IDs e mantém o teste. Dano e direitos jurídicos não são decididos nesse parecer técnico.

### 6.4 Faixa didática de qualidade

Aplicar `[0,98V; 1,02V]` ao total de cada bloco, por escolha sintética da v4. Não é um intervalo estatístico nem avaliação metrológica de sensor real.

| Situação | Regra de classificação |
|---|---|
| Cobertura completa e extremo superior ≤ orçamento | Dentro da regra no escopo |
| Extremo inferior > orçamento | Acima da regra; se dados parciais, limitar expressamente o achado |
| Dados ausentes, sem prova suficiente do excesso | Evidência insuficiente |
| Cobertura completa e faixa cruza orçamento | Inconclusivo, requer revisão |

Normal completo: 8.820–9.180, dentro de 10.000. Alerta completo: 3.920–4.080, acima de 3.500. Antes da leitura tardia, não há prova suficiente do resultado completo. Falta de dado não pode ser usada para esconder um excesso que já esteja demonstrado pelos dados presentes.

## 7. Cronologia e estados

| Evento | Data/hora local de conhecimento | Ator e acontecimento | Efeito permitido |
|---|---|---|---|
| E00 | 03/12, 09h | Pacto abre revisão; conhece 29 leituras e recibo parcial | Água insuficiente; aporte350/saldo150; garantia500 |
| E01 | 03/12, 11h | SAVH disponibiliza leitura de 15/11 | Completa evidência; nenhum movimento financeiro |
| E02 | 03/12, 11h30 | Pacto prepara ficha/achado | Alerta acima no teste delimitado |
| E03 | 03/12, 14h | Pacto comunica achado hídrico | Abre prazo de contestação |
| E04 | 03/12, 14h05 | Fundação notifica saldo financeiro, com recebimento registrado | Cura até 10/12,17h |
| E05 | 04/12, 10h | Operador contesta janela | Procedimento em revisão; leitura não apagada |
| E06 | 06/12, 15h | Especialista emite parecer | Revisão técnica concluída, achado mantido |
| E07 | 07/12, 10h | Fiscal encaminha pedido de plano | Prazo explícito12/12,17h |
| E08 | 11/12, 08h45 | Banco atualiza situação da garantia | Cobertura500; sem outro pedido no cenário |
| E09 | 11/12, 10h | Fundação autoriza pedido150 com expediente | Pedido em curso; aporte recebido ainda350 |
| E10 | 12/12, 11h | Banco aceita documentos | Aceite não é crédito |
| E11 | 12/12, 16h | Proprietário apresenta plano | Plano apresentado, eficácia desconhecida |
| E12 | 13/12, 10h | Fiscal registra recebimento tempestivo | Implementação em acompanhamento |
| E13 | 14/12, 11h | Banco confirma crédito150 e baixa | Aporte recebido500; garantia350; recompor150 |
| E14 | 17/12, 09h | Proprietário anuncia venda do ativo | Condições contratuais de transição não atestadas |

Datas da medição, emissão do documento, disponibilização e evento são conceitos diferentes. O roteiro usa o horário de conhecimento no replay para impedir revelação antecipada. Os atores praticam ações fictícias; o espectador apenas as revela.

## 8. Permissões e evidência que habilita a ação

| Ação | Quem pode praticar no cenário | Base necessária | O que não fica autorizado |
|---|---|---|---|
| Ativar ficha operacional | Partes aprovam; Pacto configura | D01–D03 e escopo aceito | IA transformar sugestão em cláusula vigente |
| Aplicar regra de alerta | Pacto calcula conforme acordo | D01 W1/W2 + D04 com ponto e datas | Pacto declarar emergência ou mudar limite |
| Acrescentar leitura | SAVH emite; Pacto recebe/examina | Registro, fonte, unidade e janela D07 | Tratar digitação unilateral como sensor independente |
| Comunicar achado | Pacto | Regra, protocolo e evidência D19 | Multar, condenar ou suspender operação |
| Contestar leitura | Proprietário ou operador autorizado | D02, comunicação e alegação D09 | Apagar o registro contestado |
| Emitir parecer técnico | Especialista designado | D02, D03, D05, D07 e alegação | Decidir controvérsia jurídica ou impacto causal |
| Solicitar plano | Fiscal municipal, no acordo fictício | D01, D10 e encaminhamento D11 | Exercer poderes públicos não estabelecidos |
| Notificar inadimplemento financeiro | Fundação | Obrigação F1, recibo D06 e saldo | Pacto se tornar credora do benefício |
| Preparar expediente da garantia | Pacto | Obrigação, saldo, notificação, prazo e cobertura | Transmitir mandato inexistente |
| Autorizar pedido | Fundação/titular | D14, D20 e D21; saldo atualizado | Avaliador ou proprietário aprovar em seu lugar |
| Aceitar/recusar documentação | Banco | Instrumento e expediente do titular | Contabilizar crédito ainda não confirmado |
| Registrar recebimento/baixa | Pacto reconcilia confirmação bancária | D16, referência única e beneficiário | Crédito duplicado ou recomposição automática |
| Conferir continuidade | Pacto prepara; partes decidem os atos correspondentes | Minuta, anuências, acessos, saldos e pendências | Pacto bloquear registro, efetuar venda ou liberar antigo devedor |

Permissões são parte da especificação do caso. Não equivalem a autenticação, assinatura digital ou validação de poderes jurídicos reais.

## 9. Três contas financeiras separadas

| Etapa | Benefício recebido | Saldo do benefício | Saldo formal da garantia | Pedido em curso | Controle interno para novos pedidos |
|---|---:|---:|---:|---:|---:|
| Abertura | 350 mil | 150 mil | 500 mil | 0 | 500 mil |
| Pedido autorizado/aceito | 350 mil | 150 mil | 500 mil | 150 mil | 350 mil |
| Crédito confirmado | 500 mil | 0 | 350 mil | 0 | 350 mil |

Valores em US$. Controle interno evita dois pedidos sobre a mesma exposição; não é atestado de reserva ou disponibilidade bancária real. Não anunciar toda a garantia como livre enquanto houver pedido em processamento.

**Recebimento:** `350 + 150 = 500`. Pedido e aceite não são parcelas adicionais. **Garantia:** `500 − 150 = 350`. **Recomposição:** `500 − 350 = 150`.

Em 17/12 a recomposição está **no prazo**, até 21/12. O sistema mostra cobertura a recompor e requisito de transição pendente; não marca atraso já ocorrido.

Nenhum desses valores é receita da Pacto. Recebimento pela Fundação não comprova distribuição aos moradores.

## 10. Encerramento sem um selo geral

Estado final deliberadamente misto:

- **Aporte do período:** recebido integralmente.
- **Garantia:** US$ 350 mil remanescentes; US$ 150 mil a recompor no prazo.
- **Água de novembro:** achado acima da regra; não apagado.
- **Plano:** entregue no prazo; implementação e eficácia pendentes, com próxima evidência prevista para 15/01/2036 fora do replay principal.
- **Transição:** condições do acordo não atestadas; antiga proprietária permanece devedora no cenário.

O plano não desfaz consumo de novembro. A venda é uma intenção com minuta e acessos pendentes; não uma transferência concluída. A Pacto fornece o dossiê e registra a condição, sem poder próprio para impedir a venda.

Mensagem final sugerida:

> O benefício chegou. O excesso continua registrado. A garantia precisa de recomposição e as pendências seguem visíveis na mudança do ativo.

## 11. Exemplo econômico principal

**[HIPÓTESE]** Custos ilustrativos de escopo equivalente, em USD constantes de 2026. Sem entrevistas, cotações, ganho medido ou redução de risco precificada.

| Alternativa sem Pacto, por ano | Valor |
|---|---:|
| Responsabilidades internas e assessores próprios que permanecem | US$ 50 mil |
| Coordenação operacional | US$ 80 mil |
| Coleta, reconciliação e reporte | US$ 60 mil |
| Verificação técnica de rotina | US$ 40 mil |
| Documentação financeira e acompanhamento de garantia | US$ 20 mil |
| **Total equivalente** | **US$ 250 mil** |

Com Pacto: US$ 120 mil/ano pelo escopo + os mesmos US$ 50 mil retidos; implantação de US$ 60 mil uma vez. A verificação incluída na assinatura não é somada novamente aos custos retidos.

| Comparação | Ano1 | Ano2 | Ano3 | Três anos |
|---|---:|---:|---:|---:|
| Alternativa equivalente | 250 mil | 250 mil | 250 mil | 750 mil |
| Com Pacto, inclusive implantação | 230 mil | 170 mil | 170 mil | 570 mil |
| Diferença favorável à Pacto | 20 mil | 80 mil | 80 mil | 180 mil |

**Destaque permitido:** “US$ 60 mil/ano de economia equivalente neste cenário de três anos”. Diferença total180 mil ÷3; 24% do custo alternativo médio. Valor sem desconto financeiro. Economia recorrente após implantação é80 mil/ano, outra medida.

**Sensibilidade obrigatória sob demanda:** se a alternativa custa130 mil/ano, o equivalente com Pacto continua190 mil e a contratação custa60 mil adicionais; com alternativa190 mil há empate. A Pacto não faz sentido para todo acordo.

**Conta da Pacto:** assinatura120 mil; custo direto hipotético90 mil; contribuição30 mil,25%, antes de fixos/tributos. Implantação60 mil é receita única; seu custo ainda não foi orçado. Não anunciar margem de software ou lucro líquido.

O orçamento alternativo é hipótese de planejamento do caso, não ineficiência observada de empresa real. Não vender como benefício o pagamento menor do que é devido à comunidade nem presumir desconto de juros. A água e o aporte mostram o mecanismo; o quadro de custos explicita a hipótese comercial.

## 12. Documentos e dados que já acompanham o roteiro

O pacote de apoio contém **22 extratos didáticos**, 15 eventos, leituras, contas e estados esperados. Nenhum arquivo imita assinatura válida, logotipo real ou conexão bancária. Todos os documentos têm marcação sintética.

| Documento | Conteúdo |
|---|---|
| D01–D03 | Extratos do acordo, designação e protocolo |
| D04–D07 | Boletim, manifesto parcial, recibo350 e leitura tardia |
| D08A / D08F | Comunicação hídrica e notificação financeira separadas |
| D09–D11 | Contestação, parecer e encaminhamento |
| D12–D13 | Plano e recebimento, sem alegação de eficácia |
| D14–D16 | Autorização, aceite e confirmação de crédito/baixa |
| D17–D18 | Continuidade e memória econômica |
| D19–D21 | Achado preliminar, situação atualizada e instrumento da garantia |

Arquivos principais: `cenario.json`, `eventos.json`, `estados_esperados.json`, `documentos_manifesto.json`, CSVs parciais/completos e econômicos, documentos Markdown e `gerar_e_validar.py`.

O gerador local usa Python padrão e não acessa rede, sensor ou banco. Produz hashes para conferir integridade local dos arquivos gerados; eles não provam autenticidade, medição independente ou assinatura.

As verificações executadas conferem aritmética, datas, referências, permissões declaradas, documentos disponíveis em cada evento, casos de dado ausente, faixa inconclusiva e prevenção de dupla contagem. Esse material ainda não é o código da futura interface.

## 13. Limites, casos adversos e prioridade

| Caso | Resposta exigida | Prioridade |
|---|---|---|
| Leitura ausente | Sem conformidade presumida; sem total mensal futuro | P0 |
| Boletim não comprovado | Regra aplicável pendente de exame; não usar regra favorável por fallback silencioso | P0 |
| Datas11/20/21 | Início e fim corretos;21 é normal | P0 |
| Contestação | Evidência e resultado preservados; procedimento em revisão | P0 |
| Pedido/aceite bancário | Não aumentar recebimento | P0 |
| Crédito repetido com mesmo ID | Não contar duas vezes | P0 |
| Reposição ainda no prazo | Não classificar como atraso | P0 |
| Plano recebido | Não declarar remediação concluída | P0 |
| Banco recusa documentos | Saldo financeiro aberto e encaminhamento; sem pagamento fabricado | P1: especificar e testar lógica, ramificação visual opcional |
| Dado parcial já prova excesso | Achado limitado, sem esconder pelo estado de falta | P1 |
| Faixa atravessa limite | Inconclusivo, sem arredondar para verde | P1 |

O percurso principal usa um caminho fixo e termina em estado misto. Ramificações opcionais devem reiniciar a partir de um estado conhecido; não misturar resultados de versões diferentes.

### 13.1 O que ficará fora

Sensores e banco reais, login de produção, custódia, dados pessoais, assinatura válida, compra de energia, participação acionária, cálculo de dano causal, marketplace, segundo setor, dois países operacionais e múltiplas carteiras navegáveis.

### 13.2 IA dentro do produto

P1 opcional: mostrar como uma cláusula vira proposta de ficha, citando trechos e apontando unidade/período/fronteira ausentes. Exigir revisão antes da vigência. Se for exemplo pré-processado, identificá-lo. Não adicionar chatbot ou API ao vivo só para parecer tecnológico.

O processo de construção com IA será registrado de fato: pesquisa, decisões, geração de fixtures, cálculos, código e revisão. O pacote sintético produzido agora é trabalho realizado; interface, entrevistas e teste com usuário ainda não ocorreram.

## 14. Texto de narração curta

**[CENÁRIO]** Texto de apoio para explicar o mecanismo em cerca de dois minutos, ajustável após ensaio; não é o vídeo obrigatório de processo:

> Estamos em 2035. O Campus Horizonte assumiu um aporte à comunidade e uma obrigação de uso de água. A Pacto acompanha o acordo para o proprietário e torna o cumprimento examinável por quem tem direito de cobrar.
>
> No fechamento de novembro, falta uma leitura e o fundo recebeu 350 dos 500 mil dólares devidos. A Pacto identifica o que ainda não pode concluir.
>
> Quando a leitura chega, o total mensal é 13 mil metros cúbicos. Mas houve dez dias de alerta com uma regra específica. Nesse intervalo, foram 4 mil, diante de um orçamento contratual de 3.500. A média do mês esconderia o excesso.
>
> O operador contesta a janela da leitura. Um especialista examina a evidência e o fiscal encaminha um plano de correção. O achado continua registrado; apresentar um plano não comprova sua eficácia.
>
> O aporte segue devido. A Fundação autoriza o pedido da garantia após o procedimento previsto. Só a confirmação bancária transforma o pedido em recebimento. O fundo chega aos 500 mil e a garantia cai para 350 mil.
>
> Depois, uma venda do ativo é anunciada. A documentação de assunção, os acessos e a recomposição continuam pendentes. A Pacto não fecha a venda: mantém os responsáveis e as condições visíveis.
>
> O proprietário contrata esse serviço se ele reduzir o custo total ou entregar a qualidade necessária frente à alternativa. A demonstração mostra o mecanismo; compra, economia real e aceitação pelas partes ainda precisam ser validadas.

## 15. Crítica final e critérios para iniciar a construção

**O roteiro melhora a tangibilidade:** tem um comprador, escopo, cláusulas, fontes, acontecimentos, poderes e contas. O fim preserva consequências e pendências em vez de fabricar um selo geral.

**O que continua frágil:** a validade de um arranjo real na Pensilvânia, custo de verificação, disposição a pagar e aceitação do processo. Os documentos didáticos não fecham essas lacunas empresariais.

**O que fica resolvido como escolha de case:** região, fronteira de água, datas, unidade, regras, valor devido, beneficiário jurídico, instrumento, prazos, papéis, custo principal e percurso. Não falta uma decisão estratégica de produto para começar a implementar este recorte.

Antes da interface: revisar a narrativa com Lucas; adotar o pacote como referência única de números/IDs; desenhar poucos quadros ligados às cenas; implementar o replay; conferir que o resultado corresponde aos estados esperados. Ajustes de estilo podem ocorrer na construção. Não reabrir uma pesquisa genérica antes desse trabalho.

### Fontes externas desta decisão geográfica

- **[G01]** [Lancaster — resumo municipal do CBA](https://www.cityoflancasterpa.gov/wp-content/uploads/2025/11/Community-Benefits-Agreement-Summary-1-1.pdf), disponibilizado em 2025, consultado em 29/11/2026. Precedente de mecanismo; não contrato da Pacto.
- **[G02]** [Pennsylvania DEP — Drought Information](https://www.pa.gov/agencies/dep/programs-and-services/water/bureau-of-safe-drinking-water/interstate-water-resources-management-division/drought-information), página consultada em 29/11/2026, com atualização indicada em 08/10/2026. Distinção institucional entre avisos e emergência; não previsão de 2035 ou atestado do status atual após a atualização.

Definições empresariais e demais evidências permanecem na tese oficial v4 disponibilizada no projeto. Este roteiro detalha sua execução narrativa e registra os refinamentos descritos, sem alterar silenciosamente a tese inteira.
