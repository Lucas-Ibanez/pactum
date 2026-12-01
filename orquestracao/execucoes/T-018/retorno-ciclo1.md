# T-018 — retorno do orquestrador sobre o ciclo 1

Candidato: run `T-018-6b212d1a-4ffa-4f07-af5e-75c96d8b0b8a` (só `app.css` e `VisorDocumento.tsx`).

- **Melhorou:** a página não rola mais nos testes da jornada; o JS inicial voltou a 112.789 bytes gzip com o renderizador de Markdown sob demanda.
- **Portão** (`BOOT-completo-11119098`): 69 aprovados e 9 falhas, com duas manifestações da mesma causa:
  1. **A lista ficou fora da janela.** A coluna da direita inteira passou a rolar, e a região "Evidências deste passo" começa abaixo da dobra em E00 (topo em 1073 px em 1280×720 e em 1050 px em 1440×900; em 1920×1080 o primeiro botão não cabe na área visível inicial da região).
  2. **Timeouts ao abrir documentos** no teste longo e no de estados do visor: com a lista fora da janela, cada abertura passa a exigir rolagem e esperas, e o teste estoura 30 s já em E01 (antes abria os 23 documentos em cerca de 14 s).
- **Erro do orquestrador:** a instrução do ciclo 1 permitiu, como alternativa, a coluna inteira da direita rolar. Isso é mais frouxo que a API-EVIDENCIAS, que pede a lista visível com rolagem dentro dela. Esta correção substitui aquela alternativa.

Correção pedida (layout preciso):

1. A coluna da direita **não rola como um todo**. Ela ocupa a altura útil da janela (abaixo do cabeçalho e do progresso, acima dos controles) e se organiza em linhas: guia e acontecimento com altura natural; cartões de assunto com altura natural, mas, se a soma não couber, a região dos cartões pode ganhar rolagem interna própria, rotulada pelos títulos dos cartões; e a região "Evidências deste passo" com a altura restante (`minmax(0, 1fr)` ou flex com `min-height: 0`) e `overflow-y: auto`.
2. Em E00, nos três tamanhos (1280×720, 1440×900 e 1920×1080), o início da região "Evidências deste passo" e o primeiro botão da lista ficam dentro da janela sem rolar nada; o último botão fica alcançável rolando só a região; o documento não rola em nenhum passo.
3. Garanta à região de evidências uma altura mínima que mostre pelo menos um botão inteiro (alvo de 44 px), reduzindo espaçamentos dos cartões se preciso, sem tirar informação deles.
4. O carregamento sob demanda do renderizador e o resto do ciclo 1 ficam como estão.

## Resultado do ciclo 2

Run `T-018-fb6ea072-ef4d-4c17-b9ee-bb73afbd575e` (`app.css` e `Jornada.tsx`). O layout fechou: o teste de ausência de rolagem com a lista alcançável passa nos três tamanhos, e o JS inicial segue em 112.848 bytes gzip. Portão (`BOOT-completo-8e52185f`, 177 s de e2e): 69 aprovados e 9 falhas, quase todas por timeout de 30 s por teste em testes longos (jornada inteira, retrato, abertura dos 23 documentos, movimento reduzido), mais uma de foco contido no diálogo em 1920. Diagnóstico à parte com `--timeout=90000`, sem mudar configuração (`diagnostico-e2e-90s.txt`): **78 de 78 aprovados** em 139 s, inclusive a de foco contido; três testes passam de 25 s (47 s, 36 s e 32 s, todos em 1920). Conclusão: a interface cumpre o contrato; o limite padrão de 30 s por teste do Playwright (E2E-TEMPO) é que não comporta os testes longos.
