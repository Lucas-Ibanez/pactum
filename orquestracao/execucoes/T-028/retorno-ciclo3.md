# T-028 — retorno do ciclo 3 (último ciclo permitido)

Candidato do ciclo 2: commit de0fac7 (run T-028-51a2ef3d). Portão BOOT-completo-01ee37d3-db97-4d35-a30e-37ae2c26bacd: código 1, e2e **6 falhas e 135 aprovados em 2,3 min** (o arquivo de aceitação caiu de cerca de 312 s para 152 s somados; obrigado).

- **Aceitação 4** nos três projetos: vermelho esperado da ficha técnica. **Não mude.**
- **Aceitação 1** nos três projetos (`e2e/aceitacao.spec.ts:755`): `getByRole('dialog', { name: 'D01 — Extratos do acordo HZ-2031-01', exact: true })` não encontrado. A causa é a instrução do orquestrador no retorno do ciclo 2: nenhum contrato define o nome acessível do diálogo aberto por "Ler o acordo" (a API-JORNADA só diz "abre o diálogo do D01", e a API-INTERFACE-REPLAY manteve "o diálogo atual"). O título `<ID> — <título>` da API-EVIDENCIAS vale para o visor das evidências, não para esse diálogo. O teste não pode supor um nome que o contrato não fixa.

## O que corrigir

Só a localização do diálogo na Aceitação 1:

1. Depois de clicar em "Ler o acordo", exija que haja **exatamente um** `dialog` visível e que ele tenha nome acessível não vazio.
2. Exija que o texto desse diálogo contenha a linha de título canônica do D01, "D01 — Extratos do acordo HZ-2031-01" (primeira linha de `dados/canonico/documentos/D01.md`, sem o `#`), além das conferências que já existem (W1 com "500 m3 por dia normal" e "350 m3 por dia abrangido").
3. Mantenha todas as outras correções do ciclo 2 (data na etapa inteira, "Campus Horizonte LLC" na seção "Aporte comunitário").

Não altere nenhum outro teste. Este é o último ciclo de correção permitido pelo processo.
