# Contrato ACEITACAO-01 — demonstração das 12 aceitações do MVP (T-028 e T-029)

Proposta do orquestrador em 02/12/2026, para aprovação do Lucas. Objetivo: demonstrar na interface construída, critério a critério, as 12 aceitações do roteiro §20.1, com o mapeamento da stack §13.1. O resultado alimenta a decisão do Lucas sobre trocar `aceitacaoProduto` de `nao_implementada` para demonstrada. Continuam valendo integralmente a API-JORNADA (v2 a v2.3), a API-INTERFACE-REPLAY (formatos, rótulos e cartões), a API-EVIDENCIAS, a API-ECONOMIA (v1.1), o ACABAMENTO-01 e o kit de marca.

## O que "demonstrada" quer dizer aqui

Cada critério fica demonstrado quando há, no mesmo candidato com portão C1 verde:

1. um teste e2e dedicado em `e2e/aceitacao.spec.ts`, com nome "Aceitação <n> — …", que exercita o critério na interface nos três tamanhos (1280, 1440 e 1920);
2. para os critérios de regra (2, 3, 4, 5, 7, 8, 9 e 10), o teste do oráculo independente que já existe em `testes/projecao.oraculo.test.ts` ("Critério <n> …");
3. uma linha na matriz de aceitação (`orquestracao/execucoes/ACEITACAO-01/matriz.md`), com os dois testes, o portão e a captura de tela.

Os testes e2e de aceitação **não substituem** os testes já existentes da jornada, do visor e da economia: eles juntam, por critério, a prova que hoje está espalhada, e fecham as lacunas abaixo. O valor esperado vem sempre das expectativas (`dados/canonico/estados_esperados.json`), do manifesto, dos documentos e dos contratos, nunca da implementação.

**Limite declarado (stack §13 e roteiro §20.2):** a demonstração prova que a interface segue o roteiro. Ela não prova compreensão por um leitor, validação comercial, economia real nem poderes jurídicos. Ensaio de narração e observação de leitura continuam pendentes e fora deste contrato.

## Situação atual por critério

| # | Critério (roteiro §20.1) | Prova que já existe | Lacuna |
| --- | --- | --- | --- |
| 1 | Em S0, comprador, serviço e cláusula/ficha sem interpretar painel | e2e da etapa 1 (falas, obrigações sem valor, "Ler o acordo") | Nenhum teste junta cliente, oferta e W1 como critério |
| 2 | 03/12 sem 13.000 nem 580; com 12.420 e 29 registros | Oráculo; e2e de vazamento temporal em todos os passos | Só consolidar |
| 3 | Regra 11–20 inclusive, fim exclusivo 21/11 00h | Oráculo das bordas | Na interface, só indireto (dias do bloco, D04) |
| 4 | Antes da D19, cálculo não aparece como revisão humana concluída | Oráculo (`routine_finding_issued`) | **A interface não mostra `routine_finding_issued`.** Em E01 a janela de alerta já aparece "Acima da regra" e nada diz que não há ficha. Ver decisão D1 |
| 5 | Contestação preserva dados e resultado, muda o procedimento | Oráculo E04 × E05 | Na interface, não há comparação E04 × E05 |
| 6 | Comunicação e plano sem multa, dano, suspensão ou poder de fechar | Varredura estática de `src/textos/` | Nenhum teste na interface renderizada |
| 7 | Autorização e aceite não aumentam recebido; honra baixa garantia e abre conciliação; confirmação encerra sem duplicar | Oráculo | Na interface, só nas falas |
| 8 | Valor em pedido ou conciliação não gera segundo acionamento | Oráculo (exposição 0 de E09 a E13B) | Na interface, a linha "Exposição para novo pedido" não é conferida por evento |
| 9 | Plano recebido não encerra achado nem comprova eficácia | Oráculo E12–E14 | Na interface, não conferido. De E08 a E14 (etapas 5 e 6) o cartão de água não aparece; o critério aparece nas falas de E11 e E12, nas evidências D12 e D13 e no resumo da Conclusão |
| 10 | Em 17/12, recomposição até 21/12 no prazo; transição pendente; antiga devedora | Oráculo E14 | Na interface, parcial |
| 11 | Economia marcada como cenário, com implantação, retidos e sensibilidade | e2e da etapa 7 | Só consolidar |
| 12 | Documentos sintéticos; nenhuma assinatura, API, medição ou aprovação real simulada | e2e do visor (selo nos 23 documentos) | Falta conferir que nada sai da origem local e que o cabeçalho e a analista se declaram fictícios |

