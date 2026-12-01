// Gera/verifica somente a preparação inerte contratada. Não instala nem ativa.
import fs from 'node:fs';
import path from 'node:path';
import { raiz, seguro, json, serializar, sha256, gravar } from '../../../ferramentas/lib/arquivos.mjs';

if(process.argv.length>3||(process.argv[2]!==undefined&&process.argv[2]!=='--verificar'))throw new Error('Use sem argumentos ou --verificar');
const verificar=process.argv[2]==='--verificar';
const fonte=json(seguro(raiz,'orquestracao/preparacao-skills/shadcn/REVISAO.json'));
if(fonte.commit!=='c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7')throw new Error('Commit de origem divergente');
for(const f of fonte.arquivos){const p=seguro(raiz,f.destino),s=fs.lstatSync(p);if(!s.isFile()||s.nlink!==1||sha256(fs.readFileSync(p))!==f.sha256)throw new Error('Original divergente: '+f.path);}
const prefixo='orquestracao/preparacao-adaptacoes/shadcn-pactum/';
const pacote={
  'SKILL.md':`---
name: shadcn-pactum
description: Orienta composição de componentes shadcn e Base UI já existentes na Pactum durante tarefa de interface autorizada, preservando marca e dependências.
---

# Composição shadcn para Pactum

Preparação não ativa. Este texto não autoriza iniciar interface, instalar componentes ou executar terminal. Aplicar somente depois de integração e ativação expressamente autorizadas, dentro de contrato de interface por arquivo.

Leia AGENTS.md, AGENT.md e integralmente design/branding/README.md da raiz antes de frontend. As regras de domínio, dados, stack e marca prevalecem. O nome público é Pactum; IDs e arquivos históricos com pacto permanecem.

## Contexto recebido por arquivos

Leia os arquivos autorizados do contrato para identificar componentes disponíveis, imports, Base UI, estilos e dependências. A carga desta skill não executa comandos nem busca contexto. Se faltar componente ou informação, registre a lacuna; não reconstrua configuração e não instale para descobrir.

Use a stack exata do manifesto e lockfile. Base UI é a base do projeto. Não migre para Radix, outra biblioteca de ícones, router, framework ou runtime. Nenhum pacote novo decorre desta skill.

## Escolhas de composição

- Reutilize componentes locais existentes. Consuma apenas suas APIs verificadas, sem presumir nomes ou props do catálogo externo.
- Agrupe rótulo, controle, descrição e erro com semântica acessível; mensagens e estados precisam de associação programática.
- Preserve a composição completa dos componentes existentes, como Tabs com lista de gatilhos e painéis e diálogos com título e descrição.
- Estado usa texto e ícone, além da cor. Tabelas, navegação e botões precisam manter sua semântica, teclado e foco.
- Consuma os tokens e as fontes locais da marca. Não gere tema, paleta, preset, fontes, logos ou novos tokens para acomodar um exemplo.
- Componentes ausentes podem ser propostos ao responsável dentro da stack existente; não são motivo para baixar um catálogo ou copiar recursos inteiros.

Leia [critérios de composição](references/composicao.md) para escolhas de formulários, overlays, dados e movimento. Não herde instruções, scripts ou referências do pacote externo original.

## Limites de execução

Esta skill não concede ferramentas, permissões, hooks, rede, delegação ou comandos. A eventual CLI shadcn 4.23.1 é uma restrição histórica do projeto para trabalho de plataforma explicitamente contratado, não uma ferramenta autorizada aqui. Não inicialize projeto, aplique presets, altere dependências ou use sobrescrita automática.

Dados canônicos, expectativas, gerados e branding são somente leitura. A apresentação recebe dados projetados; não recalcula regras de água, financeiro, prazos ou disponibilidade. Ausência não vira zero e valores futuros não entram em texto, rótulos acessíveis, histórico ou HTML oculto.

Entregue o diff restrito ao contrato e referências aos checks reais de teclado, foco, responsividade, movimento reduzido e disponibilidade quando aplicáveis. C1 é o portão completo do projeto, executado pelo procedimento manual ou runner isolado autorizado; esta skill não libera terminal de modelo. Não atribua aprovação a testes ou revisores não executados.
`,
  'references/composicao.md':`# Critérios estáticos de composição

Referência adaptada; não contém comandos nem exige catálogo remoto. Os exemplos conceituais só valem quando a API correspondente já existir no projeto.

## Formulários

Associe cada controle a seu rótulo visível; mantenha descrição e erro associados ao controle. Preserve estados inválido, desabilitado e pendente com texto acessível. Layout não substitui semântica de formulário e agrupamento.

## Overlays e navegação

Mantenha gatilho, conteúdo, título e descrição na composição da API local. Abertura e fechamento devem preservar teclado e devolver foco ao elemento adequado. Não use um contêiner visual como botão ou link. Em Tabs, mantenha a associação dos gatilhos aos painéis e navegação pelo teclado.

## Dados, estados e estilo

Tabelas usam cabeçalhos e estrutura de tabela. Use tokens semânticos existentes e variantes locais para estados; uma cor isolada não comunica situação. Não substitua os números, as unidades ou a ausência recebidos do projetor. Ícones interativos precisam de nome acessível; ícones decorativos não duplicam a leitura.

## Movimento e componentes ausentes

Movimento funcional segue a regra Pactum de 150–250ms e fica desativado com preferência de movimento reduzido. Não acrescente animação de números, loops ou bibliotecas de movimento. Se faltar componente, documente requisito e alternativa dentro da Base UI instalada; não instale dependências nem importe exemplos de outra base.
`,
  'FONTES.md':`# Proveniência da adaptação

Origem: shadcn-ui/ui, commit c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7, recorte skills/shadcn. Fonte de revisão: https://github.com/shadcn-ui/ui/tree/c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7/skills/shadcn

Adaptação não oficial preparada por Codex, a pedido do Lucas, em30/11/2026. Não representa aprovação da equipe shadcn, revisão humana integral ou ativação. O texto novo e a seleção deste derivado são preparados sob os termos MIT; o aviso original de copyright foi preservado sem alteração em LICENSE. Isso não relicencia marca, assets ou dados da Pactum.

Foram mantidas orientações de composição e acessibilidade, subordinadas ao contrato Pactum. Foram removidos contexto executável durante carga, declaração de permissões de terminal, comandos de instalação/registro/preset, busca automática de documentação e exemplos que presumem dependências ou componentes. Nenhum script ou referência original acompanha a candidata. A referência local foi reescrita para a stack e a marca existentes.

Os22 arquivos recebidos permanecem intactos em orquestracao/preparacao-skills/shadcn/conteudo/. Esse caminho informa proveniência; não é import de instruções ou recursos. O manifesto ao lado da pasta desta candidata vincula originais e arquivos preparados por SHA-256. A única referência operacional desta skill é references/composicao.md.

Nada foi publicado em .claude/skills/ ou .agents/skills/ e nenhum perfil ou catálogo ativo foi alterado. Uma eventual integração requer revisão do pacote exato e comando de publicação específico autorizado; o sincronizador atual continua publicando somente as11 próprias.
`
};
pacote.LICENSE=fs.readFileSync(seguro(raiz,fonte.arquivos.find(f=>f.path==='LICENSE.md').destino));
const manifestPath='orquestracao/preparacao-adaptacoes/manifesto.json';
const arquivos=Object.entries(pacote).sort(([a],[b])=>a.localeCompare(b)).map(([rel,b])=>({path:prefixo+rel,bytes:Buffer.byteLength(b),sha256:sha256(b)}));
const manifesto={origem:'setup',estado:'candidata_inerte_nao_ativada',ativadas:[],candidatas:[{nome:'shadcn-pactum',pasta:prefixo.slice(0,-1),licenca:'MIT',licencaArquivo:prefixo+'LICENSE',repo:fonte.repo,commit:fonte.commit,arquivosOriginais:fonte.arquivos.map(f=>({path:f.destino,sha256:f.sha256})),arquivos,aprovacaoHumana:'nao_atribuida',revisaoIndependente:'nao_executada',produtoLiberado:false}]};
const arquivosEsperados=[...arquivos.map(f=>f.path),manifestPath];
function listar(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=path.join(dir,e.name),s=fs.lstatSync(p);if(s.isSymbolicLink()||s.nlink>1&&!s.isDirectory())throw new Error('Alias recusado');return e.isDirectory()?listar(p):[path.relative(raiz,p).split(path.sep).join('/')];});}
if(verificar){const base=seguro(raiz,'orquestracao/preparacao-adaptacoes');if(JSON.stringify(listar(base).sort())!==JSON.stringify([...arquivosEsperados].sort()))throw new Error('Recurso extra/ausente na preparação');}
for(const [rel,bytes] of Object.entries(pacote))gravar(seguro(raiz,prefixo+rel),bytes,{conflito:true,verificar});
gravar(seguro(raiz,manifestPath),serializar(manifesto),{conflito:true,verificar});
console.log(verificar?'Candidata e originais conferidos por hash; nenhuma ativação.':'Candidata inerte gerada; nenhuma ativação.');
