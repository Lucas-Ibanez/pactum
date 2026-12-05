# RF-02 — fechamento do palco e da guia Laura

04/12/2026 · Origem Codex · branch `refino/RF-02-palco-campus` · candidato sem commit.

Estado: **concluído, aguardando R3 do Lucas**. C1 final `BOOT-completo-7de57689-7bf9-412e-b0c9-0cab42f14820`, código 0: 79/79 Vitest, 156/156 e2e e 52/52 guardas. Quatorze etapas verdes; duração total 464.445 ms, e2e em 7,0 min. Os 14 hashes do snapshot foram conferidos após o portão, sem divergências.

## Resultado integrado

O fechamento preserva o RF-01, a implementação inicial dos subagentes Codex e a continuação do Claude encontrada no workspace, conforme pedido atual do Lucas. A base Git continua `6958af5`; os arquivos sem commit são identificados por SHA-256 em [candidato-RF-02.json](candidato-RF-02.json).

- **Ações à direita:** Ler o acordo, Reiniciar, Voltar e Avançar ocupam somente a coluna direita. O palco esquerdo atravessa também a altura da faixa de ações.
- **Um palco ilustrado:** bairro com árvores e casas, três volumes do campus, equipamentos mecânicos no telhado, estacionamento, cercas, vias e elementos esquemáticos que contextualizam água pública, banco e fundação. Nenhuma medida, valor, documento ou regra nova é produzida por esses elementos.
- **Câmera por passo:** aproximação e reposicionamento seguem o instante da história; as ancoragens dos pontos HTML e do desenho compartilham coordenadas. Câmera em cover no viewBox 800×640 aproveita a altura do cartão.
- **Laura sobreposta:** retrato de 40 px, fala integral em cartão de até 400 px, fundo sutil e posição adaptável entre os quatro cantos para liberar o foco da cena. Não foram editadas falas, poses, arquivos das imagens ou nomes acessíveis.
- **Ligação com a leitura:** UM-01 e Acordo conduzem o foco ao assunto disponível no painel, sem alterar evento ou URL. Ponteiro e foco nos cartões da direita realçam os objetos relacionados no campus. O foco de teclado tem prioridade e permanece quando o ponteiro sai; os realces não atravessam a mudança de passo.
- **Movimento delimitado:** câmera de 900 ms e efeitos finitos de cena, preservados da continuação autorizada; sem loop, números interpolados ou bloqueio de ações até a animação acabar. Redução de movimento desliga as transições/animações, mantendo enquadramento e conteúdo.
- **Marcos financeiros separados:** a ênfase de E13 fica no banco e o painel mantém o crédito em conciliação. A confirmação na fundação só é destacada em E13B. A integração final retirou a animação que podia sugerir crédito antes da confirmação.

## Escopo e proveniência

O snapshot final contém 14 arquivos de produto, incluindo as mudanças herdadas do RF-01. Delta desta continuação de RF-02: cena (`CampusIsometrico.tsx`, `Palco.tsx`, `primitivas.ts`, novos `mundo.ts` e `roteiroVisual.ts`), composição (`Jornada.tsx`, `app.css`, `GuiaAnalista.tsx`, `ControlesHistoria.tsx`, `CartoesAssunto.tsx`) e e2e (`jornada.spec.ts`). `ContaProprietario.tsx`, `EvidenciasPasso.tsx` e `evidencias.spec.ts` são mudanças herdadas de RF-01.

Sem diff em domínio, replay, gerados, hooks sensíveis, textos canônicos, tokens, dados, design, docs de referência, public, testes do oráculo, ferramentas, manifests, dependências ou configurações. `aceitacao.spec.ts`, `bootstrap.spec.ts` e `economia.spec.ts` permanecem intactos.

As atribuições do lote foram atualizadas para explicitar `mundo.ts`, as quatro posições da guia e a duração local de movimento incorporadas da sessão Claude, sem alterar as instruções protegidas do repositório. Sua participação é descrita a partir da decisão e dos arquivos encontrados; não se inventa um identificador observado do modelo ou consumo de tokens daquela sessão.

## Verificações e execuções reais

| Execução | Resultado / limite |
|---|---|
| Codex inicial: rápido `891db7d3-c9c2-4d46-98d7-23f8d316280c` | Código 0; 79 Vitest |
| Codex inicial: build `60863a01-070f-49c1-b5e9-58a5cb695683` e build corretivo `8b27c59a-c0c8-4898-a806-a98338d6dc7c` | Código 0; versões anteriores à continuação Claude |
| Codex inicial: quatro e2e RF-02 em 1280 | Passaram em 25,3 s; não são evidência do candidato final |
| Continuação: C1 `2047bd29-6650-4fec-81e3-24df3dfd7998` | Falhou na varredura de cor literal; a continuação a corrigiu sem mudar a guarda |
| Continuação: C1 `796ae818-a2fe-4d25-9507-9146be52dea5` / `ec3cd11d-bca7-46e1-8368-232ba3aec7fd` | Interrompidos no passo e2e; o último atingiu 600 s. Nenhum contado como verde |
| Retomada atual: movimento reduzido de bootstrap e Aceitação 12 em 1440, sem editar testes | Ambos passaram, 14,9 s, em execução isolada. Não comprova a causa do timeout anterior |
| Build final `a17a7fbf-5e32-4d16-b0f8-707f4b257081` | Código 0; JS inicial 123.108 bytes gzip |
| C1 final `7de57689-7bf9-412e-b0c9-0cab42f14820` | Código 0; 79/79 Vitest, 156/156 e2e, 52/52 guardas; 14 etapas verdes, hashes íntegros |

