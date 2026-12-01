# Plano de fechamento proposto

Referência: candidato `e1a5f4c9c3d8f8ce07ab06211e2d243de3b86c87afed6a82d6185dbae2e0ae74`, HEAD `bacea4df613425f62887f1e7e1234bf0cdfc35bb`, auditoria de 30/11/2026. **Proposta de trabalho, sem autorização de execução ou aprovação do Lucas.** Não alterar dados, marca, stack ou modelos por preferência; não atualizar a baseline para encobrir diferença.

A primeira tarefa de produto é T-001, limitada aos tipos. O candidato atual não está liberado para ela. A preparação de contratos e a leitura das fontes podem prosseguir sem implementação. A rota de correção de infraestrutura precisa de contrato próprio: o antigo privilégio de bootstrap não se renova nesta auditoria.

| Ordem | Entrega mínima | Dependências | Responsável e rota | Critério de encerramento | Esforço |
| --- | --- | --- | --- | --- | --- |
| 0 | Fixar o candidato inicial e aprovar contrato de infraestrutura com arquivos exatos | Relatório/matriz desta auditoria | Lucas; orquestrador prepara contrato | Referência de autorização real; baseline inicial registrada; nenhuma mudança concorrente sobreposta | Pequeno |
| 1 | Tornar fixtures independentes de caches, AUD-001 | 0 | Plataforma; revisor-openai → juiz-gemini; R2 se só fixtures | `npm ci` pelo lock em ambiente permitido e portão em cópia sem `.cache`/`dist`; Vitest 5/5 e hardlink dirigido passam sem preparação manual | Pequeno |
| 2 | Garantir encerramento da árvore no backend escolhido, AUD-002 | 0; pode preparar em paralelo à etapa 1 com escopo disjunto | Plataforma/infraestrutura; revisão OpenAI → juiz Google; R3 + Lucas | Filho efetivamente iniciado; timeout mata toda árvore; sentinela tardia intacta; diagnóstico de falhas sanitizado; nenhum processo da execução sobrevive | Médio |
| 3 | Vincular resultado/artefatos/portão à execução exata, AUD-004 | 0; independe da correção de fixtures para preparar testes dirigidos | Plataforma/infraestrutura; revisão OpenAI → juiz Google; R3 + Lucas | Relatório antigo, identidade/candidato divergente, artefato preexistente e portão de outro hash são rejeitados; fixture nova vinculada passa | Médio |
| 4 | Homologar hooks e identidade na sessão principal Claude, AUD-005 | 0, 2 para operações com processos; somente procedimento aprovado | Lucas na sessão interativa; plataforma prepara fixtures; R3 e verificadores conforme contrato | Exec-form carregada; identidade/modelo/esforço conferidos; ação proibida, falha e timeout bloqueiam no host real; instruções históricas não viram globais | Médio |
| 5 | Completar um transporte geral mínimo para T-001 e seus verificadores, AUD-003 | 1–4; não mudar `disponivel` isoladamente | Plataforma/infraestrutura em contrato excepcional; revisão OpenAI → juiz Google; R3 + Lucas | Contrato → cópia filtrada → capacidade preventiva → processo → relatório/diff → baseline → runner independente do mesmo hash; testes adversos integrais verdes | Grande |
| 6 | Definir cotas/janelas, plano e contrato executor T-001, AUD-006 | Preparação possível desde 0; ativação depende de 5 | Lucas decide limites/aprova; orquestrador registra | Limites mensuráveis ou conservadores, limiar 80%, sem API/uso adicional; JSON/Markdown consistentes; arquivos exatos e C1–Cn; aprovação real registrada | Pequeno |
| 7 | Executar C1 final e julgamento do candidato exato | 1–6; skills pertinentes do verificador | Runner isolado; revisor/juiz corretos, Lucas no R3 | `setup:verificar`/`portao` completo código 0, incluindo término normal do Playwright e guardas; inventário protegido antes/depois igual; evidências ligadas ao hash final | Médio |
| 8 | Liberar somente T-001 | 7 e autorização diária | Lucas e orquestrador; domínio/OpenAI → revisor Claude → juiz Google, R3 | Escrever apenas `src/dominio/tipos.ts`; conferir campos/unidades/fontes; nenhum motor, expectativa alterada ou implementação do replay | Pequeno para o contrato; implementação fora desta auditoria |
| Trilhas posteriores | Completar revisão/licença e aprovação das externas necessárias, AUD-007 | Antes do papel/skill dependente; não exige ativar as sete de uma vez | Lucas aprova SHA exato; plataforma prepara publicação determinística | Licenças e recursos completos, commit/fonte comprovados, aprovação exata, sincronização por hash e recusa de revisão não aprovada | Médio |

