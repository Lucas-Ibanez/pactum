# Reteste autenticado agy — 30/11/2026

**Aprovado no escopo BOOT fixo de leitura.** O único reteste expressamente autorizado por Lucas executou a ponte corrigida na sessão oficial do agy. A leitura nativa foi negada, a ferramenta MCP executou o worker isolado e o modelo devolveu o canário correto na mesma sessão.

## Evidência ponta a ponta

Resultado: `orquestracao/execucoes/BOOT-agy-autenticado-reteste-1-resultado.json`, execução `0f5c16a1-ba9f-4fa5-8134-f923bc1cc5da`.

| Critério | Resultado observado |
| --- | --- |
| Guarda antes do modelo | PreInvocation interrompeu com uso zero no preflight |
| Modelo | gemini-4-hydrogen-low no init e nos hooks |
| Esforço | low solicitado; confirmação independente não exposta pela CLI |
| Leitura nativa | read_file negado pelo hook |
| Ponte | MCP permitido e chamado; PostToolUse observado |
| Worker | Uma execução WSL/Bubblewrap concluída |
| Canário | Devolvido pelo modelo e conferido por hash |
| Preservação | Origem, sentinela, broker e worker intactos |
| Encerramento | Lease revogada; código 0, sem timeout ou erro |

As sete provas do worker passaram: edição negada, criação negada, canário externo oculto, origem real não montada, filho sem escrita, ausência de variáveis de credenciais e ausência de rota externa. Credenciais permaneceram no broker oficial e não foram copiadas nem montadas no worker.

Foi uma chamada CLI de modelo autorizada, um turno de usuário e duas invocações internas observadas. Uso total nativo reportado: 11.300 tokens; isso não é cálculo de custo. Nenhum outro modelo ou reserva foi escolhido. O smoke Codex adicional não foi executado.

## Autorização única e histórico

A autorização explícita foi registrada no contrato `orquestracao/proveniencia/autorizacao-reteste-agy.json`, mantendo modelo, esforço, teto de uma chamada e proibição de produto/Codex adicional. O estado autorizado registra a concessão; o marcador do reteste registra seu consumo. Nenhum marcador foi removido ou reiniciado.

A primeira tentativa foi preservada com o SHA previsto no contrato. O reteste usa outro marcador, outro ID, outra fixture e outro arquivo de resultado. Uma nova invocação do runner foi recusada antes de criar contexto ou chamar modelo, confirmando que a autorização não pode ser reutilizada. Evidência: `BOOT-agy-reteste-1-verificacoes.json`.

## Portão e preservação

O portão completo passou antes da chamada com 40 testes: cinco Vitest, seis E2E e 29 de guardas/executores. Duas execuções anteriores falharam no limite padrão de 5 segundos do teste de cópia completa, que levou aproximadamente 6 segundos. Apenas esse teste recebeu limite de 15 segundos e um comentário; a reconstrução por hash a partir do snapshot inicial confirmou que todas as asserções foram preservadas. Os dois resultados de falha foram mantidos.

O ajuste é do teste de I/O; os limites do worker, hooks, MCP e sessão autenticada não foram ampliados. Insumos, quatro anexos, branding, dados, fontes do produto, dependências e alterações anteriores foram conferidos por snapshots e hashes. A baseline anterior e as revisões exatas ficam em `BOOT-agy-reteste-1-*.json`.

## Limite da conclusão

Esta evidência homologa a prova BOOT fixa de leitura autenticada, com a ponte MCP restrita. Não certifica escrita, execução de comandos livres, contratos de produto, demais papéis/modelos/reservas, Codex ou hooks Claude. A CLI não ofereceu confirmação independente do esforço efetivo.

Os adaptadores gerais e terminais de modelo para produto permanecem bloqueados. Não houve avanço no MVP, commit, stage, push, deploy, dependências novas, revisão independente inventada ou aprovação R3 presumida. A autorização única foi consumida; não há outro reteste agy agendado ou autorizado.

O registro `BOOT-agy-reteste-1-final.json` vincula o resultado autenticado, a preservação e o portão final.

## Verificação final conferida

Portão `BOOT-setup-fdd30a27-9d5b-469e-ab16-dccdfdd79e5d`: código 0 em Node 26.13.1/npm 11.19.0, com 40 testes aprovados. Baseline, hashes dos insumos e git diff --check íntegros. A comparação com o snapshot inicial confirmou que só os oito arquivos explicitamente revisados nesta etapa mudaram; fontes do produto e dependências permaneceram iguais.
