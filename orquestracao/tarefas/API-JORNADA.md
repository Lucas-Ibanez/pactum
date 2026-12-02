# Contrato de UI v2 — jornada guiada (T-012 e2e, T-013 interface)

Decisão do Lucas em 01/12/2026 (JORNADA-01): a Visão geral em painel sai; o MVP vira uma jornada guiada, tela a tela, conduzida por uma analista da Pactum, só para computador. Este contrato **substitui** a composição do contrato v1 (API-INTERFACE-REPLAY) e do complemento v1.1 (API-CENA). Continuam valendo deles: formatos, rótulos de código, regras de dados e de vazamento, URL do replay e o desenho da cena. Aprovado pelo Lucas em 01/12/2026, inclusive as falas abaixo, com a analista Laura Narume.

Fontes: docs/roteiro-v2.md §4.1 (cenas S0–S6, pergunta, ação e evidência), §4.2 (controles), §7 (cronologia) e §14 (narração); docs/stack-v2.md §5.2, §6.3 e §8; design/branding (DESIGN, CONTENT, COMPONENTS, ACCESSIBILITY, MOTION); [API do replay v1](API-REPLAY.md).

## Princípios

- **Uma tela por passo, sem rolagem do documento** em 1280 × 720, 1440 × 900 e 1920 × 1080. Se uma coluna precisar de mais espaço, a rolagem fica contida nela, numa região rotulada.
- **Uma pergunta, uma fala, uma ação principal por tela** (roteiro §4.1). O avaliador não precisa descobrir onde está o valor: a analista diz.
- **A analista narra, não conversa.** Falas fixas, deste contrato; não há campo de texto, chatbot nem geração de resposta.
- **Nada do futuro.** Cada fala só afirma o que já é conhecido no evento em que aparece. Números das falas coincidem com a projeção daquele evento.
- **Honestidade comercial.** A jornada mostra com força por que a Pactum importa, sem afirmar economia, adoção ou garantia que o caso não sustenta (roteiro §14 e S6).

## Etapas

| Etapa | Título da tela (h1) | Eventos | Assuntos em destaque | Destaque no palco |
| --- | --- | --- | --- | --- |
| 1 Início | Um acordo que precisa ser acompanhado | nenhum | as duas obrigações | campus inteiro |
| 2 Evidência incompleta | Fechamento incompleto | E00 | Água da rede e Aporte comunitário | UM-01 |
| 3 Registro recebido | A regra muda o teste | E01–E04 | Água da rede e Aporte comunitário | UM-01 |
| 4 Revisão | Contestar é parte do processo | E05–E07 | Água da rede | UM-01 |
| 5 Garantia | Benefício e garantia | E08–E13B | Aporte comunitário e Garantia | Acordo |
| 6 Continuidade | Mudança de proprietário | E14 | Continuidade e Garantia | campus inteiro |
| 7 Conclusão | O que a Pactum entrega | nenhum | resumo dos quatro assuntos | campus inteiro |

As etapas 2 a 6 são os cinco capítulos (`capitulos` da API do replay). As etapas 1 e 7 não têm evento.

## Estrutura de cada tela

| Elemento | Contrato |
| --- | --- |
| Cabeçalho | Logo `img` "Pactum", "Cenário fictício · 2035" e, nas etapas 2 a 6, "Posição: <instante> (Nova York)". Sem navegação por seções |
| Progresso | `nav` com nome "Etapas da jornada", sete itens com os nomes da coluna Etapa (sem o número), o atual com `aria-current="step"`. Etapas já visitadas são botões que levam ao início da etapa; as futuras não são clicáveis |
| Título | Uma `h1` com o título da etapa |
| Palco | Região "Mapa esquemático do campus" com o SVG da cena (opção A, mesmas regras de API-CENA) e a legenda "Representação esquemática". O destaque da etapa recebe um contorno visível e um rótulo HTML ("UM-01" ou "Acordo"); os pinos não são interativos nesta versão |
| Guia | `section` com nome "Analista da Pactum": retrato com `role="img"` e nome acessível "Retrato ilustrado de <nome>, analista da Pactum (personagem fictícia)", o nome e o cargo visíveis e a fala do passo atual num parágrafo |
| Acontecimento | Nas etapas 2 a 6: instante, ator e descrição do evento atual (mesmos textos do contrato v1) e "Evento <n> de 16" |
| Assuntos | Os cartões da coluna "Assuntos em destaque", com os mesmos nomes, textos e atributos do contrato v1 (inclusive grupos "Período normal" e "Janela de alerta" e a barra "Recebimento confirmado") |
| Controles | Etapa 1: "Começar caso" (primário) e "Ler o acordo" (secundário, abre o diálogo do D01). Etapas 2 a 6: "Avançar história" (primário), "Voltar" e "Reiniciar caso". Em E14, "Avançar história" leva à etapa 7. Etapa 7: "Reiniciar caso" (primário) |
| Região viva | `role="status"`, `aria-live="polite"`: depois de cada passo (não no carregamento), anuncia "<título da etapa>. <fala>" |

