---
name: visual-review
description: Captura a jornada do MVP passo a passo em 1280, 1440 e 1920, com e sem redução de movimento, e compara com o kit de marca e a direção de refino aprovada. Use para tirar o "antes" de um lote, antes de declarar um lote pronto ou quando pedirem revisão visual.
---

# Revisão visual da jornada

> Importada da landing (pactum.ai, skill `visual-review`, commit d26420a) e adaptada ao MVP pela ARQ-07. A jornada é só para computador (JORNADA-01), então as larguras são 1280×720, 1440×900 e 1920×1080; em vez de seções `data-secao`, o script percorre as etapas pelo botão principal.

## 1. Capturar

Build e preview com o Node fixado do projeto (PowerShell, na raiz):

```powershell
./ferramentas/setup/npm.ps1 run build
./ferramentas/setup/npm.ps1 run preview    # 127.0.0.1:4173; deixe rodando em outro terminal
./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe .agents/skills/visual-review/scripts/capturar.mjs http://127.0.0.1:4173/ .cache/capturas/RF-01-antes
```

**Porta ocupada:** a landing (pactum.ai) também usa 127.0.0.1:4173. Se `run preview` falhar por porta em uso, não encerre o processo dela: sirva o MVP em 4174 e capture lá.

```powershell
./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4174 --strictPort
./.cache/ferramentas/node/node-v26.13.1-win-x64/node.exe .agents/skills/visual-review/scripts/capturar.mjs http://127.0.0.1:4174/ .cache/capturas/RF-01-antes
```

O script recusa capturar uma página que não seja o MVP (sem os controles da jornada ou fora de `lang="pt-BR"`).

Argumentos: `[url] [pasta-saida] [larguras]`; larguras separadas por vírgula (padrão `1280,1440,1920`). Pasta padrão: `.cache/capturas/<data-hora>/`, fora do Git e da integridade. Nunca grave em `design/`, que é protegida.

Para cada largura e modo (`movimento`, `reduzido`), o script abre `/`, percorre a jornada pelo botão principal até a Conclusão e grava, a cada passo, a área visível (`NN-<tela>.png`) e a página inteira (`NN-<tela>-inteira.png`), mais um `indice.json` com URL, H1 e arquivo de cada passo. Diálogos (acordo, documentos, sensibilidades) não abrem sozinhos: capture-os à parte quando o lote os tocar.

## 2. Comparar

Compare cada passo com o kit (`design/branding/DESIGN.md`, `SCREEN_BLUEPRINTS.md`, `COMPONENTS.md`) e com `orquestracao/refino-frontend/direcao.md`. Avalie nesta ordem:

1. **Hierarquia:** o olho chega primeiro ao que a etapa quer mostrar (evento, compromisso afetado, ação)?
2. **Orientação:** fica claro em que etapa se está, o que mudou e como avançar ou voltar?
3. **Ritmo e respiro:** espaçamento pela grade de 8 px, alinhamento, densidade das regiões.
4. **Dobra:** o essencial da etapa cabe em 1280×720 sem rolar (cabeçalho, fala da analista, controles, destaque)?
5. **Superfícies:** raios, bordas, sombras, contraste entre regiões.
6. **Tipografia:** escala de `$pactum-brand`; linhas de corpo acima de 75 caracteres; números tabulares.
7. **Marca:** cor fora dos tokens, íris indicando cumprimento, verde como "ok" da água, caixa alta indevida.
8. **Reduzido:** tudo visível e legível sem animação.
9. **Antes × depois:** com captura do "antes", o lote melhorou sem regredir etapas não tocadas?

## 3. Relatar

No máximo 10 itens, do mais grave ao menos grave:

| # | Passo (URL) | Largura/modo | Problema | Gravidade (alta/média/baixa) | Evidência (arquivo) | Correção sugerida |
|---|---|---|---|---|---|---|

Não proponha mudança de texto factual (falas, números, documentos); aponte apenas texto que não cabe ou quebra mal. Rótulos de interface entram só como sugestão para o backlog do Lucas.