## Decisão D1 — critério 4 na interface

**Decidido pelo Lucas em 02/12/2026: opção A.** O contrato foi aprovado na mesma mensagem. O texto da linha nova está no complemento v2.4 da API-JORNADA. A opção B fica registrada abaixo só como histórico.

**Opção A (escolhida):** o cartão "Água da rede" ganha, logo depois de "Procedimento", a linha **"Ficha técnica: ainda não emitida"** enquanto `routine_finding_issued` for falso e **"Ficha técnica: emitida"** quando for verdadeiro. A linha vem só da projeção, sem cálculo na interface, e aparece onde o cartão já aparece (etapas 2 a 4, isto é, E00 a E07, e o resumo da Conclusão). Ela não cita a D19 antes de E02, para não vazar documento futuro. Em E01, o leitor vê o resultado calculado ("Acima da regra") ao lado de "Ficha técnica: ainda não emitida" e "Procedimento: Sem comunicação de achado". As falas aprovadas não mudam. Isso exige a tarefa de interface T-029 e um complemento v2.4 na API-JORNADA com esse texto.

**Opção B:** nenhuma mudança na interface. O e2e do critério 4 só exige ausência: em E01 não aparece a D19, nem "Achado comunicado", "Revisão técnica concluída", "ficha" ou "achado" no cartão, e a D19 só entra na lista de evidências em E02. É mais fraco: a tela mostra "Acima da regra" sem dizer que ainda é só cálculo.

## Regras dos testes de aceitação (T-028)

Arquivo novo `e2e/aceitacao.spec.ts`, um `test` por critério, na ordem de 1 a 12, cada nome começando por "Aceitação <n> — " e citando o roteiro §20.1. Navegação direta pela URL do replay (`?v=2.0&evento=<ID>`, `?v=2.0&tela=inicio|conta|conclusao`) ou pelos controles, conforme o critério. Textos normalizados (espaço não separável). Formatos do contrato v1.

