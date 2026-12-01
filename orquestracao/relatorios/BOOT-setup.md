# BOOT-setup — relatório de execução

Data: 30/11/2026, America/Sao_Paulo. Resultado geral: **concluído com bloqueios de ambiente e integrações externas**. Todo trabalho local independente foi preparado e verificado. A execução agêntica real permanece bloqueada; isso não é uma entrega do MVP nem significa 11 agentes autenticados. A homologação no Node exigido ainda não foi concluída.

O documento inicial foi lido integralmente, incluindo os quatro anexos. Anexos materializados sem marcadores, bytes UTF-8/LF e SHA-256 correspondentes. A revisão independente deste setup e a aprovação R3 do diff pelo Lucas não foram realizadas nem presumidas.

## Preservação e organização

Branch inicial/final: main; nenhum commit, stage, push, PR, tag, conta, segredo remoto ou deploy. Inicialmente somente README.md era rastreado; não havia diff/staged. Prompt e duas distribuições já eram untracked e foram preservados. README conservou o título original e recebeu navegação. Não houve colisão com configuração existente. .gitattributes mantém bytes dos originais, anexos, espelhos, skills e assets em futuros checkouts.

Árvore relevante (diretórios de referência contêm todos os arquivos recebidos):

```text
PACTUM_PROMPT_SETUP_INICIAL_CODEX.md                  preservado
pacto_mvp_pacote-completo_v3/                        preservado, incluindo 03_originais/
pactum_branding-design_kit_v1.1/                     preservado
AGENT.md  AGENTS.md  CLAUDE.md  README.md             entradas e operação
docs/                                               quatro anexos, três aliases, índice e guias de integração
dados/canonico/                                     45 arquivos; espelho integral da pasta 02
design/branding/                                    90 arquivos do kit; espelho controlado
public/branding/assets/                             seis assets permitidos; _headers em public/
src/main.tsx  App.tsx  dominio/tipos.ts               shell e contratos, sem motor
src/ui/  textos/  estilos/  gerado/                   cartão, detalhe, D01, tokens e dados tipados
ferramentas/                                         compilador, gerador, varredura, pipeline e orçamento
ferramentas/agentes/  guardas/                       perfis/política, integridade, validação e bloqueio preventivo
.claude/agents/  .claude/skills/  settings.json       4 perfis, 11 skills, hooks
.agents/skills/                                     11 cópias portáteis verificadas por hash
orquestracao/perfis/                                7 perfis externos
orquestracao/proveniencia/                           fontes/destinos/hashes de insumos, assets e skills
orquestracao/preparacao-skills/                      7 fontes fixadas, nenhuma ativa
orquestracao/tarefas/  relatorios/  execucoes/        contratos, evidências sanitizadas e modelos identificados
processo/registro-ia.md                              somente trabalho real
testes/  e2e/                                       5 Vitest + 20 Node + 6 execuções Playwright
.github/workflows/                                  CI e publicação manual inativa
package.json  package-lock.json  .npmrc              versões exatas e instalação npm
.node-version  tsconfig.json  vite/vitest/playwright configs  wrangler.jsonc
```

O inventário de arquivos protegidos contém 604 entradas. Baseline foi criada antes dos testes finais de negação; a comparação antes/depois do portão permaneceu íntegra. Não há flag permanente de bootstrap liberado.

## Fontes, versões e hashes

| Fonte | Raiz relativa resolvida | Arquivos / entradas manifestadas | Versão |
| --- | --- | --- | --- |
| MVP | pacto_mvp_pacote-completo_v3/pacto_mvp_completo_v3 | 68 / 67 | pacote 3.0; cenário 2.0; roteiro 2.1 |
| Branding | pactum_branding-design_kit_v1.1/pactum-branding-design-v1.1 | 93 / 92 | 1.1.0 |

Nenhum extra ou duplicata ambígua. Hash da árvore MVP: `3690d2633311b95310f7e06c8b428fb9d935298e2d52647c8cc6c192b721837a`. Hash da árvore branding: `456e44b23648ca85bd8647011075b06cbd2a8faab772fcd89752dedc6f0e91c6`. Algoritmo: SHA-256 do inventário ordenado (caminho, tamanho e SHA-256 por arquivo), com serialização documentada; não confundir com hash de ZIP.

Manifesto MVP original: `dd203959a0f0fc2a9ea52244b4e10ecc2edc7226515997e9fbb468c7185ed957`; manifesto branding original: `a7e90cd93bd9205d0267afc7eb3df7ca1b2bcc943919b83d49ba691eba5afa9a`. Proveniência completa em [arquivos.json](../proveniencia/arquivos.json), [marca.json](../proveniencia/marca.json) e [skills.json](../proveniencia/skills.json). [insumos.json](../insumos.json) contém hashes dos quatro anexos e versões reais. Nenhum manifesto original foi refeito.

