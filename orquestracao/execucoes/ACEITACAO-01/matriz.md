# ACEITACAO-01 — matriz de aceitação do MVP (roteiro §20.1)

Montada pelo orquestrador em 02/12/2026, depois do julgamento conjunto T-029-J. Candidato: commit b2e49cc da branch tarefa/T-029, que parte de tarefa/T-028 (e2e de aceitação no commit 216bbbd), sobre a main 8e09ae0.

**Portão do candidato:** BOOT-completo-11935d62-8203-4025-bdbb-2c459974a497, commit b2e49cc, código 0, 14 passos verdes; Vitest 79/79; e2e 141/141 nos projetos chromium-1280, chromium-1440 e chromium-1920; guardas 50/50.

**Cadeia:** T-028 (e2e, quatro execuções: ciclo 0 e três correções) → revisões T-028-R-c4a974bf (PRONTO_FRACO) e T-028-R2-9e9ab772 (APROVADO); T-029 (interface, um ciclo) → revisão T-029-R-6e0037ba (APROVADO) → julgamento conjunto T-029-J-39fe2a1f (APROVADO, dois menores, incorporados abaixo). Todos os papéis em Gemini 4 Neon (predefinição de cotas 1).

**Capturas:** 19 imagens em 1440 × 900, tiradas pelo orquestrador com um script Playwright descartável sobre o build do candidato, fora do repositório, só para o R3 (precedente do R3 de T-021 a T-023). Os nomes estão na coluna "Captura".

## Matriz

| # | Critério (roteiro §20.1) | e2e na interface (`e2e/aceitacao.spec.ts`) | Oráculo de motor | Captura | Situação |
| --- | --- | --- | --- | --- | --- |
| 1 | Em S0, comprador, serviço e cláusula/ficha sem interpretar painel | Aceitação 1 (linha 755): "Campus Horizonte LLC" na obrigação de aporte, serviço na fala, obrigações sem valor, status nem data, "Ler o acordo" com W1 (500 e 350 m3) | Não se aplica (critério de apresentação) | 01a-inicio, 01b-inicio-acordo-D01 | Demonstrado |
| 2 | 03/12 sem 13.000 nem 580; com 12.420 e 29 registros | Aceitação 2 (896): valores e ausências em texto, atributos, região viva e evidências, também depois de reiniciar | `projecao.oraculo` "Critério 2" (linha 262) e replay "ausência de vazamento temporal ao voltar" | 02-E00-fechamento-incompleto | Demonstrado |
| 3 | Regra 11–20 inclusive, fim exclusivo 21/11 00h | Aceitação 3 (993): blocos 20/20 e 10/10 sem soma, D04 com a janela e o fim exclusivo, fala de E02 | "Critério 3" (292): bordas da janela em Nova York e UTC | 03a-E00-visor-D04-janela, 03b-04b-E02-… | Demonstrado |
| 4 | Antes da D19, cálculo não aparece como revisão humana concluída | Aceitação 4 (1062): D19 ausente em E01 e presente em E02; "Ficha técnica: ainda não emitida" em E00–E01 e "emitida" em E02–E07 e na Conclusão (linha nova da T-029, opção A) | "Critério 4" (310): `routine_finding_issued` falso em E01, verdadeiro em E02 | 04a-E01-ficha-ainda-nao-emitida, 03b-04b-E02-… | Demonstrado (ver observação visual) |
| 5 | Contestação preserva dados e resultado e muda o procedimento | Aceitação 5 (1185): cartão de água igual em E04 e E05, só o procedimento muda; D09 em E05 | "Critério 5" (329) | 05a-E04-…, 05b-E05-contestacao | Demonstrado |
| 6 | Comunicação e plano sem multa, dano, suspensão ou poder de fechar | Aceitação 6 (1278): os 19 passos sem os termos, só com as três frases aprovadas que negam a sanção; D08A e D10 com as negações canônicas | Não há oráculo de motor; o portão tem a varredura estática de `src/textos/` ("Termo fora do recorte", `ferramentas/varredura.ts`) | 06a-E03-…, 06b-E07-… | Demonstrado |
| 7 | Autorização e aceite não aumentam recebido; honra baixa garantia e abre conciliação; confirmação encerra sem duplicar | Aceitação 7 (1369): E09, E10, E13 e E13B nos cartões, com valores das expectativas | "Critério 7" (344) | 07a-…-E09, 07b-…-E13, 07c-…-E13B | Demonstrado |
| 8 | Valor em pedido ou conciliação não gera segundo acionamento | Aceitação 8 (1449): "Exposição para novo pedido: US$ 0" de E09 a E13B; E08 com o valor das expectativas | "Critério 8" (393): exposição 0 de E09 a E13B | 07a/07b/07c (cartão Garantia) | Demonstrado, com limite: o "marco repetido sem efeito" da stack §13.1 não tem teste de motor, porque `projetar` só recebe os eventos canônicos; a idempotência está em `consolidarLancamentosDisponiveis` (src/dominio/financeiro.ts), sem oráculo próprio |
| 9 | Plano recebido não encerra o achado nem comprova eficácia | Aceitação 9 (1485): falas de E11 e E12, D12 e D13, nenhum texto de encerramento ou eficácia de E11 a E14, Conclusão com "Acima da regra" e "Implementação em acompanhamento" | "Critério 9" (407): E12–E14; E11 (`plan_submitted`) coberto pelo laço dos 16 estados (linhas 182–232) | 09a-E12-…, 09b-conclusao | Demonstrado |
| 10 | Em 17/12, recomposição até 21/12 no prazo; transição pendente; antiga devedora | Aceitação 10 (1617): posição, recomposição, prazo "No prazo", transição e devedor em E14 | "Critério 10" (416) | 10-E14-continuidade | Demonstrado |
| 11 | Economia marcada como cenário, com implantação, retidos e sensibilidade | Aceitação 11 (1654): selo "Hipótese do caso", premissas, dez sensibilidades; nenhum número da conta no Início e em um evento de cada etapa 2 a 6 | `economia.oraculo.test.ts` (linhas 329–596): base 570 × 750 mil, dez sensibilidades, desconto de 10%, determinismo e independência | 11a-conta, 11b-sensibilidades | Demonstrado, com amostragem declarada: a ausência dos números antes da etapa "A conta" é conferida em 6 dos 18 passos anteriores (um por etapa); o componente da conta só monta na etapa 7 |
| 12 | Documentos sintéticos; nenhuma assinatura, API, medição ou aprovação real simulada | Aceitação 12 (1823): selo e "CENÁRIO SINTÉTICO" nos 23 documentos, cabeçalho e analista fictícios, zero requisição fora da origem local (com pelo menos uma local registrada), sem termos de simulação | Não se aplica (critério de apresentação) | 12-E14-visor-D17-documento-sintetico | Demonstrado |

