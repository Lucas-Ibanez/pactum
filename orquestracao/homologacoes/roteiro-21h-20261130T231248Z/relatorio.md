# Atualização do roteiro das21h

**Roteiro atualizado e validado, sem iniciar Claude ou outra IA.** Entrada completa e estável: [orquestracao/ROTEIRO-21H.md](../../ROTEIRO-21H.md). [Cópia desta revisão](ROTEIRO-21H.md). O [roteiro inicial](../sessionstart-20261130T213831Z/ROTEIRO-21H.md) permanece intacto, sem reescrever evidências ou resultados históricos.

Foram incorporados os resultados locais WSL18/MXC17, a correção e o init-only do SessionStart, as decisões de licença/escopo HIG, a candidata shadcn-pactum inativa e sua validação oficial com código0 em venv temporária. O roteiro não pede repetir esses trabalhos ou ativar uma skill durante a janela. Quatro fixtures continuam íntegras e com ferramentas iguais às da raiz: [conferência somente leitura](evidencias/fixtures-conferidas.json).

## O que ainda depende de cada participante

| Responsável | Pendência |
| --- | --- |
| Lucas, antes/durante | Confirmar cota/versão/confiança, iniciar manualmente os casos, revisar somente a escrita permitida de coordenação e respeitar a parada em quatro turnos |
| Host Claude Code | Expor telemetria nativa de papel/modelo/esforço/versão e demonstrar decisões reais de ferramenta, incluindo falhas de hook ausente/erro/timeout |
| Claude, no ensaio | Emitir somente os pedidos definidos, em sequência, sem reparar/delegar/contornar; relatar resultados sem autoconceder aprovação |
| Lucas, depois | Entregar coleta e mensagens sanitizadas do host, distinguindo pedidos reais, negativas e inconclusivos |
| Etapa posterior autorizada | Reconciliar candidato, concluir transportes/escopos, obter revisão/julgamento independentes e aceite do diff R3 exato; integração pelo Lucas |

[Responsáveis e pendências em JSON](responsaveis-e-pendencias.json). A validação oficial da skill já terminou; sua ativação não faz parte desta campanha. HIG continua fora do escopo licenciado MIT do mantenedor e não foi incluído na candidata.

A janela mantém21h–21h45 de30/11/2026, Brasília, cinco turnos como teto local e parada em quatro, OpenAI/Google0 e cobrança adicionalR$0. A disponibilidade real às21h depende da conta e deve ser conferida pelo Lucas; não foi consultada por modelo ou agendada. Nenhum lembrete ou gatilho automático foi criado.

## Comandos e validação

A abertura manual agora confere preparação/caso/caminho, raiz Git, presença do launcher, hashes de canário/settings e interrompe em falha antes de chamar a entrada da fixture. Não há fallback para a raiz real. Os três blocos PowerShell foram apenas analisados por parser nesta sessão: [resultado](evidencias/roteiro-parse.json). Os links foram conferidos. [Vínculo das duas cópias](evidencias/vinculo-roteiros.json), [diff da revisão](evidencias/roteiro-diff.patch).

C1 final em cópia limpa: **código0,59,60s,51 testes** (cinco Vitest, seis E2E e40 guardas),14 etapas, sem testes pulados no Windows. Dependências instaladas offline pelo launcher fixado, com Node26.13.1/hash e npm11.19.0 conferidos. [Resumo](evidencias/c1-resumo.json), [etapas](evidencias/c1-completo.json), [log](evidencias/c1-completo.log), [instalação](evidencias/npm-ci-resumo.json). Avisos preexistentes npm/lint mantidos sem mudar regras ou manifesto.

A primeira cópia, identificada como intermediária, também passou. Depois houve apenas uma precisão editorial: a referência a CLI passou a dizer explicitamente CLI Claude, pois ferramentas locais de validação foram executadas. Os comandos e limites não mudaram. O novo candidato recebeu outra cópia limpa e novo portão; os resultados intermediários foram preservados e não certificam o final.

## Preservação

Somente dois caminhos de fonte mudaram: o novo roteiro completo em orquestracao/ROTEIRO-21H.md e processo/registro-ia.md. Nenhum arquivo anterior do roteiro/evidências, candidata shadcn, originais, árvores ativas, guardas, baseline, stack, modelos, branding, dados ou produto mudou. [Delta](evidencias/alteracoes-finais.json), [preservação](evidencias/preservacao-final.json), [original por hash](evidencias/roteiro-original-preservado.json).

Snapshot final1097 arquivos: `21a9ab057242ebb0fcf20aa962fd0bd02a292016471263438fa4cde89d64dc48`; fontes estáveis1009 arquivos: `5e5e1a7f40056efd57984f25ff22ddbcf4c2cac1059991afd20854f88d2ddf08`. A cópia auditada desta revisão é artefato separado, com vínculos de navegação ajustados, e o conteúdo completo canônico está incluído no snapshot C1.

HEAD bacea4df613425f62887f1e7e1234bf0cdfc35bb e staging preservados: [Git](evidencias/git-final.json).308 arquivos de evidências anteriores permaneceram iguais. Nenhum commit/push/tag/deploy, mudança global, ativação externa, outra IA ou MVP. A aprovação delegada do plano futuro permanece condicionada; revisão independente e aprovação pessoal R3 não foram atribuídas.
