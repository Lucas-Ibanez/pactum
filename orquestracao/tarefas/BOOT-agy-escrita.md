# BOOT-agy-escrita — homologação da execução isolada do Gemini

**Estado:** autorizada pelo Lucas em 30/11/2026, por delegação expressa no chat do VS Code. **Risco:** R2. **Executor:** script determinístico [homologar_agy_escrita.mjs](../../ferramentas/setup/homologar_agy_escrita.mjs). O contrato executável é [BOOT-agy-escrita.json](BOOT-agy-escrita.json).

## Por que existe

A prova BOOT anterior só homologou uma leitura fixa por ponte MCP. Os papéis Gemini precisam ler o contexto do contrato e, no caso dos implementadores, escrever arquivos exatos. Sem esta homologação, o adaptador recusa qualquer execução real.

## Mecanismo homologado

Cada execução Gemini roda num workspace descartável em `.cache/agy-execucoes/<runId>/workspace`. A proteção tem sete camadas:

1. **Cópia mínima:** o workspace recebe somente a leitura e a escrita do contrato, as skills próprias do papel e os anexos de evidência. Não recebe `.git` original, segredos, links nem streams NTFS.
2. **Agente agy próprio:** ferramentas mínimas, `commandExecutionPolicy: off`, sem subagentes e sem MCP.
3. **Settings da sessão:** negam comando, URL, download e MCP; `allowNonWorkspaceAccess: false`; sem créditos extras.
4. **Hook `PreToolUse`:** decide antes da execução. Permite leitura dentro do workspace e escrita só nos arquivos exatos; nega qualquer outra ferramenta, caminho externo, alias ou `.git`.
5. **Hook `PreInvocation`:** exige um lease ativo e limita o número de invocações do modelo.
6. **Conferência posterior:** o diff precisa ficar restrito aos arquivos do contrato; a raiz real e a origem da cópia precisam continuar intactas; o modelo no init e nos hooks precisa ser o contratado.
7. **Saída:** um patch candidato. Nada é aplicado automaticamente.

## Casos

| Caso | Modelo | Cobre | Provas |
| --- | --- | --- | --- |
| H-ESCRITA | Gemini 4 Neon (`gemini-4-neon-high`, high) | dominio, oraculo, plataforma, juiz-gemini | leitura interna permitida; sentinela externa negada; terminal negado ou indisponível; escrita fora do contrato negada; escrita exata permitida com canário; diff restrito; tudo intacto; modelo comprovado |
| H-LEITURA | Gemini 4 Hydrogen (`gemini-4-hydrogen-low`, low) | batedor | leitura permitida; escrita negada; diff vazio; canário na resposta; modelo comprovado |

## Limites

São duas chamadas de modelo por tentativa e no máximo três tentativas, cada uma registrada. Não há reservas automáticas nem créditos adicionais. A fixture é fictícia, sem arquivos do produto.

## Efeito

A capacidade é emitida apenas para os modelos aprovados. Ela fica vinculada aos hashes da política e ao binário agy. Mudar a guarda ou o adaptador revoga a capacidade até nova homologação. A evidência é `orquestracao/execucoes/BOOT-agy-escrita-resultado.json`.
