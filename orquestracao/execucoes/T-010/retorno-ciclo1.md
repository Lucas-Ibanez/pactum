# T-010 — retorno do orquestrador sobre o ciclo 1

Candidato: commit 97f7bd4. Portão com código 0 (e2e 75/75). Revisão T-010-R APROVADO; julgamento conjunto T-010-J-e8c4824f **PRONTO_FRACO** com um achado importante.

**Importante (WCAG 2.4.3, ACCESSIBILITY.md):** abaixo de 1024 px, `.coluna-cartoes` (`order: 1`) e `.mapa-campus` (`order: 2`) em src/estilos/app.css invertem a ordem visual em relação ao DOM de src/telas/VisaoGeral.tsx, onde o mapa vem antes dos cartões. O foco por Tab e a leitura de tela seguem o DOM: pulam os cartões, passam pelo mapa e voltam para cima. Vale também para desktop com zoom de 200%.

**Correção pedida:** a ordem do DOM deve acompanhar a ordem visual em toda largura. Em src/telas/VisaoGeral.tsx, renderize os dois blocos na ordem [mapa, cartões] quando `matchMedia('(min-width: 1024px)')` casar e [cartões, mapa] abaixo disso, com um hook pequeno que registra e remove o listener de `change`, valor inicial lido no primeiro render, e `key` estável em cada bloco para não perder estado (mapa recolhido, foco). Remova a propriedade `order` desses dois blocos em src/estilos/app.css; o grid continua posicionando mapa à esquerda e cartões à direita no desktop. Nada de markup duplicado nem `tabindex` positivo.

**Menores incluídos neste ciclo (simples):**
- `.pino-um01-codigo`: tirar `font-weight: 600` e usar `var(--p-type-code-weight)`, porque o Plex Mono do kit só tem peso 400 e `font-synthesis` está desligado.
- `.pino-um01-status` e `.pino-acordo` abaixo de 640 px: trocar `var(--p-type-meta-size)` (12 px) pelo tamanho de rótulo usado em `.selo-estado` (14 px), porque 12 px fica restrito a metadados secundários.
- Remover `textos.campusCena.pinoUm01Nome`, que ficou sem uso.

Fica para outra tarefa (funciona e é testado): trocar o retorno de foco do D01 por `finalFocus` do Base UI e o `aria-expanded` do botão "Ler acordo e evidência" quando o diálogo é aberto pelo mapa.
