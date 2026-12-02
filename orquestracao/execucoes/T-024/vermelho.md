# T-024 — vermelho documentado

Candidato: commit 90dc6b7 da branch tarefa/T-024 (parte da main 5b945d2); patch do papel no run T-024-f6d656b1, só em e2e/jornada.spec.ts, e2e/evidencias.spec.ts e e2e/economia.spec.ts (+1.726 / −1; a única linha removida é a condição do atalho listaInteiraNaJanela, que ganhou a exigência do último botão dentro da seção).

Portão BOOT-completo-0c5ac2bd-85db-4c27-81d2-20480141f041, commit 90dc6b7, **código 1**: passos até marca verdes (typecheck, lint, Vitest 79/79, varredura); e2e **12 falhas, 93 aprovados** em 3,0 min; guardas não rodou por causa do e2e.

As 12 falhas são os quatro testes novos de A1 e A2 nos três projetos (chromium-1280, -1440, -1920), todas pelo motivo esperado contra a interface atual:

| Teste | Regra | Mensagem da falha |
| --- | --- | --- |
| e2e/jornada.spec.ts:2908 | A1 | `Início .assuntos-regiao em <viewport>: tabindex deve ser "0" somente quando o conteúdo exceder a área visível (> 1 px)` |
| e2e/evidencias.spec.ts:2200 | A1 | `E01 Evidências deste passo em <viewport>: tabindex deve ser "0" somente quando …` |
| e2e/economia.spec.ts:1986 | A1 | `etapa 7 "Evidências deste passo" em <viewport>: tabindex deve ser "0" somente quando …` |
| e2e/economia.spec.ts:2065 | A2 | `etapa 7 em <viewport>: retângulo do contorno de foco de "Ver sensibilidades" deve caber inteiro dentro do retângulo visível de "Conta do cenário"` |

A3 (ícone dos selos, alinhamento e algarismos tabulares) e o caso de layout de E00 passam já, como o contrato pede. Os testes existentes continuam verdes.
