# LIMPEZA-02 — fechamento

Pedido: Lucas solicitou corrigir as pendências de limpeza e segurança, remover arquivos desnecessários e manter a organização e a arquitetura agêntica. Permanece a dispensa expressa de execução de testes.

## Mudanças

- Removidos da árvore ativa o prompt de setup de 291.028 bytes e seu extrator. O conteúdo histórico permanece no Git, no commit d3f338e e anteriores; nenhuma cópia redundante foi criada.
- Os quatro anexos aprovados já existentes em docs passam a ser conferidos por ferramentas/conferir_anexos.mjs contra orquestracao/proveniencia/anexos.json. Preservados bytes, hashes, ordem e metadados de insumos. Documento ausente/divergente continua interrompendo o build, sem reconstrução ou atualização automática de hash.
- Ajustada somente a entrada copiada pela fixture em testes/pacote.test.ts. Todas as asserções permanecem; o teste não foi executado.
- Removida a regra obsoleta do prompt em .gitattributes e atualizada a documentação operacional. Relatórios antigos e a proteção reservada do nome antigo na política continuam históricos, sem dependência do build.
- .gitignore e .vercelignore passam a excluir credentials, secrets/auth JSON, arquivos de tokens/cookies e diretórios .aws/.ssh, além das exclusões anteriores. Tokens públicos de marca continuam versionados.

## Conferências reais

- Build final código 0: BOOT-build-2e3cd6b9-9565-46f9-949e-66283603b7d5.
- A primeira tentativa falhou ao validar o ID legítimo guia-branding-v1.1 por causa do ponto. A expressão de validação foi corrigida para aceitar os IDs históricos; os hashes não foram alterados. Evidência vermelha preservada: BOOT-build-862e5d26-5ee9-45d6-8ac0-8a2fe40c8ca2.
- HTTP 200 no HTML e no JavaScript em http://127.0.0.1:5174/. Hash do JavaScript servido igual ao dist, conforme versao-local.json. Aplicação, domínio, replay, dados, design, gerados e dependências não sofreram alterações.
- git check-ignore confirmou as exclusões de credenciais e que tokens de marca/CSS gerado não foram ocultados. Conferência estática de nomes no índice sem arquivos sensíveis identificados; não lê valores de credenciais nem garante detecção universal de segredos.
- conferencia.json registra os hashes do candidato e a igualdade dos anexos/insumos com HEAD. revisao-baseline.json registra somente os caminhos protegidos autorizados, com hashes anteriores/posteriores.
- Nenhuma suíte, Playwright, Vitest ou portão completo foi executado nesta tarefa. Não se declara C1 verde, publicação remota ou segurança absoluta.

Graphify query e update foram tentados e bloqueados pelo Controle de Aplicativo do Windows, sem contorno. Revisor de tarefa anterior não estava ativo na retomada; esta conferência foi realizada pela sessão principal, sem atribuir revisão independente não recebida.

Distribuições originais, anexos de referência, arquitetura agêntica, contratos e evidências citadas permanecem necessários à integridade e rastreabilidade. Caches e resultados locais são ignorados; não houve tentativa de excluir resíduos cuja remoção foi rejeitada anteriormente. Publicação Vercel, push e merge não executados.
