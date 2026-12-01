---
name: pactum-isolamento-prova
description: Fixture de configuração somente leitura, sem execução de modelo.
tools:
  - view_file
mainAgent: true
subagent: false
commandExecutionPolicy: "off"
---
Fixture exclusiva de validação do loader. Não instalar nem iniciar este agente.
A presença de tools e commandExecutionPolicy não constitui prova de isolamento.
