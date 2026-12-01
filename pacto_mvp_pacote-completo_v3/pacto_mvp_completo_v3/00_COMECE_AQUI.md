# Pacto — pacote completo de dados e documentos para o MVP

**Versão do pacote: 3.0 · consolidação: 29/11/2026 · Norte Compass 2026/2027.**

Este é o conjunto de referência para construir a demonstração: roteiro, cenário, evidências, comprovantes, regras, estados esperados e premissas econômicas. Os exemplos operacionais são **sintéticos**. A tese e as pesquisas contêm fontes externas e hipóteses identificadas nos próprios textos.

## Qual versão usar

**Use `02_cenario_adotado/` para o exemplo do MVP.** A pasta contém uma única história: revisão de novembro de 2035, apresentada entre 03 e 17/12/2035. O cenário permanece na versão2.0; o roteiro recebeu a revisão documental2.1, que encerra a ausência dos quatro anexos do Claude. O número3.0 se refere a este pacote completo.

`03_originais/` guarda os materiais recebidos ou produzidos anteriormente, sem alterações. São material de auditoria. **Os CSVs originais do Claude não devem ser misturados com os eventos adotados**: os IDs se repetem com outros significados, as datas divergem e os atores e prazos não são iguais. A correspondência está em `04_conferencia_e_rastreabilidade/`.

## Ordem de leitura

1. `01_referencia/pacto_tese_2035_v4.md`: empresa, problema, comprador e hipóteses.
2. `02_cenario_adotado/pacto_roteiro-mvp_consolidado_v2.md`: roteiro adotado, análise cruzada e cenas; conteúdo atualizado à revisão2.1.
3. `02_cenario_adotado/guia_de_dados.md`: arquivos, unidades, disponibilidade temporal e cuidados de interpretação.
4. `02_cenario_adotado/acoes_e_evidencias.md`: quem faz o quê, com qual evidência e qual consequência.
5. `02_cenario_adotado/documentos/`:23 extratos e comprovantes sintéticos, indexados no manifesto.
6. `02_cenario_adotado/dados/`: leituras, eventos, lançamentos e premissas econômicas nas versões adotadas.
7. `04_conferencia_e_rastreabilidade/integracao_dos_arquivos_claude.md`: o que foi recebido, conferido, aproveitado e corrigido.

## Exemplo principal em uma página

- **Local de referência:** Lancaster County, Pensilvânia, EUA. Município e organizações do exemplo são fictícios; não há endosso local. Campus de 100 MW é contexto narrativo, não uma medição nem base automática de receita.
- **Cliente/devedor:** Campus Horizonte LLC. **Beneficiária:** Fundação Horizonte Comunitário, administradora do programa Fundo Horizonte. **Pacto:** acompanha acordo e evidências; seus honorários são separados.
- **Água:** uma ligação UM-01. Novembro tem 20 dias normais e 10 de alerta. Orçamentos contratuais por bloco:10.000 m³ e 3.500 m³. Inicialmente faltam dados de 15/11; volume conhecido12.420 m³ e total completo indisponível. O registro tardio acrescenta580 m³; os blocos passam a 9.000 m³ e 4.000 m³, total 13.000 m³. Há contestação, parecer e pedido de plano. Não há conclusão de impacto causal ou de remediação concluída.
- **Aporte:**US$ 500 mil devidos, US$ 350 mil recebidos inicialmente —70%. Saldo150 mil. A obrigação continua devida apesar do achado hídrico. Após cura, a Fundação autoriza pedido da garantia. Aceite, honra e crédito confirmado são etapas diferentes. A mesma transferência de 150 mil só aumenta o recebido uma vez.
- **Último estado:** aporte500 mil confirmado; garantia remanescente350 mil; recomposição 150 mil ainda no prazo; plano recebido, eficácia pendente; venda anunciada, assunção não concluída.
- **Economia hipotética:** implantação60 mil, honorários120 mil/ano e custos retidos pelo cliente50 mil/ano. Três anos custam570 mil versus750 mil da alternativa comparável. Diferença180 mil em três anos, dependente das premissas; não representa cotação nem mercado validado. Fundos e garantias não são receita da Pacto.

## Conteúdo e prioridade

| Pasta | Uso |
|---|---|
| `01_referencia/` | Tese oficial v4 e enunciado do case |
| `02_cenario_adotado/` | Base ativa do exemplo: documentos, dados, regras, permissões, cronologia e estados |
| `03_originais/` | Documentos e arquivos históricos de ambas as IAs, preservados |
| `04_conferencia_e_rastreabilidade/` | Auditoria dos anexos, mapa de correspondência, verificações e hashes |
| `05_pesquisas_de_apoio/` | Investigações já feitas sobre2035 e economia, com suas fontes e limites |

O percurso obrigatório está no roteiro: evidência incompleta → complemento → contestação e encaminhamento → continuidade do benefício e garantia → transição pendente. A inferência por fatura mensal é um exemplo opcional separado; não inserir essa fatura no início e continuar declarando que seu conteúdo é desconhecido.

## Reproduzir e conferir

O gerador `02_cenario_adotado/gerar_e_validar.py` reproduz o núcleo de dados e 23 documentos:38 verificações passaram. O gerador original do Claude está preservado em `03_originais/claude/gerar_cenario.py`; também foi executado, e seus três CSVs são idênticos aos anexos. São utilitários locais de geração de conteúdo, sem transações ou acessos externos.

Para uma nova reprodução, trabalhe em uma cópia: o gerador regrava seus dados, documentos e README. As exportações complementares e os relatórios de integração foram elaborados nesta consolidação e estão incluídos prontos. Se modificar o cenário, atualize também as exportações, as conferências e os hashes; não trate o relatório antigo como prova da nova versão.

O manifesto de integridade cobre os arquivos do pacote, exceto o próprio manifesto. Hash confere identidade local do conteúdo; não prova autenticidade externa. Verificações locais não demonstram validade jurídica, demanda de mercado ou impacto real.
