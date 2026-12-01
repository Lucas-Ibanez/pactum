---
name: registro-ia
description: Registrar trabalho real de IA e verificações da Pactum sem duplicar chamadas nativas e externas.
---
Leia docs/arquitetura-agentica-v3.md seção Estado compartilhado, registro e custos; docs/stack-v2.md §9.6; docs/roteiro-v2.md §20.3.
Atualize processo/registro-ia.md com tarefa, executor, modelo observado quando disponível, problema, decisão e evidência. Log JSONL usa origem setup/native/adapter e ID único.
Não atribua revisão a modelo não chamado, aprovação ao Lucas sem referência ou consumo financeiro a simples contagem de tokens. Não registre credenciais, env completo ou transcrições de autenticação.
Registre bloqueios separadamente de verificações verdes. Ao atingir 80% do teto definido por fornecedor, pare chamadas dependentes sem autorizar cobrança adicional.
