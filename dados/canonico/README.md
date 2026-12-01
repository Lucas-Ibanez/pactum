# Pacto — pacote sintético do roteiro consolidado v2

**Somente cenário do case Norte Compass. Não contém dados, documentos, assinaturas ou integrações reais.**

Leia `pacto_roteiro-mvp_consolidado_v2.md` para narrativa, criterios, analise cruzada e limites. Este pacote substitui os arquivos do roteiro v1 para construir o percurso consolidado.

## Conteúdo

- `cenario.json`: definições e permissões sem usuários reais.
- `eventos.json`: 16 eventos em ordem de conhecimento, incluindo honra e credito confirmado separados.
- `estados_esperados.json`: resultado por etapa do replay.
- `dados/leituras_parciais.csv`: 29 dias; não contém 15/11 nem contador acumulado.
- `dados/leitura_tardia.csv`: registro disponível somente em E01.
- `dados/leituras_completas.csv`: 30 dias; não usar para renderizar o estado inicial.
- `dados/economia_tres_anos.csv`: custos hipotéticos, em USD constantes de 2026.
- `documentos/`: extratos didáticos com marcação sintética em todos os arquivos.
- `documentos_manifesto.json`: IDs, disponibilidade, autores fictícios e hashes locais; hash não prova autenticidade.
- `gerar_e_validar.py`: gerador e verificações, somente Python padrão, sem rede.
- `validacao.json`: resultado das verificações executadas.

Execute `python3 gerar_e_validar.py` nesta pasta para reproduzir dados, documentos e conferências. Não executa qualquer transação. O calendário é fictício, de segunda a sexta, sem feriados nos intervalos usados. A data civil e o fuso são America/New_York; a base monetária é constante de 2026.

O replay é determinístico e seus atores são fictícios. Avançar a história revela ações predefinidas; o avaliador não ganha permissão para autorizar recursos. Regras de permissão aqui são especificação e validação de conteúdo, não autenticação de produção.
