# Pactum — guia completo do pacote de dados e documentos do MVP

**Guia:** versão 1.0 · **Data:** 30/11/2026 · **Autor do case:** Lucas Ibanez · **Projeto:** Norte Compass 2026/2027.

**Pacote explicado:** `pacto_mvp_pacote-completo_v3.zip`, consolidado em 29/11/2026.

[Abrir o ZIP de referência](https://chatgpt.com/library?file_id=libfile_42370520678c8191ba42f97434e7d5a3&account_id=4a422422-5e4a-45c2-9401-29f68727fcb6)

Este guia explica o conteúdo real do ZIP, como navegar por ele e como utilizar cada caminho para construir a demonstração. É um documento complementar: o ZIP original permanece inalterado e continua contendo 68 arquivos. O guia não cria outro cenário, não substitui os documentos de marca ou arquitetura e não acrescenta operações financeiras reais.

**Decisão principal:** usar `02_cenario_adotado/` como base operacional do exemplo. As outras pastas explicam a empresa, preservam a origem ou documentam as conferências.

### Navegação rápida

- [O que o pacote entrega](#1-o-que-este-pacote-entrega) e [versões e precedência](#2-raiz-caminhos-e-versões).
- [Ordem de leitura](#3-ordem-recomendada-de-leitura).
- [Arquivos principais](#5-catálogo-da-base-ativa-arquivos-principais), [dados](#6-catálogo-dos-dados-adotados) e [23 documentos](#7-catálogo-dos-23-documentos-sintéticos).
- [Cenas e cronologia](#8-a-história-e-os-arquivos-que-dão-suporte-a-cada-cena) e [referências numéricas](#9-referências-numéricas-para-construir-sem-contradições).
- [Originais](#11-catálogo-dos-originais), [conferências](#12-catálogo-de-conferência-e-rastreabilidade) e [pesquisas](#13-catálogo-das-pesquisas-de-apoio).
- [Onde procurar por tarefa](#14-onde-procurar-conforme-a-tarefa).
- [Reprodução e integridade](#15-como-reproduzir-sem-perder-a-referência) e [erros a evitar](#16-erros-de-uso-a-evitar).
- [Instrução para assistentes](#17-instrução-reutilizável-para-um-assistente-de-construção) e [checklist](#18-checklist-de-uso-do-pacote).

## 1. O que este pacote entrega

O pacote é uma especificação narrativa e um conjunto de materiais sintéticos para demonstrar a empresa imaginada em 2035. Conecta o que foi prometido a uma regra, a evidências disponíveis em um instante, a um responsável e a um encaminhamento autorizado.

Ele oferece conteúdo para construir um percurso compreensível: uma leitura de água está ausente; chega um registro de origem; o operador contesta; um especialista examina; o benefício comunitário continua devido; uma garantia é acionada por sua titular; e uma venda anunciada exige preservar as pendências.

O ZIP reúne tese, enunciado do case, roteiro, 23 documentos sintéticos, 16 eventos, 16 estados esperados, leituras, lançamentos financeiros, premissas econômicas, permissões e registros de auditoria. Não contém uma aplicação pronta, integrações com bancos ou medidores, credenciais, dados de moradores ou prova de demanda comercial.

### Pacto no arquivo e Pactum na apresentação

O ZIP conserva o nome histórico **Pacto**. A identidade de marca adotada posteriormente no projeto usa **Pactum**, com o slogan **“Compromissos em operação.”** O cenário e suas regras foram mantidos.

Ao apresentar o produto, seguir a identidade atual. Ao ler ou importar o pacote, preservar os caminhos e as chaves existentes, como `pacto`, `pacto_recurring_usd`, `event_id` e os nomes dos documentos. Uma troca global de palavras pode quebrar referências, permissões e reprodutibilidade. Uma migração de nomes técnicos, se necessária, deve ser explícita e conferida separadamente.

O documento `pactum_identidade-de-marca-e-visual_v1.md`, disponível no projeto, e o kit de branding são materiais externos a este ZIP. A identidade atual não deve ser inferida de menções históricas nos arquivos do pacote.

## 2. Raiz, caminhos e versões

Ao extrair, a pasta de topo é **`pacto_mvp_completo_v3/`**. Todos os caminhos deste guia são relativos a essa pasta. Por exemplo, `02_cenario_adotado/eventos.json` significa o arquivo `eventos.json` dentro dela.

Não confundir os três números de versão: pacote **3.0**, revisão documental do roteiro **2.1** e cenário/dados **2.0**. O roteiro adotado conserva `_v2.md` no nome, mas seu conteúdo recebeu a atualização sobre os acompanhantes do Claude. O README interno também conserva o título histórico v2. Isso não o transforma em um pacote concorrente ao v3.

| Caminho | Arquivos | Papel |
|---|---|---|
| `00_COMECE_AQUI.md` | 1 | Entrada e resumo das decisões de uso. |
| `01_referencia/` | 2 | Contexto da empresa e requisitos do case. |
| `02_cenario_adotado/` | 45 | Base ativa de narrativa, dados, documentos e estados. |
| `03_originais/` | 10 | Versões históricas preservadas; não alimentar o percurso principal. |
| `04_conferencia_e_rastreabilidade/` | 8 | Conferências, origem, correspondência entre versões e integridade. |
| `05_pesquisas_de_apoio/` | 2 | Argumentos pesquisados sobre 2035 e vantagem econômica. |

### Qual material prevalece para cada assunto

- **Requisitos do case:** o enunciado registrado em `01_referencia/`, com sua data de consulta; não inventar pesos de avaliação.
- **Empresa e hipóteses gerais:** a tese v4. Ela não transforma disposição a pagar, escala ou preço em fatos validados.
- **Regra concreta do exemplo:** roteiro adotado e extratos D01, D03 e D21. Refinamentos do cenário podem ser mais específicos que a tese geral.
- **Acontecimentos e números em cada etapa:** `eventos.json`, `estados_esperados.json`, leituras e documentos compatíveis com aquele instante.
- **Nome, slogan e aparência atuais:** documentação de marca posterior, externa ao ZIP.
- **Stack e integrações:** documento de arquitetura vigente, externo ao ZIP. Este guia não escolhe versões de ferramentas.
- **Reconstrução histórica:** `03_originais/` e `04_conferencia_e_rastreabilidade/`.

Se dois arquivos discordarem, identificar primeiro o assunto e a versão. Uma contradição real entre dados, documentos e roteiro adotados precisa ser resolvida; não escolher silenciosamente o número mais conveniente.

## 3. Ordem recomendada de leitura

| Ordem | Abrir | O que precisa sair dessa leitura |
|---|---|---|
| 1 | `00_COMECE_AQUI.md` | Entender qual pasta usar e quais materiais são históricos |
| 2 | `01_referencia/pacto_tese_2035_v4.md` | Entender empresa, comprador, problema, mecanismo e hipóteses |
| 3 | `01_referencia/norte-compass_etapa-2-case.md` | Separar requisitos oficiais de sugestões de preparação |
| 4 | `02_cenario_adotado/pacto_roteiro-mvp_consolidado_v2.md` | Entender cenas, cronologia, números e desfecho delimitado |
| 5 | `02_cenario_adotado/guia_de_dados.md` | Aprender unidades, disponibilidade temporal e leitura financeira |
| 6 | `02_cenario_adotado/acoes_e_evidencias.md` | Relacionar ação, ator, condição, documento e consequência |
| 7 | `02_cenario_adotado/cenario.json` e `eventos.json` na mesma pasta | Identificar chaves e ordem do percurso |
| 8 | `02_cenario_adotado/estados_esperados.json` | Saber o que deve estar verdadeiro após cada evento |
| 9 | `02_cenario_adotado/documentos_manifesto.json` e `documentos/` | Associar cada evidência a origem, instante e conteúdo |
| 10 | Dados e exemplo econômico pertinentes | Construir os detalhes sem redigitar contas ou inventar novos fatos |
| 11 | `04_conferencia_e_rastreabilidade/integracao_dos_arquivos_claude.md` | Entender o que foi aproveitado e corrigido entre as IAs |
| 12 | Pesquisas e originais, quando necessário | Aprofundar um argumento ou reconstituir uma escolha específica |

Para começar uma tarefa pequena, não é necessário reler toda a história das duas IAs. Ler os fundamentos, o roteiro adotado e os arquivos diretamente envolvidos. Para alterar uma regra, o conjunto afetado precisa ser examinado de forma mais ampla.

## 4. Catálogo da entrada e das referências

| Caminho exato | Conteúdo | Como ajuda a construir |
|---|---|---|
| `00_COMECE_AQUI.md` | Resumo do pacote, prioridades e decisões. | Ponto de entrada para qualquer pessoa ou assistente; evita começar pela versão errada. |
| `01_referencia/pacto_tese_2035_v4.md` | Definição consolidada da empresa, governança, economia e dependências. | Fundamenta a apresentação do produto e as respostas sobre por que existe e quem paga. |
| `01_referencia/norte-compass_etapa-2-case.md` | Enunciado e interpretação dos requisitos, critérios e entregas. | Mantém foco em empresa para 2035, originalidade, cuidado e processo com IA; separa demo e vídeo de processo. |

## 5. Catálogo da base ativa: arquivos principais

| Caminho exato | O que contém | Uso na construção |
|---|---|---|
| `02_cenario_adotado/README.md` | Resumo técnico do núcleo gerado. | Referência rápida sobre arquivos e reprodução. Seu título v2 é histórico. |
| `02_cenario_adotado/pacto_roteiro-mvp_consolidado_v2.md` | Roteiro adotado e análise cruzada, com atualização documental 2.1. | Fonte principal das cenas, contexto, permissões, números e limites narrativos. |
| `02_cenario_adotado/guia_de_dados.md` | Dicionário e interpretação dos conjuntos de dados. | Explica como ler tempos, unidades, evidência parcial e contas sem dupla contagem. |
| `02_cenario_adotado/acoes_e_evidencias.md` | Matriz dos 16 eventos, atores, suporte documental e condições. | Ajuda a explicar quem pode agir e a desenhar os detalhes de cada acontecimento. |
| `02_cenario_adotado/cenario.json` | Configuração estruturada: geografia, fuso, atores, permissões, alerta, dinheiro e cenas. | Evita repetir constantes divergentes entre partes da demonstração. |
| `02_cenario_adotado/eventos.json` | 16 acontecimentos com ID, instante, ator, ação e documentos apresentados. | Ordena o percurso e identifica a ação revelada ao avançar a história. |
| `02_cenario_adotado/estados_esperados.json` | 16 fotografias lógicas do cenário, uma após cada evento. | Serve como referência dos saldos, evidências e pendências que devem aparecer naquela posição. |
| `02_cenario_adotado/documentos_manifesto.json` | 23 itens com ID, título, emissor, instante de disponibilidade, caminho e hash. | Localiza documentos e controla o que já pode ser conhecido. |
| `02_cenario_adotado/gerar_e_validar.py` | Gerador do núcleo e de suas verificações locais; usa a biblioteca padrão do Python. | Reproduz dados, documentos e resultados do núcleo em uma cópia de trabalho. |
| `02_cenario_adotado/validacao.json` | Resultado registrado das 38 verificações do núcleo. | Explicita quais invariantes foram conferidos na geração; não testa uma interface futura. |

### Como os arquivos se relacionam

O diagrama representa as dependências conceituais. Os estados esperados já estão fornecidos; a aplicação pode reproduzir o percurso respeitando essas referências, sem transformar o diagrama em alegação de arquitetura pronta.

```mermaid
flowchart TD
    C["Cenário e permissões"] --> E["Eventos"]
    E --> S["Estado da etapa"]
    L["Leituras disponíveis"] --> S
    M["Manifesto de evidências"] --> S
    M --> D["Documentos"]
    S --> V["Visão do caso"]
    D --> V
```

O evento informa **o que aconteceu**. O estado informa **como o caso ficou**. O documento oferece **o suporte narrativo e probatório sintético**. A permissão declara **quem está habilitado no cenário**. Esses elementos se complementam; um não deve ser usado para inventar o outro.

`documentos_manifesto.json` é uma lista completa para o construtor. Ela inclui documentos futuros. O fato de o arquivo estar fisicamente no ZIP não significa que esteja disponível ao personagem no início.

## 6. Catálogo dos dados adotados

CSV e JSON são formatos complementares. Os CSVs exportados não constituem novos acontecimentos e não devem ser somados aos JSONs como fontes independentes.

| Caminho exato | Conteúdo conferido | Como utilizar |
|---|---|---|
| `02_cenario_adotado/dados/atores.csv` | 10 papéis fictícios. | Identificar partes, nomes e limites de responsabilidade com as mesmas chaves do cenário. |
| `02_cenario_adotado/dados/permissoes.csv` | 21 combinações de ação e ator autorizado. | Apresentar competências declaradas. A lista não implementa autenticação real. |
| `02_cenario_adotado/dados/documentos_indice.csv` | 23 documentos e seus metadados, com eventos em que são apresentados. | Navegar em tabela pelas mesmas evidências do manifesto JSON. |
| `02_cenario_adotado/dados/leituras_parciais.csv` | 29 registros diários, sem 15/11. | Alimentar a posição inicial; soma observada de 12.420 m³. |
| `02_cenario_adotado/dados/leitura_tardia.csv` | 1 registro de 15/11, com 580 m³, disponibilizado em 03/12 às 11h. | Completar a evidência a partir de E01, com suporte em D07. |
| `02_cenario_adotado/dados/leituras_completas.csv` | 30 registros diários; união do parcial com o complemento. | Exibir o mês após a chegada do dado. Não importar junto com os outros dois como novas leituras. |
| `02_cenario_adotado/dados/eventos_consolidados.csv` | 16 eventos enriquecidos com condições, documentos prévios e saldos. | Consultar cronologia e números numa tabela; é derivado dos eventos e estados adotados. |
| `02_cenario_adotado/dados/lancamentos_consolidados.csv` | 5 registros de movimentos e marcos financeiros, com deltas por conta. | Reconstituir os saldos sem contar autorização, honra e crédito como três recebimentos. |
| `02_cenario_adotado/dados/obrigacoes_resumo.json` | Resumo de F1, G1, W1 e T1, com valores e prazos. | Consultar rapidamente a parcela, garantia, água e continuidade. Detalhes permanecem nos extratos. |
| `02_cenario_adotado/dados/economia_tres_anos.csv` | 3 anos de custos hipotéticos com e sem o serviço. | Montar a memória econômica separando implantação, honorários e custos retidos. |
| `02_cenario_adotado/dados/sensibilidades.csv` | 10 cenários de premissas, inclusive cenário desfavorável. | Mostrar as condições sob as quais a diferença econômica diminui ou muda de sinal. |
| `02_cenario_adotado/dados/inferencia_opcional.json` | Contrafactual de inferência a partir de grandezas agregadas compatíveis. | Material opcional de aprofundamento. Não pertence à cronologia principal. |

### Chaves e campos que merecem atenção

| Campo | Significado prático |
|---|---|
| `record_id` | Identifica um registro de leitura; preservar unicidade e origem |
| `date_local` | Dia civil a que o volume pertence, no fuso do cenário |
| `available_at` | Momento em que aquela evidência passou a estar disponível |
| `volume_m3` | Volume fornecido pela rede na ligação UM-01; unidade m³ |
| `event_id` | Identificador de evento na cronologia adotada; não unir por ID aos originais |
| `recorded_at` | Instante do acontecimento na narrativa |
| `actor` | Chave do papel que pratica o ato; conferir compatibilidade com a ação |
| `documents` | Documentos apresentados no evento; não lista automaticamente todo o suporte anterior |
| `documentos_previos` e `condicao` | Suporte e condição material descritos na exportação dos eventos |
| `through_event` | Evento até o qual um estado esperado já incorpora os acontecimentos |
| `available_documents` | Documentos conhecidos naquela posição do percurso |
| `synthetic` | Sinalização de material sintético; CSV usa representação textual, JSON usa booleano |

Não ordenar os IDs lexicograficamente para montar a história: `E13B` é uma etapa real entre E13 e E14. Usar a ordem do conjunto e seus timestamps. O lançamento financeiro `ANT-REC350` é um antecedente, não um 17º evento de navegação.

Não confundir dia medido e chegada da evidência: o volume de 15/11 só passa a estar disponível na história em 03/12 às 11h. Dias sem registro não são zeros.

## 7. Catálogo dos 23 documentos sintéticos

Todos ficam em `02_cenario_adotado/documentos/`. Os números não indicam ordem de revelação. O manifesto e os eventos determinam quando cada documento pode ser apresentado.

| Caminho exato | Documento | Papel no MVP |
|---|---|---|
| `02_cenario_adotado/documentos/D01.md` | Extratos do acordo HZ-2031-01 | Define partes, F1, garantia, regra hídrica, contestação e condições de continuidade. |
| `02_cenario_adotado/documentos/D02.md` | Designação e competências | Explica designação da Pacto, competências e limites dos participantes. |
| `02_cenario_adotado/documentos/D03.md` | Protocolo sintético de medição e qualidade | Define fronteira, qualidade, cobertura, faixa didática e classificação da água. |
| `02_cenario_adotado/documentos/D04.md` | Boletim operacional SAVH HZ-2035-11 | Ativa prospectivamente o bloco contratual de alerta de 11 a 20/11. |
| `02_cenario_adotado/documentos/D05.md` | Manifesto da exportação parcial de novembro | Demonstra a cobertura parcial das 29 leituras conhecidas na abertura. |
| `02_cenario_adotado/documentos/D06.md` | Confirmação de recebimento parcial | Sustenta o recebimento inicial de US$ 350 mil, já incorporado em E00. |
| `02_cenario_adotado/documentos/D07.md` | Registro tardio UM-01 de 15/11 | Sustenta os 580 m³ tardios e a janela específica de 24h. |
| `02_cenario_adotado/documentos/D08A.md` | Comunicação do achado hídrico | Documenta a comunicação hídrica e o início do prazo de contestação. |
| `02_cenario_adotado/documentos/D08F.md` | Notificação financeira e recebimento | Documenta a notificação financeira, seu recebimento e a cura até 10/12. |
| `02_cenario_adotado/documentos/D09.md` | Contestação da janela de leitura | Preserva a alegação do operador sobre a janela de 48h, sem alterar a leitura. |
| `02_cenario_adotado/documentos/D10.md` | Parecer técnico sobre a contestação | Registra a revisão externa que examina a alegação e mantém o achado. |
| `02_cenario_adotado/documentos/D11.md` | Encaminhamento contratual após revisão | Formaliza o encaminhamento do fiscal e o pedido de plano com prazo. |
| `02_cenario_adotado/documentos/D12.md` | Plano corretivo apresentado | Mostra o plano apresentado pelo devedor; não demonstra execução. |
| `02_cenario_adotado/documentos/D13.md` | Recebimento do plano e acompanhamento | Confirma recebimento do plano e manutenção do acompanhamento de eficácia. |
| `02_cenario_adotado/documentos/D14.md` | Autorização e expediente de acionamento | Registra autorização da beneficiária para o pedido de US$ 150 mil. |
| `02_cenario_adotado/documentos/D15.md` | Aceite documental pelo banco | Confirma aceite documental pelo banco, ainda sem recebimento. |
| `02_cenario_adotado/documentos/D16.md` | Honra da garantia e crédito a confirmar | Informa honra e baixa da garantia; o crédito permanece em conciliação. |
| `02_cenario_adotado/documentos/D17.md` | Dossiê de continuidade para venda anunciada | Organiza condições pendentes da venda anunciada e continuidade do devedor. |
| `02_cenario_adotado/documentos/D18.md` | Memória econômica ilustrativa | Explica as premissas e o escopo da comparação econômica. |
| `02_cenario_adotado/documentos/D19.md` | Ficha técnica e achado preliminar | Registra a ficha e o achado de rotina emitidos após o complemento. |
| `02_cenario_adotado/documentos/D20.md` | Situação atualizada antes do pedido | Atualiza situação do instrumento e saldo antes do pedido. |
| `02_cenario_adotado/documentos/D21.md` | Extrato do instrumento de garantia SIM-GAR-500 | Identifica instrumento SIM-GAR-500, titular, cobertura, validade e condições. |
| `02_cenario_adotado/documentos/D22.md` | Confirmação de crédito pela beneficiária | Confirma pela beneficiária o crédito da mesma transferência informada em D16. |

São 23 documentos porque a série utiliza D08A e D08F, além dos demais IDs. Não renumerar para “consertar” a sequência. O emissor e o instante de disponibilidade estão no manifesto e no cabeçalho dos extratos. O hash identifica o conteúdo local, não comprova uma assinatura ou instituição real.

## 8. A história e os arquivos que dão suporte a cada cena

| Cena | Eventos | Materiais centrais | Função na experiência |
|---|---|---|---|
| S0 | Sem evento próprio | Tese, roteiro, D01 e D02 | Apresentar empresa, cliente e oferta antes de pedir interpretação dos números. |
| S1 | E00 | Leituras parciais, D05, D06, D21 | Revelar lacuna de água e recebimento financeiro parcial. |
| S2 | E01, E02, E03, E04 | Complemento, D07, D19, D08A, D08F | Separar regra normal/alerta, cálculo, emissão da ficha e notificações. |
| S3 | E05, E06, E07 | D09, D10, D11 | Mostrar contestação, revisão externa e competência do fiscal. |
| S4 | E08, E09, E10, E11, E12, E13, E13B | D20, D14, D15, D12, D13, D16, D22 | Distinguir pedido, aceite, honra e crédito; plano não comprova eficácia. |
| S5 | E14 | D17, estados após E14 | Mostrar venda anunciada e condições de continuidade ainda pendentes. |
| S6 | Sem evento próprio | D18, economia e pesquisas de apoio | Explicar vantagem econômica hipotética e dependências de 2035. |

As sete cenas S0–S6 são divisões narrativas. Os 16 eventos são acontecimentos internos. Se o design agrupar o percurso em cinco capítulos, isso é um agrupamento de apresentação; não autoriza eliminar os estados intermediários relevantes, especialmente entre honra e crédito.

### Cronologia operacional conferida

| Evento | Instante local | Ator | Acontecimento | Documentos apresentados |
|---|---|---|---|---|
| E00 | 2035-12-03T09:00:00-05:00 | pacto | Abertura da revisão; 29 leituras e recibo parcial já conhecidos. | D01, D02, D03, D04, D05, D06, D18, D21 |
| E01 | 2035-12-03T11:00:00-05:00 | supplier | Fornecedor publica registro tardio de 15/11. | D07 |
| E02 | 2035-12-03T11:30:00-05:00 | pacto | Pacto emite ficha de rotina e achado preliminar. | D19 |
| E03 | 2035-12-03T14:00:00-05:00 | pacto | Pacto comunica o achado hídrico. | D08A |
| E04 | 2035-12-03T14:05:00-05:00 | foundation | Fundação notifica saldo financeiro; cura até 10/12 às 17h. | D08F |
| E05 | 2035-12-04T10:00:00-05:00 | operator | Operador apresenta contestação técnica. | D09 |
| E06 | 2035-12-06T15:00:00-05:00 | expert | Especialista externo emite parecer. | D10 |
| E07 | 2035-12-07T10:00:00-05:00 | municipality | Fiscal solicita plano corretivo. | D11 |
| E08 | 2035-12-11T08:45:00-05:00 | bank | Banco atualiza situação antes do pedido. | D20 |
| E09 | 2035-12-11T10:00:00-05:00 | foundation | Fundação autoriza pedido de US$ 150 mil. | D14 |
| E10 | 2035-12-12T11:00:00-05:00 | bank | Banco aceita a documentação do pedido. | D15 |
| E11 | 2035-12-12T16:00:00-05:00 | owner | Proprietário apresenta o plano. | D12 |
| E12 | 2035-12-13T10:00:00-05:00 | municipality | Fiscal reconhece o recebimento do plano. | D13 |
| E13 | 2035-12-14T11:00:00-05:00 | bank | Banco informa honra; abre conciliação e baixa garantia. | D16 |
| E13B | 2035-12-14T16:00:00-05:00 | foundation | Fundação confirma crédito da mesma transferência. | D22 |
| E14 | 2035-12-17T09:00:00-05:00 | owner | Proprietário anuncia intenção de venda; assunção não concluída. | D17 |

O controle recomendado ao avaliador é “Avançar história”: ele revela um fato predefinido, com ator e data. Botões que aparentem permitir ao avaliador sacar a garantia, decidir uma controvérsia ou transferir a obrigação mudariam a natureza da demonstração.

## 9. Referências numéricas para construir sem contradições

### 9.1 Água e ordem de conhecimento

| Ponto | Valor ou interpretação adotada |
|---|---|
| Ligação | UM-01, água fornecida pela rede; não é captação direta |
| Período medido | Novembro de 2035, dias civis de `America/New_York` |
| Alerta | 11/11 inclusive até 21/11 exclusivo: 10 dias |
| Dias normais | 20 dias; orçamento de 20 × 500 = 10.000 m³ |
| Dias de alerta | 10 dias; orçamento de 10 × 350 = 3.500 m³ |
| Posição inicial E00 | 29 dias observados; 9.000 normais + 3.420 de alerta = 12.420 m³ conhecidos |
| Total inicial do mês | Desconhecido, não 12.420 e não 13.000 |
| Registro tardio E01 | 580 m³ referentes a 15/11; D07 demonstra a janela de 24h |
| Após o complemento | Normal 9.000; alerta 4.000; mês 13.000 m³ |
| Faixa didática de 2% | Normal 8.820–9.180; alerta 3.920–4.080 m³ |
| Resultado delimitado | Normal dentro do orçamento; alerta acima; sem concluir dano causal |

A apuração soma cada bloco separadamente. Não compensar excesso no alerta com folga nos dias normais. A comparação13.000 versus 15.000 é um exemplo de erro de escopo, não o teste correto nem prova de superioridade sobre concorrentes competentes.

A faixa de 2% é um envelope definido para o cenário. Não é intervalo estatístico ou incerteza metrológica validada. O protocolo admite achado limitado com evidência parcial quando um limite inferior já demonstra excesso; falta de dados não é automaticamente ausência de qualquer conclusão possível. No checkpoint inicial fornecido, porém, o resultado do bloco é insuficiente.

O registro de 15/11 e a fatura mensal completa não podem aparecer antes da hora. O exemplo de inferência em `dados/inferencia_opcional.json` é contrafactual separado; incluí-lo no início mudaria o que já pode ser demonstrado. Um residual nominal de 580 não vira automaticamente leitura direta exata.

### 9.2 Benefício, garantia e conciliação

Todos os valores abaixo são **milhares de USD constantes de 2026**.

| Etapa | Recebido confirmado | Saldo sem crédito confirmado | Saldo da garantia | Pedido em curso | Em conciliação |
|---|---:|---:|---:|---:|---:|
| E00 |350|150|500|0|0|
| E09–E10 |350|150|500|150|0|
| E13 |350|150|350|0|150|
| E13B–E14 |500|0|350|0|0|

O campo de saldo sem crédito confirmado acompanha o cenário; não resolve sozinho a extinção jurídica do débito. A exposição para novo pedido desconta também pedido em curso e valor em conciliação:

`exposição = máximo(0; devido − recebido confirmado − pedido em curso − em conciliação)`

A partir de E13, a exposição dessa parcela para novo pedido é zero, apesar de o crédito ainda aguardar confirmação. O saldo formal da garantia não autoriza cobrar novamente os mesmos150 mil.

Em `lancamentos_consolidados.csv`, somar os deltas da conta adequada. **Não somar `valor_referencia_usd` como recebimento**, pois o mesmo valor contextual aparece em vários atos. `ANT-REC350` reconstrói o antecedente que E00 já contém: não aplicá-lo novamente sobre o snapshot inicial.

`SIM-REQ-150` identifica o pedido. `SIM-TX-GAR-150` é a mesma transferência em D16 e D22; ela aumenta o recebido confirmado uma vez. Recebimento pela Fundação não comprova distribuição a moradores.

### 9.3 Estado final que precisa permanecer verdadeiro

Em17/12/2035, após E14: aporte500 mil confirmado; garantia 350 mil; recomposição 150 mil devida até 21/12 às 17h e ainda no prazo; plano recebido, eficácia pendente; venda apenas anunciada; Campus Horizonte LLC continua devedora.

O benefício não é cancelado por falha hídrica. O pagamento não encerra a obrigação de água. O parecer não comprova remediação. Uma venda anunciada não transfere automaticamente a obrigação.

### 9.4 Exemplo econômico

| Item | Valor hipotético |
|---|---:|
| Implantação única do serviço | US$ 60 mil |
| Honorários anuais | US$ 120 mil |
| Custos anuais retidos pelo cliente | US$ 50 mil |
| Custo com o serviço no ano1 | US$ 230 mil |
| Custo com o serviço nos anos2 e 3 | US$ 170 mil em cada ano |
| Total de três anos | US$ 570 mil |
| Alternativa comparável | US$ 250 mil/ano; US$ 750 mil em três anos |
| Diferença de três anos | US$ 180 mil; equivalente simples de US$ 60 mil/ano |

O equivalente anual simples de 190 mil com o serviço inclui a distribuição da implantação por três anos. A diferença recorrente dos anos seguintes,80 mil, é outra medida. Não apresentar as duas como receitas adicionais ou economias cumulativas.

Os570 mil incluem custos que permanecem com o cliente: não são faturamento da Pactum. No exemplo, honorários recorrentes e implantação somariam420 mil em três anos. Fundo, garantia e capex não são receita própria. Preço, custos e disposição a pagar seguem hipóteses, e as sensibilidades mostram situações menos favoráveis.

## 10. Quem faz cada ação

| Chave preservada | Papel na construção |
|---|---|
| owner | Continua devedor; contrata o serviço, apresenta plano e responde por correção e recomposição. |
| operator | Fornece acesso e pode apresentar contestação; não substitui o proprietário como devedor. |
| municipality | Fiscaliza o acordo no âmbito fictício e encaminha pedido e recebimento de plano. |
| foundation | Recebe o benefício, é titular da garantia, notifica e autoriza o pedido. |
| supplier | Emite boletim e exportações de origem do ponto UM-01. |
| pacto | Papel técnico preservado como chave; na apresentação atual corresponde à Pactum. |
| expert | Examina a divergência técnica, com designação e escopo definidos. |
| bank | Emite/atualiza instrumento e informa aceite documental e honra. |
| buyer | Compradora pretendida; ainda não assumiu juridicamente o débito. |
| viewer | Avaliador que percorre fatos predefinidos; não executa atos reais. |

Para uma ação específica, consultar conjuntamente `cenario.json`, `dados/permissoes.csv`, `acoes_e_evidencias.md` e os documentos pertinentes. Estar numa lista de atores não basta para agir: é preciso compatibilidade de competência, condição material e evidência conhecida naquele instante. O pagador do serviço não ganha o direito de apagar um achado.

## 11. Catálogo dos originais

Esta pasta preserva a história do trabalho. **Não importar recursivamente todos os CSVs do ZIP como uma única base de dados.** Há calendários, nomes, documentos e IDs que pertencem a versões diferentes. Concordância entre as duas IAs não constitui duas validações independentes de mercado.

| Caminho exato | Por que consultar |
|---|---|
| `03_originais/LEIA_ANTES_DE_USAR.md` | Explica o caráter histórico dos arquivos e a separação do cenário adotado. |
| `03_originais/chatgpt/gerar_e_validar_v1.py` | Gerador do cenário inicial do ChatGPT. Não reproduz todos os refinamentos posteriores. |
| `03_originais/chatgpt/prompt_enviado_ao_claude.md` | Instrução de comparação enviada ao Claude; ajuda a recuperar método e intenção. |
| `03_originais/chatgpt/roteiro_consolidado_v2_antes_dos_anexos.md` | Consolidação anterior ao recebimento dos quatro acompanhantes do Claude; suas limitações são históricas. |
| `03_originais/chatgpt/roteiro_mvp_pacto_v1.md` | Roteiro inicial do ChatGPT; permite entender a evolução das escolhas. |
| `03_originais/claude/eventos.csv` | Cronologia original com20 eventos; IDs e datas não equivalem automaticamente aos16 adotados. |
| `03_originais/claude/gerar_cenario.py` | Gerador original recebido do Claude; reproduz seus três CSVs e seu calendário. |
| `03_originais/claude/lancamentos.csv` | Cinco lançamentos da versão original do Claude; não somar aos lançamentos consolidados. |
| `03_originais/claude/leituras_um01_nov2035.csv` | 31 linhas versionadas, com ausência e recuperação de 15/11; não são 31 dias. |
| `03_originais/claude/pacto_roteiro-mvp_v1.md` | Roteiro original do Claude, preservado com seus acertos, hipóteses e erros examinados. |

O `E01` original do Claude não é o `E01` adotado. A correspondência é conceitual e está na pasta 04; ela não é uma instrução de unir linhas ou atualizar automaticamente datas. Para reproduzir um gerador histórico, usar uma cópia isolada. Ele grava saídas ao lado de si.

## 12. Catálogo de conferência e rastreabilidade

| Caminho exato | O que responde |
|---|---|
| `04_conferencia_e_rastreabilidade/comparacao_csv_gerados_claude.json` | Registra código de saída e comparação dos três CSVs recebidos com os produzidos pelo gerador original; todos idênticos byte a byte. |
| `04_conferencia_e_rastreabilidade/conferencia_pacote.json` | Registra14 conferências adicionais do conjunto, incluindo reprodução, documentos, exportações e reconstituição financeira. |
| `04_conferencia_e_rastreabilidade/correspondencia_das_cronologias.csv` | Relaciona conceitualmente os20 eventos do Claude ao cenário adotado, inclusive itens sem evento equivalente no núcleo. |
| `04_conferencia_e_rastreabilidade/execucao_claude_stdout.txt` | Saída registrada da execução do script original; permite examinar contas, prazos e premissas daquela versão. |
| `04_conferencia_e_rastreabilidade/execucao_consolidado_stdout.txt` | Saída da execução do gerador adotado, com38 verificações,23 documentos e 16 eventos. |
| `04_conferencia_e_rastreabilidade/integracao_dos_arquivos_claude.md` | Análise dos arquivos efetivamente recebidos, correções e decisões de integração. Boa referência para o vídeo de processo. |
| `04_conferencia_e_rastreabilidade/manifesto_sha256.json` | Lista67 arquivos com caminho, tamanho e hash. Exclui o próprio manifesto; serve à integridade local do ZIP. |
| `04_conferencia_e_rastreabilidade/origens_dos_arquivos_preservados.json` | Registra proveniência e preservação de cópias específicas, com hashes dos originais. Não é uma segunda lista completa dos 68 arquivos. |

As38 verificações do núcleo e as14 conferências adicionais do pacote são conjuntos distintos. Os relatórios correspondem à versão gerada; não certificam alterações posteriores nem uma interface futura. Código de saída zero também não prova que todas as afirmações de um roteiro são corretas: a integração documenta problemas semânticos que as asserções do gerador original não detectavam.

O manifesto completo do ZIP está na pasta 04. O manifesto de documentos está na pasta 02 e cobre apenas as23 evidências narrativas. Um não deve substituir o outro. Hash permite conferir identidade local; não autentica um medidor, banco ou autoridade real.

## 13. Catálogo das pesquisas de apoio

| Caminho exato | Uso na construção | Limite |
|---|---|---|
| `05_pesquisas_de_apoio/pacto_vinculo-com-2035.md` | Fundamentar a explicação do que muda entre o presente e 2035 e das dependências da empresa. | Preservar datas, jurisdições e distinções entre fato, projeção e cenário. |
| `05_pesquisas_de_apoio/pacto_vantagem-economica_e-escala.md` | Explicar por que contratar o serviço e quais hipóteses sustentam sua escala. | Não tratar análise, precedentes ou protótipo como validação comercial. |

O pacote é uma fotografia da pesquisa consolidada em 29/11/2026. Este guia não refez a verificação externa de todas as normas ou números citados. Antes de transformar uma afirmação decisiva em texto de apresentação, consultar sua fonte e verificar se o rótulo foi mantido. Uma recomendação, proposta ou anúncio não deve aparecer como implementação obrigatória concluída.

## 14. Onde procurar conforme a tarefa

| Quero construir ou esclarecer… | Começar por… | Cruzar com… |
|---|---|---|
| A apresentação da empresa | Tese v4 e cena S0 | Pesquisas sobre 2035 e economia |
| A abertura com o campus e os cartões | Estado E00 e roteiro | D05, D06, D21 e identidade atual externa |
| O ponto UM-01 na cena | D03 e leituras parciais | D04, D07 e posição atual do percurso |
| A página ou detalhe de uma obrigação | D01 e resumo de obrigações | Ações, evidências e permissões |
| A consulta de documentos | Manifesto de documentos e arquivos Dxx | `available_documents` do estado atual |
| A linha do tempo | `eventos.json` | Estados e documentos apresentados |
| A contestação | D09 e D10 | D02, D03 e encaminhamento D11 |
| A explicação financeira | Lançamentos consolidados e estados | D06, D08F, D14–D16, D20–D22 |
| O dossiê de venda anunciada | D17 e estado E14 | Identidade do devedor, recomposição e plano ainda pendentes |
| O quadro de custos | D18 e economia de três anos | Sensibilidades e escopo comparável |
| A explicação do uso de IA | Integração dos arquivos e originais pertinentes | Versões, correções e verificações efetivamente realizadas |
| Um teste de consistência da experiência | Estados esperados e relatórios | Percurso implementado, sem antecipar evidências |

### Relação com design, branding, arquitetura e IA

Este ZIP fornece conteúdo e regras do caso. O documento de direção de design e o de arquitetura estão separados no projeto; a identidade atual está em `pactum_identidade-de-marca-e-visual_v1.md`. Eles não foram incluídos retroativamente no arquivo v3.

Os dados não definem paleta, tipografia, logo ou versões de ferramentas. Os agentes de construção devem usar os documentos vigentes dessas áreas sem alterar os fatos do cenário. A chave histórica `pacto` pode continuar existindo internamente enquanto o rótulo de interface usa Pactum.

Também não há no ZIP um modelo treinado, serviço de IA operacional ou contrato real extraído automaticamente. Se a arquitetura do projeto incluir IA, ela deve citar documentos efetivamente disponíveis e respeitar a posição do percurso. Um resumo não substitui o extrato e não recebe competência para decidir ou executar atos.

## 15. Como reproduzir sem perder a referência

Não é preciso executar os geradores para ler o material ou começar a usar os dados: as saídas já estão prontas. Uma reprodução é útil ao conferir ou alterar o conteúdo.

1. Preservar o ZIP original como referência e trabalhar numa cópia extraída.
2. Conferir que a raiz da cópia é `pacto_mvp_completo_v3/`.
3. Em um ambiente com Python 3 disponível, executar a partir dessa raiz:

```bash
python 02_cenario_adotado/gerar_e_validar.py
```

Em ambientes nos quais o comando é `python3` ou `py`, usar o executável correspondente. O script adotado usa a biblioteca padrão, sem chave de API ou integração externa.

4. Conferir a saída e `02_cenario_adotado/validacao.json`: a versão fornecida registra38 verificações aprovadas,23 documentos e 16 eventos.
5. Examinar diferenças antes de incorporar os arquivos regenerados.

**Atenção à cobertura:** o gerador regrava seu núcleo de dados, documentos, relatórios do núcleo e README. Não reproduz sozinho todas as exportações complementares ou a auditoria do pacote v3. Entre os complementos estão atores, permissões, índice de documentos, eventos em CSV, lançamentos consolidados, resumo de obrigações e os relatórios da pasta 04. A revisão documental2.1 do roteiro também não é criada pelo gerador do núcleo.

Uma execução pode regravar arquivos com bytes diferentes mesmo quando o conteúdo lógico é equivalente. Os hashes do pacote original descrevem os bytes originais; qualquer comparação posterior precisa distinguir alteração semântica de serialização. Não editar o manifesto apenas para ocultar uma diferença.

Para alterar uma regra, revisar a cadeia inteira: cláusula → configuração → dados → eventos → estados → documentos → exportações → verificações → manifesto. Mudanças na identidade visual, por sua vez, não exigem mudar valores ou prazos do cenário.

### Conferência de integridade realizada para este guia

Foram conferidos os68 itens do ZIP, o teste interno de integridade do arquivo e os hashes dos 67 arquivos listados no manifesto completo. Todos corresponderam. As tabelas deste guia foram construídas contra esse inventário. Não foi necessário executar novamente os geradores nesta etapa de documentação; os relatórios de 38 e 14 verificações continuam identificados como registros da geração do pacote.

**SHA-256 do ZIP conferido:**

`38e1ab552580e44e22e769f5dea2d5af3e4b80348bb653f9ade99906ae80e288`

## 16. Erros de uso a evitar

| Erro | Efeito | Tratamento correto |
|---|---|---|
| Juntar todos os CSVs do ZIP | Mistura versões, nomes, calendários e acontecimentos | Base ativa apenas na pasta 02; originais para auditoria |
| Somar parcial29 + complemento1 + completo30 | Duplica as30 leituras | Usar parcial mais complemento, ou completo quando já disponível |
| Mostrar13.000 m³ na abertura | Antecipa evidência futura | Em E00, mostrar12.420 observados e mês completo desconhecido |
| Converter ausência em 0 | Produz falsa suficiência/conformidade | Preservar ausência e cobertura parcial |
| Usar orçamento mensal15.000 como teste do alerta | Esconde o recorte contratual | Apurar normal e alerta separadamente |
| Trocar um compromisso contratual por suposta lei | Cria fundamento regulatório inexistente no exemplo | Explicar D01, D03 e boletim D04 como ficção delimitada |
| Confundir alegação com nova leitura | Apaga rastreabilidade | Manter D09 como contestação e D10 como parecer |
| Somar valores contextuais de autorização, honra e crédito | Duplica ou triplica recebimento | Usar deltas e as referências de pedido/transação |
| Reaplicar ANT-REC350 sobre E00 | Duplica o recebimento inicial | Reconstruir desde zero ou partir do snapshot, sem combinar os dois métodos |
| Aumentar recebido no aceite documental | Simula um pagamento ainda não ocorrido | Aguardar confirmação da etapa pertinente |
| Mostrar garantia 500 mil após a honra | Esconde consumo de cobertura | Garantia350 mil e recomposição 150 mil, ainda no prazo em E14 |
| Apresentar plano como remediação concluída | Encerra obrigação sem prova de eficácia | Preservar acompanhamento |
| Liberar devedor pela venda anunciada | Inventa sucessão contratual | Manter assunção e condições pendentes |
| Usar dinheiro comunitário como receita do serviço | Infla economia e escala | Separar benefício, garantia, honorários e custos do cliente |
| Renomear chaves históricas em massa | Quebra referências e permissões | Adaptar apresentação e tratar migração técnica separadamente |
| Expor o conjunto inteiro de documentos futuros desde o início | Contradiz a ordem de conhecimento | Respeitar `available_at`, eventos e documentos disponíveis |
| Executar gerador e tratar relatório antigo como prova de toda mudança | Cria confiança indevida | Atualizar derivados e verificações pertinentes |
| Tratar protótipo e concordância entre IAs como mercado validado | Exagera o que foi demonstrado | Explicitar hipóteses comerciais e validações ainda pendentes |

## 17. Instrução reutilizável para um assistente de construção

O bloco abaixo é uma orientação para tarefas sobre este conjunto. Ajustar a tarefa final sem mudar as regras do exemplo.

```text
Você está trabalhando no MVP da Pactum para o Norte Compass.
O pacote de conteúdo chama-se pacto_mvp_pacote-completo_v3.zip e extrai
para pacto_mvp_completo_v3/. Pacto é o nome histórico preservado nos arquivos.

Leia 00_COMECE_AQUI.md, a tese e o enunciado em 01_referencia/ e o roteiro,
guia_de_dados.md e acoes_e_evidencias.md em 02_cenario_adotado/.
Depois examine os dados e documentos diretamente relacionados à sua tarefa.

Use 02_cenario_adotado/ como base ativa. Não una os originais à cronologia
adotada. Eventos, estados, dados e evidências precisam corresponder ao mesmo
instante. Respeite disponibilidade, versão, unidade, período e competências.

Preserve as chaves e os IDs existentes, inclusive pacto, E13B, D08A e D08F.
Na apresentação, siga a identidade vigente da Pactum, externa ao ZIP.
Consulte a arquitetura vigente no projeto; não a deduza deste pacote.

Não invente dados ausentes, fatos sobre organizações reais, pagamentos,
resultados ambientais, poderes de decisão ou transferências contratuais.
Todo dado operacional do exemplo é sintético. O avaliador percorre uma
história e não assume poderes dos atores.

Antes de concluir, compare o resultado com os estados esperados, identifique
os arquivos usados e relate alterações, verificações e pendências reais.
Caso encontre contradição no conjunto adotado, descreva-a antes de corrigir;
não resolva pelo valor mais conveniente nem por um original supersedido.
```

## 18. Checklist de uso do pacote

- [ ] Extraí a raiz correta e identifiquei a pasta 02 como base ativa.
- [ ] Entendi a diferença entre versão do pacote, do roteiro e dos dados.
- [ ] Separei a marca atual Pactum das chaves históricas preservadas.
- [ ] Sei quais documentos de design, branding e arquitetura preciso consultar fora do ZIP.
- [ ] Entendi o estado E00 e o estado final E14.
- [ ] Preservei o intervalo entre honra e crédito confirmado.
- [ ] Não antecipei leitura, fatura ou documento futuro.
- [ ] Não misturei os originais nem dupliquei exportações equivalentes.
- [ ] Cada ação relevante tem ator, regra, evidência e condição compatíveis.
- [ ] Separei receita do serviço, custos retidos, benefício e garantia.
- [ ] Mantive as hipóteses e os limites dos documentos de pesquisa.
- [ ] Se alterei o cenário, atualizei os derivados e as verificações afetadas.
- [ ] Sei explicar quais conferências foram executadas e o que elas não demonstram.

## 19. Escopo e limites desta documentação

Este guia foi produzido a partir do ZIP efetivamente disponível nesta conversa, da leitura dos arquivos de entrada e metadados pertinentes e da conferência de seu inventário e hashes. A atualização de nome foi verificada no documento de identidade de marca de 30/11/2026 do projeto.

Não houve modificação do ZIP, nova pesquisa regulatória, teste de usabilidade, execução de uma aplicação, operação bancária ou validação com compradores. Os relatórios históricos foram descritos conforme seu escopo. O guia serve para navegar e construir com coerência; não expande o que o material comprova.
