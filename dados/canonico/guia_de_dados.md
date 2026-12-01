# Guia dos dados adotados

**Material sintético. Referência narrativa: acordo HZ-2031-01, ligação UM-01, novembro/2035.**

## Catálogo

| Arquivo | Conteúdo | Uso e restrição |
|---|---|---|
| `cenario.json` | Atores, permissões, regras gerais, moeda e cenas | Configuração factual dentro da ficção; não autoridade jurídica real |
| `eventos.json` |16 acontecimentos | Ordem pelo instante em que a evidência é disponibilizada ao percurso |
| `estados_esperados.json` |16 estados após os eventos | Base para os números mostrados em cada etapa; não usar o estado final no início |
| `documentos_manifesto.json` |23 documentos, emissor, disponibilidade, caminho e hash | Revelar documento só após sua disponibilidade; autoria é fictícia |
| `dados/leituras_parciais.csv` |29 linhas, sem15/11 | Base inicial; soma conhecida12.420 m³; mês completo desconhecido |
| `dados/leitura_tardia.csv` | Uma linha de 15/11 | Disponível em 03/12 às11h; incremento580 m³; janela comprovada em D07 |
| `dados/leituras_completas.csv` |30 linhas | União das duas anteriores, sem duplicação; usar a partir de E01 |
| `dados/eventos_consolidados.csv` |16 eventos com ator, condição, documentos e números após cada evento | Exportação de `eventos.json` e `estados_esperados.json`; não importar o CSV original do Claude |
| `dados/lancamentos_consolidados.csv` | Cinco registros financeiros distintos | Usar deltas por conta; não somar a coluna de valor de referência como receita/recebimento |
| `dados/atores.csv` | Dez papéis, incluindo avaliador | Mesmos identificadores de `cenario.json`; avaliador não autoriza atos reais |
| `dados/permissoes.csv` | Ação e ator habilitado | Uma linha por combinação permitida; condições materiais estão no roteiro e matriz |
| `dados/documentos_indice.csv` | Índice tabular de documentos e eventos de apresentação | Mesmas referências do manifesto JSON |
| `dados/obrigacoes_resumo.json` | Resumo de F1, G1, W1 e T1 | Documento de apoio; detalhes de regra nos extratos D01, D03 e D21 |
| `dados/economia_tres_anos.csv` | Três anos do exemplo | Implantação e recorrência separadas, USD constantes de 2026 |
| `dados/sensibilidades.csv` | Dez alternativas de premissas | Cenários hipotéticos; inclui caso desfavorável |
| `dados/inferencia_opcional.json` | Contas do exemplo agregado | Contrafactual separado; não é evidência presente no início da história adotada |
| `validacao.json` |38 verificações do núcleo | Resultado da execução incluída, não teste de mercado |

## Campos e interpretação

### Leituras

- `record_id`: chave do registro, não ID de medidor real. Uma data civil por ligação no conjunto consolidado.
- `date_local`: dia a que o volume pertence. `available_at`: quando o registro passou a estar disponível; não confundir esses dois tempos.
- `meter_id`:UM-01. `volume_m3`: volume fornecido nessa ligação, em metros cúbicos. Não representa consumo líquido da bacia, dano causal ou todas as fontes do campus.
- `source_id` e `evidence_id`: origem fictícia e documento associado. `synthetic=True` em todas as leituras.
- Não existe leitura0 para o dia ausente. Não imputar nem interpolar para declarar conformidade. O envelope[0,98V;1,02V] é didático e definido no protocolo, não incerteza metrológica validada.
- O alerta abrange11/11 inclusive a 21/11 exclusive. Somam-se os20 dias normais e os10 dias de alerta separadamente. São orçamentos por bloco, não limites máximos diários.

### Tempos

O fuso é `America/New_York`. Timestamps incluem o deslocamento aplicável. Datas civis de novembro não equivalem a janelas universais de 24h UTC, pois há transição de horário de verão. A janela específica de 15/11 em D07 tem 24h. No pacote adotado as exportações diárias são disponibilizadas juntas em 03/12; isso não afirma que medições ocorreram nesse dia.

O calendário de cura/recomposição é fictício: segunda a sexta, sem feriados nos intervalos utilizados. Não substituir pelos feriados do gerador do Claude: seus prazos pertencem a outra versão do acordo. Não apresentar qualquer um desses prazos como lei da Pensilvânia.

### Eventos, ações e documentos

`event_id` identifica o evento dentro da origem; `recorded_at` ordena o percurso. `actor` precisa ser compatível com `permissions[action]`. `documents` reúne o que é apresentado naquele evento. `documentos_previos` da exportação CSV lista o suporte já conhecido; `condicao` explicita por que a ação cabe. A ação e a evidência emitida no evento não devem ser confundidas com documentos já disponíveis antes dela.

`D01` até`D22`, com`D08A` e`D08F`, são 23 documentos. Um hash do manifesto não autentica um banco, medidor ou acordo real. Os documentos são extratos didáticos, sem assinaturas inventadas.

### Financeiro: saldos e deltas

O valor devido é500.000. O saldo inicial do instrumento de garantia é500.000. São grandezas diferentes. O lançamento `ANT-REC350` é antecedente ao primeiro evento: reconstrói o recebimento inicial de 350.000 e **não deve ser aplicado novamente sobre o estado E00**, que já o inclui.

Em `lancamentos_consolidados.csv`, `valor_referencia_usd` é o valor contextual do ato e se repete entre autorização, aceite, honra e crédito. **Não somar essa coluna.** O recebimento final é a soma dos deltas de recebimento confirmado:350.000+150.000=500.000. Saldo da garantia:500.000 mais seu delta−150.000=350.000. Pedidos e conciliação encerram zerados.

`SIM-REQ-150` vincula o pedido às etapas posteriores. `SIM-TX-GAR-150` é a mesma transferência na honra e na confirmação do crédito; não são dois pagamentos. O estado entre E13 e E13B tem 150.000 em conciliação e benefício confirmado ainda350.000. A exposição para novo pedido já é zero; não cobrar de novo enquanto confirma o crédito.

`benefit_open` é o saldo sem crédito confirmado acompanhado pelo cenário; não conclui sozinho a extinção jurídica de um débito. `financial_exposure_for_new_draw` também desconta pedido em curso e valor em conciliação. `guarantee_remaining` é saldo do instrumento, não dinheiro da Pacto nem autorização para sacar esse saldo inteiro.

### Estados que não significam encerramento

- `within_rule`: dentro da regra hídrica delimitada, não selo geral de conformidade.
- `above_rule`: achado do bloco medido, não dano causal nem multa automática.
- `insufficient_evidence`: cobertura insuficiente; não presumir conformidade.
- Plano recebido: obrigação documental cumprida, execução/eficácia pendentes.
- Venda anunciada: nenhum comprador substituiu juridicamente o devedor.
- Recebimento pela Fundação: não demonstra distribuição a moradores ou impacto social.

### Economia

Todos os valores são hipóteses em USD constantes de 2026. Não confundir570 mil em três anos com receita da Pacto: nesse total há custos retidos pelo cliente. Receita contratual exemplificada da Pacto seria 60 mil de implantação e 120 mil anuais, sujeita a validação comercial. Fundo comunitário, garantia, obras e capex não integram sua receita. O custo direto90 mil/ano e a contribuição30 mil são hipóteses antes de despesas fixas, tributos e outros itens fora do escopo.

As pesquisas em `../05_pesquisas_de_apoio/` fornecem contexto e fontes com suas datas. A inclusão no ZIP não transforma suas projeções em fatos nem constitui uma nova revisão de todas as normas citadas.
