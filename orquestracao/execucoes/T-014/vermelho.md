# T-014 — vermelho documentado

- **Candidato:** acréscimos do Complemento v2.2 em `e2e/jornada.spec.ts` (+631 linhas), run `T-014-9c9d55c7-cbdf-4164-af20-ca13d7f0c854`.
- **Usabilidade:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; raiz intacta; cerca de 219 mil tokens; 9 minutos.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| Portão completo (`BOOT-completo-5b640d30`) | código 1 | tudo passa até o passo e2e |
| e2e | 18 falhas e 39 aprovados (19 testes × 3 viewports), 0 instáveis | falham os 6 testes que exigem o novo retrato e o acabamento: retrato como `img` (teste existente ajustado de propósito), retrato nos 18 passos, mesma origem, diálogo do D01 após o histórico, `foco` ignorado e movimento reduzido no retrato; passam os demais, inclusive os do complemento que a interface atual já cumpre (rótulo de destaque por etapa e cabeçalho antes do progresso) |

Riscos declarados pelo autor, para a revisão: o teste do D01 sai da etapa 1 clicando em "Começar caso" com o diálogo aberto, o que um diálogo modal com fundo bloqueante impede; o teste de origem supõe que as WebP não sejam embutidas como `data:` pelo Vite.