Hash estável do pacote normalizado: `7dd2cc84f2c192c57211e4340f9735308b27a2ce0609a8b5d0c44751405660c1`. A geração foi comparada também em outro caminho temporário da máquina; dados/hash e bytes gerados permaneceram iguais. Metadados variáveis de execução ficam fora desse hash.

As dez adaptações já decididas estão em [decisoes-integracao-setup.md](../../docs/decisoes-integracao-setup.md). Destaques: identidade Grafite + Íris; mestre README.md; logo reverse sem slogan; WOFF2 locais; pasta 02 operacional preservada; históricos mantidos; cinco capítulos derivados de S1–S5. D01 é intacto e recebe, na apresentação, tabela explicitamente derivada do manifesto porque os extratos recebidos não contêm tabelas Markdown. Fontes CSS têm URLs adaptadas somente no consumo, após falha concreta do import absoluto no Tailwind. O link de retorno incorreto do mestre original foi documentado sem editar o espelho.

## Stack e ambiente

Windows/PowerShell; Node efetivo **24.21.0**, npm **11.19.0**, Python 3.13.9. .node-version fixa o patch realmente usado; engines/CI preservam **Node 26 LTS**. Nenhuma instalação global foi alterada. A compatibilidade dos pacotes permitiu instalar/testar no Node atual com aviso EBADENGINE; isso não homologa a especificação de runtime.

| Dependência direta instalada | Versão exata |
| --- | --- |
| @axe-core/playwright | 4.14.1 |
| @base-ui/react | 1.9.0 |
| @playwright/test | 1.65.1 |
| @tailwindcss/vite | 4.3.5 |
| @types/node | 26.6.11 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |
| @vitejs/plugin-react | 6.3.0 |
| lucide-react | 1.84.0 |
| oxlint | 1.95.0 |
| react | 19.3.1 |
| react-dom | 19.3.1 |
| react-markdown | 10.1.0 |
| remark-gfm | 4.0.1 |
| tailwindcss | 4.3.5 |
| typescript | 7.0.2 |
| vite | 8.4.0 |
| vitest | 5.1.2 |
| wrangler | 4.169.1 |
| zod | 4.6.7 |

Metadados de engines/pares/existência das versões foram consultados no registro npm e preservados em [BOOT-ambiente.json](../execucoes/BOOT-ambiente.json). npm ci passou a partir do lockfile. shadcn 4.23.1 foi consultado e adiado: o pequeno detalhe usa Base UI diretamente. Fontsource Sans/Mono 5.3.0 são referências aprovadas, sem instalar/carregar cópias concorrentes ao kit. SDKs Anthropic 1.14.0/OpenAI 7.65.0 aguardam P1; Hono 4.13.23 aguarda P2. Sem bibliotecas novas fora da lista, roteador, banco, auth ou endpoint de IA.

## Comandos e evidências reais

| Comando / verificação | Código | Resultado | Evidência |
| --- | --- | --- | --- |
| npm install --package-lock-only / npm ci | 0 / 0 | lockfile e instalação limpa; aviso de runtime registrado | [instalação observada](../execucoes/BOOT-instalacao.json) |
| Python verify_package.py na distribuição original | 0 | 40 SVGs, manifesto, fontes, marca e links | [registro da saída observada](../execucoes/BOOT-instalacao.json) |
| npm run portao:rapido | 0 | dados, tipos, lint e 5 Vitest verdes | [transcript sanitizado](../execucoes/BOOT-rapido-6052f428-0525-4cbc-b7ae-7d1469573a85.json) |
| npm run portao | 0 | todos os 14 passos implementados verdes | [transcript sanitizado](../execucoes/BOOT-completo-39ed1866-bba8-47ce-98bf-282f632137be.json) |
| npm run setup:verificar | não zero; pipeline 2 (shell PowerShell reportou 1) | todos os passos internos 0; falha deliberada de homologação Node 26 | [transcript e códigos por passo](../execucoes/BOOT-setup-017e183f-cf43-44a6-a813-2718c52fd6a2.json) |
| guardas:testar | 0 | 20 casos de negação/integridade/executores simulados | passo guardas nos transcripts acima |
| test:e2e | 0 | 6 passed; três viewports, teclado, fonte/logo, documento/tabela, axe e movimento reduzido | passo e2e; test-results/e2e.json e PNGs locais |
| quick_validate.py nas 11 skills próprias | 0 em todas | metadados/conteúdo válidos | [validação host](../execucoes/BOOT-skills-host.json) |
| segunda geração/verificação | 0 | nenhum arquivo operacional alterado | [idempotência](../execucoes/BOOT-idempotencia.json) |
| adaptador BOOT-diagnostico real (sem modelo) | bloqueio 2 interno; shell 1 | rejeita plano rascunho e ausência de isolamento antes de chamar modelo | [relatório bloqueado](../execucoes/BOOT-diagnostico-31727c90-5a1e-438d-9003-d153eba4f3bd.json) |

