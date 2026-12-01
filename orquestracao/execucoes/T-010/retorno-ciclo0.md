# T-010 — retorno do orquestrador sobre o ciclo 0

Candidato: run `T-010-9b5ebde2-e33e-4ca7-86ba-a360090bfcbf` aplicado na branch `tarefa/T-010`.

- **Portão completo** (`BOOT-completo` do ciclo 0): integridade, skills, agentes, tokens, dados, typecheck, lint, Vitest 68/68, varredura, vite, orçamento (108.396 bytes gzip) e marca passam. Código 1 no passo e2e: **66 aprovados e 9 falhas**.
- **As 9 falhas têm uma única causa:** a regra do axe `label-content-name-mismatch` (impacto sério) no pino UM-01, nos três testes que rodam axe (bootstrap, replay e cena), nos três viewports. O botão tem `aria-label="UM-01 — janela de alerta: Evidência insuficiente"`, mas o texto visível dentro dele ("UM-01" e "Evidência insuficiente") não aparece como trecho contínuo do nome acessível, porque "— janela de alerta:" fica no meio.
- **Origem:** o contrato API-CENA fixou um nome acessível diferente do texto visível; a correção mantém o nome do contrato e tira o descompasso.

Correção pedida: em `src/cena/MapaCampus.tsx`, remova o `aria-label` do pino UM-01 e faça o nome acessível vir do próprio conteúdo do botão, na ordem `UM-01`, ` — janela de alerta: ` (num `span` com a classe `somente-leitor`, já existente em app.css) e o rótulo do status, com os espaços em nós de texto para que o nome calculado seja exatamente "UM-01 — janela de alerta: <rótulo>". O ícone continua `aria-hidden`. Não altere mais nada.
