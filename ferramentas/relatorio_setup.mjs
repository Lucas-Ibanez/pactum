import fs from 'node:fs';
import { raiz, seguro, json, serializar, gravar } from './lib/arquivos.mjs';
import { matriz } from './agentes/politica.mjs';

const insumos=json(seguro(raiz,'orquestracao/insumos.json'));
const pkg=json(seguro(raiz,'package.json'));
const completo=json(seguro(raiz,'orquestracao/execucoes/BOOT-completo-ultimo.json'));
const rapido=json(seguro(raiz,'orquestracao/execucoes/BOOT-rapido-ultimo.json'));
const setup=json(seguro(raiz,'orquestracao/execucoes/BOOT-setup-ultimo.json'));
const idempotencia=json(seguro(raiz,'orquestracao/execucoes/BOOT-idempotencia.json'));
const externos=json(seguro(raiz,'orquestracao/preparacao-skills/manifesto.json'));
const orcamento=json(seguro(raiz,'orquestracao/execucoes/BOOT-orcamento.json'));
const arquivos=fs.readdirSync(seguro(raiz,'orquestracao/execucoes'));
const negacao=arquivos.filter(p=>p.startsWith('BOOT-diagnostico-')&&p.endsWith('.json')).map(p=>({p,r:json(seguro(raiz,`orquestracao/execucoes/${p}`))})).find(e=>e.r.status==='bloqueado');
const versoes=Object.entries({...pkg.dependencies,...pkg.devDependencies}).sort(([a],[b])=>a<b?-1:1).map(([n,v])=>`| ${n} | ${v} |`).join('\n');
const papeis=Object.entries(matriz).map(([nome,p])=>`| ${nome} | ${p.executor} | ${p.modeloPrincipal.nome} → ${p.reservas.map(r=>r.nome).join(' → ')} | ${p.esforco} | configurado / estrutura offline válida | ${p.executor==='agy'?'bloqueado: CLI ausente':p.executor==='codex'?'bloqueado: isolamento':'não executado: smoke interativo pendente'} |`).join('\n');
const ref=id=>`../execucoes/${id}.json`;
const iniciou=fs.statSync(seguro(raiz,'ferramentas/lib/arquivos.mjs')).birthtime;
const encerrou=new Date();
const duracao=Math.round((encerrou-iniciou)/60000);
const conteudo=`# BOOT-setup — relatório de execução

Data: 30/11/2026, America/Sao_Paulo. Resultado geral: **concluído com bloqueios de ambiente e integrações externas**. Todo trabalho local independente foi preparado e verificado. A execução agêntica real permanece bloqueada; isso não é uma entrega do MVP nem significa 11 agentes autenticados. A homologação no Node exigido ainda não foi concluída.

O documento inicial foi lido integralmente, incluindo os quatro anexos. Anexos materializados sem marcadores, bytes UTF-8/LF e SHA-256 correspondentes. A revisão independente deste setup e a aprovação R3 do diff pelo Lucas não foram realizadas nem presumidas.

## Preservação e organização

Branch inicial/final: main; nenhum commit, stage, push, PR, tag, conta, segredo remoto ou deploy. Inicialmente somente README.md era rastreado; não havia diff/staged. Prompt e duas distribuições já eram untracked e foram preservados. README conservou o título original e recebeu navegação. Não houve colisão com configuração existente. .gitattributes mantém bytes dos originais, anexos, espelhos, skills e assets em futuros checkouts.

Árvore relevante (diretórios de referência contêm todos os arquivos recebidos):

\`\`\`text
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
\`\`\`

O inventário de arquivos protegidos contém ${Object.keys(json(seguro(raiz,'orquestracao/baseline-protecao.json')).arquivos).length} entradas. Baseline foi criada antes dos testes finais de negação; a comparação antes/depois do portão permaneceu íntegra. Não há flag permanente de bootstrap liberado.

## Fontes, versões e hashes

| Fonte | Raiz relativa resolvida | Arquivos / entradas manifestadas | Versão |
| --- | --- | --- | --- |
| MVP | ${insumos.fontes.mvp.raiz} | ${insumos.fontes.mvp.arquivos} / ${insumos.fontes.mvp.entradas} | pacote ${insumos.versoes.pacote}; cenário ${insumos.versoes.cenario}; roteiro ${insumos.versoes.roteiro} |
| Branding | ${insumos.fontes.branding.raiz} | ${insumos.fontes.branding.arquivos} / ${insumos.fontes.branding.entradas} | ${insumos.versoes.branding} |

Nenhum extra ou duplicata ambígua. Hash da árvore MVP: \`${insumos.fontes.mvp.hashArvore}\`. Hash da árvore branding: \`${insumos.fontes.branding.hashArvore}\`. Algoritmo: SHA-256 do inventário ordenado (caminho, tamanho e SHA-256 por arquivo), com serialização documentada; não confundir com hash de ZIP.

Manifesto MVP original: \`${insumos.fontes.mvp.sha256}\`; manifesto branding original: \`${insumos.fontes.branding.sha256}\`. Proveniência completa em [arquivos.json](../proveniencia/arquivos.json), [marca.json](../proveniencia/marca.json) e [skills.json](../proveniencia/skills.json). [insumos.json](../insumos.json) contém hashes dos quatro anexos e versões reais. Nenhum manifesto original foi refeito.

Hash estável do pacote normalizado: \`${json(seguro(raiz,'src/gerado/manifesto-build.json')).hashConteudo}\`. A geração foi comparada também em outro caminho temporário da máquina; dados/hash e bytes gerados permaneceram iguais. Metadados variáveis de execução ficam fora desse hash.

As dez adaptações já decididas estão em [decisoes-integracao-setup.md](../../docs/decisoes-integracao-setup.md). Destaques: identidade Grafite + Íris; mestre README.md; logo reverse sem slogan; WOFF2 locais; pasta 02 operacional preservada; históricos mantidos; cinco capítulos derivados de S1–S5. D01 é intacto e recebe, na apresentação, tabela explicitamente derivada do manifesto porque os extratos recebidos não contêm tabelas Markdown. Fontes CSS têm URLs adaptadas somente no consumo, após falha concreta do import absoluto no Tailwind. O link de retorno incorreto do mestre original foi documentado sem editar o espelho.

## Stack e ambiente

Windows/PowerShell; Node efetivo **${setup.node}**, npm **${setup.npm}**, Python 3.13.9. .node-version fixa o patch realmente usado; engines/CI preservam **Node 26 LTS**. Nenhuma instalação global foi alterada. A compatibilidade dos pacotes permitiu instalar/testar no Node atual com aviso EBADENGINE; isso não homologa a especificação de runtime.

| Dependência direta instalada | Versão exata |
| --- | --- |
${versoes}

Metadados de engines/pares/existência das versões foram consultados no registro npm e preservados em [BOOT-ambiente.json](../execucoes/BOOT-ambiente.json). npm ci passou a partir do lockfile. shadcn 4.23.1 foi consultado e adiado: o pequeno detalhe usa Base UI diretamente. Fontsource Sans/Mono 5.3.0 são referências aprovadas, sem instalar/carregar cópias concorrentes ao kit. SDKs Anthropic 1.14.0/OpenAI 7.65.0 aguardam P1; Hono 4.13.23 aguarda P2. Sem bibliotecas novas fora da lista, roteador, banco, auth ou endpoint de IA.

## Comandos e evidências reais

| Comando / verificação | Código | Resultado | Evidência |
| --- | --- | --- | --- |
| npm install --package-lock-only / npm ci | 0 / 0 | lockfile e instalação limpa; aviso de runtime registrado | [instalação observada](../execucoes/BOOT-instalacao.json) |
| Python verify_package.py na distribuição original | 0 | 40 SVGs, manifesto, fontes, marca e links | [registro da saída observada](../execucoes/BOOT-instalacao.json) |
| npm run portao:rapido | ${rapido.codigo} | dados, tipos, lint e 5 Vitest verdes | [transcript sanitizado](${ref(rapido.id)}) |
| npm run portao | ${completo.codigo} | todos os 14 passos implementados verdes | [transcript sanitizado](${ref(completo.id)}) |
| npm run setup:verificar | não zero; pipeline ${setup.codigo} (shell PowerShell reportou 1) | todos os passos internos 0; falha deliberada de homologação Node 26 | [transcript e códigos por passo](${ref(setup.id)}) |
| guardas:testar | 0 | 20 casos de negação/integridade/executores simulados | passo guardas nos transcripts acima |
| test:e2e | 0 | 6 passed; três viewports, teclado, fonte/logo, documento/tabela, axe e movimento reduzido | passo e2e; test-results/e2e.json e PNGs locais |
| quick_validate.py nas 11 skills próprias | 0 em todas | metadados/conteúdo válidos | [validação host](../execucoes/BOOT-skills-host.json) |
| segunda geração/verificação | ${idempotencia.codigo} | nenhum arquivo operacional alterado | [idempotência](../execucoes/BOOT-idempotencia.json) |
| adaptador BOOT-diagnostico real (sem modelo) | bloqueio 2 interno; shell 1 | rejeita plano rascunho e ausência de isolamento antes de chamar modelo | ${negacao?`[relatório bloqueado](../execucoes/${negacao.p})`:'relatório indisponível'} |

O portão inclui verificação de insumos, skills, agentes, tokens, dados, tipos, lint, Vitest, varredura, Vite, orçamento, marca do dist, Playwright e guardas. A ordem não confunde conferência de logos do build com insumos anteriores ao build. JS inicial transitivo: **${orcamento.gzip} bytes gzip**, abaixo de 200 KB; método em [BOOT-orcamento.json](../execucoes/BOOT-orcamento.json). Documentos lazy não foram somados como chunks iniciais.

O primeiro Playwright restrito executou as asserções, mas não encerrou e foi interrompido; não é contado como execução aprovada. A repetição autorizada fora do sandbox do Codex e os portões finais encerraram com sucesso. Foram corrigidos um parâmetro TypeScript sem anotação, imports não usados e a normalização de uma expectativa de caminho com barra final no teste Windows, sem remover casos. A primeira tentativa do verificador Python apontou para um destino ainda inexistente; a execução válida foi na distribuição original.

Foram inspecionadas visualmente as capturas do shell em 390 px; o smoke cobriu 1440, 1280 e 390. Axe não reportou violação séria/crítica nos detalhes testados. Não se declara WCAG integral, leitura guiada humana ou aprovação visual independente. Os relatórios históricos 38/14 do pacote e a galeria do kit não foram tratados como testes novos do app.

## Onze papéis e skills

| Papel | Executor | Principal → reservas (sem ativação automática) | Esforço | Configuração/offline | Online |
| --- | --- | --- | --- | --- | --- |
${papeis}

Claude Code 2.1.326; Codex CLI 0.171.0-alpha.13.2; agy ENOENT. Campos nativos e hooks foram conferidos estruturalmente contra a versão/help e documentação oficial, com testes dos scripts reais. Descoberta efetiva de contexto, overrides, login, catálogo, modelo/esforço observados e comportamento do host Claude com falha/timeout permanecem pendentes. Não houve chamada paga ou revisão independente por outro modelo. Batedor Haiku permanece reserva do mesmo papel, não um 12º agente.

Onze skills próprias em autoria .claude/skills/ e publicação portátil .agents/skills/, por hash. Externas ativas: **zero**. Preparações:

| Skill | Commit consultado e obtido | Estado |
| --- | --- | --- |
${externos.fontes.map(f=>`| ${f.nome} | ${f.commit??'não resolvido'} | ${f.status}; revisão Lucas pendente |`).join('\n')}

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

Janela medida desde o primeiro arquivo de automação, ${iniciou.toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo'})}, até geração deste relatório: cerca de **${duracao} min**, sem incluir leitura inicial anterior. O teto de 90 min da Fase 0 está preservado como referência; não foi necessário ativar contingência de redução e não se presume o tempo de um futuro desbloqueio externo. Nenhuma guarda/provedor/teste foi cortado por prazo.

## Passagem e próxima tarefa

Para abrir o shell: \`npm run dev\`; para construir antes: \`npm run build\`. Para iniciar o orquestrador, Lucas usa na raiz, em terminal integrado interativo: \`claude --agent orquestrador --model claude-opus-5-5 --effort high\`, conferindo /status, /usage, contexto e bloqueios. Não usar claude -p como substituto. Procedimentos e links oficiais em [operacao.md](../../docs/operacao.md) e [agentes-e-guardas.md](../../docs/agentes-e-guardas.md).

Próxima tarefa de produto proposta, **não executada**: [T-001 — conferir contratos de domínio](../tarefas/T-001.md), após plano diário e desbloqueios. Depois: oráculo independente em vermelho documentado → implementação → portão → revisão → julgamento → aprovação R3 → integração pelo Lucas. As 12 aceitações do MVP, motor e replay permanecem **nao_implementados**. Os testes verdes acima demonstram apenas infraestrutura/ingestão/smoke do bootstrap.
`;
gravar(seguro(raiz,'orquestracao/relatorios/BOOT-setup.md'),conteudo);
gravar(seguro(raiz,'orquestracao/execucoes/BOOT-resumo.json'),serializar({resultado:'concluido_com_bloqueios_de_ambiente_e_integracoes_externas',node:setup.node,rapido:rapido.codigo,portao:completo.codigo,setup:setup.codigo,etapasSetup:setup.passos.map(p=>({passo:p.passo,codigo:p.codigo})),idempotencia:idempotencia.codigo,produto:'nao_implementado',chamadasModelo:0,publicacao:'inativa'}));
console.log('Relatório BOOT-setup.md gerado a partir das evidências reais.');