O portão inclui verificação de insumos, skills, agentes, tokens, dados, tipos, lint, Vitest, varredura, Vite, orçamento, marca do dist, Playwright e guardas. A ordem não confunde conferência de logos do build com insumos anteriores ao build. JS inicial transitivo: **91563 bytes gzip**, abaixo de 200 KB; método em [BOOT-orcamento.json](../execucoes/BOOT-orcamento.json). Documentos lazy não foram somados como chunks iniciais.

O primeiro Playwright restrito executou as asserções, mas não encerrou e foi interrompido; não é contado como execução aprovada. A repetição autorizada fora do sandbox do Codex e os portões finais encerraram com sucesso. Foram corrigidos um parâmetro TypeScript sem anotação, imports não usados e a normalização de uma expectativa de caminho com barra final no teste Windows, sem remover casos. A primeira tentativa do verificador Python apontou para um destino ainda inexistente; a execução válida foi na distribuição original.

Foram inspecionadas visualmente as capturas do shell em 390 px; o smoke cobriu 1440, 1280 e 390. Axe não reportou violação séria/crítica nos detalhes testados. Não se declara WCAG integral, leitura guiada humana ou aprovação visual independente. Os relatórios históricos 38/14 do pacote e a galeria do kit não foram tratados como testes novos do app.

## Onze papéis e skills

| Papel | Executor | Principal → reservas (sem ativação automática) | Esforço | Configuração/offline | Online |
| --- | --- | --- | --- | --- | --- |
| orquestrador | claude | Claude Opus 5.5 → Claude Sonnet 5.5 | high | configurado / estrutura offline válida | não executado: smoke interativo pendente |
| batedor | agy | Gemini 4 Hydrogen → Claude Haiku 5.5 | low | configurado / estrutura offline válida | bloqueado: CLI ausente |
| dominio | codex | GPT-6.1 Sol → GPT-6 Astra → GPT-5.3-Codex | high | configurado / estrutura offline válida | bloqueado: isolamento |
| oraculo | agy | Gemini 4 Neon → Gemini 4 Carbon → Gemini 4 Argon | high | configurado / estrutura offline válida | bloqueado: CLI ausente |
| interface | claude | Claude Sonnet 5.5 → Claude Opus 5.5 | high | configurado / estrutura offline válida | não executado: smoke interativo pendente |
| usabilidade | agy | Gemini 4 Neon → Gemini 4 Carbon | high | configurado / estrutura offline válida | bloqueado: CLI ausente |
| plataforma | claude | Claude Sonnet 5.5 → Claude Opus 5.5 | medium | configurado / estrutura offline válida | não executado: smoke interativo pendente |
| revisor-claude | claude | Claude Opus 5.5 → Claude Sonnet 5.5 | high | configurado / estrutura offline válida | não executado: smoke interativo pendente |
| revisor-openai | codex | GPT-6.1 Sol → GPT-6 Astra | high | configurado / estrutura offline válida | bloqueado: isolamento |
| juiz-gemini | agy | Gemini 4 Neon → Gemini 4 Carbon | high | configurado / estrutura offline válida | bloqueado: CLI ausente |
| juiz-openai | codex | GPT-6 Astra → GPT-6.1 Sol | high | configurado / estrutura offline válida | bloqueado: isolamento |

Claude Code 2.1.326; Codex CLI 0.171.0-alpha.13.2; agy ENOENT. Campos nativos e hooks foram conferidos estruturalmente contra a versão/help e documentação oficial, com testes dos scripts reais. Descoberta efetiva de contexto, overrides, login, catálogo, modelo/esforço observados e comportamento do host Claude com falha/timeout permanecem pendentes. Não houve chamada paga ou revisão independente por outro modelo. Batedor Haiku permanece reserva do mesmo papel, não um 12º agente.

Onze skills próprias em autoria .claude/skills/ e publicação portátil .agents/skills/, por hash. Externas ativas: **zero**. Preparações:

