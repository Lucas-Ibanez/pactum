# Preparação para avaliação e deploy

Manutenção ENTREGA-01, 05/12/2026. O relatório e as evidências desta preparação ficam em [orquestracao/execucoes/ENTREGA-01/](../orquestracao/execucoes/ENTREGA-01/). O [contrato](../orquestracao/tarefas/ENTREGA-01.md) define o escopo; o relatório distingue verificações concluídas de pendências.

## O que é entregue

Aplicação estática React/Vite, com motor determinístico, 16 eventos e 23 documentos sintéticos; jornada EN/PT-BR, modos guiado/livre e temas claro/escuro. Avaliação de computador a partir de 1280 × 720. A IA usada na construção e a arquitetura de agentes não são um serviço de IA ao vivo no produto.

O deploy usa exclusivamente `dist/`: HTML, JS/CSS, fontes locais, logos, retratos e `_headers`. Fontes, licenças e documentos do cenário são públicos por intenção. Código de desenvolvimento, ferramentas de agentes, relatórios, pacotes originais e expectativas do oráculo não são copiados como arquivos para a hospedagem. Dados sintéticos necessários ao replay continuam inspecionáveis nos chunks da aplicação.

## Organização preservada

| Conteúdo | Motivo de permanecer |
| --- | --- |
| Distribuições originais e espelhos em dados/design | Entradas do build, hashes e rastreabilidade; remoção quebra a verificação de insumos |
| Manifesto de anexos em orquestracao/proveniencia | Confere os quatro documentos aprovados sem depender do prompt histórico |
| Arquitetura agêntica, skills e homologações | Continuidade operacional e verificações offline |
| Contratos, decisões e execuções históricas | Provas de candidatos específicos; não certificam automaticamente o atual |
| Prompt da auditoria em orquestracao/auditorias | Referência histórica retirada da entrada principal, com conteúdo preservado |

O prompt de setup foi removido na LIMPEZA-02 após confirmar que os quatro anexos existentes preservam exatamente seus hashes originais. O conteúdo do prompt permanece recuperável no Git, sem cópia redundante na árvore ativa. Aliases de última execução saem do índice e permanecem locais, com cópias históricas estáveis. Dependências instaladas, caches e relatórios Playwright são ignorados. Capturas e binários locais necessários à continuidade não são removidos indiscriminadamente.

## Segurança verificada e seus limites

- O lockfile continua fixado; Wrangler foi atualizado pontualmente de 4.169.1 para 4.171.0 para corrigir a cadeia Miniflare/ws, conforme [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). A auditoria consulta o estado conhecido do registro na data da execução; não comprova ausência de falhas desconhecidas.
- Não há autenticação, backend, upload, pagamento, analytics ou chave de API no runtime. A projeção temporal é narrativa; não oculta os dados do navegador. Markdown é renderizado sem HTML bruto/MDX.
- O C1 preserva as 12 aceitações, oráculos, testes de teclado, redução de movimento, vazamento temporal e verificações axe. Automação não equivale a certificação integral de acessibilidade ou teste com usuários.
- Cabeçalhos configurados: CSP, bloqueio de enquadramento, nosniff, política de referência e bloqueio de câmera/microfone/geolocalização. CSP sem scripts inline ou unsafe-eval; atributos de estilo continuam permitidos para os primitivos.
- Arquivos de ambiente, autenticação e segredos não são abertos. Git e envio Vercel excluem também credentials/secrets/auth, arquivos de tokens/cookies, .aws e .ssh; isso não exclui os tokens públicos de marca. A conferência de assinaturas reconhecíveis em código/artefatos/histórico deve registrar apenas caminho/tipo de achado, nunca valores. Ausência de assinatura conhecida não constitui prova absoluta de ausência de segredo.

## Hospedagem vigente: Vercel

Lucas redirecionou esta preparação para Vercel e dispensou novas execuções de teste. Runners encerrados a pedido; o C1 anterior falhou por tempo e sua repetição foi interrompida, sem certificação de portão verde. O fechamento utiliza somente build e serviço HTTP da última versão.

Importar o repositório com raiz `.`; configuração em `vercel.json`: Vite, npm 11.19.0 + npm ci, npm run build, dist e cabeçalhos equivalentes aos existentes. Não requer variáveis de ambiente. `.vercelignore` exclui resíduos/execuções no envio por CLI; fontes, insumos e arquitetura necessários ao build permanecem disponíveis. A hospedagem pública serve apenas dist.

O capturador de integridade normaliza para zero apenas o tamanho de diretórios restritos, que varia entre Windows/Linux, sem abri-los ou alterar sua restrição. Isso permite usar a mesma baseline na Vercel.

## Antes de disponibilizar o link

1. Integrar a branch de manutenção e importar o commit final na Vercel, com Node 26.x e raiz `.`.
2. Manter as configurações de build do vercel.json e não cadastrar chaves de API no frontend.
3. Publicar pela Vercel e conferir a URL HTTPS real, acesso dos avaliadores e cabeçalhos definidos no vercel.json.
4. Registrar commit/versão publicada e preservar o candidato submetido.

Esta manutenção não executa push, tag, deploy nem envio à Norte Ventures. Não há alegação de CI remoto verde, conta configurada ou produção certificada sem evidência dessas etapas.
