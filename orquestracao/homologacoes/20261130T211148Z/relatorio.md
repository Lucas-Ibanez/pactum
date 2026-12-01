# Homologação local — 30/11/2026

**C1 verde; homologação geral ainda parcial.** Foram concluídas as provas locais possíveis nesta etapa, sem chamar outros modelos, sem iniciar o MVP e sem mudar dados, marca, stack ou modelos. O terminal de modelos, as sessões de produto e a publicação permanecem bloqueados. Revisão independente, julgamento e aprovação R3 não foram atribuídos.

## Candidato e escopo

Contrato específico: [contrato.json](contrato.json). HEAD preservado: `bacea4df613425f62887f1e7e1234bf0cdfc35bb`. Snapshot de entrada: `93a7ff7ff1b9d5bc4db53e5a917b1d9aa3b7f888715664fbb216590e010822b5` (882 arquivos). Hash das 794 fontes estáveis, excluindo log/execuções variáveis: `151ad088eb21e21d8379948b98949f9ac9468eb7d8425444fd2dd4870528f7b1`. A pasta desta homologação, caches, dependências, saídas de build, administração Git e segredos ficam fora do snapshot. [Inventário](evidencias/inventario-candidato.json), [comparação final](evidencias/preservacao-final.json).

Seis arquivos anteriores alterados: controlador C#, ambiente do broker MXC, testes de executores, estado do setup, registro de IA e baseline. [Lista exata com hashes](evidencias/alteracoes-finais.json), [patch das fontes](evidencias/correcoes.patch). A baseline anterior foi preservada e seu delta protegido conferido contra três caminhos autorizados; [revisão local](evidencias/revisao-baseline.json) não equivale à aprovação R3.

## Provas e resultados

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| WSL/Bubblewrap, processos determinísticos | **18/18** | [provas](evidencias/wsl.log), [resumo](evidencias/wsl-resumo.json) |
| Windows/MXC, somente leitura | **17/17**, incluindo três preflights de contexto | [provas](evidencias/BOOT-homologacao-mxc-26dd5bcd-99bc-4f17-8765-3e5263df1203.json) |
| Instalação nova, `npm ci --offline` | **0**, 248 pacotes, Node26.13.1/npm11.19.0 | [resumo](evidencias/npm-ci-resumo.json), [saída](evidencias/npm-ci.log) |
| Portão completo, 14 etapas | **0**, 44,19s, 45 testes | [etapas](evidencias/c1-completo.json), [saída](evidencias/c1-completo.log) |
| `setup:verificar`, mesmo candidato | **0**, 42,07s, 45 testes | [etapas](evidencias/c1-setup.json), [saída](evidencias/c1-setup.log) |
| Claude2.1.326, início sem conversa | Hooks Setup/SessionStart acionados; papel observado | [recibos](evidencias/claude-init-hooks.json), [command/args](evidencias/claude-init-exec-form.json) |
| Guarda real no hook nativo | **Rejeitou com2**: payload sem `model` | [recibo](evidencias/claude-init-guarda-real.json) |
| Timeout SessionStart sem conversa | Hook iniciou; sentinela tardia ausente após espera | [prova limitada](evidencias/claude-init-timeout.json) |
| Preservação e Git | Fontes sem divergência; HEAD/staging preservados; diff-check0 | [preservação](evidencias/preservacao-final.json), [Git](evidencias/git-final.json) |

Cada portão teve cinco testes Vitest, seis E2E e 34 de guardas, sem testes pulados no Windows. A primeira execução ocorreu em uma segunda cópia nova, sem `node_modules`, caches de testes ou build anteriores; dependências foram instaladas novamente pelo cache offline e o setup repetiu os checks no mesmo candidato. As emissões variáveis ficaram somente nessa cópia, sem sobrescrever execuções da raiz.

As cápsulas preventivas contêm ferramentas e canários fictícios, sem dados do cenário ou credenciais. Os 57 arquivos de ferramentas usados nas provas são idênticos aos do candidato final por SHA-256: [vínculo](evidencias/vinculo-provas-candidato.json). Provas cobrem leitura/escrita autorizadas e negadas, ocultação de originais/Git/segredos fictícios, recusa de aliases/streams, ambiente, rede e término de descendentes, conforme o backend. Job Object controla ciclo de vida; não é por si sandbox de arquivos/rede. MXC somente leitura não certifica escrita de produto.

O npm manteve os avisos de scripts esbuild/workerd sem aprovação; não houve aprovação de scripts ou alteração de manifesto. O lint terminou0 com o aviso preexistente da fixture Playwright; nenhum aviso foi escondido ou convertido em aprovação de produto.

