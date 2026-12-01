---
name: seguranca-e-deploy
description: Preparar CI e publicação estática da Pactum com dependências congeladas e segredos fora do frontend.
---
Leia docs/stack-v2.md §10–11 e §14 e docs/operacao.md. VITE_ é público; não leia arquivos .env/.dev.vars ou valores de credenciais para uma varredura.
Workers static assets publica dist/; _headers é o mecanismo dos cabeçalhos estáticos. CSP sem unsafe-eval. Vite preview não comprova os cabeçalhos de produção.
Sem deploy, push, tag ou novos pacotes por iniciativa do agente. Publicação fica desligada até habilitação explícita por Lucas, main e CI verde. Plano/candidato R3 exige revisão, juiz e aprovação do diff.
Mantenha o portão local igual ao CI, lockfile exato, orçamento do JS inicial transitivo e evidências reais. Não remova guardas nem permissões para contornar falha.
