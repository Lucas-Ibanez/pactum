# Ações, atores, evidência e consequência

**Cenário sintético adotado.** O avaliador percorre atos predefinidos; não recebe procuração para praticá-los.

| Evento e instante local | Quem age | Ação | Evidência anterior / condição | Documento apresentado | Consequência |
|---|---|---|---|---|---|
| E00 · 2035-12-03T09:00:00-05:00 | pacto | Abrir revisão com evidência incompleta | D01;D02;D03;D04;D05;D06;D18;D21 — Autoridade e obrigações definidas; dados parciais conhecidos | D01;D02;D03;D04;D05;D06;D18;D21 | Água: insufficient_evidence; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E01 · 2035-12-03T11:00:00-05:00 | supplier | Publicar registro tardio de 15/11 | D03;D05 — Fornecedor publica registro de origem e janela; dado não existia no estado inicial | D07 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E02 · 2035-12-03T11:30:00-05:00 | pacto | Emitir ficha de achado de rotina | D01;D02;D03;D04;D05;D07 — Período e fronteira conferidos; cálculo suficiente para achado de rotina | D19 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E03 · 2035-12-03T14:00:00-05:00 | pacto | Comunicar achado hídrico | D19 — Achado emitido; comunicar regra, evidência e contestação | D08A | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E04 · 2035-12-03T14:05:00-05:00 | foundation | Notificar saldo do aporte e prazo de cura | D01;D06;D21 — Parcela venceu, recebimento parcial confirmado; Fundação é titular | D08F | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E05 · 2035-12-04T10:00:00-05:00 | operator | Apresentar contestação técnica | D08A;D07 — Contestar janela dentro do prazo; manter histórico e dado | D09 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E06 · 2035-12-06T15:00:00-05:00 | expert | Emitir parecer externo | D02;D03;D07;D09 — Especialista designado examina janela contestada de 24h | D10 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E07 · 2035-12-07T10:00:00-05:00 | municipality | Solicitar plano corretivo | D01;D08A;D10 — Fiscal do acordo recebe parecer; encaminha obrigação de plano | D11 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E08 · 2035-12-11T08:45:00-05:00 | bank | Atualizar confirmação de saldo e instrumento | D06;D08F;D21 — Banco confirma situação atualizada antes de eventual pedido | D20 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E09 · 2035-12-11T10:00:00-05:00 | foundation | Autorizar pedido de acionamento pela beneficiária | D01;D08F;D20;D21 — Cura terminou em 10/12 às 17h; saldo150 e cobertura confirmados; titular autoriza | D14 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E10 · 2035-12-12T11:00:00-05:00 | bank | Aceitar documentação do pedido | D14;D21 — Banco examina documentos; aceite ainda não é pagamento | D15 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E11 · 2035-12-12T16:00:00-05:00 | owner | Apresentar plano corretivo | D11 — Devedor responde ao pedido de plano com prazo e responsável | D12 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E12 · 2035-12-13T10:00:00-05:00 | municipality | Registrar recebimento do plano | D11;D12 — Fiscal confirma entrega do plano; eficácia ainda não examinada | D13 | Água: above_rule; recebido US$ 350,000; garantia US$ 500,000; conciliação US$ 0. |
| E13 · 2035-12-14T11:00:00-05:00 | bank | Informar honra da garantia | D14;D15;D21 — Banco confirma honra vinculada a SIM-REQ-150 e SIM-TX-GAR-150 | D16 | Água: above_rule; recebido US$ 350,000; garantia US$ 350,000; conciliação US$ 150,000. |
| E13B · 2035-12-14T16:00:00-05:00 | foundation | Confirmar crédito na beneficiária | D16 — Fundação confirma crédito da mesma SIM-TX-GAR-150; conciliar sem duplicar | D22 | Água: above_rule; recebido US$ 500,000; garantia US$ 350,000; conciliação US$ 0. |
| E14 · 2035-12-17T09:00:00-05:00 | owner | Anunciar intenção de venda; transição pendente | D01;D13;D16;D22 — Proprietário comunica intenção; faltam assunção, consentimentos e recomposição | D17 | Água: above_rule; recebido US$ 500,000; garantia US$ 350,000; conciliação US$ 0. |

## Limites de competência

A Pacto estrutura a ficha, calcula e verifica condições de rotina previstas no mandato, comunica e prepara expedientes. O especialista externo examina a contestação técnica. O fiscal do acordo encaminha o plano. A Fundação é a beneficiária que autoriza o pedido. O banco aceita documentos e informa honra; a Fundação confirma crédito. O proprietário continua devedor e responsável pela correção. Nenhum desses papéis dá à Pacto poder geral de licenciamento, arbitragem, distribuição financeira ou veto à venda.

A separação de competências, o histórico que não pode ser apagado pelo pagador e o acesso às mesmas evidências reduzem risco de captura dentro do desenho. Sua eficácia institucional ainda dependeria de contratos, remuneração, independência do especialista e canais reais de contestação, a validar fora da demonstração.
