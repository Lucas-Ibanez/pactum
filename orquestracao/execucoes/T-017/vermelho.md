# T-017 — vermelho documentado

- **Candidato:** `e2e/evidencias.spec.ts` (novo, 1.369 linhas), run `T-017-6e0b35ec-0171-4cd2-a1d4-c8320ebb792d`.
- **Usabilidade:** `gemini-4-neon-high` no init e nos hooks (predefinição de cotas 1); esforço pedido high, não exposto pela CLI; raiz intacta; cerca de 304 mil tokens; 11 minutos.

| Verificação | Resultado | Leitura |
| --- | --- | --- |
| Portão completo (`BOOT-completo-e95ef5a3`) | código nulo por **timeout do passo e2e** (180 s em `ferramentas/pipeline.mjs`) | tudo passa até o e2e; a suíte inteira não cabe no limite do portão |
| Playwright à parte, sem o limite do portão | 27 falhas e 57 aprovados, 0 instáveis, 174 s | falham os 9 testes de `evidencias.spec.ts` × 3 viewports, porque o visor não existe; passam todos os testes que já existiam |

Riscos declarados pelo autor: o campo Emissor aceita o código `issuer` do manifesto ou o nome legível do mesmo ator; os estados de carregamento e de erro do visor não são forçados por interceptação de rede (só se confere que o alerta não aparece no caminho normal).

Bloqueio de infraestrutura registrado em escaladas.md (E2E-LIMITE): com o visor implementado, a suíte e2e vai passar dos 180 s do portão.
