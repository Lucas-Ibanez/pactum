# Contrato de UI v1.1 — cena isométrica do campus (T-010 interface, T-011 e2e)

Complemento ao [contrato de UI do replay v1](API-INTERFACE-REPLAY.md), que continua valendo integralmente, salvo a composição da Visão geral descrita aqui. Decisão do orquestrador em 01/12/2026, com a escolha do Lucas pela opção A (SVG esquemático em código); aprovada pelo Lucas junto com os contratos T-010 e T-011.

Fontes: docs/stack-v2.md §8.1 e §8.3; design/branding/DESIGN.md §5 (Visão geral) e §8 (Ilustração e ícones); SCREEN_BLUEPRINTS.md (Visão geral, Campus, Responsividade); COMPONENTS.md (Pino do campus); ACCESSIBILITY.md; MOTION.md (Cenário e integridade); skill cena-isometrica.

## Desenho (opção A)

- SVG gerado em código, câmera isométrica fixa, a partir de uma primitiva `caixa(x, y, z, largura, profundidade, altura)` que devolve os três polígonos visíveis (topo e duas faces).
- Elementos: três volumes do campus, via de acesso, gabinete do medidor UM-01 **junto ao acesso, ligado à rede pela via** (nunca a rio, lago ou captação), cerca simples, algumas casas e árvores esquemáticas como contexto.
- Proibido: rio, lago, captação superficial, sensor ou telemetria ao vivo, energia solar, equipamento com cara de controle, marca ou campus real, tráfego, partículas, água correndo, qualquer animação contínua, e **qualquer texto ou número dentro do SVG**.
- Cores só por tokens (`var(--p-…)` em CSS ou classes); nenhuma cor literal (a varredura recusa). O SVG é decorativo: `aria-hidden="true"` e `focusable="false"`.
- O contêiner da cena tem `aspect-ratio` igual ao `viewBox` do SVG, e o SVG ocupa 100% da largura. Os pinos são posicionados em porcentagem das coordenadas do `viewBox`, então ficam sobre o desenho em qualquer largura.

## Região, legenda e pinos

| Elemento | Contrato |
| --- | --- |
| Região | `section` com nome acessível "Mapa esquemático do campus" (por `aria-labelledby` numa `h2` com esse texto) |
| Legenda | Texto visível permanente "Representação esquemática", dentro da região e fora do SVG |
| Recolher | Botão "Ocultar mapa do campus" / "Mostrar mapa do campus" com `aria-expanded` e `aria-controls`; começa expandido em todas as larguras. Recolher esconde só o desenho e os pinos; a lista de pontos continua visível |
| Pino UM-01 | `button` HTML sobre o desenho. Nome acessível: "UM-01 — janela de alerta: <rótulo>", com o rótulo do status de `water.alert` pela tabela do contrato v1. Texto visível: "UM-01" e o rótulo. `aria-pressed` reflete `foco === 'agua'`; clicar despacha `focar('agua')` ou `focar(null)` se já estiver ativo |
| Pino Acordo | `button` HTML sobre o desenho. Nome acessível e texto visível: "Acordo · 2 obrigações". Clicar abre o diálogo do extrato D01 já existente (o mesmo do botão "Ler acordo e evidência"); Escape fecha e devolve o foco ao pino |
| Lista equivalente | `ul` com nome acessível "Pontos do campus", sempre visível, com um item por pino. Cada item tem o mesmo texto do pino e um botão com a mesma ação e o mesmo `aria-pressed` quando houver; nomes dos botões da lista: "Destacar UM-01 na lista" e "Abrir o acordo pela lista" |
| Alvos | Pinos e botões da lista com alvo de pelo menos 44 × 44 px (meta do kit) e foco visível que não é cortado pelo contêiner |

O pino UM-01 muda só quando o evento muda (E00: "Evidência insuficiente"; a partir de E01, o status projetado). Nada de evento posterior aparece no pino, na lista, em `title` ou em `aria-label`.

## Composição da Visão geral (substitui a ordem da v1 onde houver conflito)

- **Desktop (≥ 1024 px):** cena à esquerda, com cerca de 55% a 60% da largura útil, e a coluna de cartões à direita, lado a lado. Acontecimento atual e controles ficam acima desse bloco; faixa de capítulos abaixo.
- **Tablet e celular (< 1024 px):** uma coluna, na ordem contexto → acontecimento e controles → cartões → cena → lista de pontos → capítulos.
- Sem rolagem horizontal em 390, 1280 e 1440 px. Os cartões continuam com os mesmos nomes, textos e atributos da v1.

## Movimento

Sem animação de entrada da cena. Selecionar um pino muda só contorno ou realce, com transição de até 180 ms; `prefers-reduced-motion` zera transições (regra global já existente).

## Acabamento incluído (achados menores da revisão e do julgamento do T-008)

- **Interface:** em `useReplay`, limpar o anúncio da região viva quando o `popstate` trouxer aviso; `overscroll-behavior: contain` no diálogo do D01; `height` explícito, proporcional ao SVG, na logo do cabeçalho; cada sub-bloco do cartão de água passa a ser `role="group"` com `aria-labelledby` na sua `h3` ("Período normal" e "Janela de alerta").
- **e2e:** conferir `aria-valuenow` e `aria-valuetext` da barra "Recebimento confirmado" contra o percentual esperado; isolar os sub-blocos com `getByRole('group', { name: 'Período normal' })` e `{ name: 'Janela de alerta' }` nas verificações do cartão de água.