## Falas da analista

Nome: **Laura Narume**, analista da Pactum (personagem fictícia; o Lucas enviará o retrato em SVG).

| Passo | Fala |
| --- | --- |
| Início | Olá, eu sou Laura Narume, analista da Pactum. Estamos em 2035, num cenário fictício. O Campus Horizonte, na Pensilvânia, assumiu dois compromissos com a comunidade: respeitar um limite de uso de água da rede e pagar um aporte de US$ 500 mil a um fundo local. A Pactum acompanha esse acordo para o proprietário e torna o cumprimento examinável por quem tem direito de cobrar. Vou mostrar, passo a passo, o fechamento de novembro. |
| E00 | É 3 de dezembro, e estamos fechando novembro. Falta uma leitura de água: temos 29 de 30 dias e 12.420 m³ observados, então o total do mês ainda é desconhecido. O fundo recebeu US$ 350 mil dos US$ 500 mil devidos. Antes de concluir qualquer coisa, eu mostro o que ainda não dá para afirmar. |
| E01 | Chegou a leitura que faltava, do dia 15. Agora o mês está completo: 13.000 m³. Olhando só o total, parece dentro do esperado. Mas o acordo tem uma regra própria para os dias de alerta. |
| E02 | Separo a janela de alerta, de 11 a 20 de novembro. Nesses dez dias, foram 4.000 m³ diante de um orçamento de 3.500. A média do mês escondia esse excesso. |
| E03 | Comunico o achado às partes. Comunicar não é punir: o operador tem prazo para contestar, e eu deixo claro quem pode agir agora. |
| E04 | No outro compromisso, a Fundação notifica o saldo de US$ 150 mil. O prazo de cura vai até 10 de dezembro, às 17h. Um compromisso não suspende o outro. |
| E05 | O operador contestou a janela da leitura. A contestação entra no processo, mas a leitura continua registrada: nada é apagado para resolver uma divergência. |
| E06 | Um especialista examinou a evidência e manteve o achado. A revisão fica identificada, com autor e data. |
| E07 | O fiscal pede um plano de correção, com prazo até 12 de dezembro, às 17h. O caminho é corrigir, não aplicar uma sanção automática. |
| E08 | A cura venceu sem o pagamento do saldo. O banco confirma que a garantia cobre US$ 500 mil. Só agora a Fundação pode pedir o acionamento. |
| E09 | A Fundação autoriza o pedido de US$ 150 mil à garantia. Pedir não é receber: o fundo continua com US$ 350 mil. |
| E10 | O banco aceitou os documentos do pedido. Aceite ainda não é dinheiro na conta: o recebido continua em US$ 350 mil. |
| E11 | Voltando à água: o proprietário apresentou o plano no prazo. Apresentar um plano não prova que ele funciona. |
| E12 | O fiscal registra que o plano chegou a tempo. O achado continua acima da regra; agora acompanhamos a implementação. |
| E13 | O banco honrou US$ 150 mil e a garantia baixou para US$ 350 mil, com recomposição devida até 21 de dezembro. O valor está em conciliação: até a Fundação confirmar o crédito, eu não conto como recebido. |
| E13B | A Fundação confirmou o crédito da mesma operação. O fundo chega a US$ 500 mil, sem contar o dinheiro duas vezes. |
| E14 | O proprietário anunciou a venda do campus. A venda não transfere as obrigações sozinha: as condições de transição não foram atestadas, a recomposição da garantia segue no prazo e a dívida continua com a Campus Horizonte LLC. |
| Conclusão | Ao fim, não há um selo de "tudo certo". Há um achado de água em acompanhamento, um aporte recebido sem contar duas vezes e uma venda com pendências identificadas. É isso que a Pactum entrega: clareza para acompanhar e evidência para agir. O proprietário contrata esse serviço se ele custar menos ou entregar a qualidade necessária frente à alternativa; economia real e aceitação pelas partes ainda precisam ser validadas. |

## Navegação, URL e teclado