## Observação visual para o R3 (não coberta pelos e2e)

A linha "Ficha técnica" é a última do cartão "Água da rede". A região "Assuntos em destaque" já rolava internamente em 1280 × 720 e em 1440 × 900 antes da T-029 (rolagem contida, permitida pela API-JORNADA e focável por teclado desde o ACABAMENTO-01). Medição do orquestrador no build do candidato:

| Tamanho | E00 | E01 | E02 | E05 | E07 |
| --- | --- | --- | --- | --- | --- |
| 1280 × 720 | fora da área visível (194 px abaixo) | 176 px abaixo | 157 px abaixo | 157 px abaixo | 157 px abaixo |
| 1440 × 900 | 45 px abaixo | cortada em 6 px | cortada em 6 px | cortada em 6 px | cortada em 2 px |
| 1920 × 1080 | inteira | inteira | inteira | inteira | inteira |

Em 1280 e 1440, o leitor só vê a linha rolando a região; em 1440 ela aparece cortada na borda inferior. O texto está na página e é lido por tecnologia assistiva, por isso os e2e passam. Ajustar o layout seria uma tarefa de interface nova; a decisão é do Lucas.

## O que esta matriz não demonstra

- Compreensão por um leitor, ensaio de narração e observação de leitura (roteiro §20.2, stack §13): continuam pendentes.
- Validação comercial, economia real, poderes jurídicos e operação bancária: fora do caso.
- Navegadores além do Chromium e larguras de celular: fora do escopo do MVP só para computador (JORNADA-01).
- Publicação: os testes rodaram contra o build local; a URL pública ainda não existe.
