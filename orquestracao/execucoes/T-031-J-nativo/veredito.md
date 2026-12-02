# T-031-J — juiz (subagente nativo, predefinição 4)

- **Modelo:** "modelosObservados":["claude-opus-5-5"], esforço pedido medium.
- **Veredito: APROVADO** para T-030 + T-031. C1 a C4 atendidos.
- **T-031:** só move a linha Ficha técnica para o cabeçalho do cartão de água, depois do h2, com os mesmos textos e a mesma origem.
- **T-030:** mede posição e visibilidade de forma mais rígida, sem afrouxar nada.

**Menores:**

1. O portão julgado registrava o commit a3f2717. O orquestrador rodou de novo no candidato 7120e83: BOOT-completo-d06aa397, Vitest 79/79 e e2e 144/144.
2. O passo guardas falha em 7 testes do caminho agy, ainda não ajustados à predefinição 4. É pendência de infraestrutura, com tarefa própria.
3. Quando o FICHA-01 falha, a mensagem não diz qual chave da medição divergiu.

**Tokens dos subagentes nesta cadeia:** interface 25 mil, revisor 38 mil e juiz 32 mil.
