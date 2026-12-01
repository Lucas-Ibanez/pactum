# Mapeamento conferido dos dados

Entrada controlada: dados/canonico/, espelho de mvpRoot/02_cenario_adotado/. O compilador valida Zod nos formatos reais selecionados e confere hashes da distribuição e dos 23 documentos, referências, competências, unidades, instantes e invariantes do pacote. Isso não é motor nem teste das fórmulas futuras.

| Formato bruto | Contrato normalizado |
| --- | --- |
| cenario.agreement_id / version / timezone / synthetic | Pacote.id / versao / fuso / sintetico |
| actors, monetary | atores, monetarioCentavos; USD → centavos por conversão decimal inteira com BigInt, rejeitando fração excessiva/overflow |
| event_id / recorded_at / actor / action / documents | id / conhecidoEm / ator / acao / documentos |
| Índice do array de eventos | ordem explícita, base zero; monotonicidade estrita dos timestamps, sem ordenar IDs |
| scenes S1…S5 | capitulo 1…5, conforme roteiro §4 e kit DESIGN.md §5; duplicação/ausência bloqueia |
| document_id / title / issuer / available_at / path / sha256 | id / titulo / emissor / disponivelEm / caminho / sha256 |
| record_id / date_local / meter_id / volume_m3 / unit | id / dia / ponto / volume / unidade; m³ inteiros, sem converter para litros |
| source_id / evidence_id / available_at | fonte / documento / disponivelEm; compatibilidade com manifesto exigida |
| registro_id / event_id / recorded_at / tipo | id / evento / registradoEm / tipo no lançamento |
| valor_referencia_usd / transaction_id / request_id | referenciaCentavos / transacao / pedido; referência contextual nunca somada como recebimento |
| delta_recebido_confirmado_usd / delta_saldo_garantia_usd / delta_pedido_em_curso_usd / delta_em_conciliacao_usd | recebidoCentavos / garantiaCentavos / pedidoCentavos / conciliacaoCentavos; deltas preservados, sem projeção de saldo |
| through_event / as_of / available_documents | Validação do oráculo contra evento e manifesto; não exportados como implementação |

Seleção de leituras: somente dados/leituras_completas.csv, com disponibilidade original de cada linha. As 29 linhas conhecidas em E00 somam 12.420; a única linha posterior chega em E01. Não são importados juntos parcial/tardio/completo. Blocos 9.000/4.000 são conferência de entrega, sem teste mensal de 15.000. Os CSVs redundantes preservados têm seus bytes conferidos pelo manifesto, sem tornar exportações fontes independentes.

date_local é dia civil. available_at é conhecimento. recorded_at é instante narrativo do evento/marco; não é data de importação da máquina. As leituras não fornecem início/fim individuais: o contrato não inventa esses timestamps. Os offsets dos instantes fornecidos são validados em America/New_York, inclusive o -04:00 dos documentos anteriores à mudança de horário. Prazo civil/fórmulas de domínio continuam para as próximas tarefas.

Saídas: src/gerado/pacote.ts (sem snapshots), abertura.ts (somente identificação/E00), documento-abertura.ts (D01 + tabela de metadados identificada) e manifesto-build.json. O shell não importa o pacote completo para preencher a abertura. O hashConteudo é SHA-256 do JSON normalizado com indentação 2 e LF final. Hashes de entradas, versões da ferramenta e mapa de capítulos ficam no manifesto. Node/npm/commit e duração da execução ficam separados em orquestracao/execucoes/BOOT-*-ultimo.json, sem contaminar o hash estável.

A API de ingestão exporta somente contratos necessários, sem `projetar()`, replay ou respostas esperadas. Critérios de valores financeiros E00/E09/E10/E13/E13B/E14 são validações do pacote entregue, não prova de cálculo executado pelo aplicativo. CSV usa parser com aspas, vírgulas e quebras de linha; nenhum dado é regravado para se ajustar ao schema.
