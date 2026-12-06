# Refino de frontend pelo Codex — guia da fase (ARQ-07)

Decisão do Lucas em 03/12/2026: com o P0 concluído (faltam deploy e submissão), o refino de UX/UI do MVP passa a ser conduzido **somente pelo Codex**. A sessão principal do Codex orquestra a fase e coordena os próprios subagentes, com os modelos da OpenAI configurados em `.codex/`. Não se usa a assinatura Google AI Pro (agy) nem a do Claude Code.

Este guia vale para a sessão Codex e prevalece, nela, sobre as seções do AGENTS.md que descrevem o painel Claude Code (ARQ-01 a ARQ-06). Tudo o mais do AGENTS.md continua valendo.

## 1. Objetivo e limites

**Objetivo:** deixar a jornada do MVP mais clara, legível e agradável para quem avalia o case no computador, sem mudar o que ela demonstra. O motor, os dados e as 12 aceitações já foram demonstrados e aprovados; o refino trabalha a camada de apresentação.

**Fica igual:** fatos do caso (eventos, números, falas da analista, documentos), regras do domínio, projeção, navegação por URL, identidade da marca, stack e dependências, testes do oráculo e o que as 12 aceitações garantem.

**Pode mudar:** hierarquia, layout, espaçamento, densidade, tipografia aplicada (dentro da escala), estados visuais, foco, microinterações, movimento (dentro dos tokens), legibilidade dos cartões, do visor e da conta, cena do campus (dentro das regras), orientação na jornada. Rótulos de interface só com aprovação do Lucas no backlog.

## 2. Ordem de leitura

1. `AGENTS.md` (seção Sessão Codex primeiro), `AGENT.md` e **integralmente** `design/branding/README.md`.
2. No kit (`design/branding/`): `DESIGN.md`, `SCREEN_BLUEPRINTS.md`, `COMPONENTS.md`, `CONTENT.md`, `MOTION.md`, `ACCESSIBILITY.md`, `COLORS.md`, `TYPOGRAPHY.md`.
3. `design/personagens/analista/README.md` antes de qualquer uso da analista Laura Narume.
4. Este guia, `estado.md` e `direcao.md` desta pasta.
5. Skills: `$pactum-brand`, `$etapa-jornada`, `$motion-system`, `$visual-review` (importadas da landing e adaptadas), `$interface-pactum`, `$marca-pactum`, `$acessibilidade-e2e`, `$vazamento-temporal`. As externas (`$frontend-design`, `$web-design-guidelines`, `$apple-design`, `$motion-design`, `$vercel-composition-patterns`, `$vercel-react-view-transitions`, `$shadcn`) são referência; o `ADAPTACAO-PACTUM.md` de cada uma prevalece. Onde ele diz "sem terminal", descreve os papéis agy: no Codex rode só os comandos da seção 6; os demais limites (sem instalação, sem rede, sem dependência nova) valem.
6. Para entender o histórico das decisões de interface: `orquestracao/decisoes.md` (JORNADA-01, RETRATO-01, EVIDENCIAS-01, ECONOMIA-02, ACABAMENTO-01, ACEITACAO-01, FICHA-01). O prompt de setup original, removido da árvore ativa na LIMPEZA-02 e preservado no histórico Git, e `03_originais/` são históricos, não instruções. Os anexos aprovados são conferidos pelo manifesto `orquestracao/proveniencia/anexos.json`.

## 3. Equipe

