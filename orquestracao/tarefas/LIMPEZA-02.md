# LIMPEZA-02 — fontes de build independentes do prompt histórico

Autorização: Lucas, nesta sessão, pediu corrigir as pendências de organização e segurança, remover arquivos desnecessários e manter a arquitetura agêntica. Continua vigente a dispensa de execução de testes. Commits locais autorizados pelo pedido de entrega; sem push, merge ou publicação.

Objetivo: excluir o prompt de setup da árvore ativa sem perder os quatro anexos aprovados nem enfraquecer a integridade; alinhar exclusões Git/Vercel de credenciais e atualizar a documentação atual.

Escopo exato: remover PACTUM_PROMPT_SETUP_INICIAL_CODEX.md e ferramentas/extrair_anexos.mjs; criar ferramentas/conferir_anexos.mjs e orquestracao/proveniencia/anexos.json; atualizar import/chamada em ferramentas/insumos.mjs, fixture de cópia em testes/pacote.test.ts, .gitignore, .vercelignore, .gitattributes, README.md, docs/operacao.md, docs/entrega.md e orquestracao/refino-frontend/LEIA-ME.md. Registros: este contrato, orquestracao/decisoes.md, processo/registro-ia.md, orquestracao/execucoes/LIMPEZA-02/ e baseline pelo regravador com allowlist exata.

Preservar bytes dos quatro anexos, metadados de insumos, distribuições originais, domínio, replay, gerados, apresentação, dependências, políticas/perfis/skills e evidências históricas. A proteção do nome antigo na política pode permanecer como reserva histórica; não há dependência de build nesse nome depois desta manutenção.

Conferência final: somente npm run build (sem suítes), verificações Git/nomes ignorados e HTTP do build atual em 5174. Atualizar apenas a fixture que copiava o prompt, mantendo todas as asserções e sem executar o teste. Não reconstruir documento ausente nem gerar expectativa do domínio. Falhas/inconclusões anteriores de C1 não são reclassificadas como verde.

Pronto: build código 0; prompt ausente; quatro hashes e insumos preservados; padrões de credenciais ignorados sem afetar tokens de marca; versão local atual; commit e árvore Git limpa. Graphify será tentado conforme a regra, sem contornar bloqueio Windows.

Fechamento: implementação e conferência estática concluídas; build final código 0 e HTTP 200 registrados em orquestracao/execucoes/LIMPEZA-02/. Nenhuma suíte executada. Graphify bloqueado pelo Windows. Commit local autorizado; árvore limpa será conferida após gravá-lo.