- O estado do caso continua vindo de `reduzirNavegacao` e `projecaoDoCursor`. A etapa vem do capítulo do evento (`capituloDe`), mais duas telas sem evento.
- URL: etapa 1 é `?v=2.0&tela=inicio`; etapa 7 é `?v=2.0&tela=conclusao`; as demais usam `escreverUrl` do replay. Sem parâmetros, abre a etapa 1. `tela` desconhecida mostra o aviso de evento desconhecido e abre a etapa 1. Os avisos de versão e de evento do contrato v1 continuam; com aviso, abre a etapa 1.
- Avançar e voltar fazem `pushState`; `popstate` relê a URL.
- Teclado: ArrowRight faz a ação primária da tela (exceto na etapa 7), ArrowLeft volta um passo, Home volta à etapa 1; mesmas exclusões do contrato v1 (modificadores, campos editáveis, diálogo aberto).

## Visual e acessibilidade

- Só computador: larguras de 1280, 1440 e 1920 px. O layout de celular deixa de ser requisito (decisão do Lucas).
- Duas colunas: palco à esquerda (cerca de 55%) e, à direita, guia, acontecimento e assuntos; controles e progresso sempre visíveis.
- A ordem do DOM acompanha a ordem visual: cabeçalho → progresso → título → palco → guia → acontecimento → assuntos → controles.
- Foco visível, alvos de 44 px, axe sem violação séria ou crítica em cada etapa, `prefers-reduced-motion` respeitado. A troca de passo pode ter transição de até 220 ms; os valores trocam direto, sem contador.
- O retrato é ilustração; nada de foto, vídeo ou voz obrigatória.

## O que sai e o que fica para depois

- Sai: a Visão geral em painel, a navegação Visão geral / Acordo / Evidências / Histórico / Custos, a lista "Pontos do campus" e os botões de destacar cartão.
- Depois: visor das evidências de cada passo (além do D01), economia da etapa 7 com números (exige módulo de domínio) e a troca do retrato provisório pelas ilustrações do Lucas, que estão em `design/personagens/analista/` com o guia de uso e a pose de cada passo em [README.md](../../design/personagens/analista/README.md) (ASSET-01).

## Esclarecimentos v2.1 (01/12/2026, antes da interface)

Fecham pontos que a v2 deixava abertos, conforme a revisão dos e2e (T-012-R-5d3432e9). Não mudam nenhuma regra acima.

- **Etapa 1 (Início):** os assuntos em destaque são as duas obrigações, como `section` com os nomes "Água da rede" e "Aporte comunitário", cada uma só com a descrição do compromisso (o que é acompanhado e por quem), **sem nenhum valor, status ou data de E00 em diante**.
- **Etapa 7 (Conclusão):** o resumo são os quatro cartões do contrato v1 ("Água da rede", "Aporte comunitário", "Garantia" e "Continuidade") com o estado projetado de E14 e os mesmos textos e rótulos do contrato v1, inclusive "No prazo" com essa grafia.
- **SVGs do palco:** todo SVG dentro da região do palco, inclusive ícones, é decorativo e leva `aria-hidden="true"` e `focusable="false"`.
- **Avisos de URL:** os textos do contrato v1 podem ganhar um complemento adequado à jornada, mas cada aviso começa exatamente pela primeira frase do contrato v1.

## Complemento v2.2 — retrato da analista e acabamento (T-014 e2e, T-015 interface)

Decisão do orquestrador em 01/12/2026, aprovada pelo Lucas. Substitui o retrato provisório pelas ilustrações da ASSET-01 e fecha os achados menores do julgamento T-013-J. A fonte é `design/personagens/analista/README.md`; o que os papéis precisam dele está reproduzido aqui, porque eles não leem `design/personagens/`.

### Retrato

- Elemento `img` dentro da seção "Analista da Pactum", com `alt` igual ao nome acessível do contrato: "Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)", o mesmo em todas as poses. Sem `role` redundante, sem `title`.
- Atributo `data-pose` com o nome da pose do passo atual (tabela abaixo).
- Arquivos WebP importados pelo Vite direto de `design/personagens/analista/` (caminho relativo a partir de `src/ui/`: `../../design/personagens/analista/analista_<pose>_<512|1024>.webp`), com `srcset` contendo as versões `512w` e `1024w` e `sizes` coerente com o espaço do retrato. Não copiar arquivos para `src/` ou `public/`.
- `width` e `height` explícitos e `aspect-ratio: 1`, para não haver salto de layout; nenhum texto, número ou balão sobre a imagem.
- A troca de pose acompanha a troca de passo, sem animação contínua; com `prefers-reduced-motion`, troca direta.
- Nada de pose de passo posterior: só a imagem do passo atual é renderizada.

