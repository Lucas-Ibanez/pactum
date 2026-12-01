# T-012 — vermelho documentado

- **Candidato:** `e2e/jornada.spec.ts` (novo, 1.837 linhas) e `e2e/bootstrap.spec.ts` (reescrito, 199 linhas), run `T-012-126d354c-ed7b-47fd-911d-f9344d28c50a`.
- **Preparo do orquestrador (JORNADA-01):** `playwright.config.ts` com 1280×720, 1440×900 e 1920×1080 (commit 6744855); `e2e/replay.spec.ts` e `e2e/cena.spec.ts` removidos depois da execução, que os leu como referência.
- **Usabilidade:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; raiz intacta; cerca de 422 mil tokens.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| Portão completo (`BOOT-completo-c16ea967`) | código 1 | tudo passa até o passo e2e (typecheck, lint, Vitest 68/68, varredura, vite, orçamento, marca) |
| e2e | 36 falhas (12 testes × 3 viewports), 0 aprovados, 0 instáveis | todas por asserção, porque a tela ainda é o painel (por exemplo, o cabeçalho ainda traz a navegação por seções) |

Interpretações declaradas pelo autor, para a revisão: na etapa 1, as regiões "Água da rede" e "Aporte comunitário" aparecem sem dados de E00; na etapa 7, os quatro cartões com os valores de E14; nos avisos de URL, só o prefixo do texto do contrato v1 é exigido.