1. **Aceitação 1.** Na etapa 1, sem avançar: aparece o cliente "Campus Horizonte LLC" (no texto da obrigação de aporte); a fala diz o serviço ("A Pactum acompanha esse acordo para o proprietário"); as duas obrigações aparecem sem valor, status nem data; "Ler o acordo" abre o diálogo do D01, que contém a cláusula W1 com "500 m3 por dia normal" e "350 m3 por dia abrangido". Fora da fala aprovada, que cita o compromisso de "US$ 500 mil" do acordo, nenhum valor monetário, volume, status de bloco, percentual ou data na etapa.
2. **Aceitação 2.** Em E00: "Total completo do mês: desconhecido", "Volume observado: 12.420 m³", "Cobertura: 29 de 30 dias" e a fala com "29 de 30 dias" e "12.420 m³". Em nenhum lugar da página (texto, `aria-label`, `title`, `alt`, região viva, lista de evidências) aparecem "13.000", "13000", "580" ou "D07". O mesmo depois de ir a E14, "Reiniciar caso" (que volta ao Início) e "Começar caso" (que abre E00).
3. **Aceitação 3.** Em E01: "Período normal" com 20 de 20 dias e 9.000 m³ e "Janela de alerta" com 10 de 10 dias e 4.000 m³, sem bloco somado; no visor do D04 (lista de E00), o texto com "11/11/2035 00:00 ate 21/11/2035 00:00, intervalo final exclusivo" e "Dias 11 a 20 inclusive". Em E02, a fala com "de 11 a 20 de novembro".
4. **Aceitação 4.** Em E01: a D19 não está na lista nem em atributo; o procedimento é "Sem comunicação de achado"; nenhum texto do cartão de água diz "Achado comunicado" ou "Revisão técnica concluída". Em E02: a D19 entra na lista ("Abrir D19 — Ficha tecnica e achado preliminar"). **Opção A:** em E00 e E01, "Ficha técnica: ainda não emitida"; de E02 a E07 e no resumo da Conclusão, "Ficha técnica: emitida"; nunca na etapa 1 (vermelho até a T-029).
5. **Aceitação 5.** Lê o cartão de água em E04 (os dois blocos: status, dias e volumes; cobertura; volume observado; total do mês), avança para E05 e exige os mesmos textos; só o procedimento muda, de "Achado comunicado" para "Contestação em revisão". A D09 entra na lista de evidências de E05, e a leitura contestada continua no cartão (a janela de alerta segue com 10 de 10 dias e 4.000 m³).
6. **Aceitação 6.** Percorre todos os passos (Início, E00 a E14, A conta, Conclusão) e, em cada um, exige que o texto visível e os atributos acessíveis da página, **fora do corpo dos documentos no visor**, não contenham, sem diferenciar maiúsculas, as palavras inteiras "multa", "dano", "danos", "suspensão", "suspender", "suspende", "licença", "interdição", "penalidade", "punição", "punir" e "sanção", nem as expressões "fechar o campus" e "fechamento do campus". As únicas exceções são as três frases aprovadas que negam a sanção, removidas antes da busca e exigidas no passo delas: "Comunicar não é punir" (E03), "Um compromisso não suspende o outro" (E04) e "não aplicar uma sanção automática" (E07). "Fechamento incompleto" e "fechando novembro" não são alcançados pela lista. Em E03 e E07, os rótulos são "Achado comunicado" e "Plano corretivo solicitado". Nos visores da D08A e da D10, o texto canônico mostra as negações ("Nenhuma multa, corte ou suspensao financeira e executada" e "Nao decide dano, multa, licenca").
7. **Aceitação 7.** No cartão "Aporte comunitário": E09 e E10 com "Recebido: US$ 350 mil de US$ 500 mil" (E09 com "Pedido à garantia em curso: US$ 150 mil"); E13 com "Recebido: US$ 350 mil", "Em conciliação: US$ 150 mil" e, no cartão "Garantia", "Saldo da garantia: US$ 350 mil"; E13B com "Recebido: US$ 500 mil de US$ 500 mil", sem linha "Em conciliação" e com "Saldo da garantia: US$ 350 mil". Valores a partir das expectativas.
8. **Aceitação 8.** De E09 a E13B, "Exposição para novo pedido: US$ 0" em todos os eventos; em E08, o valor das expectativas (diferente de zero).
9. **Aceitação 9.** O cartão de água não aparece de E08 a E14 (etapas 5 e 6), e isso não muda. Em E11, a fala contém "não prova que ele funciona" e a D12 ("Plano corretivo apresentado") está nas evidências; em E12, a fala contém "O achado continua acima da regra" e "acompanhamos a implementação", e a D13 está nas evidências. De E11 a E14, nenhum texto visível diz que o achado foi encerrado, resolvido ou superado, nem que o plano é eficaz. No resumo da Conclusão (estado de E14), o cartão de água mostra a janela de alerta "Acima da regra" e "Procedimento: Implementação em acompanhamento".
10. **Aceitação 10.** Em E14: "Posição: 17/12/2035, 09h (Nova York)"; "Recomposição devida: US$ 150 mil"; "Prazo de recomposição: <instante das expectativas>" com "No prazo" (nunca "Vencido"); "Transição: Condições de transição não atestadas"; "Devedor vigente: Campus Horizonte LLC".
11. **Aceitação 11.** Na etapa "A conta": selo "Hipótese do caso" com o texto do contrato; premissas com "Implantação: US$ 60 mil, uma vez" e "Custos que o proprietário mantém: US$ 50 mil por ano, nos dois caminhos"; "Ver sensibilidades" abre o diálogo com as dez linhas na ordem da API-ECONOMIA, inclusive a de desconto de 10%. Antes da etapa "A conta", nenhum desses números aparece.
12. **Aceitação 12.** O cabeçalho mostra "Cenário fictício · 2035" em todos os passos; o retrato da analista tem "(personagem fictícia)"; cada um dos 23 documentos, aberto no passo em que fica disponível, mostra o selo "Documento sintético" e a linha canônica "CENÁRIO SINTÉTICO". Durante o percurso inteiro (Início a Conclusão, com o visor aberto pelo menos uma vez), nenhuma requisição sai da origem local do teste: nada de API, fonte, imagem ou análise externa. Nenhum texto da interface fora do visor diz "assinado", "assinada", "assinatura digital", "aprovado por", "medição em tempo real" ou "conectado" ("assinatura" sozinha é o preço do serviço na etapa "A conta" e não entra na lista).

