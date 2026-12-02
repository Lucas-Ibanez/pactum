# T-028 — retorno do ciclo 1

Candidato do ciclo 0: commit 5528c23 (run T-028-72be0d5f). Portão BOOT-completo-ce157b84-958e-4456-ab80-0ae7c0e62a76, commit 0cf3819: código 1, e2e **6 falhas e 135 aprovados** em 2,0 min. As falhas são dois testes nos três projetos:

- **Aceitação 4** (`e2e/aceitacao.spec.ts:978`): "E00: cartão "Água da rede" deve exibir "Ficha técnica: ainda não emitida"". É o vermelho esperado da opção A; fica assim até a interface T-029. **Não mude.**
- **Aceitação 9** (`e2e/aceitacao.spec.ts:1393`, parte 3): "em E11, o cartão "Água da rede" deve exibir o procedimento e a janela de alerta" — elemento não encontrado. A falha é do contrato, não da interface: o ACEITACAO-01 pedia o cartão de água de E11 a E14, mas a API-JORNADA aprovada só mostra esse cartão nas etapas 2 a 4 (E00 a E07) e no resumo da Conclusão. O orquestrador corrigiu o item 9 do ACEITACAO-01 (leia-o de novo) e o complemento v2.4 da API-JORNADA. Você já havia apontado esse conflito nos riscos; obrigado.

Os outros dez testes de aceitação passaram nos três projetos.

## O que corrigir

Só o teste "Aceitação 9", para cumprir o item 9 corrigido:

1. Mantenha as conferências das expectativas no início do teste e a parte 2 (resumo da Conclusão com "Procedimento: Implementação em acompanhamento" e a janela de alerta "Acima da regra").
2. Troque a parte 3 por:
   - em E11: a fala contém "não prova que ele funciona" (já existe na parte 1) e a lista "Evidências deste passo" tem o botão "Abrir D12 — Plano corretivo apresentado";
   - em E12: a fala contém "O achado continua acima da regra" e "acompanhamos a implementação", e a lista tem "Abrir D13 — Recebimento do plano e acompanhamento";
   - de E08 a E14, a região "Água da rede" não aparece (a etapa continua mostrando só os seus cartões);
   - de E11 a E14, o texto visível da página, fora do corpo dos documentos no visor, não contém "encerrado", "encerrada", "resolvido", "resolvida", "superado", "superada", "eficaz" nem "eficácia comprovada".
3. Títulos dos documentos como no manifesto, sem reescrever. Use `expect.poll` nas leituras depois de trocar de passo.

Não altere nenhum outro teste nem o critério 4. As mesmas regras gerais do contrato continuam valendo.