| Skill | Commit consultado e obtido | Estado |
| --- | --- | --- |
| motion-design | d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb | preparacao; revisão Lucas pendente |
| apple-design | ab027f02f51572fcf494cbc182dd26b888a1d2bd | preparacao; revisão Lucas pendente |
| shadcn | c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7 | preparacao; revisão Lucas pendente |
| frontend-design | e4bb5d960d87126ff3b3a8af1a104b7db67560ba | preparacao; revisão Lucas pendente |
| web-design-guidelines | 5a37a6329fbad3666c3207392a6a7c0110e92efb | preparacao; revisão Lucas pendente |
| vercel-react-view-transitions | 5a37a6329fbad3666c3207392a6a7c0110e92efb | preparacao; revisão Lucas pendente |
| vercel-composition-patterns | 5a37a6329fbad3666c3207392a6a7c0110e92efb | preparacao; revisão Lucas pendente |

Licenças, instruções, scripts e alertas por arquivo/linha estão nos REVISAO.json da [preparação](../preparacao-skills/README.md). apple-design ab027f0 existe e foi resolvido ao SHA completo; não se criou submódulo/ativação antes da revisão. Os recortes Vercel não trouxeram arquivo de licença; essa apuração é bloqueante para ativação, sem inventar licença. Nenhum código baixado foi executado.

## Limitações e próximos responsáveis

| Bloqueio | Impacto | Ação / responsável |
| --- | --- | --- |
| Node 26 ausente | homologação runtime e setup:verificar não verdes | Lucas instala a linha oficial 26, fixa patch observado, repete npm ci e os portões |
| Backend preventivo de isolamento não provisionado/validado | adaptadores reais/runner de agentes não podem chamar modelos; terminal/delegação nativa bloqueados | Lucas/plataforma provisionam e testam sandbox/ACL, leitura do oráculo, escrita/terminal e cleanup de processos |
| agy ausente | catálogo, permissões, regressão de stdout e integração Google não comprovados | Lucas instala CLI oficial e confere versão/help/models/login sem mudar a matriz |
| Hooks/modelos/esforço/contas/cotas não homologados em sessão real | perfis configurados não equivalem a operação online | Lucas faz smoke interativo Claude e, após isolamento, no máximo um curto por fornecedor |
| Skills externas sem revisão/apuração de licença | não entram na descoberta automática | Lucas lê e aprova o commit exato e adaptações |
| CI/Cloudflare/branch protection remotas não executadas/configuradas | sem aprovação pública de cabeçalhos, URL ou pipeline | Lucas revisa e habilita apenas na etapa autorizada de entrega |

Os transportes Codex/agy têm argumentos/parse de resultados e validações auxiliares implementados, mas **não existe backend habilitado de execução preventiva no ambiente atual**. Não se apresenta cópia/worktree/diff como sandbox nem as fixtures como uma integração de fornecedor. A ausência dessa capacidade é erro explícito no caminho executável, nunca sucesso simulado. O wrapper registra a tentativa bloqueada sem editar produto, aplicar patch ou tocar Git do Lucas.

Publicação foi preparada, **inativa**: workflow_dispatch + main + PACTUM_PUBLICACAO=habilitada + validação verde do mesmo candidato + secrets fornecidos posteriormente. Workers static assets usa dist/ e _headers; a CSP preparada não usa unsafe-eval. Cabeçalhos de produção não foram validados com Vite preview. Não se criaram Worker/Hono/CORS/banco/DO.

Janela medida desde o primeiro arquivo de automação, 13:47:18, até geração deste relatório: cerca de **32 min**, sem incluir leitura inicial anterior. O teto de 90 min da Fase 0 está preservado como referência; não foi necessário ativar contingência de redução e não se presume o tempo de um futuro desbloqueio externo. Nenhuma guarda/provedor/teste foi cortado por prazo.

## Passagem e próxima tarefa

Para abrir o shell: `npm run dev`; para construir antes: `npm run build`. Para iniciar o orquestrador, Lucas usa na raiz, em terminal integrado interativo: `claude --agent orquestrador --model claude-opus-5-5 --effort high`, conferindo /status, /usage, contexto e bloqueios. Não usar claude -p como substituto. Procedimentos e links oficiais em [operacao.md](../../docs/operacao.md) e [agentes-e-guardas.md](../../docs/agentes-e-guardas.md).

Próxima tarefa de produto proposta, **não executada**: [T-001 — conferir contratos de domínio](../tarefas/T-001.md), após plano diário e desbloqueios. Depois: oráculo independente em vermelho documentado → implementação → portão → revisão → julgamento → aprovação R3 → integração pelo Lucas. As 12 aceitações do MVP, motor e replay permanecem **nao_implementados**. Os testes verdes acima demonstram apenas infraestrutura/ingestão/smoke do bootstrap.
