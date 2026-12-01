# Evidências desta homologação

Origem setup; somente processos determinísticos e diagnósticos CLI sem conversa. Zero chamadas adicionais a modelos. Canários de Git/segredos são fictícios e exclusivos das cápsulas; não se leu armazenamento real de autenticação. Perfis/configuração pessoal não foram copiados.

Caminhos pessoais foram substituídos por marcadores nos diagnósticos. A sanitização altera somente apresentação de caminhos, sem mudar códigos, resultados ou asserções. Os snapshots de baseline e fontes preservam seus hashes originais.

`candidato.json` / `inventario-candidato.json`: snapshot de entrada do candidato final. `preservacao-final.json`: separa fontes estáveis das emissões variáveis do pipeline na cópia. `vinculo-provas-candidato.json`: os 57 arquivos de ferramentas das cápsulas preventivas são iguais aos do candidato final.

`*-intermediario-1` e `*-tentativa-*` são execuções anteriores, não certificados do candidato final. Os resultados MXC com UUIDs diferentes mantêm as provas falhas e a prova final. Consulte o relatório e o resumo C1 para a seleção explícita.

`SHA256SUMS.json` cobre os arquivos desta homologação, exceto ele próprio. Evidências anteriores da auditoria e fechamento não foram reescritas.