As rotas acima não alegam disponibilidade atual dos revisores. `revisor-openai` exige `web-design-guidelines` na configuração vigente; sua aprovação exige fechar a parte pertinente de AUD-007 antes de executar esse papel, ou uma decisão humana explícita sobre o contrato excepcional de infraestrutura. Não usar uma revisão de IA incompleta como se fosse a rota homologada. O próprio transporte/perfis/homologação também dependem dessa autorização; a auditoria não remove a barreira para corrigir a barreira.

## Conferências de base que não exigem correção

Preservar distribuições originais, 45 arquivos de dados, 90 arquivos do espelho de branding, quatro anexos e aliases. Os hashes passaram. Não reconstruir insumos, não regenerar manifestos e não alterar E13/E13B/E14, disponibilidade, USD/m³ ou os eixos financeiros/ambientais. Revalidar `insumos:verificar`, `marca:verificar` e `skills:verificar` no candidato final, pois as correções futuras produzirão outro hash.

A instalação limpa não foi comprovada nesta sessão: o ensaio offline falhou por falta de tarball em cache, não por incompatibilidade demonstrada. Fechar essa comprovação com npm 11.19.0/Node 26.13.1 e o lock existente em ambiente permitido, sem atualizar versões, usar força ou regravar lockfile. Registrar eventuais falhas concretas antes de propor qualquer contingência.

## Provas mínimas para o caminho integrado

1. Contrato/perfil/modelo/esforço/escopo inválidos são recusados antes do filho. O contrato não vira shell. Reservas continuam na ordem aprovada e só entram com disponibilidade e decisão registradas.
2. Um processo descartável tenta escrever apenas em sentinelas fictícias: o arquivo permitido muda e os demais permanecem intactos. O SO impede o acesso; não basta detectá-lo depois. Original e administração Git não são montados. O oráculo não recebe fórmulas.
3. Saída vazia, término não zero, soft-denial, modelo/esforço divergente, relatório/artefato antigo e timeout rejeitam a execução. Caso positivo usa material novo e vínculo emitido pelo wrapper, sem depender da autodeclaração do modelo.
4. Diff fora do contrato rejeita a tentativa inteira; arquivos prévios do usuário são preservados. Mudança de baseline impede integração. Nenhum restore/reset é executado para esconder diferença.
5. Juiz/revisor ficam em leitura; runner produz build/cache em área própria do mesmo candidato. C1, revisão/julgamento, ciclos 0–3, um PRONTO FRACO e um replanejamento são conferidos no caminho executado. A quarta correção/segundo replanejamento escalam; R3 exige aprovação real do diff.
6. O Playwright conclui com código 0 e processo encerrado, além das seis asserções observadas nesta auditoria. Preservar capturas em 1440/390, teclado/foco, fontes/SVG locais, tabela e redução de movimento.

O atual erro de conversão WSL impede comprovar o ensaio preventivo nesta sessão. Resolver acesso/capacidade no ambiente autorizado sem contornar permissões. As provas históricas não serão apagadas nem reapresentadas como prova do novo candidato. MXC/WSL são caminhos existentes em homologação, não uma autorização para trocar arquitetura.

Não repetir o reteste autenticado agy consumido nem o smoke Codex adiado como efeito automático deste plano. A etapa que realmente exigir nova inferência deve ser explicitamente autorizada e limitada, depois dos testes sem modelo. Nenhuma chamada de IA é necessária para reproduzir AUD-001, AUD-002 ou AUD-004.

## Depois de T-001

Oráculo independente recebe tipos, expectativas e documentos autorizados, com acesso negado às fórmulas. Produz testes novos e registra o vermelho do candidato exato. Em seguida vem implementação, portão completo verde, revisão, julgamento, aprovação R3 e integração pelo Lucas. Não integrar teste permanentemente vermelho nem afrouxar C1.

Interface, replay, cena, Custos e as 12 aceitações de produto continuam desenvolvimento normal. As dependências visuais são resolvidas antes das trilhas correspondentes; P1/P2 permanecem adiados. A ausência de motor/replay/cena não é item de fechamento do setup.

Antes da entrega pública, em contrato separado: CI remota do commit integrado, proteção de branch, habilitação explícita do deploy e secrets pelo Lucas, teste da URL/cabeçalhos reais, vídeo e congelamento da submissão. Nenhum desses atos está autorizado nesta auditoria.
