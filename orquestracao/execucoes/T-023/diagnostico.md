# T-023 — diagnóstico da intermitência de foco (E2E-FOCO)

Teste: `e2e/evidencias.spec.ts`, "fechamento por botão e Escape com contenção e retorno de foco…" (linha 876), passo 2 (linhas 910-938).

Falha observada: `foco deve permanecer contido dentro do diálogo após Tab #1` (`expect(received).toBe(expected)`, recebido `false`), sempre no projeto chromium-1920:

- portão BOOT-completo-56effd91 e BOOT-completo-c512fd04 do candidato T-020 (commit 1f19ff9, que não altera interface nem e2e);
- repetição isolada `--project=chromium-1920 --repeat-each=8`: 7 passaram, 1 falhou.

Na captura de contexto da falha (tirada logo depois da asserção), o elemento ativo é o botão "Fechar documento" **dentro** do diálogo de D05. Ou seja, a interface contém o foco; a conferência é que lê `document.activeElement` num instante de transição.

Causas no teste:

1. Depois de `Enter` abrir o visor, o laço aperta `Tab` sem esperar o foco inicial entrar no diálogo (o passo 1, nas linhas 896-900, espera com `expect.poll`; o passo 2 não).
2. Cada conferência depois de `Tab` é síncrona (`expect(await dialogoD05.evaluate(...)).toBe(true)`). A armadilha de foco do diálogo (Base UI) usa elementos-guarda fora do popup e devolve o foco ao diálogo de forma assíncrona; uma leitura imediata pode cair no guarda.
