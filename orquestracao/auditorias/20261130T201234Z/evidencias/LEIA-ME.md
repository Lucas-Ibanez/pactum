# Evidências da auditoria

Coleta em 30/11/2026, a partir de 20:12:34 UTC (17:12:34 BRT). Candidato de conteúdo `e1a5f4c9c3d8f8ce07ab06211e2d243de3b86c87afed6a82d6185dbae2e0ae74`, HEAD `bacea4df613425f62887f1e7e1234bf0cdfc35bb`. Os comandos de teste são da cópia temporária fiel, nunca do workspace original, salvo os diagnósticos de Git/inventário somente leitura.

Os arquivos `*-resumo.json` guardam comando, código e duração dos processos relevantes. `pipeline-completo.json` contém as saídas e códigos por etapa do portão executado nesta auditoria. A denominação BOOT/origem setup dentro desse arquivo vem do script original, executado na cópia: não significa que a auditoria atualizou o estado ou os logs do setup no repositório.

| Evidência | Interpretação |
| --- | --- |
| `candidato.json`, `inventario-antes.json` | Conteúdo local real, incluindo arquivos não rastreados; digest independente do commit |
| `git-antes.txt`, `git-depois.txt`, `preservacao-final.json` | HEAD/status iguais fora dos novos relatórios; 773 arquivos originais inalterados; sem staged inicial |
| `conferencia-independente.json` | Python, código 0: releitura de cada entrada/tamanho/SHA do MVP/kit; comparação completa dos espelhos; regex binária dos quatro blocos e SHA do corpo/alias; hashes das sete preparações |
| `dependencias.json` | Leitura independente de manifesto, lock e package.json efetivamente instalado de cada uma das 20 dependências diretas; engines/peers registrados |
| `portao.log` | Tentativa pelo launcher original; não chegou ao npm por cmdlet indisponível no subprocesso desta sessão |
| `portao-direto.log`, `pipeline-completo.json` | Mesmo Node local, hash conferido por Python antes da chamada direta; portão termina 1 no timeout E2E |
| `guardas.log` | Comando Node idêntico a guardas:testar, separado porque o portão parou antes dele: 27/29 aprovados |
| `vitest-sem-cache.log`, `hardlink-sem-cache.log` | Diagnósticos das fixtures em segunda cópia, sem caches prévios; não dependem de WSL ou inferência |
| `rapido.log`, `verificacoes-adicionais.json` | Portão rápido 0; duas sincronizações idempotentes; verificações de gerados/tokens 0; 158 arquivos de fontes/derivados monitorados sem mudança |
| `probes-adicionais.log`, `probe-descartavel.mjs.txt` | Processo pai/filho e sentinela descartáveis; tentativa preventiva WSL impedida antes do worker; dry-run apenas --version e inventário inalterado. Comando diagnóstico Node retornou 0 em 4,51 s |
| `resultado-antigo.log`, `resultado-antigo-probe.mjs.txt` | Fixture controlada de resultado/artefato antigo; código 0 do diagnóstico comprova a aceitação indevida documentada, não aprovação do controle |
| `npm-ci-offline.log` | Instalação separada sem node_modules/cache prévios; userconfig/globalconfig temporários vazios; ENOTCACHED e lock preservado; não prova instalação online |
| `chromium-*.png` | Capturas da aplicação da cópia, produzidas pelos casos E2E atuais, não pela galeria histórica; desktop 1440 e celular 390 |

`<repo>`, `<copia>` e `<perfil>` substituem caminhos locais nas saídas sanitizadas. As fontes dos dois probes são trechos do diagnóstico realmente executado na cópia. Eles não foram acrescentados à suíte nem ao código do projeto.

O digest do candidato é SHA-256 de `json.dumps(inventario, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')`. O inventário contém caminhos relativos e tamanho/SHA dos bytes. O conjunto exclui administração Git, dependências, caches/saídas enumeradas e a nova pasta de relatórios; nomes de segredos são filtrados antes da leitura. O hash final é igual ao inicial. Isso demonstra preservação do conjunto auditado, sem afirmar integridade histórica anterior à coleta.

Não se conclui prevenção do SO a partir da sentinela WSL intacta: o worker não iniciou. Também não se conclui C1 verde porque seis casos E2E mostraram `ok`: o processo não encerrou com código 0. Os registros anteriores do repositório foram preservados e não substituem essas saídas atuais.
