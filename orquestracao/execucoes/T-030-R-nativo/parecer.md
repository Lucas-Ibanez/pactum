# T-030-R — revisor-claude (subagente nativo, predefinição 4)

- **Modelo:** "modelosObservados":["claude-sonnet-5-5"], esforço pedido high.
- **Candidato:** f9f0f98 (e2e/aceitacao.spec.ts, autor Gemini 4 Neon).
- **Veredito: APROVADO.** C1 a C5 atendidos e só achados informativos.

**Critérios:**

- **C1:** o vermelho fica só na Aceitação 4 e no FICHA-01 em 1280 e 1440, pelos motivos previstos.
- **C2:** o FICHA-01 mede por geometria contra o ancestral rolável e contra a janela, nos nove passos, com a linha esperada derivada das expectativas.
- **C3:** o auxiliar segue o v2.5 e só endurece asserções.
- **C4:** não há esperas fixas, retries, skip, `any` nem leitura de src/.
- **C5:** o diff toca um único arquivo.

**Informativos:**

- Se a T-031 deixasse a região sem ancestral rolável, o teste falharia; isso segue a especificação.
- O vermelho não diz qual chave da medição divergiu.
- A busca por `indexOf` continua robusta mesmo quando a linha quebra para baixo do título.
