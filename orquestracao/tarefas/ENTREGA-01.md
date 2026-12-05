# ENTREGA-01 — organização e preparação para avaliação

Data: 05/12/2026. Origem: Codex. Responsável: sessão principal.

Autorização: pedido do Lucas nesta sessão para limpar e organizar integralmente o repositório, preservar a aplicação e a arquitetura agêntica, conferir segurança/preparação para deploy e fazer os commits necessários. Esta manutenção sucede o refino de frontend; seu escopo inclui documentação operacional, higiene Git e correção pontual de vulnerabilidade de dependência existente. Não autoriza publicação, push, tag ou alteração dos fatos do caso.

Base: main `fc7ca3de6a4fc73f9d3a9b5277f09a16064d8897` (inclui integração `5669378` e fechamento documental). Branch: `manutencao/entrega-norte-ventures`.

Fontes: AGENTS.md; guia/estado de refino; skill seguranca-e-deploy; docs/stack-v2.md §10–11 e §14; docs/operacao.md; arquitetura-agentica-v3.md, contrato, portão e registro. Revisão e julgamento independentes por agentes Codex somente leitura, conforme o processo da sessão. Modelos efetivos só quando observáveis.

Escrita prevista:

- README.md, docs/README.md, docs/operacao.md e novo docs/entrega.md: situação atual e instruções reproduzíveis.
- .gitignore: impedir novos relatórios voláteis e arquivos locais/credenciais no índice.
- PACTUM_PROMPT_AUDITORIA_PRE_DESENVOLVIMENTO.md: mover para orquestracao/auditorias/prompt-pre-desenvolvimento.md, preservando bytes.
- package.json, package-lock.json, ferramentas/diagnosticar_ambiente.mjs: somente correção de Wrangler 4.169.1 para a versão exata corrigida indicada pelo audit; sem novas dependências diretas.
- src/gerado/manifesto-build.json: regeneração pelo build, exclusivamente do campo versoesFerramentas.wrangler; confirmado diff de uma linha. Demais gerados e conteúdo do caso permanecem intactos.
- e2e/apoio/jornada.ts e seis specs existentes: preparação comum para boas-vindas e preferências, seletores obsoletos e novas conferências do fluxo; preservar cada asserção factual das 12 aceitações.
- src/ui/BoasVindas.tsx: correção de transferência de foco real ao começar, depois de teste RF12 independente vermelho; sem mudança visual/factual.
- .github/workflows/ci.yml e publicar.yml: auditoria, retenção de evidências/artefato verificado e ações v4 fixadas por SHA conferido nos repositórios oficiais, mantendo publicação manual bloqueada por padrão.
- orquestracao/execucoes/ENTREGA-01/, este contrato, decisões e processo/registro-ia.md: evidências reais, relatórios e limites.
- orquestracao/baseline-protecao.json: apenas pelo regravador revisado, com allowlist exata, diff e motivo para cada mudança protegida autorizada; não mascarar divergências.
- Retirar do índice somente BOOT-{build,completo,rapido,setup}-ultimo.json e BOOT-orcamento.json. Preservar cópias históricas com nome estável antes da retirada e manter aliases locais para scripts/CI.

Preservar: src/dominio, replay, gerados, fontes de dados/expectativas, design, assets, instruções, perfis, skills, adaptadores, guardas e homologações. O prompt de setup permanece na raiz por ser entrada do extrator de anexos. Não excluir provas históricas citadas. Nenhum segredo ou arquivo de autenticação é aberto. Limpeza local apenas de resíduos comprovadamente temporários, com caminhos resolvidos dentro do workspace; ferramentas fixadas e capturas de evidência permanecem disponíveis.

Critérios:

- C1: `./ferramentas/setup/npm.ps1 run portao` código 0 no candidato final, sem afrouxar aceitações/timeouts/retries.
- C2: `npm audit --json` sem vulnerabilidades conhecidas na árvore completa e `npm ci` reproduzível; registrar consulta/data, sem alegar segurança absoluta.
- C3: build só contém aplicação, assets permitidos e cabeçalhos; sem mapas de fonte, credenciais, documentação interna ou dependências de servidor no bundle. CSP sem unsafe-eval; teste local de aplicação dos cabeçalhos, distinguindo-o de produção.
- C4: arquitetura agêntica e hashes dos insumos preservados; qualquer atualização de baseline possui evidência restrita aos arquivos autorizados.
- C5: documentação atual, referências locais válidas nos documentos alterados, limites e passos remotos explícitos; revisão e julgamento sobre hashes do mesmo candidato.
- C6: commits em PT-BR autorizados pelo pedido; árvore Git limpa ao final; sem push/tag/deploy. Não declarar CI remoto, produção ou revisão humana que não ocorreu.

## Redirecionamento expresso do Lucas

05/12/2026, nesta sessão: não executar mais testes; encerrar imediatamente todos os runners e preparar a última versão para Vercel. A repetição do C1 foi interrompida a pedido, sem resultado verde. A exigência de novo C1 para este fechamento foi dispensada pelo pedido posterior; não se altera o histórico das falhas.

Escopo complementar: vercel.json, .vercelignore, ignore de .vercel/ e documentação de Vercel. O build usa npm run build, sem testes; somente dist é publicado. Correção de portabilidade em ferramentas/agentes/integridade.mjs: tamanho de diretório restrito normalizado para zero, pois NTFS registra 0 e Linux varia com o filesystem. Não há leitura/liberação de autenticação nem remoção de conferências; arquivos restritos continuam com tamanho real. Baseline desse arquivo regravada com evidência exata. Validar apenas build local e serviço HTTP da versão atual, sem novas suítes, Playwright ou auditorias.

Estado: fechamento de build e organização. Publicação remota não executada; commits locais autorizados.
