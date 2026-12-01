# SessionStart — correção local e preparação das21h

**Compatibilidade local corrigida, C1 verde e homologação interativa preparada.** Zero chamadas adicionais a modelos; nenhum MVP iniciado. Plano futuro e cotas definidos por delegação expressa do Lucas, sem ativar execução de produto. O parecer local do diff é favorável para o ensaio controlado; o encerramento R3 continua pendente das etapas independentes e do aceite do candidato exato.

## O que mudou e por quê

O campo `model` do SessionStart é opcional; o código2 nesse evento não impede a sessão de prosseguir. A documentação oficial confirma ambos os comportamentos ([hooks](https://code.claude.com/docs/en/hooks.md)). A configuração esperada não passou a ser tratada como observação.

A validação agora tem duas fases:

1. SessionStart confere raiz, UUID, papel nativo, baseline, origem e overrides. Modelo presente divergente é recusado; ausência mantém **quarentena**, sem autorizar prompts ou ferramentas. Entrada inválida produz parada estruturada, em vez de depender do código2 desse evento.
2. A status line nativa fornece `agent.name`, `model.id`, `effort.level` e versão. Exigem-se CLI2.1.326, modelo/esforço exatos da matriz, mesma sessão/raiz/baseline e ausência de fast mode/diretórios adicionais. UserPromptSubmit e PreToolUse exigem recibo corrente, com validade5s; PreToolUse também exige esforço do próprio evento. A atualização local ocorre a cada1s. Campos ausentes não recebem fallback para o esperado. Os campos e a execução local sem tokens estão documentados na [status line oficial](https://code.claude.com/docs/en/statusline.md).

Trocas de modelo são negadas e revogam o recibo; alterações automáticas e SessionEnd também o revogam. Resume/clear/compact reiniciam a quarentena. Falha de persistência mantém lock de bloqueio; não se reusa autorização antiga. Telemetria anterior a SessionStart aguarda sem criar lock órfão. Eventos guardam somente estado, IDs e decisão, sem prompts, conteúdo, transcripts, autenticação ou env completo.

A política por papel/arquivo/comando foi preservada. Terminal de modelos, delegação e capacidades de produto continuam bloqueados. Esses recibos dependem do host/configuração controlados; não são autenticação criptográfica do servidor ou prova do modelo que executou uma inferência. Status de sessão e esforço do evento não foram convertidos em consumo ou esforço comprovado do servidor. A homologação real de ferramentas ainda será feita pelo Lucas.

A entrada manual `ferramentas/setup/claude.ps1` confere Node26 por hash, exige a versão Claude testada e fixa perfil/modelo/esforço/permissões. Não aceita prompts/flags livres. O gerador prepara quatro raízes Git independentes com canários fictícios; não lança modelos. A coleta mantém `homologacaoAutomatica:false` e `produtoLiberado:false`.

## Evidências do candidato exato

HEAD preservado: `bacea4df613425f62887f1e7e1234bf0cdfc35bb`. Snapshot de entrada955 arquivos: `64f8bf6f1b355a68ba6fd65b409fe4bd220d6e7a7208d0ed8bfdb85813905fe1`. Hash das867 fontes estáveis, sem log/execuções variáveis: `08658e349d60a536ab0f5bc9d843edcadf553d23c243ad3948044f5ebec82757`.

O [contrato](contrato.json) limita14 caminhos. [Delta com hashes](evidencias/alteracoes-finais.json), [patch completo das fontes](evidencias/candidato.patch), [inventário](evidencias/inventario-candidato.json) e bytes anteriores em `evidencias/antes/`. A baseline anterior e cada revisão posterior foram preservadas, com lista de alterações autorizadas; nenhuma aprovação R3 foi inventada para atualizá-la.

| Prova | Resultado | Evidência |
| --- | --- | --- |
| Instalação limpa `npm ci --offline` | 0; 248 pacotes; Node26.13.1/npm11.19.0 | [resumo](evidencias/npm-ci-resumo.json), [saída](evidencias/npm-ci.log) |
| Portão completo,14 etapas | **0;45,05s;51 testes** | [etapas](evidencias/c1-completo.json), [saída](evidencias/c1-completo.log) |
| Setup, mesmo candidato | **0;43,87s;51 testes** | [etapas](evidencias/c1-setup.json), [saída](evidencias/c1-setup.log) |
| Início nativo `--init-only`, sem conversa | 0; papel real, modelo declarado ausente, quarentena e revogação no fim | [recibo e hashes das ferramentas](evidencias/native-init-only.json) |
| Coleta sem inferência | Canários/settings intactos; sem aprovação automática | [coleta](evidencias/coleta-preliminar-sem-inferencia.json) |
| Roteiro PowerShell | Três blocos válidos por parse, sem executar modelos | [parse](evidencias/roteiro-sintaxe.json) |
| Preservação após ambos os portões | Sem divergência de fontes | [comparação](evidencias/preservacao-final.json), [Git](evidencias/git-final.json) |

Cada portão executou cinco testes Vitest, seis E2E e40 de guardas, sem testes pulados no Windows. A cópia final começou sem dependências/cache de testes/build; o setup repetiu os checks após o portão nesse mesmo candidato. Emissões de pipeline ficaram apenas na cópia. O npm conservou avisos de esbuild/workerd sem aprovação de scripts; o lint manteve seu aviso preexistente. Não se alterou manifesto, lockfile ou regra para silenciá-los.

Regressões cobrem modelo ausente, divergências, esforço ausente/incorreto, papel/sessão/raiz/baseline trocados, expiração, retomada, revogação, lock concorrente, falha de persistência, atualização precoce e chamadas reais aos scripts de prompt/ferramenta. Essas chamadas controladas não foram descritas como decisões de uma conversa Claude.

## Falhas preservadas

- O primeiro candidato encontrou recusa nativa da DLL temporária do Job Object por Controle de Aplicativo (`0x800711C7`), antes de liberar o alvo. [Falha](evidencias/c1-completo-tentativa-1.json), [eventos3033/3077](evidencias/controle-aplicativo-diagnostico.json). A repetição inalterada passou; nenhuma política/runner foi trocada ou desativada. A ocorrência ambiental não foi apagada nem declarada resolvida permanentemente.
- Na autorrevisão, alias no rastreio fez uma falha de revogação deixar o recibo antigo utilizável no candidato intermediário: [prova fictícia anterior](evidencias/rastreio-antes.json). O lock agora permanece bloqueado em falhas; nova regressão passa no candidato final. O caso de telemetria precoce também recebeu regressão.
- `*-intermediario*`, `*-antes-*` e a tentativa1 têm escopo próprio. Os portões verdes do candidato anterior não certificam o atual. Houve dois ciclos locais, zero replanejamentos e nenhuma revisão independente.

## Roteiro, cotas e plano

Abra o **[ROTEIRO-21H.md](ROTEIRO-21H.md)**. Ele usa as fixtures finais em [preparacao-21h.json](evidencias/preparacao-21h.json), com entrada manual, verificação de confiança/identidade, prompts limitados e coleta. Nada foi agendado. O horário de renovação da cota foi informado pelo Lucas e não confirmado por inferência.

[Cotas/janelas definidas](cotas-janelas.json): hoje30/11,21h–21h45 Brasília, tetoClaude5 turnos com parada em4 e quatro casos planejados; OpenAI/Google0 chamadas adicionais; R$0 de cobrança extra. O menor limite local/comercial prevalece. Amanhã01/12,09h–10h: janela condicionada de revisão/contratos, tetosClaude10 turnos, OpenAI5 execuções e Google5 execuções, com parada em80%; isso não autoriza chamar outros modelos nesta sessão ou antes dos portões.

O [plano futuro](plano-futuro.json) está aprovado **por delegação expressa**, com referência à mensagem do Lucas. A aprovação trata de sequência/limites, não do início de produto: homologação → revisão/julgamento e R3 → contratos/tipos → oráculo independente em vermelho → implementação futura. T-001 não foi ativada; plano diário de execução e sessões de produto continuam desligados.

## Revisão de skills/licenças

[Relatório](revisao-skills-licencas.md), [matriz](revisao-skills-licencas.json), [207 hashes conferidos](evidencias/skills-hashes.json) e [sinais estáticos](evidencias/skills-sinais-estaticos.json). Nenhum conteúdo externo foi executado ou ativado.

- `motion-design` e `frontend-design`: MIT/Apache locais identificadas; parecer técnico com restrições de marca/stack/movimento, sem ativação.
- `shadcn`: licença MIT presente, mas recusada como recebida por shell inline e `npx@latest`/presets. Uma adaptação textual não remove a execução em carga. Eventual derivado exige outra tarefa; o original foi preservado.
- `apple-design`: MIT do repositório identificada; direitos das referências HIG de terceiro não foram considerados automaticamente cobertos.
- Três recortes Vercel: licença do conteúdo fixado não demonstrada. Consultas aos nomes LICENSE/LICENSE.md do commit fixado retornaram404; não se inferiu ausência universal nem inventou licença. A licença MIT da referência `web-interface-guidelines` não cobre automaticamente o wrapper de outro repositório.

## Parecer do diff e pendências

[Revisão local do diff R3](parecer-diff-R3.json): favorável para homologação controlada, com C1 final verde. Ela foi feita pelo autor nesta sessão; não foi rotulada como independente nem como leitura pessoal do Lucas.

**O R3 integral não foi aprovado.** A [skill seguranca-e-deploy](../../../.agents/skills/seguranca-e-deploy/SKILL.md) exige: “Plano/candidato R3 exige revisão, juiz e aprovação do diff.” A solicitação de delegação foi registrada; ela não produz pareceres independentes inexistentes. Outras IAs permanecem proibidas nesta etapa e não foram chamadas. Não se atribuiu ao Lucas aceite pessoal do diff exato ainda não apresentado.

Falta: Lucas executar o roteiro nativo e entregar os resultados reais; resolver pendências de licenças/adaptações; revisão/julgamento por provedores previstos quando autorizados; aceite do diff exato e integração pelo Lucas. Transportes/contratos de escrita de produto e runner independente continuam pendentes de homologação própria.

Foram preservados114 arquivos de dados/distribuição,189 de marca, quatro de stack,12 de modelos/perfis,12 fontes de produto e172 arquivos de evidências anteriores. Nenhum commit, staging, push, tag, deploy, alteração global ou MVP. Aceitação do produto permanece `nao_implementada`.
