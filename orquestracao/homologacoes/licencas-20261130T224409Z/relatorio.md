# Licenças e candidata shadcn — 30/11/2026

**Identificação das licenças e escopos resolvida; candidata shadcn preparada e inativa.** A declaração MIT Vercel foi localizada no commit exato. Os textos HIG foram explicitamente excluídos do escopo de novas skills; nenhuma autorização Apple foi inventada. Originais e evidências anteriores permanecem intactos. Não houve chamada a outra IA ou início do MVP.

## Resultado das licenças

| Fonte | Decisão e evidência |
| --- | --- |
| Três preparações Vercel | MIT declarada no README do commit5a37a6329fbad3666c3207392a6a7c0110e92efb. Árvore completa479 entradas sem LICENSE separado; blob do README e25 arquivos locais conferem com o commit. [README primário](https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/README.md#license), [blobs](evidencias/vinculo-licenca-commit.json). |
| apple-design | MIT para os materiais autorais do mantenedor; o README exclui expressamente textos HIG Apple. Não foi obtida permissão para redistribuí-los. Eles e o coletor não entram em qualquer nova skill preparada; o arquivo histórico permanece intacto. [README primário](https://github.com/dickwu/apple-design-skill/blob/ab027f02f51572fcf494cbc182dd26b888a1d2bd/README.md#origin-and-license), [cópia conferida](evidencias/apple-readme.md). |
| motion-design / shadcn / frontend-design | MIT / MIT / Apache-2.0 locais reconferidas por hash, preservando os textos e avisos recebidos. A candidata shadcn traz a mesma licença original em bytes. |

A [matriz de escopos](licencas-e-escopos.json) e as [decisões de uso](LICENCAS-E-USO.md) distinguem licença identificada, exclusão de material de terceiro, adequação técnica e ativação. A conclusão anterior sobre Vercel foi complementada por evidência nova, sem reescrever auditorias. Não se criou LICENSE ou copyright em nome de titular externo.

**Limite Apple:** o escopo desta preparação foi fechado por exclusão das cópias HIG. O direito de incorporá-las em outra entrega continua dependendo de autorização aplicável do titular. Preservar o arquivo histórico não o transforma em conteúdo MIT ou aprovado para publicação. Esta entrega não distribuiu esses textos nem ativou o original.

## Candidata preparada

Pacote: **[shadcn-pactum/SKILL.md](../../preparacao-adaptacoes/shadcn-pactum/SKILL.md)**. Contém somente quatro arquivos: entrada, referência estática de composição, FONTES.md e licença MIT original. [Manifesto independente](../../preparacao-adaptacoes/manifesto.json).

A adaptação removeu permissões de terminal, contexto executável durante carga, scripts, referências herdadas, busca automática, catálogo/registry, instalação e presets. O contexto vem de arquivos autorizados; componentes ausentes geram lacuna documentada. Base UI, marca, stack congelada e APIs locais prevalecem. A CLI4.23.1 é citada apenas como restrição histórica para tarefa de plataforma futura, não como comando autorizado.

Não foi copiada uma skill para .claude/skills/ ou .agents/skills/. O catálogo e os perfis não mudaram. A política atual recusa tanto shadcn quanto shadcn-pactum; zero externas ativas. O pacote também não contém HIG ou outro material das preparações Vercel/Apple.

Geração determinística revisada, sem instalar ou executar conteúdo externo:

```text
Node26 orquestracao/homologacoes/licencas-20261130T224409Z/gerar-candidata.mjs
Node26 orquestracao/homologacoes/licencas-20261130T224409Z/gerar-candidata.mjs --verificar
```

O gerador confere os22 originais shadcn por hash e recusa sobrescrita divergente; a verificação compara recursos e bytes, inclusive a licença e o manifesto. [Checks locais](evidencias/checks-locais.json).

## Validação e limites

| Check | Resultado | Evidência |
| --- | --- | --- |
| Frontmatter/referências/recursos | 0; duas strings simples; uma referência local resolvida; quatro arquivos sem scripts/hooks/contexto executável | [conferência estrutural](evidencias/validacao-candidata.json) |
| Licença da candidata | Idêntica ao original shadcn | [manifesto](../../preparacao-adaptacoes/manifesto.json) |
| Não ativação | Original e candidata negadas pela política ativa | [checks](evidencias/checks-locais.json) |
| Instalação nova pelo launcher npm | 0;248 pacotes offline; Node26.13.1 por SHA e npm11.19.0 conferidos | [resumo](evidencias/npm-ci-resumo.json), [log](evidencias/npm-ci.log) |
| C1 completo,14 etapas | **0;48,18s;51 testes**, sem testes pulados no Windows | [etapas](evidencias/c1-completo.json), [saída](evidencias/c1-completo.log) |
| Originais e fontes depois do portão | Nenhuma divergência fora dos seis caminhos autorizados; baseline inalterada | [preservação](evidencias/preservacao-final.json), [delta](evidencias/alteracoes-finais.json) |

C1 teve cinco testes Vitest, seis E2E e40 guardas na cópia limpa, sem node_modules ou caches de teste/build anteriores. Os avisos npm sobre scripts sem aprovação e o aviso preexistente de lint foram preservados; nenhuma dependência ou regra foi alterada. Não foi necessário repetir o setup inteiro depois do mesmo portão verde.

O helper oficial quick_validate.py não chegou a validar: PyYAML falta nos Python3.14 e3.12 locais. [Tentativas preservadas](evidencias/quick-validate-tentativas.json). Nenhum pacote foi instalado, nenhum stub substituiu a dependência e não se declarou sucesso desse helper. A conferência alternativa restringe-se ao frontmatter efetivamente usado, recursos, vínculos e bytes; não comprova comportamento futuro de um modelo. A primeira tentativa dessa conferência comparou separadores Windows/POSIX; apenas o harness foi normalizado, sem mudar a candidata: [registro](evidencias/validacao-candidata-tentativa-1.json).

Não se chamou subagente para teste comportamental ou revisão independente, respeitando a proibição atual. Nenhuma revisão humana, aprovação R3 ou autorização de ativação foi atribuída.

## Preservação do candidato

HEAD: bacea4df613425f62887f1e7e1234bf0cdfc35bb, sem novo commit/staging/push/tag/deploy. Snapshot1035 arquivos: **35835e186f3361d9026096d54702b8ef014a24b0b55b8dd20a96b5462d10676d**. Inclui a candidata nova; somente a pasta desta auditoria, caches, dependências, saídas, administração Git e segredos ficam fora do snapshot. Fontes estáveis:1316831281cada5cb111586367852ec2aa52044f23834f9ecc6862cd00997001. [Inventário](evidencias/inventario-candidato.json).

Os seis caminhos de mudança são os quatro arquivos da candidata, seu manifesto separado e processo/registro-ia.md. Nenhuma guarda, instrução ativa, versão, branding, dado ou fonte de produto mudou. Foram preservados216 arquivos da preparação original (207 conteúdos e9 registros),22 das árvores ativas,114 de dados/distribuição,189 de branding, quatro de stack,12 de modelos/perfis,12 fontes de produto e247 evidências anteriores. As emissões do portão ocorreram somente na cópia.

O [contrato](contrato.json), as [fontes primárias](evidencias/fontes-primarias.json) e o manifesto SHA-256 da entrega permitem revisar o conjunto exato. A candidata está pronta para revisão, **não para ativação automática**. Qualquer publicação/integração posterior precisa conservar as licenças e respeitar os portões do projeto; MVP e externas continuam desligados.