Regras gerais: TypeScript estrito, sem `any` implícito, sem dependências novas, sem `test.skip`, `test.fixme`, `retries`, `waitForTimeout` nem esperas fixas; `expect.poll` para medições depois de tecla, troca de passo ou carregamento do visor; sem tocar nos outros arquivos de e2e. O tempo total do e2e deve continuar perto do atual (cerca de 2 min nos três projetos): prefira URL direta a percorrer a jornada, exceto nos critérios 6 e 12, que percorrem tudo uma vez por projeto. Se um critério falhar contra a interface atual por um motivo diferente do previsto, o teste continua estrito e a falha é relatada, nunca contornada.

**Vermelho esperado:** com a opção A, só o trecho da ficha no critério 4. Com a opção B, nenhum. Qualquer outro vermelho é lacuna real da interface e volta ao Lucas antes de corrigir.

## Interface (T-029, só com a opção A)

Em `src/ui/CartoesAssunto.tsx`, no cartão "Água da rede", depois de "Procedimento", a linha "Ficha técnica: ainda não emitida" ou "Ficha técnica: emitida", a partir de `projecao.routine_finding_issued`. O cartão de água só aparece nas etapas 2 a 4 e no resumo da Conclusão; isso não muda. Textos em `src/textos/pt-BR.ts`. Sem mudar nenhum outro texto, ordem, número ou estilo além do necessário para a linha nova caber sem rolagem do documento nos três tamanhos. A linha aparece também no resumo da Conclusão, que reaproveita o cartão.

## Tarefas

| Tarefa | Papel | Escrita | O que faz |
| --- | --- | --- | --- |
| T-028 | usabilidade | `e2e/aceitacao.spec.ts` (novo) | Os 12 testes de aceitação acima |
| T-029 | interface | `src/ui/CartoesAssunto.tsx`, `src/textos/pt-BR.ts`, `src/estilos/app.css` | A linha "Ficha técnica" (opção A) |

## Cadeia

- T-028 → portão (vermelho documentado ou verde) → revisão `T-028-R`.
- Com a opção A: T-029 na branch `tarefa/T-029` a partir de `tarefa/T-028` → portão → revisão `T-029-R` → julgamento conjunto `T-029-J`. Com a opção B: julgamento `T-028-J`.
- Depois do julgamento, o orquestrador monta `orquestracao/execucoes/ACEITACAO-01/matriz.md` (critério, teste do oráculo, teste e2e, portão, resultado) e tira uma captura por critério em 1440 × 900 com um script Playwright descartável fora do repositório, só para o R3.
- R3 do Lucas sobre o diff e a matriz. Se aprovado, o Lucas decide se `aceitacaoProduto` passa a demonstrada; o orquestrador só altera `orquestracao/estado-setup.json` e o texto de AGENTS.md com essa decisão expressa, com revisão da baseline de proteção.
