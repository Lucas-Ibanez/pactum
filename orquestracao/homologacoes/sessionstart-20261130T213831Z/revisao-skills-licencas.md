# Revisão técnica de skills/licenças

Conferência SHA-256 integral dos207 arquivos; leitura das instruções e licenças relevantes; varredura estática de comandos/scripts. Não é leitura humana integral das123 páginas HIG nem execução de conteúdo.

Nenhuma skill externa foi ativada ou alterada; os originais continuam por hash. Aprovação técnica com restrições não equivale a aprovação humana integral.

| Skill | Parecer | Licença/evidência |
| --- | --- | --- |
| motion-design | apta_tecnicamente_com_restricoes_nao_ativada | MIT local; copyright LottieFiles2025 |
| apple-design | pendente_direitos_das_referencias_nao_ativada | MIT local para o repositório; referências HIG são conteúdo de terceiro |
| shadcn | reprovada_para_ativacao_como_recebida | MIT local; copyright shadcn2023 |
| frontend-design | apta_tecnicamente_com_restricoes_nao_ativada | Apache-2.0 local |
| web-design-guidelines | pendente_licenca_do_wrapper_nao_ativada | Sem licença no recorte agent-skills; referência bundled tem MIT em upstream fixado |
| vercel-react-view-transitions | pendente_licenca_nao_ativada | Sem licença no recorte agent-skills fixado |
| vercel-composition-patterns | pendente_licenca_nao_ativada | Sem licença no recorte agent-skills fixado |

## motion-design

Commit `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb`; 21 arquivos conferidos. Creator MCP/exportação, camadas ambiente e duração Corporate de200–400ms conflitam com o contrato. Aplicar150–250ms, sem loops/números animados/Lottie/MCP; manter avisos de licença.

## apple-design

Commit `ab027f02f51572fcf494cbc182dd26b888a1d2bd`; 137 arquivos conferidos. MIT do mantenedor não demonstra por si licença de redistribuição das páginas Apple. Não executar pull-hig.mjs, ampliar plataforma nativa ou alterar paleta/fontes.

## shadcn

Commit `c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7`; 22 arquivos conferidos. Frontmatter allowed-tools permite npx@latest e SKILL.md contém shell inline !`npx shadcn@latest info --json`. Há presets e CLI flutuante. O texto de adaptação não remove execução em carga. Requer derivado revisado sem injeção shell/CLI livre, Base UI, versão4.23.1 e sem dependências/tema novos; não modificar o original.

## frontend-design

Commit `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`; 2 arquivos conferidos. A proposta de criar tokens/paleta/fontes é subordinada à marca existente. Não iniciar revisão visual/frontend nesta tarefa; preservar licença e avisos em derivado eventual.

## web-design-guidelines

Commit `5a37a6329fbad3666c3207392a6a7c0110e92efb`; 2 arquivos conferidos. Regra empacotada e hash fixo são adequados. LICENSE e LICENSE.md do agent-skills no commit fixado retornaram404; isso não demonstra ausência universal, mas não fecha a licença do wrapper. MIT de web-interface-guidelines não cobre automaticamente outro repositório.

## vercel-react-view-transitions

Commit `5a37a6329fbad3666c3207392a6a7c0110e92efb`; 9 arquivos conferidos. Ignorar Next.js e obrigação de aplicar todos padrões; preservar stack React19.3.1, redução de movimento e150–250ms. Frontmatter/README não substituem licença ausente.

## vercel-composition-patterns

Commit `5a37a6329fbad3666c3207392a6a7c0110e92efb`; 14 arquivos conferidos. Composição React19 é compatível como referência; não instalar runtime nem ativar sem documentação de licença do commit exato.

As três preparações Vercel continuam bloqueadas por licença não demonstrada. A [licença MIT da referência bundled](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/434b7f91364665f2f733b310ec54809bf8f37937/LICENSE) resolve somente essa referência. Resultados remotos e URLs fixadas no JSON complementar. Não foi inventada licença ou aviso para fechar pendência.
