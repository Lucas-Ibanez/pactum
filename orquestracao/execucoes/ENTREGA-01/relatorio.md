# ENTREGA-01 — preparação para avaliação e deploy

Data: 05/12/2026. Origem: Codex, conforme pedido do Lucas. Base limpa: `fc7ca3de6a4fc73f9d3a9b5277f09a16064d8897`, main. Trabalho na branch `manutencao/entrega-norte-ventures`; commits locais autorizados, sem autorização de push/tag/deploy.

## Resultado e organização

Preparação local concluída para Vercel, com build verde e última versão servida em HTTP. Lucas dispensou novas suítes e determinou o encerramento dos testes. Não há certificação de C1 verde ou deploy remoto.

- README e índice documental agora apresentam o motor/jornada efetivos, preferências, limites públicos e operação reproduzível. Anexos históricos não foram reescritos para descrever o presente.
- Prompt antigo da auditoria movido para `orquestracao/auditorias/`, sem alterar bytes. Prompt de setup na raiz permanece por ser entrada do extrator de anexos e testes.
- Cinco aliases voláteis retirados do índice, com cópias históricas idênticas. Aliases locais continuam disponíveis ao pipeline e à coleta da CI; evidências com UUID continuam versionadas.
- Ignore ampliado para chaves PFX/P12, preferências locais, logs/cache de sessões e resíduos de desenvolvimento. Não foram removidos ferramentas fixadas, capturas citadas, pacotes originais, proveniência, skills, guardas ou homologações.
- Wrangler 4.169.1 → 4.171.0, atualização exata e limitada à cadeia da ferramenta. O manifesto gerado mudou somente `versoesFerramentas.wrangler`; nenhuma expectativa ou fato do caso mudou.
- CI também valida branches de manutenção/refino, consulta `npm audit` e fixa Actions v4 por SHA conferido nos repositórios oficiais. Publicação continua manual, main + variável de habilitação + ambiente `producao`, usando o mesmo dist validado.

## Falhas encontradas e corrigidas

1. A árvore inicial falhou no C1 `BOOT-completo-5a3098b8-4d34-4ed3-9ead-619988840eb2`: os testes anteriores ao RF12 encontravam dois seletores de idioma e não concluíam boas-vindas. Tipos, 79 testes de domínio e build tinham passado; essa execução não certifica o candidato final.
2. Auditoria inicial: três alertas altos na cadeia Wrangler/Miniflare/ws, uma causa de origem, conforme [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). `npm ci --no-audit` instalou o lockfile novo; audit posterior retornou zero vulnerabilidades conhecidas. Nenhum pacote direto adicional nem atualização geral de stack.
3. Novo teste RF12 demonstrou que a saída da modal não mantinha o foco no conteúdo. O foco inicialmente chegava ao main e era deslocado para seu primeiro botão pelo retorno automático do primitivo. `Dialog.Close` e foco em `onOpenChangeComplete`, com `finalFocus=false`, corrigiram o comportamento sem alteração visual. A primeira correção ainda disputava foco; a segunda passou no teste sem foco programático do helper.
4. RF07 já havia autorizado edições documentais PT/EN, mas os testes esperavam títulos e redações antigos. Visores agora são comparados integralmente à edição editorial aprovada lida diretamente dos JSON, sem importar o carregador/renderer; IDs, disponibilidade, hashes e cálculos continuam conferidos contra manifestos/oráculos canônicos.
5. Quantidade fixa de Shift+Tab do bootstrap ficou obsoleta com novas preferências. A busca limitada por teclado mantém a obrigação de alcançar o link de salto com foco visível.

Nas 12 aceitações, só preparação, nomes acessíveis e estas redações visuais mudaram: D04 mantém `11/11/2035 00:00` até `21/11/2035 00:00`, extremo final exclusivo e dias 11–20 inclusivos; D08A/D10 recebem acentos sem mudar a negativa de multa, corte, suspensão ou decisão de dano/licença. As conferências canônicas e numéricas permanecem. Não há skip, retries, aumento de timeout ou espera fixa adicionada.

## Evidências independentes