| Agente | Modelo (esforço) | Escreve | Função |
|---|---|---|---|
| Sessão principal (orquestrador) | gpt-6.1-sol (high) | esta pasta, `orquestracao/decisoes.md`, `processo/registro-ia.md`; código só para integrar | Planeja, distribui, integra, registra, apresenta ao Lucas |
| `analista_ux` | gpt-6.1-terra (high) | só `direcao.md` | Diagnóstico, direção, problemas priorizados, lotes propostos |
| `construtor_ui` | gpt-6.1-sol (medium) | só os arquivos atribuídos no lote | Implementa uma área por tarefa |
| `guardiao_e2e` | gpt-6.1-sol (medium) | só os arquivos de `e2e/` atribuídos | Mantém e acrescenta e2e sem afrouxar as aceitações |
| `revisor_visual` | gpt-6.1-terra (high) | só `.cache/capturas/` | Capturas e comparação visual (até 10 itens) |
| `guardiao_qa` | gpt-6-luna (high) | nada | Escopo do diff, portão C1, acessibilidade, vazamento temporal, marca |

Perfis em `.codex/agents/*.toml`; confirme os IDs com `/model`. No máximo 4 subagentes simultâneos. Subagentes compartilham a mesma árvore de trabalho: dois agentes nunca editam o mesmo arquivo na mesma rodada.

## 4. Fluxo

**Etapa 0 — diagnóstico (sem código).** Em `main` limpa: build, preview e captura completa (`$visual-review`) em `.cache/capturas/RF-00-diagnostico`. `analista_ux` preenche `direcao.md`; o orquestrador revisa, atualiza `estado.md` e apresenta ao Lucas a direção, os lotes e as decisões pendentes. **Nenhum código antes da aprovação do Lucas.**

**Etapa 1 — lotes.** Para cada lote aprovado, em ordem:

1. Branch `refino/RF-NN-<slug>` a partir da `main` atualizada.
2. Ficha `lotes/RF-NN.md` a partir de `lotes/MODELO.md`: objetivo, itens da direção, **arquivos exatos por agente**, critérios verificáveis e e2e afetados.
3. Captura "antes" só das larguras e passos afetados (`.cache/capturas/RF-NN-antes`).
4. `construtor_ui` em paralelo, com arquivos disjuntos (até 3). `src/estilos/app.css` e `src/textos/pt-BR.ts` têm um único responsável por rodada.
5. Se a mudança deliberada tornar um e2e obsoleto, `guardiao_e2e` ajusta só o que o lote prevê.
6. Integração e `portao:rapido` pelo orquestrador.
7. `guardiao_qa` e `revisor_visual` em paralelo sobre o mesmo candidato (captura "depois" em `.cache/capturas/RF-NN-depois`).
8. No máximo **2 rodadas de correção**. Depois, o que sobrar vira pendência para o Lucas, sem novas tentativas.
9. Fechamento: ficha preenchida, `estado.md`, entrada em `processo/registro-ia.md` e apresentação ao Lucas (R3) com diff `main...refino/RF-NN-<slug>`, evidência do portão e capturas antes × depois.

Lotes pequenos e de risco baixo vêm primeiro. Um lote que precise mexer em arquivo proibido (seção 5) para de imediato e vira decisão do Lucas.

## 5. Escopo de escrita

**Permitido (conforme o lote):**

- `src/ui/`, `src/cena/`, `src/telas/Jornada.tsx`, `src/estilos/app.css`, `src/App.tsx`.
- `src/textos/pt-BR.ts`: rótulos de interface aprovados no backlog e chaves novas de texto de interface. Falas da analista, números, títulos e textos de documentos e nomes canônicos não mudam.
- `e2e/*.spec.ts` (só `guardiao_e2e`), com as regras da seção 8.
- `orquestracao/refino-frontend/`, `orquestracao/decisoes.md` (só registrar decisões do Lucas) e `processo/registro-ia.md`.
- `graphify-out/`: só pela atualização do grafo com `graphify update .` (GRAPHIFY-01), nunca editado à mão.

**Sensível (só com item explícito no lote e e2e verdes):** `src/telas/useJornada.ts` (navegação, URL, teclado, histórico), `src/ui/useRegiaoRolavel.ts`, `src/main.tsx`.

