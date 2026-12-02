# Contrato ACABAMENTO-01 — pendências menores acumuladas (T-024 a T-027)

Proposta do orquestrador em 01/12/2026, para aprovação do Lucas. Reúne os achados menores que revisões e julgamentos registraram como não bloqueantes nas cadeias T-017/T-018, T-019/T-020 e T-021/T-022, mais a escalada VARREDURA-FONTE. Nenhum item muda comportamento visível para o leitor, exceto o contorno de foco e as paradas de Tab. Continuam valendo integralmente a API-JORNADA (v2 a v2.3), a API-EVIDENCIAS (v2.3 e complemento), a API-ECONOMIA (v1.1) e o kit de marca.

Fontes dos achados: T-022-R-a6c0ee92 e T-022-J-11988459 (foco aparado, parada de Tab, ícone e números); T-018-R-e1d8d2c1 e T-018-J-09f83a45 (chaves sem uso, paradas de Tab, caso teórico de layout); T-017-R-935f815e (ícone do selo, caso teórico); T-019-R-9d927c27 e T-020-J-81662da6 (igualdade exata do percentual); escaladas.md VARREDURA-FONTE.

Fora deste pacote, para decisão futura: precisão do arredondamento com desconto acima de 2^52 centavos (T-020-R), robustez do compilador com um documento chamado "index" ou sem a pasta de documentos, e o aviso de lint do ARQ-05.

## Regras novas ou explicitadas

### A1 — Regiões roláveis só param o Tab quando rolam

Vale para todo contêiner que existe para conter rolagem: o grupo dos cartões de assuntos (`.assuntos-regiao`), "Evidências deste passo", "Conta do cenário", "Tabela de sensibilidades", as tabelas dos documentos no visor (região com o rótulo da tabela) e "Metadados do documento" no diálogo do D01.

- O contêiner mantém sempre o papel e o nome acessível que já tem.
- Ele só entra na ordem de Tab (`tabindex="0"`) quando o conteúdo excede a área visível, na vertical ou na horizontal (diferença maior que 1 px entre a altura ou largura de rolagem e a visível). Sem excesso, não tem `tabindex`, e o Tab vai direto ao próximo controle.
- A condição é reavaliada ao montar, ao redimensionar a janela, na troca de passo e quando o conteúdo muda de tamanho.
- Quando focável, o foco visível do kit continua valendo.

### A2 — Contorno de foco inteiro dentro de regiões roláveis

Nenhum controle focável dentro de um contêiner rolável pode ter o contorno de foco (2 px com afastamento de 3 px) cortado pela borda do contêiner. O caso conhecido é o botão "Ver sensibilidades" na "Conta do cenário", cujo lado esquerdo perde 2 px.

### A3 — Selos e números (já exigidos, agora conferidos pelos e2e)

- Os selos "Documento sintético" (visor) e "Hipótese do caso" (etapa 7) têm texto e um ícone gráfico visível junto ao texto, decorativo para leitores de tela.
- As células numéricas das tabelas "Comparação em três anos" e "Dez cenários" são alinhadas à direita (ou ao fim da linha) e usam algarismos tabulares.

### A4 — Limpeza de textos

As chaves `textos.jornada.colunaNarrativaRegiao` e `textos.evidencias.abrirDocumento` de `src/textos/pt-BR.ts`, sem uso desde o T-018, saem.

### A5 — Percentual do oráculo da economia

As duas conferências de `percentualEquivalente` igual a 0,24 em `testes/economia.oraculo.test.ts` passam a aceitar diferença de arredondamento de ponto flutuante (`toBeCloseTo(0.24, 12)`), sem mudar nenhum outro valor esperado.

### A6 — Varredura de fontes (VARREDURA-FONTE)

Em `ferramentas/varredura.ts`, a regra "Fonte fora da camada gerada" deixa de acusar `font-family: var(--p-font-…)` com espaço depois dos dois-pontos. A expressão passa a ser `/font-family\s*:(?!\s*var\(--p-font-)/`. A conferência é extraída para uma função pura exportada, e o comportamento da linha de comando e das demais regras não muda.

## Tarefas

| Tarefa | Papel | Escrita | O que faz |
| --- | --- | --- | --- |
| T-024 | usabilidade | `e2e/jornada.spec.ts`, `e2e/evidencias.spec.ts`, `e2e/economia.spec.ts` | e2e de A1 (região sem excesso fora da ordem de Tab; região com excesso focável), A2 (contorno de "Ver sensibilidades" inteiro dentro da região) e A3 (ícone dos dois selos; alinhamento e algarismos tabulares), e o caso teórico de layout em `evidencias.spec.ts` (atalho "lista inteira na janela" exige também o último botão dentro da seção). Vermelho esperado só em A1 e A2 |
| T-025 | interface | `src/telas/Jornada.tsx`, `src/ui/EvidenciasPasso.tsx`, `src/ui/ContaProprietario.tsx`, `src/ui/SensibilidadesDialogo.tsx`, `src/ui/DocumentoMarkdown.tsx`, `src/ui/DocumentoAbertura.tsx`, `src/ui/useRegiaoRolavel.ts` (novo), `src/textos/pt-BR.ts`, `src/estilos/app.css` | A1 com um gancho único `useRegiaoRolavel`; A2; A4 |
| T-026 | oráculo | `testes/economia.oraculo.test.ts` | A5 |
| T-027 | plataforma | `ferramentas/varredura.ts` | A6, com prova do orquestrador por script descartável contra textos com e sem espaço |

## Cadeia

- T-024 em vermelho → revisão `T-024-R`; T-025 (branch que parte da T-024) → portão → revisão `T-025-R` → julgamento conjunto `T-025-J` → R3 do Lucas.
- T-026 e T-027 são pequenas e independentes, cada uma com portão, revisão e julgamento próprios (R2), e entram na mesma integração.
- Ordem de execução: T-026 e T-027 primeiro (rápidas), depois T-024 e T-025.