- `npm-audit-antes.json` e `npm-audit-depois.json`: consulta real ao registro; zero no segundo. Isso não comprova ausência de vulnerabilidades desconhecidas.
- `verificar-entrega.mjs` e `verificacao-estatica.json`: assinaturas reconhecíveis em arquivos atuais e blobs históricos, hashes de preservação, 53 links e inventário dos 55 arquivos de dist. Não lê ambiente/autenticação/.npmrc, não imprime valores e não é detector universal de segredos.
- `verificar-csp-local.mjs` e `csp-local.json`: browser real com cabeçalhos aplicados por servidor local em loopback. Seis combinações de 1280/1440/1920 e movimento normal/reduzido, alternando PT/EN e escuro/claro; sem violação de CSP, erro JS ou pedido externo. Confere foco real e imagens carregadas. Não certifica a interpretação/configuração da Cloudflare.
- `revisao-baseline*.json`: allowlist exata e hashes antes/depois para documentação operacional, .gitignore, package/lock e uma linha do manifesto gerado. Nenhuma guarda ou política foi flexibilizada para aprovar.
- `acoes-ci.json`: referências v4 resolvidas por consulta Git pública oficial, fixadas em commits.
- Testes novos cobrem modal com axe, Tab/Shift+Tab, foco visível/real, guiado/livre com retorno ao cursor salvo, ausência de D22/valores futuros ao retornar E00 e padrões após reload.

## Limitações e operações remotas

Graphify query e `graphify update .` foram tentados, ambos bloqueados pelo Controle de Aplicativo do Windows antes da execução. Nenhum executável/política foi alterado ou contornado; grafo local não foi atualizado.

A CI remota, as proteções GitHub, secrets, conta Cloudflare, cabeçalhos HTTPS reais e o link público não foram verificados ou alterados. Publicação e submissão ficam com Lucas, conforme `docs/entrega.md`. Não se declara conformidade WCAG integral, compreensão humana ou segurança absoluta.

Diagnósticos locais em `.cache/entrega-*.log` são auxiliares. Um diagnóstico inicial via npm recebeu flags consumidas pelo lançador e iniciou a suíte inteira; foi encerrado deliberadamente e não conta como validação. Diagnósticos seguintes usaram o Node fixado diretamente. Um build intermediário saiu 1 porque o gerador atualizou o metadado de versão, depois incorporado pela baseline com diff de uma linha; build posterior `BOOT-build-ecaafc42-5bed-45af-b99f-aeed02083ae3` saiu 0.

## Fechamento

Lucas redirecionou explicitamente a tarefa para Vercel e pediu o encerramento imediato de todos os testes. Os runners e seus navegadores foram encerrados; nenhum teste foi iniciado depois desse pedido.

O primeiro C1 do snapshot e959 terminou 1 por limite de 600 s, com falhas temporais/carga/teardown: BOOT-completo-cc3e42a8-2c40-40d4-9ecb-b0101463039d. Sua repetição foi interrompida a pedido, sem relatório final e sem alegação de resultado verde. Os relatos de revisão anteriores não constituem aprovação de C1 ou do candidato posterior de Vercel.

Vercel: vercel.json define preset Vite, instalação npm 11.19.0 + npm ci, npm run build, output dist e cabeçalhos. Não exige variáveis e não chama testes. .vercelignore evita resíduos/credenciais/execuções no envio por CLI, mantendo as fontes e a arquitetura exigidas pela integridade. O capturador normaliza somente tamanho de diretório restrito para zero, compatível NTFS/Linux, sem abrir conteúdo restrito; alteração exata registrada em revisao-baseline-vercel.json. Não houve execução em Vercel/Linux para certificar plataforma remota.

Build final código 0: BOOT-build-3f33d177-994e-4c44-ac52-6968392ca256. Snapshot final: candidato-vercel.json, hash 2baf54c2be8a61522975e914b1dcca94df6fc85bb78279249cac92fcfbaef2bc, 363 arquivos. O snapshot anterior permanece histórico.

Última versão no ar em http://127.0.0.1:5174/, título Pactum Campus, HTTP 200 no HTML e JS. Hash do JS servido coincide com dist: 8a4072cb3acf95495c30d55520edc17ecc90ac89752ed9f125ef8524f945e5d2. Evidência versao-no-ar.json. Conferência HTTP de artefato, sem suíte ou navegador de teste.

Uma tentativa de excluir resíduos ignorados em test-results foi rejeitada pela revisão automática (blocked by policy, sem razão adicional). Não houve nova tentativa de exclusão ou contorno; permanecem locais, fora do Git. Graphify permanece bloqueado pelo Windows. Commits locais autorizados; push, integração na main, publicação Vercel e envio aos avaliadores não executados.