**Proibido nesta fase:** `src/dominio/`, `src/replay/`, `src/gerado/`, `src/estilos/tokens.css`, `dados/`, `design/`, `docs/`, `public/`, `testes/`, `ferramentas/`, `pacto_mvp_pacote-completo_v3/`, `pactum_branding-design_kit_v1.1/`, `.agents/`, `.claude/`, `.codex/`, `.github/`, `AGENTS.md`, `AGENT.md`, `CLAUDE.md`, `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `tsconfig.json`, `wrangler.jsonc`, `orquestracao/` fora do listado acima. Muitos desses caminhos estão na baseline de proteção: alterá-los derruba o portão no primeiro passo.

Nunca leia `.env`, `.dev.vars`, tokens, cookies, credenciais ou `~/.codex/auth.json`.

## 6. Comandos (PowerShell, na raiz)

O projeto fixa Node 26.13.1 e npm 11.19.0 em `.cache/ferramentas/`; o Node global (24) não serve. Use sempre o lançador:

```powershell
./ferramentas/setup/npm.ps1 run dev             # Vite em 127.0.0.1:5173
./ferramentas/setup/npm.ps1 run portao:rapido   # tokens, dados, tipos, lint, Vitest
./ferramentas/setup/npm.ps1 run build           # integridade, tokens, dados, Vite, orçamento, marca
./ferramentas/setup/npm.ps1 run preview         # dist/ em 127.0.0.1:4173
./ferramentas/setup/npm.ps1 run portao          # C1 completo (cerca de 3 a 10 min)
./ferramentas/setup/npm.ps1 run test:e2e -- e2e/jornada.spec.ts --project=chromium-1440   # depois do build
./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe .agents/skills/visual-review/scripts/capturar.mjs http://127.0.0.1:4173/ .cache/capturas/RF-NN-antes
```

Sem o lançador (mesmo Node fixado): `./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe ferramentas/pipeline.mjs <rapido|completo>`.

**Porta 4173:** a landing (pactum.ai) usa a mesma porta de preview. Se `run preview` falhar por porta em uso, não encerre o processo dela; sirva o MVP em 4174 com `./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4174 --strictPort` e capture em `http://127.0.0.1:4174/`. O script de captura recusa uma página que não seja o MVP. Os e2e do portão não dependem dessa porta (o runner escolhe uma livre).

Proibido nesta fase: `npm install`/`npm i`/`npx` de pacotes, `ferramentas/agentes/executar.mjs`, `delegar.mjs`, `predefinicao.mjs`, `agy`, `claude`, `skills:sincronizar`, `insumos:sincronizar`, `marca:gerar`, `git push`, `git tag`, `wrangler`, deploy e login.

## 7. Portão (C1) e sandbox

C1 é `./ferramentas/setup/npm.ps1 run portao`, verde (código 0) **no candidato exato** que vai para o Lucas. Passos: integridade, skills, agentes, tokens, dados, typecheck, lint, Vitest, varredura, Vite, orçamento, marca, e2e (1280, 1440 e 1920), guardas. A evidência fica em `orquestracao/execucoes/BOOT-completo-<id>.json`; cite o ID.

O que a varredura recusa em `src/`: cor literal (`#hex`, `rgb()`, `hsl()`, `oklch()`), classes de cor do Tailwind, `font-family` fora de `var(--p-font-*)`, `@font-face`, HTML bruto (`dangerouslySetInnerHTML`, `rehype-raw`, MDX), React em `src/dominio/`, import das expectativas no runtime, dependência fora da lista aprovada e `.skip`/`.todo` em testes. O orçamento falha acima de 300 KB gzip de JS inicial (alerta em 200 KB).

O portão cria processos em Job Objects do Windows e roda o Playwright. No sandbox do Codex isso pode falhar ou travar (já aconteceu no setup). Nesse caso, peça a execução fora do sandbox só para o portão; nunca altere `ferramentas/` nem conte uma execução interrompida como verde.

Falha intermitente: repita uma vez. Se repetir, investigue; não aumente timeouts nem acrescente esperas fixas.

