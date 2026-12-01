# Homologação local sem modelos

Autorização atual específica; sem privilégio permanente. R3, 0/3 correções, 0/1 replanejamento. Somente ferramentas locais, fixtures fictícias e diagnósticos sem inferência; preservar dados, marca, stack, modelos, fontes de produto e evidências anteriores.

Plano: snapshot → provas preventivas WSL/MXC em cápsula sem dados/credenciais → versão/ajuda e inicialização sem inferência quando a CLI suportar → conferir limites de contexto/resultado/candidato → portão em cópia → relatório e pendências do Lucas/Claude. C1: portão completo0. C2: provas reais distinguem kernel/preflight/host. C3: zero inferências e produto bloqueado. C4: evidências vinculadas aos hashes e preservação independente. Não atribuir revisão/julgamento ou aprovação R3 a modelos/humano não exercitados.

Correção local 1/3, autorizada pelo escopo atual: `ferramentas/lib/processo_windows.cs`. Evidência direta WSL0 versus controlador127. Ajustar somente serialização de argumentos; repetir provas reais e portão. Sem alteração de sandbox, rotas, modelos ou permissões.

Correção 2/3: `ferramentas/agentes/mxc.mjs`, permitir a variável pública de sistema SystemDrive no ambiente do broker, exigida explicitamente pelo MXC. Sem credenciais ou aumento do mapa de arquivos/rede. Ajustar a mesma variável no harness descartável.

Verificações das correções1/2: `testes/executores.node.test.mjs`, regressão da preservação argv sem shell e do ambiente público SystemDrive sem credenciais. Não altera asserções existentes.

Correção3/3: a regressão nova comparou a chave SystemDrive com caixa fixa num objeto JS comum, mas Windows exporta SYSTEMDRIVE. Manter a asserção do valor e localizar a chave sem distinção de caixa, como faz a seleção do broker. Primeiro C1 preservado (todos passos verdes até essa única asserção). Recriar cópia limpa e repetir.
