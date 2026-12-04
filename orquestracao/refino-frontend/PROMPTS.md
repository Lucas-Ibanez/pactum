# Prompts das próximas etapas (Codex)

O prompt inicial da fase foi entregue ao Lucas no chat do Claude em 03/12/2026. Estes são os seguintes, na ordem.

## 1. Aprovar a direção

```text
Li a direção. Aprovo os lotes <lista> nesta ordem, com estas mudanças: <ajustes>.
Decisões: <respostas às perguntas da seção 6>.
Registre a aprovação em estado.md, direcao.md e orquestracao/decisoes.md e abra o primeiro lote.
```

## 2. Executar um lote

```text
Execute o lote RF-NN conforme orquestracao/refino-frontend/LEIA-ME.md, seção 4:
branch própria, ficha a partir de lotes/MODELO.md, captura "antes", construtores com arquivos disjuntos,
guardiao_e2e só se o lote prever, integração, guardiao_qa e revisor_visual em paralelo, no máximo duas
rodadas de correção. Pare e me pergunte se precisar de arquivo proibido ou mudar uma das 12 aceitações.
Ao fechar, me traga o diff, o ID do portão e as capturas antes × depois.
```

## 3. Responder ao R3

```text
R3 do RF-NN: aprovado | aprovado com ajustes <lista> | reprovado <motivo>.
Registre na ficha, em estado.md e em orquestracao/decisoes.md. <Pode fazer o commit na branch do lote.>
```

## 4. Fechar a fase

```text
Feche a fase de refino: confira que todos os lotes estão integrados ou com motivo de abandono,
rode o portão completo na main, faça uma captura final completa e um resumo em estado.md
(o que mudou, o que ficou pendente) e a entrada final em processo/registro-ia.md.
```
