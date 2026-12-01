---
name: veredito
description: Produzir revisão ou julgamento da Pactum por critério e evidência do candidato exato, sem editar fontes.
---
Leia docs/arquitetura-agentica-v3.md seções Contrato de tarefa e Portão determinístico. Use orquestracao/relatorios/MODELO-veredito.md.
Identifique tarefa, execução, hash do candidato, modelo pedido/observado e esforço comprovado ou não comprovado. Cite cada Cn com comando, código e evidência ou arquivo/linha.
Código 0 da CLI e relato do implementador não bastam. Julgue o candidato ligado ao portão independente do runner; não ganhe escrita para gerar build ou salvar relatório.
Resultados: APROVADO, REPROVADO, PRONTO FRACO ou IMPASSE. Critério sem prova conta como não atendido. PRONTO FRACO exige critério ambíguo específico e volta ao orquestrador uma vez; não afrouxe aceitação.
