# T-021 — retorno do ciclo 1

Com a interface T-022 aplicada (candidato 08ed51b, run T-022-b2683596), o portão BOOT-completo-23b02a3b teve e2e com 87 passados e 3 falhas, todas no mesmo teste de `e2e/economia.spec.ts`, "diálogo Sensibilidades do cenário…", nos três projetos:

```
Error: expect(locator).toHaveCount(expected) failed
Locator:  getByRole('heading', { level: 1 })
Expected: 1
Received: 0
  at esperarH1 (e2e/economia.spec.ts:374)
```

Chamada a partir do laço "Teclas da jornada bloqueadas com o diálogo aberto" (linhas 1011-1020), que chama `esperarH1(page, TITULO_CONTA)` **com o diálogo ainda aberto**. A captura da falha mostra `heading [level=1] [aria-hidden]: A conta para o proprietário` e o `dialog "Sensibilidades do cenário"` aberto: o diálogo modal (Base UI, exigido pelo contrato "como o visor") marca o resto da página como oculto para tecnologias assistivas, e `getByRole` não encontra elementos ocultos. A interface está correta; a asserção é que não é compatível com um diálogo modal. Como o teste parou nesse ponto, o restante dele (fechamento, Escape, troca de passo etc.) ainda não foi exercitado contra a interface.

## O que corrigir

1. **Bloqueante:** no laço das teclas bloqueadas com o diálogo aberto, confira que a etapa não mudou sem depender da árvore de acessibilidade da página atrás do modal (por exemplo `page.getByRole('heading', { level: 1, includeHidden: true })` com `toHaveText(TITULO_CONTA)`, além da URL e do diálogo visível, que já estão lá). Procure no arquivo outras conferências por papel de elementos fora do diálogo feitas com um diálogo modal aberto (o de sensibilidades ou o visor do D18) e corrija do mesmo jeito.
2. **Achados menores da revisão T-021-R-fcff9876**, que valem para este ciclo:
   - `e2e/economia.spec.ts:958`: na tabela "Dez cenários", exija o cabeçalho de linha por papel (`getByRole('rowheader')`) em vez do atributo literal `scope="row"`, que o contrato só escreve para a tabela dos três anos.
   - `e2e/economia.spec.ts:884-891`: antes do laço sobre os textos iniciais da região viva na entrada direta por URL, exija que haja pelo menos uma região viva, como `e2e/jornada.spec.ts:1436` faz.
   - `e2e/economia.spec.ts:1184-1201`: se a coluna da direita ou a tabela de sensibilidades tiverem rolagem interna (conteúdo maior que a área visível), exija que o contêiner que rola seja a região rotulada "Conta do cenário" ou "Tabela de sensibilidades"; não deixe a verificação depender de a região existir.

Não altere `e2e/jornada.spec.ts` nem `e2e/evidencias.spec.ts` neste ciclo; não afrouxe nenhuma outra asserção.