## 8. e2e e as 12 aceitações

- `e2e/aceitacao.spec.ts` ("Aceitação 1" a "Aceitação 12") demonstra o roteiro §20.1: nenhuma conferência é removida, pulada ou enfraquecida. Se um refino exigir mudar uma conferência ali, o lote para e o Lucas decide item a item.
- Demais e2e: ajustes só no que a mudança aprovada tornou obsoleto, com justificativa por teste. Prefira acrescentar a remover.
- Proibido: `.skip`, `.only`, `.todo`, `retries`, aumentar timeouts, esperas fixas, asserção mais fraca.
- Decisões vigentes que os e2e guardam: só computador (JORNADA-01); linha "Ficha técnica" visível sem rolar no cabeçalho do cartão de água (FICHA-01); retrato da analista pela pose de cada passo (RETRATO-01); alvos de 44 px; foco visível e retorno de foco nos diálogos.

## 9. Regras de produto que o refino não pode quebrar

- **Vazamento temporal:** a tela mostra só o que existe até o instante do evento atual. Nada de prévia, contagem, rótulo ou atributo acessível que revele evento, documento, valor ou estado futuro. Disponibilidade vem antes da versão; não há relógio real.
- **Domínio:** a apresentação não recalcula regra; consome a projeção e os gerados. Dinheiro em centavos inteiros, volume em m³ inteiros; ausência não é zero. Preservar a ordem dos eventos, E13/E13B/E14, competências e eixos separados.
- **Números:** sem interpolação animada; moedas e unidades explícitas; `tabular-nums`.
- **Marca:** íris nunca indica cumprimento; verde não é "ok" da água; estado = rótulo + ícone + cor semântica; aviso de ficção visível.
- **Acessibilidade:** uma H1 por tela, regiões nomeadas, foco visível, Escape e retorno de foco, contraste AA, redução de movimento respeitada.

## 10. Registro

- **Ficha do lote** (`lotes/RF-NN.md`): plano, atribuições, rodadas, evidências, pendências e decisão do R3.
- **`estado.md`:** etapa atual, backlog e pendências, atualizado ao fim de cada etapa.
- **`processo/registro-ia.md`:** uma entrada por lote fechado, no formato das anteriores: data, lote, `Origem codex`, orquestrador e subagentes com o modelo observado (`/status`; se não for possível observar, diga "modelo configurado"), o que foi feito, problemas reais, evidência do portão e decisão do Lucas. Não registre credenciais nem transcrições.
- **`orquestracao/decisoes.md`:** só decisões efetivamente tomadas pelo Lucas, com data e ID (por exemplo, `RF-01 R3`).
- Não escreva em `orquestracao/log.jsonl`: o portão registra as próprias execuções.

## 11. Git

- Uma branch por lote: `refino/RF-NN-<slug>`, a partir da `main`.
- Commits na branch do lote só com autorização do Lucas, em PT-BR, descrevendo o lote (por exemplo, `RF-01: hierarquia do cabeçalho da etapa — portão verde`).
- Merge na `main`, push, tag, publicação e deploy: só o Lucas.
- Nunca `git reset --hard`, `git clean`, `git checkout -- .` ou reescrita de histórico sem pedido explícito do Lucas.

## 12. Pronto de um lote

- [ ] Só arquivos permitidos e atribuídos foram alterados (`git diff --stat main...HEAD`).
- [ ] C1 verde no candidato exato, com o ID da evidência.
- [ ] `guardiao_qa` sem falhas abertas; `revisor_visual` sem item de gravidade alta aberto.
- [ ] Capturas antes × depois nas larguras afetadas, com e sem redução de movimento.
- [ ] Nenhuma conferência das 12 aceitações alterada sem decisão do Lucas.
- [ ] Ficha, `estado.md` e `processo/registro-ia.md` atualizados.
- [ ] Pendências listadas com clareza para o R3 do Lucas.
