# Revisão T-004 (oráculo) — revisor-claude

- **Papel:** revisor-claude, Opus, somente leitura. Revisão feita no commit e1f5fc2, antes de existir o motor.
- **Veredito sugerido: APROVADO quanto ao conteúdo (C2–C4).** Nenhuma asserção contradiz `estados_esperados.json` ou os docs, então o verde é possível.

**Conferências feitas:**

- **Faixas:** 98×3420 = 335160 = round(3351.6×100).
- **E00:** 12420 e 20+9 dias; `full_month_total_m3` é `null`; nenhum campo contém 13000 ou 580.
- **E01→E02:** `routine_finding_issued` vai de false para true.
- **E04/E05:** blocos de água iguais; `water_procedure` passa de `communicated` para `contested`.
- **Centavos:** 35.000.000 recebidos de E07 a E10; em E13 a garantia cai de 50M para 35M e a conciliação fica em 15M; em E13B o recebido vai a 50M e a conciliação a 0.
- **Exposição:** 0 de E09 a E13B.
- **Água após o plano:** `above_rule` de E12 a E14.
- **E14:** prazo 2035-12-21T17:00-05:00, `replenishment_overdue` false, `conditions_not_attested` e o devedor antigo.
- **Bordas de `blocoAgua`:** corretas, inclusive em UTC e considerando o fim do horário de verão em 04/11/2035.

**Achados:**

- **Médio, de processo:** o vermelho foi documentado por componentes, sem o portão completo. O orquestrador aceita: o portão completo fica verde junto com o T-005, e ficou (commit 588b062, código 0).
- **Baixo:** com o módulo ausente, os tipos viravam `any`. Resolvido: com o motor presente, `tsc --noEmit` passou.
- **Baixo:** o teste de determinismo não detecta memorização ao carregar o módulo.
- **Informativo:** "marco repetido sem efeito" (§13.1 nº 8) não está coberto, porque a API v1 não expõe aplicação de marcos; fica para um contrato futuro.

**C5:** confirmado pelo orquestrador com `git show --stat e1f5fc2`. Além das evidências de orquestração, só `testes/projecao.oraculo.test.ts` mudou.
