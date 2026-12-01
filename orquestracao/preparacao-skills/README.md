# Skills externas — aprovadas em 01/12/2026 (SKILL-01)

**Estado atual:** Lucas aprovou as sete skills nos commits abaixo. Elas são publicadas em .agents/skills/ por ferramentas/agentes/sincronizar_skills.mjs, com hash conferido, junto com o ADAPTACAO-PACTUM.md de cada pasta. O texto abaixo registra a preparação original.

## Preparação original — nenhuma ativa

As sete fontes exigidas foram obtidas sem executar código baixado. Cada REVISAO.json contém repositório, commit completo, adaptação, inventário SHA-256, scripts, instruções e alertas estáticos por arquivo/linha. Conteúdo fica fora de .claude/skills/ e .agents/skills/. O manifesto desta pasta não autoriza ativação.

| Skill | Commit fixado | Conteúdo recebido / análise inicial |
| --- | --- | --- |
| motion-design | d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb | 21 arquivos, LICENSE, nenhum script executável detectado; revisar comandos/links e adaptar Corporate/150–250 ms/sem loops |
| apple-design | ab027f02f51572fcf494cbc182dd26b888a1d2bd | Referência ab027f0 resolvida; 137 arquivos, LICENSE, script pull-hig.mjs e instruções próprias; somente fundamentos web, não executar coletor nem promover AGENTS/GEMINI |
| shadcn | c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7 | 22 arquivos no recorte + licença, script e comandos embutidos; fixar CLI 4.23.1, não init --preset nem dependências novas |
| frontend-design | e4bb5d960d87126ff3b3a8af1a104b7db67560ba | 2 arquivos com LICENSE.txt; briefing/kit prevalecem sobre preferências visuais |
| web-design-guidelines | 5a37a6329fbad3666c3207392a6a7c0110e92efb | 2 arquivos, regras empacotadas e fixadas; licença não encontrada no inventário recebido |
| vercel-react-view-transitions | 5a37a6329fbad3666c3207392a6a7c0110e92efb | 9 arquivos; ignorar Next.js e obrigação de implementar todos os padrões; licença não encontrada no inventário recebido |
| vercel-composition-patterns | 5a37a6329fbad3666c3207392a6a7c0110e92efb | 14 arquivos; composição React 19; licença não encontrada no inventário recebido |

MIT/Apache declarados pela arquitetura são referências a confirmar contra os arquivos/licenças obtidos; não se inventou um arquivo LICENSE para os recortes Vercel. As páginas HIG preservadas no repositório apple-design exigem revisão de direitos própria; a licença do repositório não deve ser presumida como relicenciamento automático das páginas Apple.

A análise registrada identifica superfícies a revisar, não equivale a auditoria integral nem aprovação. Lucas precisa ler conteúdo, scripts, licenças e adaptações no SHA exato antes de ativar. Não foi criado submódulo apple-design enquanto a revisão estiver pendente. A futura integração deve preservar commit/recursos aprovados, licença e FONTES.md e usar o sincronizador; não ativar por npx com revisão flutuante.
