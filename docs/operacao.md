# Operação local e passagem

**Predefinições de cotas (ARQ-05, 01/12/2026):** `node ferramentas/agentes/predefinicao.mjs` lista as três e marca a ativa; `node ferramentas/agentes/predefinicao.mjs --ativar 1` (ou `2`, `3`, `gemini`, `google`, `ambas`) troca. Use a 1 quando a cota Claude da conta Google acabar, a 2 quando houver cota Claude na Google e a 3 para também usar a assinatura Claude no revisor. A troca regrava a baseline de proteção só para os arquivos da predefinição e deixa a evidência em orquestracao/execucoes/ARQ-05/predefinicoes/; depois dela, faça commit dos arquivos alterados. Contratos já escritos carregam o `modelo` do papel: ao trocar de predefinição, atualize o campo antes de rodar o contrato, senão o adaptador recusa por modelo fora do perfil.

**agy e cotas (ARQ-04, 01/12/2026):** abra o agy sempre por `./ferramentas/setup/agy.ps1` (por exemplo, `./ferramentas/setup/agy.ps1 models` ou a interface para ver as cotas). O launcher confere o hash, desliga a autoatualização com `AGY_CLI_DISABLE_AUTO_UPDATE=1` e avisa se o binário mudou. Abrir o agy de outro jeito pode atualizá-lo e invalidar a homologação. Se `executar.mjs` acusar "autoatualização detectada", restaure o binário fixado (o updater o deixa como `agy.exe.<n>.old`). Só o orquestrador usa a assinatura Claude; os outros papéis, inclusive os Claude, consomem o grupo "Claude and GPT models" ou "Gemini models" da conta Google.

**Atualização do setup:** Node 26.13.1 e agy 1.5.20 agora têm binários locais fixados, sem alterar o sistema. Use `./ferramentas/setup/npm.ps1` para os comandos npm e consulte [desbloqueio-setup.md](desbloqueio-setup.md). Os parágrafos de ambiente 24.21.0/agy ausente abaixo registram a instalação inicial; o relatório inicial foi preservado. A operação autenticada dos modelos segue bloqueada até homologação própria.

Ambiente observado: Windows, PowerShell, Node 24.21.0, npm 11.19.0, Python 3.13.9. Versões diretas e metadados npm estão em package.json, package-lock.json e orquestracao/execucoes/BOOT-ambiente.json. O npm foi usado sem --force/--legacy-peer-deps, sem atualizações globais, sem CDN.

O alvo preservado é Node 26 LTS. Lucas poderá instalar a linha 26 pelo [instalador oficial Windows](https://nodejs.org/en/download), abrir outro terminal, conferir `node --version`, fixar o patch efetivamente usado em .node-version e repetir npm ci/portões. Nenhum recuo de stack foi autorizado. A CI usa Node 26 e npm 11.19.0 em runner descartável; essa CI ainda não foi executada remotamente.

Primeira instalação e shell, na raiz:

```powershell
npm ci
npm run build
npm run dev
```

Vite informa a URL local. Para testar o build: `node node_modules/@playwright/test/cli.js install chromium`, depois `npm run test:e2e`. No ambiente restrito do Codex, o primeiro Playwright verificou os seis casos mas ficou preso no encerramento; foi interrompido. A repetição autorizada fora desse sandbox encerrou com código 0. Isso não remove controles do produto nem habilita sandbox de agentes.

| Comando | Efeito |
| --- | --- |
| insumos:sincronizar | Cria/confere espelhos e aliases; recusa qualquer divergência, sem substituir trabalho |
| insumos:verificar | Valida distribuição, anexos e proveniência, sem escrever |
| marca:gerar / marca:verificar | Gera ou confere tokens e allowlist pública; depois do build compara dist/ |
| skills:sincronizar / skills:verificar | Publica/confere somente 11 skills próprias aprovadas, sem ativar externas |
| agentes:verificar | Confere 4+7 perfis, modelos, esforços, escopos e triângulo offline |
| guardas:testar | Casos de negação, integridade e processos simulados, sem modelos |
| typecheck / lint / test | TypeScript separado, Oxlint e cinco testes Vitest de ingestão/infraestrutura |
| portao:rapido | Gera pré-requisitos; dados → tipos → lint → Vitest |
| build | Integridade → tokens → dados → Vite → orçamento → marca do build |
| portao | Integridade/skills/agentes → tokens → dados → tipos → lint → Vitest → varredura → Vite/orçamento/marca → E2E → guardas |
| setup:verificar | Verificações completas do bootstrap mais requisito Node 26; retorna 2 se só a homologação do runtime estiver pendente |
| preview | Serve dist/ em 127.0.0.1:4173, sem publicar |

Os geradores produzem src/gerado/, src/estilos/tokens.css e assets públicos controlados, sem modificar fontes. Metadados de execução ficam em orquestracao/execucoes/. Uma segunda execução deve manter os bytes derivados. Não use o gerador Python de cenário nas fontes/espelho. O verificador Python do kit só deve rodar na raiz original que contém MANIFEST.json.

shadcn 4.23.1 foi consultado, mas não instalado/executado: o detalhe usa diretamente Base UI 1.9.0. Fontsource Sans/Mono 5.3.0 permanecem referência, sem instalação porque o kit fornece WOFF2. SDKs Anthropic 1.14.0/OpenAI 7.65.0 aguardam P1; Hono 4.13.23 aguarda P2. Nenhuma biblioteca de animação foi adicionada. Complementos exatos: @types/react 19.3.3, @types/react-dom 19.3.0 e @types/node 26.6.11, com pares/metadados consultados.

Para agy, siga a [instalação oficial](https://antigravity.google/docs/getting-started/), depois confira `agy --version`, `agy --help` e `agy models` sem mudar modelo do projeto. Login interativo de cada fornecedor é do Lucas. Catálogos, assinatura e cotas devem ser conferidos sem copiar tokens. Há no máximo um smoke curto por fornecedor quando isolamento/permissões estiverem comprovados; este bootstrap não chamou nenhum. No Claude: `claude --agent orquestrador --model claude-opus-5-5 --effort high`, conferir `/status` e `/usage`, ler plano/escaladas. Não usar claude -p como sessão principal. Sem plano diário aprovado, não iniciar produto.

Publicação: .github/workflows/publicar.yml aceita apenas disparo manual na main, variável PACTUM_PUBLICACAO=habilitada e validação verde do mesmo candidato. Lucas fornecerá CLOUDFLARE_API_TOKEN/CLOUDFLARE_ACCOUNT_ID pelos secrets, revisará ambiente producao e proteção de branch. Nada disso foi configurado remotamente. Um push futuro não publica sozinho.

Workers static assets serve dist/; o arquivo public/_headers é copiado pelo Vite e usa o [mecanismo oficial de cabeçalhos](https://developers.cloudflare.com/workers/static-assets/headers/). CSP sem unsafe-eval; style-src-attr permite estilos dinâmicos controlados dos primitivos, sem liberar scripts inline. A verificação local confere o artefato; Vite preview não aplica esses cabeçalhos. CSP e cabeçalhos reais exigem requisição pública e repetição do Playwright após deploy autorizado. Nenhum Worker/Hono/endpoint, CORS ou banco foi criado.
