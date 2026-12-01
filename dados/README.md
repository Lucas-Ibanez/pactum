# Base operacional

A fonte canônica é `mvpRoot/02_cenario_adotado/`; a raiz relativa é resolvida em [insumos.json](../orquestracao/insumos.json). `canonico/` é o espelho exato dos 45 arquivos dessa subárvore, incluindo documentos, CSVs, roteiro e o gerador preservado. Não contém metadados extras. A subárvore interna foi preservada para manter referências e bytes.

`npm run insumos:sincronizar` cria arquivos ausentes ou confirma igualdade; divergência local é erro e preserva o trabalho. `npm run insumos:verificar` verifica manifestos originais, anexos, espelhos e aliases sem escrever. [Proveniência](../orquestracao/proveniencia/arquivos.json) registra cada origem/destino/hash.

O compilador seleciona cenário, eventos, manifesto, todos os 23 extratos, leituras completas e lançamentos consolidados. As leituras mantêm disponibilidade por registro: não se soma parcial + tardio + completo. Expectativas são verificadas no build como oráculo de pacote e não entram no runtime. Demais arquivos são preservados como referência, sem ingestão indiscriminada.

Não execute gerar_e_validar.py aqui ou na distribuição: ele grava ao lado de si. Não foi necessário executá-lo; os JSONs entregues foram conferidos diretamente. Os relatórios 38/14 do pacote permanecem históricos e não são apresentados como novos testes. `03_originais/` nunca alimenta o aplicativo.
