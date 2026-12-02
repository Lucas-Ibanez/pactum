# T-028 — retorno do ciclo 2

Revisão T-028-R-c4a974bf (anexa): **PRONTO_FRACO**, sem bloqueante, com duas lacunas importantes e três menores. O orquestrador conferiu e as duas importantes procedem. Candidato atual: commit 4aa29d0 (ciclo 1); portão BOOT-completo-2de3f11a com só a Aceitação 4 em vermelho, como esperado.

## Corrigir (importantes)

1. **Aceitação 1** (por volta das linhas 716–797):
   - a ausência de data/horário (formato do contrato v1, por exemplo `03/12/2035`, `09h`, "Posição:") deve valer para o texto da etapa inteira fora da fala aprovada, como já vale para valor, volume, status e percentual, e não só dentro das obrigações;
   - "Campus Horizonte LLC" deve ser exigido dentro da `section` "Aporte comunitário" da etapa 1, não no corpo inteiro;
   - o diálogo aberto por "Ler o acordo" deve ser localizado pelo nome acessível do D01 (título do diálogo), não por qualquer `dialog`.
2. **Região viva sempre vazia** (Aceitação 11, por volta das linhas 1581–1608; Aceitação 4 em E01, por volta das linhas 1010–1016): a região viva só anuncia depois de troca de passo (API-JORNADA), então conferi-la logo depois de `page.goto` é sempre verdadeiro. Onde o teste afirma algo sobre a região viva, chegue ao passo por clique ou tecla (por exemplo, `goto` no passo anterior e "Avançar história"), espere o anúncio e só então confira. Na Aceitação 11, a amostra de passos anteriores à etapa "A conta" deve incluir pelo menos um evento de cada etapa 2 a 6 (por exemplo E00, E02, E05, E09, E14) e o Início, sem números da economia em nenhum deles.

## Corrigir (menores baratos)

3. **Aceitação 12:** além de `requisicoesExternas` vazio, exija que o registro tenha visto pelo menos uma requisição na origem local, para provar que o monitor estava ativo.
4. **Tempo:** nas Aceitações 6 e 12, onde uma espera já garante as outras (por exemplo, o anúncio da região viva, que já contém título e fala), não repita esperas sequenciais por passo; na Aceitação 3, prefira um `goto` em E00 e cliques em "Avançar história" a três `goto`. Sem enfraquecer nenhuma conferência.

## Não mudar

- A Aceitação 4 continua exigindo a linha "Ficha técnica" (vermelho esperado até a T-029).
- Os demais testes e conferências ficam como estão. Os pontos da revisão sobre o oráculo de motor (critérios 6, 8, 9 e 11) serão tratados pelo orquestrador na matriz, não neste arquivo.
