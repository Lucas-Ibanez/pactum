# Operação local e publicação

Atualizado em 05/12/2026. O [README](../README.md) descreve o produto atual; os relatórios BOOT preservam o ambiente de cada execução histórica.

## Ambiente reproduzível

Node **26.13.1** em `.node-version`; npm **11.19.0** em `packageManager`. Instale o lockfile com `npm ci`, sem `--force`, `--legacy-peer-deps` ou atualizações gerais. Não é necessário autenticar provedores de IA para rodar, testar ou construir a aplicação.

Em Windows preparado, `./ferramentas/setup/npm.ps1 <argumentos>` confere o hash do Node local em `.cache/ferramentas/` e a versão do npm, ajustando o PATH apenas durante o comando. Em clone novo, instale o Node/npm fixados; caches não são distribuídos pelo Git. A [preparação histórica](desbloqueio-setup.md) documenta ferramentas locais e proveniência.

```sh
npm ci
npm run dev
```

Vite informa a URL de desenvolvimento e escuta somente em `127.0.0.1` por padrão. Para a entrega atual, Lucas dispensou testes e determinou o encerramento dos runners; executar apenas `npm run build` e `npm run preview`.

## Comandos

| Comando | Efeito |
| --- | --- |
| `npm run dev` | Desenvolvimento local |
| `npm run portao:rapido` | Tokens, dados, tipos, lint e Vitest |
| `npm run build` | Integridade, tokens, dados, Vite, orçamento e marca |
| `npm run portao` | C1: integridade, skills, agentes, tokens, dados, tipos, lint, Vitest, varredura, build, orçamento, marca, e2e e guardas |
| `npm audit` | Consulta vulnerabilidades conhecidas da árvore completa, incluindo ferramentas |
| `npm run preview` | Serve `dist/` em `127.0.0.1:4173`, sem aplicar cabeçalhos de produção |
| `npm run insumos:verificar` | Confere distribuições, anexos, espelhos e proveniência |
| `npm run marca:verificar` | Confere tokens e assets controlados |
| `npm run skills:verificar` | Confere skills próprias e externas aprovadas |
| `npm run agentes:verificar` | Valida perfis e roteamento offline; não chama modelos |
| `npm run guardas:testar` | Testa isolamento, integridade e ferramentas com executores simulados |

O C1 já gera `dist/`. Os e2e usam servidor local com porta livre escolhida pelo runner. Se a porta 4173 pertencer à landing, use outra sem encerrar processo alheio:

```sh
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4174 --strictPort
```

Geradores atualizam `src/gerado/`, tokens e allowlist pública de modo determinístico; não edite essas saídas à mão. Não execute o gerador de cenário sobre as fontes canônicas para adaptar expectativas ao código. O verificador do kit usa sua raiz original com `MANIFEST.json`.

## Fontes e anexos

Os quatro anexos aprovados são os próprios arquivos em docs, conferidos por ferramentas/conferir_anexos.mjs contra orquestracao/proveniencia/anexos.json. Os hashes e a ordem permanecem iguais aos insumos históricos. O prompt de setup não é mais entrada do build nem arquivo da árvore ativa; sua versão original está no histórico Git até d3f338e. Documento ausente ou divergente interrompe o build, sem reconstrução ou atualização automática de hash.

## Evidências e higiene

Execuções C1 ficam em `orquestracao/execucoes/BOOT-completo-<UUID>.json`; o pipeline acrescenta sua entrada em `orquestracao/log.jsonl`. Preserve evidências citadas em contratos, relatórios e decisões. Aliases `BOOT-*-ultimo.json` e `BOOT-orcamento.json` são locais e ignorados; as cópias retiradas do índice ficam em `orquestracao/execucoes/ENTREGA-01/aliases-historicos/`. A CI continua podendo ler/enviar aliases como artefatos.

`node_modules/`, `dist/`, `.cache/`, `test-results/`, `playwright-report/`, `.wrangler/` e cobertura não pertencem ao Git. Caches contêm ferramentas fixadas e capturas de evidência; não os apague indiscriminadamente. Nunca versionar `.env`, `.dev.vars`, credenciais, tokens ou chaves, nem abrir arquivos de autenticação em auditorias.

## Arquitetura agêntica

As regras vigentes estão em [AGENTS.md](../AGENTS.md). A predefinição histórica ativa é a 4 (`claude`), registrada em `orquestracao/predefinicao.json`; o refino ARQ-07 usa somente Codex e seus perfis próprios. Isso não muda o runtime do produto.

Perfis, skills, adaptadores, guardas, homologações, pacotes recebidos e proveniência são preservados. Não é necessário executar `agy`, `claude` ou trocar predefinição para validar o MVP. Autenticação, cotas e política de agentes são operações distintas, sujeitas às regras vigentes. Validação offline não comprova autenticação ou modelo servido por um fornecedor.

## Publicação Vercel

Importe o repositório na Vercel com Root Directory `.` e Node 26.x. `vercel.json` fixa preset Vite, npm 11.19.0 no ambiente descartável de build, `npm ci`, comando `npm run build` e saída `dist`. Não executa portão, Vitest nem Playwright e não exige segredos/variáveis de ambiente.

Os cabeçalhos são definidos em `vercel.json`, pois `_headers` é específico do host Cloudflare. A navegação usa query string na raiz, portanto não requer rewrite geral de caminhos. O contexto de build preserva insumos e arquitetura necessários à integridade; só dist é servido. `.vercelignore` evita caches, credenciais e execuções locais no envio por CLI ([documentação](https://vercel.com/docs/deployments/vercel-ignore)); na integração Git, o repositório é clonado pelo provedor.

Vercel controla patches do Node 26.x, enquanto o ambiente local fixa 26.13.1 ([versões suportadas](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)). Não há deploy/login executado nesta sessão. A última versão é disponibilizada localmente na porta 5174 para conferência.

## Publicação Cloudflare — alternativa histórica inativa

`.github/workflows/publicar.yml` só inicia manualmente na `main`, com `PACTUM_PUBLICACAO=habilitada`. Instala o lockfile, executa C1/auditoria e transfere o mesmo `dist/` verificado para o job de publicação, no ambiente `producao`.

Lucas configura proteções de branch/ambiente, revisão humana de produção e secrets `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` no GitHub, com os menores privilégios necessários. Credenciais nunca entram em `VITE_*` ou arquivos versionados. Não se presume que as proteções remotas já existam.

Workers Static Assets publica somente `dist/`, conforme `wrangler.jsonc`. `public/_headers` é copiado pelo build; a Cloudflare interpreta suas regras nas respostas estáticas ([documentação oficial](https://developers.cloudflare.com/workers/static-assets/headers/)). Vite preview não comprova esse comportamento em produção. A CSP mantém scripts na própria origem, sem `unsafe-eval`, e permite atributos de estilo exigidos pelos componentes.

Após deploy autorizado, verificar URL HTTPS real, cabeçalhos, assets, preferências e percurso EN/PT-BR. Anotar commit e versão publicada antes da submissão. Push, tag, deploy e submissão permanecem operações do Lucas; este procedimento não os executa.
