# Verificações do kit

**Data:** 30/11/2026 · **Escopo:** ativos e galeria desta entrega.

## Executado

| Verificação | Resultado |
|---|---|
| SVGs reais com paths, sem bitmap, script, texto dependente de fonte ou recurso externo | 40 arquivos |
| Conteúdo dentro do viewBox em renderização SVG no navegador | 40/40 |
| Esquemas color, reverse, black e white na galeria | Todos carregados |
| Fontes WOFF2 locais | Sans 400/500/600 e Mono 400 carregados |
| Glifos PT-BR, moeda e m³ | Presentes nos arquivos tipográficos |
| Pares de contraste sólidos | 40/40 passaram nas metas declaradas |
| Larguras 320, 360, 768 e 1440 px | Sem overflow horizontal da página |
| Diálogo demonstrativo | Abre, recebe foco, fecha com Escape e devolve foco |
| Movimento normal | Animação de detalhe executada |
| Movimento reduzido | Nenhuma animação ativa no detalhe |
| Erros de JavaScript / recursos na galeria | Nenhum nos testes executados |
| Reconstrução dos SVGs | Mesmos bytes com o script e as fontes incluídas |
| Regeneração dos tokens | Mesmo CSS com o JSON incluído |
| Sintaxe dos scripts Python e do helper JavaScript | Conferida |

## Evidências

- `browser-report.json`: resultados e limites das 40 composições no navegador.
- `contrast-report.json`: cores, razões e metas por par, sem arredondar antes da classificação.
- `preview-1440.png` e `preview-360.png`: capturas da galeria local, inspecionadas visualmente.
- `../../../MANIFEST.json`: relação de arquivos, tamanhos e checksums da entrega; o verificador portátil fica em `../scripts/verify_package.py`.

## Limites

O símbolo foi vetorizado a partir de uma referência raster, não de um arquivo mestre vetorial original. A comparação rasterizada das silhuetas após normalização registrou IoU 0.97344; antialiasing e escala influenciam essa métrica. A referência original acompanha o kit. A tipografia dos lockups foi normalizada com IBM Plex Sans real em curvas.

O teste de responsividade cobre a galeria, não o aplicativo futuro. Não houve auditoria completa WCAG, teste com leitores de tela, teste de compreensão com usuários nem teste do motor de domínio. Os exemplos React são adaptadores de integração e não um aplicativo compilado. As fontes acompanham licenças; este kit não realiza análise registral de marca.
