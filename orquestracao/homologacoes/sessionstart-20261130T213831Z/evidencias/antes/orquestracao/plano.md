# Plano — bootstrap e sequência futura

Bootstrap BOOT-setup: estrutura, fontes/espelhos, importação tipada, marca, shell mínimo, 11 perfis, 11 skills próprias, preparação das sete externas, guardas offline, testes e CI preparados. Resultados finais em relatorios/BOOT-setup.md. Não há aprovação independente nem aceitação do MVP.

Referência da arquitetura v3: até 90 min para a Fase 0; tempo desta execução registrado no relatório, sem reduzir guardas/provedores para caber no teto. Aprovação do plano diário pelo Lucas: pendente. Teto por fornecedor/janela: ainda não definido; sem autorização para uso adicional/API.

Próximos passos, sem executá-los nesta sessão:

1. Resolver Node 26, agy, sandbox/runner e smoke dos hooks/modelos; revisar skills externas fixadas.
2. T-001: conferir e ampliar somente os contratos/tipos de domínio contra os dados reais, após plano aprovado; contrato inicial em tarefas/T-001.md. Não implementar motor nessa tarefa.
3. Oráculo independente recebe somente tipos, expectativas e docs; registra testes novos em vermelho contra o candidato exato, com referência às aceitações reais do roteiro §20.1.
4. Implementação dos módulos → portão verde → revisão → julgamento de terceiro provedor → aprovação R3 do diff → integração pelo Lucas.
5. Replay/interface/usabilidade e depois P1/P2 seguem stack §16, sem assumir a agenda do Lucas. E00/E06/E14 do produto e as 12 aceitações ainda não existem como testes de motor/fluxo completo.

Sem paralelismo de produto neste bootstrap. Eventual paralelismo futuro requer escopos disjuntos e isolamento preventivo comprovado; integração serial verifica baseline.