| Passo | `data-pose` |
| --- | --- |
| Início | `boas_vindas` |
| E00 | `sem_dados` |
| E01 | `analisando` |
| E02 | `atencao` |
| E03 | `apresentando` |
| E04 | `atencao` |
| E05 | `pensativa` |
| E06 | `analisando` |
| E07 | `apresentando` |
| E08 | `atencao` |
| E09 | `pensativa` |
| E10 | `atencao` |
| E11 | `pensativa` |
| E12 | `analisando` |
| E13 | `atencao` |
| E13B | `confirmacao` |
| E14 | `atencao` |
| Conclusão | `apresentando` |

### Acabamento

- **Diálogo do D01:** qualquer saída da etapa 1 (botão, teclado ou histórico do navegador) fecha o diálogo; ao voltar à etapa 1, ele só abre com um novo clique em "Ler o acordo".
- **Parâmetro `foco` na jornada:** o `foco` do contrato v1 não tem efeito na jornada e é ignorado, sem aviso. Sem `evento` nem `tela`, abre a etapa 1; com `evento` válido, abre o passo do evento. O aviso `foco_desconhecido` deixa de existir na jornada.
- **Palco:** o rótulo de destaque ("UM-01" ou "Acordo") só aparece nas etapas 2 a 5; nas etapas 1, 6 e 7 não há rótulo de destaque.
- **Composição e alvos:** o cabeçalho termina antes do início do progresso; os controles da etapa têm alvo de pelo menos 44 × 44 px.

## Complemento v2.3 — etapa "A conta para o proprietário" (ECONOMIA-02)

A jornada passa a ter oito etapas: a etapa 7 é "A conta" (h1 "A conta para o proprietário", `?v=2.0&tela=conta`) e a Conclusão passa a ser a etapa 8. Progresso, controles, URL, teclado, região viva, evidências, pose e conteúdo dessa etapa estão na [Parte B da API-ECONOMIA](API-ECONOMIA.md), que prevalece sobre as menções a "sete etapas", "etapa 7 (Conclusão)" e "Em E14, 'Avançar história' leva à etapa 7" deste contrato. Todo o resto continua valendo.

## Complemento v2.4 — ficha técnica no cartão de água (ACEITACAO-01)

Decisão do Lucas em 02/12/2026 (ACEITACAO-01, D1, opção A), para o critério 4 do roteiro §20.1: um cálculo possível não pode aparecer como revisão humana concluída antes da ficha D19.

- No cartão "Água da rede", logo depois de "Procedimento: <rótulo>", aparece **"Ficha técnica: ainda não emitida"** quando `routine_finding_issued` é falso e **"Ficha técnica: emitida"** quando é verdadeiro. O valor vem só da projeção do passo.
- A linha não cita a D19 nem outro documento, para não revelar evidência futura.
- Aparece onde o cartão de água já aparece: etapas 2 a 4 (E00 a E07) e o resumo da Conclusão. As etapas 5 e 6 não mostram o cartão de água e não mudam. Nunca na etapa 1 (Início).
- Esperado pelas expectativas: "ainda não emitida" em E00 e E01; "emitida" de E02 a E07 e na Conclusão (estado de E14).
- As falas aprovadas não mudam. Mesmo padrão visual das linhas vizinhas do cartão, sem rolagem do documento nos três tamanhos.

## Complemento v2.5 — ficha técnica visível sem rolar (FICHA-01)

Pedido do Lucas no R3 da ACEITACAO-01, em 02/12/2026: com o v2.4, a linha da ficha técnica fica abaixo da área visível da região "Assuntos em destaque" em 1280 × 720 e cortada na borda inferior em 1440 × 900. Este complemento substitui só a **posição** definida no v2.4. Os dois textos, a origem em `routine_finding_issued`, as etapas em que a linha aparece e a regra de não citar a D19 continuam iguais.

- A linha "Ficha técnica: ainda não emitida" / "Ficha técnica: emitida" passa para o **cabeçalho do cartão "Água da rede"**, logo depois do título h2 na ordem do DOM, e sai do resumo do cartão. Ela aparece uma única vez no cartão. O título continua sendo o nome acessível da região.
- Visual: mesmo tamanho e cor de texto das linhas de dado do cartão, sem selo, ícone ou cor nova, com os tokens do kit. Fica na mesma linha do título, à direita, quando couber; quando não couber, quebra para baixo do título, como o cabeçalho do cartão "Aporte comunitário" já faz com o selo.
- Em 1280 × 720, 1440 × 900 e 1920 × 1080, em cada passo de E00 a E07 alcançado pela navegação da jornada e no resumo da Conclusão, a linha fica **inteira** dentro da área visível da região rolável que a contém e dentro da janela, sem rolar a região nem o documento.
- Nada mais muda: blocos, resumo (que termina em "Procedimento"), outros cartões, falas, evidências, ordem do DOM e as regras de rolagem e foco do ACABAMENTO-01.