Na retomada final não houve aumento de timeout/retry, teste removido, skip, dependência nova, instalação, alteração de ferramenta ou mudança do oráculo. As capturas foram concluídas e seus navegadores encerrados antes do C1, evitando carga paralela deliberada durante a execução. Isso não constitui diagnóstico definitivo das falhas de tempo históricas.

### Cobertura de testes adaptada

- Expectativas de faixa separada de Laura e palco sem botões foram substituídas por provas do cartão único, guia integral contida, título/legenda livres e pontos de pelo menos 44 px clicáveis sem sobreposição.
- O percurso mantém falas/poses exatas nos 19 passos e as oito etapas, URL/histórico, ausência de rolagem do documento e Ficha técnica sem recorte na primeira vista.
- Exploração com clique, Enter e Espaço confere foco no assunto equivalente e preservação de evento, dados, fala e URL.
- A câmera tem prova independente por capítulos e comparação do enquadramento final com/sem redução de movimento. Não se importa o mapa implementado para calcular a expectativa.
- Novo teste de leitura bidirecional confere o realce visual calculado pelo navegador, prioridade do foco, limpeza, restauração do ponteiro e ausência de realce da visita anterior.
- E13 e E13B conferem a ênfase nos objetos banco/fundação respectivamente, sem importar suas coordenadas, junto dos estados canônicos do cartão financeiro.

## Revisão visual

- Antes de RF-02: `.cache/capturas/RF-02-antes/`, 114 estados/228 PNG da versão RF-01.
- Cena inicial Codex e HVAC corrigido: conjuntos históricos em `RF-02-depois/` e `RF-02-correcao1/`; não apresentados como resultado da cena ampliada pelo Claude.
- Cena integrada: `.cache/capturas/RF-02-final/`, 114 estados (19 passos × 3 resoluções × 2 modos), 228 PNG. O capturador temporário no cache espera o término real das animações; a espera de 450 ms do capturador original seria insuficiente para a câmera incorporada da continuação.
- Revisão visual por amostragem nas três resoluções e dois modos: nenhum alto ou médio identificado. Uma heurística geométrica sinalizou quatro vezes E13B por cruzar o contêiner amplo do cabeçalho; as caixas reais mostram o pino no espaço livre entre título e legenda, com centro clicável e alvo integral.
- Integração final de foco e efeito E13: seis capturas complementares (três resoluções × dois modos) em `.cache/capturas/RF-02-final-integracao/`, feitas no build final. Não houve recaptura completa dos 228 PNG após essa alteração localizada; o restante conserva a mesma geometria/arte.
- Corpo de 13 px da fala longa da conta permanece integral, mas é o principal ponto para avaliação humana de legibilidade, em troca do cartão compacto solicitado. Não houve teste de compreensão com pessoas ou certificação WCAG integral.
- DEV `http://127.0.0.1:5174/` confirmado em navegador: HTTP 200 e clique em UM-01 focando Água da rede sem alterar URL. Evidências em `RF-02-final-dev/` e `RF-02-final-integracao/5174-E00-interacao.png`.

## Equipe e limites

Implementação inicial: dois papéis `construtor_ui`, `guardiao_e2e` e `revisor_visual`; modelos configurados respectivamente `gpt-6.1-sol` medium e `gpt-6.1-terra` high. Houve interrupções reais de limite de uso na fase anterior; não foram consideradas revisões executadas nem substituídas por provedores alternativos. Continuação Claude solicitada pelo Lucas conforme decisão registrada. Retomada final: sessão principal Codex integra; `guardiao_e2e` revisa/adiciona testes, `revisor_visual` captura/inspeciona e `guardiao_qa` audita e executa o portão. Modelos registrados como configurados, sem comprovante `/status` do modelo servido.

O JSON do setup ainda usa o metadado histórico `produto: nao_implementado`. Não se altera esse artefato para reescrever o P0 aprovado informado pelo Lucas. O pipeline grava seus próprios logs/JSON; não houve escrita manual neles.

## Entrega

Aplicação local na porta 5174, confirmada com HTTP 200 após o C1 e com interação validada em navegador. Sem commit, merge, tag, push ou deploy. Candidato pronto para R3 do Lucas; a aprovação de implementação e a retomada não foram registradas como aprovação final. Não houve mudança de fontes ou e2e após o C1: só documentação de fechamento e registro do resultado.