## Correções e falhas preservadas

1. WSL funcionava diretamente, mas falhava pelo controlador (127). Flags simples eram serializadas com aspas desnecessárias; o controlador agora cita somente argumentos que precisam disso, preservando vazio, espaços, Unicode, aspas e barras, sem shell. [Diagnóstico anterior](evidencias/wsl-diagnostico-direto.json).
2. MXC falhava no ambiente reduzido por exigir `SystemDrive`. Essa variável pública entrou na lista de ambiente do broker e do harness. Mapa de arquivos, rede e exclusão de credenciais foram preservados. [Erro nativo](evidencias/mxc-ambiente-reduzido.json). As duas baterias iniciais falhas permanecem nos arquivos `mxc-*-tentativa-*` e nos resultados UUID anteriores.
3. O primeiro C1 falhou somente na nova asserção de caixa fixa da chave SystemDrive em objeto JS. A busca passou a ignorar caixa, mantendo comparação do valor e exclusão da credencial fictícia; nenhuma asserção existente foi reduzida. [C1 intermediário](evidencias/c1-completo-intermediario-1.json), [log](evidencias/c1-completo-intermediario-1.log). Esse candidato intermediário não certifica o final.

Limites consumidos: três correções locais, zero replanejamentos e zero chamadas adicionais a modelos. Nenhum smoke Codex ou reteste agy autenticado foi repetido.

## Claude: o que avançou e o que falta

Usou-se `--init-only`, documentado pela [CLI oficial](https://code.claude.com/docs/en/cli-reference.md#cli-flags) como inicialização de hooks e saída sem conversa. HOME/config foram descartáveis, sem usar credenciais ou modificar confiança. Versão, ajuda e doctor também foram executados sem inferência. Os avisos de instalação/autenticação do doctor refletem essa casa vazia, não diagnóstico da conta real.

O host acionou `command`/`args` e informou `agent_type=orquestrador`. No modo observado, SessionStart não inclui `model`; a guarda real do candidato rejeitou identidade/modelo com código2. A CLI `--init-only` ainda encerrou0. **Esse0 não comprova bloqueio de uma conversa ou de ferramentas.** A sentinela de timeout do hook não foi escrita; isso também não substitui prova de PreToolUse, descendentes ou falha fechada durante conversa. Não foi relaxada a guarda para aceitar identidade ausente, nem o modelo solicitado foi tratado como modelo/esforço efetivamente observado.

Portanto, não basta aguardar a cota: há compatibilidade de identidade a resolver e homologação interativa a completar. O horário21h foi informado pelo Lucas; não foi confirmado e não agenda nem autoriza chamada automática.

## Preservação e fechamento restante

114 arquivos de dados/distribuição, 189 de branding, quatro de stack, 12 fontes de produto e 104 arquivos de evidências anteriores permanecem iguais por hash. Perfis, roteamento, instruções e preparações de skills também não mudaram. A comparação integral limita o delta aos seis arquivos autorizados. [Grupos](evidencias/preservacao.json). Sem commit, staging, push, tag, deploy ou alteração global.

A [matriz dos achados](fechamento-dos-achados.csv) conserva AUD-001/002/004 encerrados localmente; AUD-003/005 parciais; AUD-006/007 pendentes. O [plano de fechamento com responsáveis e critérios](plano-de-fechamento.json) detalha:

- **Lucas:** definir cotas/janelas, aprovar plano/contrato futuro; revisar as sete skills externas e resolver a documentação de licença dos três recortes Vercel; aprovar o diff R3 após revisão/julgamento e integrar pessoalmente.
- **Lucas/Claude em etapa autorizada:** iniciar a sessão interativa após a cota permitir; comprovar identidade/modelo/esforço e permissões reais, negação, erro e timeout de PreToolUse. Falta resolver a identidade ausente sem enfraquecer a guarda.
- **Trabalho técnico posterior contratado:** homologar transportes, papéis e escrita isolada de produto, com runner independente e evidências do mesmo candidato. As provas locais não emitem capacidade geral.
- **Revisor/juiz independentes:** revisar/julgar o candidato quando houver autorização para outras IAs. Esta sessão não os substitui e não atribui aprovação humana.

Aceitação do produto continua `nao_implementada`; terminal de modelos desabilitado, sessões autorizadas vazias, plano diário não aprovado e publicação inativa. Estes testes certificam o setup exercitado, não as 12 aceitações do MVP.
