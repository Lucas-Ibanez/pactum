import fs from 'node:fs';
import { z } from 'zod';
import type { Pacote, Evento, ParametrosCenario } from '../src/dominio/tipos.ts';
import type { ParametrosEconomia } from '../src/dominio/economia.ts';
import { raiz, seguro, json, sha256, serializar, gravar, entrada } from './lib/arquivos.mjs';
import { sincronizar } from './insumos.mjs';

const texto = z.string().min(1);
const atorId = z.enum(['owner','operator','municipality','foundation','supplier','pacto','expert','bank','buyer','viewer']);
const diaCivil = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const instante = z.iso.datetime({ offset: true }).refine(v => {
  const offset = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',timeZoneName:'longOffset'}).formatToParts(new Date(v)).find(p=>p.type==='timeZoneName')?.value;
  return offset?.replace('GMT','') === v.slice(-6);
}, 'Offset incompatível com America/New_York');
const inteiro = z.number().int().safe();
const positivo = inteiro.nonnegative();
const inteiroPositivo = inteiro.positive();
const monetario = z.number().finite().refine(v=>{try{centavos(v);return true;}catch{return false;}},'USD fora da precisão inteira de centavos');
const obrigacoesSchema = z.object({
  synthetic:z.literal(true),base:texto,timezone:z.literal('America/New_York'),moeda:texto,
  F1:z.object({devedor:atorId,beneficiario:atorId,valor_usd:monetario,vencimento:instante,independe_de_W1:z.boolean(),notificacao:texto,cura_termina:instante}).strict(),
  G1:z.object({instrumento:texto,titular:atorId,emissor:atorId,cobertura_inicial_usd:monetario,validade_ate:diaCivil,pedido_usd:monetario,honra:texto,confirmacao_credito:texto,recomposicao_usd:monetario,recomposicao_ate:instante,pacto_custodia_recursos:z.literal(false),exposicao_novo_pedido:texto}).strict(),
  W1:z.object({fronteira:texto,mes:z.string().regex(/^\d{4}-\d{2}$/),alerta_inicio_inclusivo:diaCivil,alerta_fim_exclusivo:diaCivil,normal_m3_por_dia_do_bloco:positivo,alerta_m3_por_dia_do_bloco:positivo,apuracao:texto,envelope_didatico:texto,ausente:texto,plano:texto}).strict(),
  T1:z.object({venda_anunciada:texto,devedor_atual:atorId,comprador_pretendido:atorId,assuncao_concluida:z.boolean(),recomposicao_atrasada_na_ultima_cena:z.boolean()}).strict(),
  calendario:texto
}).strict();
const cenarioSchema = z.object({
  version:z.literal('2.0'),synthetic:z.literal(true),legal_validation:z.literal(false),production_software:z.literal(false),
  geography:z.object({country:texto,state:texto,county_reference:texto,municipality:texto,coordinates:z.null()}).strict(),
  timezone:z.literal('America/New_York'),money_basis:texto,agreement_id:texto,
  actors:z.record(texto,texto),permissions:z.record(texto,z.array(texto).min(1)),
  alert:z.object({start_inclusive:z.literal('2035-11-11'),end_exclusive:z.literal('2035-11-21'),source_document:texto,basis:texto}).strict(),
  monetary:z.record(texto,monetario),scenes:z.array(z.object({scene:texto,events:z.array(texto),topic:texto}).strict())
}).strict();
const eventoSchema = z.object({event_id:texto,recorded_at:instante,actor:texto,action:texto,documents:z.array(texto),synthetic:z.literal(true)}).strict();
const documentoSchema = z.object({document_id:texto,title:texto,issuer:texto,available_at:instante,path:texto,sha256:z.string().regex(/^[a-f0-9]{64}$/),synthetic:z.literal(true)}).strict();
const leituraSchema = z.object({record_id:texto,date_local:z.string().regex(/^2035-11-(0[1-9]|[12]\d|30)$/),meter_id:z.literal('UM-01'),volume_m3:z.string().regex(/^\d+$/).transform(Number).pipe(positivo),unit:z.literal('m3'),source_id:z.literal('SAVH-DEMO'),evidence_id:texto,available_at:instante,synthetic:z.literal('True')}).strict();
const usdCSV = z.string().regex(/^-?\d+(?:\.\d{1,2})?$/).transform(v=>centavos(v));
const usdInteiroCSV = z.string().regex(/^\d+$/).transform(v=>centavos(v)).pipe(positivo);
const usdInteiroPositivoCSV = z.string().regex(/^\d+$/).transform(v=>centavos(v)).pipe(inteiroPositivo);
const anoPositivoCSV = z.string().regex(/^\d+$/).transform(Number).pipe(inteiroPositivo);
const taxaDescontoCSV = z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number).pipe(z.number().finite().min(0).max(1));
const sensibilidadeSchema = z.object({scenario:texto,setup_usd:usdInteiroCSV,annual_fee_usd:usdInteiroCSV,retained_usd:usdInteiroCSV,alternative_annual_usd:usdInteiroPositivoCSV,years:anoPositivoCSV,discount_rate:taxaDescontoCSV,extra_annual_usd:usdInteiroCSV,synthetic:z.literal('True')});
const economiaTresAnosSchema = z.object({year:anoPositivoCSV,alternative_usd:usdInteiroPositivoCSV,pacto_recurring_usd:usdInteiroCSV,retained_usd:usdInteiroCSV,setup_usd:usdInteiroCSV,money_basis:z.literal('constant_2026'),synthetic:z.literal('True')});
const lancamentoSchema = z.object({registro_id:texto,event_id:texto,recorded_at:instante,actor:texto,tipo:texto,valor_referencia_usd:usdCSV,transaction_id:z.string(),request_id:z.string(),evidence_id:texto,delta_recebido_confirmado_usd:usdCSV,delta_saldo_garantia_usd:usdCSV,delta_pedido_em_curso_usd:usdCSV,delta_em_conciliacao_usd:usdCSV,synthetic:z.literal('True')}).strict();
const blocoSchema = z.object({expected_days:positivo,observed_days:positivo,observed_m3:positivo,budget_m3:positivo,interval_low_m3:z.number().nonnegative(),interval_high_m3:z.number().nonnegative(),evidence:z.enum(['partial','complete_for_synthetic_test']),status:z.enum(['within_rule','above_rule','insufficient_evidence','inconclusive'])}).strict();
const estadoSchema = z.object({
  through_event:texto,as_of:instante,available_documents:z.array(texto),water:z.object({normal:blocoSchema,alert:blocoSchema,observed_total_m3:positivo,full_month_total_m3:positivo.nullable()}).strict(),
  water_procedure:texto,routine_finding_issued:z.boolean(),financial_status:texto,benefit_due:monetario,benefit_received:monetario,benefit_open:monetario,guarantee_remaining:monetario,draw_pending:monetario,payment_in_reconciliation:monetario,financial_exposure_for_new_draw:monetario,guarantee_control_for_new_requests:monetario,guarantee_replenishment_due:monetario,replenishment_deadline:instante.nullable(),replenishment_overdue:z.boolean(),transition:texto,debtor:texto,pacto_holds_community_money:z.literal(false)
}).strict();
export function centavos(value: string | number): number {
  const str = String(value);
  if (!/^-?\d+(?:\.\d{1,2})?$/.test(str)) throw new Error(`USD sem conversão exata: ${str}`);
  const [inteira,fracao=''] = str.replace('-','').split('.');
  const n = (BigInt(inteira)*100n + BigInt(fracao.padEnd(2,'0'))) * (str.startsWith('-')?-1n:1n);
  const numero=Number(n);
  if (!Number.isSafeInteger(numero)) throw new Error('Centavos fora de inteiro seguro');
  return numero;
}
export function csv(conteudo:string):Record<string,string>[] {
  // RFC 4180: inclusive aspas duplicadas, vírgulas e quebras dentro de campos.
  const rows:string[][]=[]; let row:string[]=[],field='',quoted=false,closed=false;
  const input=conteudo.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  for(let i=0;i<input.length;i++) {
    const ch=input[i];
    if(quoted) { if(ch==='"' && input[i+1]==='"'){field+='"';i++;} else if(ch==='"'){quoted=false;closed=true;} else field+=ch; }
    else if(ch==='"' && !field && !closed) quoted=true;
    else if(ch===',' || ch==='\n'){row.push(field);field='';closed=false;if(ch==='\n'){rows.push(row);row=[];}}
    else {if(closed || ch==='"')throw new Error('CSV com aspas inválidas');field+=ch;}
  }
  if(quoted)throw new Error('CSV com aspas não fechadas');
  if(field || row.length){row.push(field);rows.push(row);}
  const headers=rows.shift(); if(!headers || new Set(headers).size!==headers.length)throw new Error('CSV sem cabeçalho único');
  return rows.map(r=>{if(r.length!==headers.length)throw new Error('CSV com número de colunas divergente');return Object.fromEntries(headers.map((h,i)=>[h,r[i]]));});
}
function exigir(ok:unknown,msg:string):asserts ok {if(!ok)throw new Error(msg);}
function unicos(ids:string[],nome:string){exigir(new Set(ids).size===ids.length,`${nome}: IDs duplicados`);}
function compararTexto(a:string,b:string):number {
  if(a<b) return -1;
  if(a>b) return 1;
  return 0;
}
function contarDiasUteisEntre(inicioDia:string,fimDia:string):number {
  const pi=inicioDia.split('-').map(Number);
  const pf=fimDia.split('-').map(Number);
  const ai=pi[0],mi=pi[1],di=pi[2],af=pf[0],mf=pf[1],df=pf[2];
  if(ai===undefined || mi===undefined || di===undefined || af===undefined || mf===undefined || df===undefined) {
    throw new Error(`Data civil inválida: ${inicioDia}..${fimDia}`);
  }
  let atual=Date.UTC(ai,mi-1,di);
  const limite=Date.UTC(af,mf-1,df);
  exigir(limite>atual,`Intervalo de prazo inválido: ${inicioDia}..${fimDia}`);
  let dias=0;
  while(atual<limite){
    atual+=86_400_000;
    const dow=new Date(atual).getUTCDay();
    if(dow>=1 && dow<=5) dias++;
  }
  return dias;
}
export function compilar(base=raiz, verificar=false) {
  sincronizar(base,true);
  const entradas: {path:string;sha256:string}[]=[];
  const lerBytes=(p:string):Buffer=>{const b=fs.readFileSync(seguro(base,`dados/canonico/${p}`));entradas.push({path:`dados/canonico/${p}`,sha256:sha256(b)});return b;};
  const ler=(p:string):string=>lerBytes(p).toString('utf8');
  const cenario=cenarioSchema.parse(JSON.parse(ler('cenario.json')));
  const obrigacoes=obrigacoesSchema.parse(JSON.parse(ler('dados/obrigacoes_resumo.json')));
  const eventos=z.array(eventoSchema).length(16).parse(JSON.parse(ler('eventos.json')));
  const documentos=z.array(documentoSchema).length(23).parse(JSON.parse(ler('documentos_manifesto.json')));
  // O oráculo é validado no build e separado da saída de runtime.
  const estados=z.array(estadoSchema).length(16).parse(JSON.parse(ler('estados_esperados.json')));
  const leituras=z.array(leituraSchema).length(30).parse(csv(ler('dados/leituras_completas.csv')));
  const lancamentos=z.array(lancamentoSchema).length(5).parse(csv(ler('dados/lancamentos_consolidados.csv')));
  unicos(eventos.map(e=>e.event_id),'Eventos');unicos(documentos.map(d=>d.document_id),'Documentos');unicos(leituras.map(l=>l.record_id),'Leituras');unicos(leituras.map(l=>l.date_local),'Dias');unicos(lancamentos.map(l=>l.registro_id),'Lançamentos');
  const porDoc=new Map(documentos.map(d=>[d.document_id,d]));
  exigir(['D08A','D08F','D22'].every(id=>porDoc.has(id)),'Documentos obrigatórios ausentes');
  const capitulos=new Map<string,Evento['capitulo']>();
  for(let i=1;i<=5;i++) {
    const cena=cenario.scenes.find(s=>s.scene===`S${i}`);exigir(cena,`Cena S${i} ausente`);
    for(const id of cena.events){exigir(!capitulos.has(id),'Capítulo ambíguo');capitulos.set(id,i as Evento['capitulo']);}
  }
  for(const [i,e] of eventos.entries()) {
    exigir(i===0 || Date.parse(e.recorded_at)>Date.parse(eventos[i-1].recorded_at),'Eventos fora da ordem temporal');
    exigir(capitulos.has(e.event_id),'Evento sem capítulo');
    exigir(cenario.permissions[e.action]?.includes(e.actor),'Ator sem competência para a ação');
    exigir(estados[i].through_event===e.event_id && estados[i].as_of===e.recorded_at,'Estado não corresponde ao evento');
    const disponiveis=documentos.filter(d=>Date.parse(d.available_at)<=Date.parse(e.recorded_at)).map(d=>d.document_id).sort();
    exigir(JSON.stringify([...estados[i].available_documents].sort())===JSON.stringify(disponiveis),'Disponibilidade do oráculo diverge do manifesto');
    for(const id of e.documents) exigir(porDoc.has(id) && Date.parse(porDoc.get(id)!.available_at)<=Date.parse(e.recorded_at),`Referência futura/ausente: ${id}`);
  }
  exigir(eventos[0].event_id==='E00' && eventos.at(-3)!.event_id==='E13' && eventos.at(-2)!.event_id==='E13B' && eventos.at(-1)!.event_id==='E14','Ordem canônica final incorreta');
  const conteudos=new Map<string,string>();
  for(const d of documentos) {
    exigir(Boolean(cenario.actors[d.issuer]),'Emissor inexistente');
    exigir(/^[A-Za-z0-9_-]+$/.test(d.document_id),`Identificador de documento inválido: ${d.document_id}`);
    exigir(d.path===`documentos/${d.document_id}.md`,'Caminho de evidência inesperado');
    const bytes=lerBytes(d.path);
    const hashBytes=sha256(bytes);
    exigir(hashBytes===d.sha256,`Hash narrativo divergente (SHA-256) para ${d.document_id} (${d.path}): esperado ${d.sha256}, obtido ${hashBytes}`);
    const md=bytes.toString('utf8');
    exigir(md.includes('CENÁRIO SINTÉTICO'),'Documento sem identificação sintética');
    conteudos.set(d.document_id,md);
  }
  exigir(cenario.actors.supplier.includes('(SAVH)'),'Prestadora incorreta');
  const inicio=Date.parse(eventos[0].recorded_at);
  const conhecidas=leituras.filter(l=>Date.parse(l.available_at)<=inicio);
  exigir(conhecidas.length===29 && conhecidas.reduce((a,l)=>a+l.volume_m3,0)===12420,'E00 não corresponde às leituras conhecidas');
  const tardias=leituras.filter(l=>Date.parse(l.available_at)>inicio);
  exigir(tardias.length===1 && tardias[0].volume_m3===580 && tardias[0].date_local==='2035-11-15' && tardias[0].available_at===eventos[1].recorded_at && tardias[0].evidence_id==='D07','Complemento temporal incorreto');
  for(const l of leituras){const doc=porDoc.get(l.evidence_id);exigir(doc && doc.available_at===l.available_at,'Disponibilidade da leitura divergente');}
  const alerta=leituras.filter(l=>l.date_local>=cenario.alert.start_inclusive && l.date_local<cenario.alert.end_exclusive);
  const normal=leituras.filter(l=>!alerta.includes(l));
  exigir(alerta.length===10 && alerta.reduce((s,l)=>s+l.volume_m3,0)===4000 && normal.length===20 && normal.reduce((s,l)=>s+l.volume_m3,0)===9000,'Blocos do pacote divergentes');
  const e00=estados[0],e09=estados[9],e10=estados[10],e13=estados[13],e13b=estados[14],e14=estados[15];
  exigir(e00.water.full_month_total_m3===null && e00.benefit_received===350000,'Oráculo inicial divergente');
  exigir(e09.benefit_received===350000 && e10.benefit_received===350000,'Pedido/aceite aumentou recebido no oráculo');
  exigir(e13.benefit_received===350000 && e13.guarantee_remaining===350000 && e13.payment_in_reconciliation===150000,'Honra do oráculo divergente');
  exigir(e13b.benefit_received===500000 && e13b.payment_in_reconciliation===0 && e13b.guarantee_remaining===350000,'Crédito do oráculo divergente');
  exigir(e14.benefit_received===500000 && e14.guarantee_remaining===350000 && e14.guarantee_replenishment_due===150000 && e14.replenishment_deadline==='2035-12-21T17:00:00-05:00' && !e14.replenishment_overdue && e14.water_procedure==='implementation_pending' && e14.transition==='conditions_not_attested' && e14.debtor==='Campus Horizonte LLC','Estado final do pacote divergente');
  for(const l of lancamentos) {
    exigir(cenario.actors[l.actor] && porDoc.has(l.evidence_id),'Lançamento com referência desconhecida');
    const e=eventos.find(e=>e.event_id===l.event_id);
    exigir(e ? e.recorded_at===l.recorded_at && e.documents.includes(l.evidence_id) : l.event_id==='ANT-REC350' && Date.parse(l.recorded_at)<inicio,'Lançamento sem evento compatível');
  }
  exigir(lancamentos[3].transaction_id===lancamentos[4].transaction_id && lancamentos[3].delta_recebido_confirmado_usd===0 && lancamentos[4].delta_saldo_garantia_usd===0,'Transferência duplicada/inconsistente');
  const pacote:Pacote={id:cenario.agreement_id,versao:cenario.version,fuso:cenario.timezone,sintetico:true,atores:cenario.actors,monetarioCentavos:Object.fromEntries(Object.entries(cenario.monetary).map(([k,v])=>[k,centavos(v)])),
    eventos:eventos.map((e,i)=>({id:e.event_id,ordem:i,capitulo:capitulos.get(e.event_id)!,conhecidoEm:e.recorded_at,ator:e.actor,acao:e.action,documentos:e.documents})),
    documentos:documentos.map(d=>({id:d.document_id,titulo:d.title,emissor:d.issuer,disponivelEm:d.available_at,caminho:d.path,sha256:d.sha256,sintetico:true})),
    leituras:leituras.map(l=>({id:l.record_id,dia:l.date_local,ponto:l.meter_id,volume:l.volume_m3,unidade:l.unit,fonte:l.source_id,documento:l.evidence_id,disponivelEm:l.available_at})),
    lancamentos:lancamentos.map(l=>({id:l.registro_id,evento:l.event_id,registradoEm:l.recorded_at,ator:l.actor,tipo:l.tipo,referenciaCentavos:l.valor_referencia_usd,transacao:l.transaction_id||null,pedido:l.request_id||null,documento:l.evidence_id,recebidoCentavos:l.delta_recebido_confirmado_usd,garantiaCentavos:l.delta_saldo_garantia_usd,pedidoCentavos:l.delta_pedido_em_curso_usd,conciliacaoCentavos:l.delta_em_conciliacao_usd}))};
  const hashConteudo=sha256(serializar(pacote));
  const saida=`// Gerado por ferramentas/compilar_dados.ts. Não editar.\nimport type { Pacote } from '../dominio/tipos';\nexport const pacote = ${JSON.stringify(pacote,null,2)} satisfies Pacote;\nexport const hashConteudo = '${hashConteudo}';\n`;
  gravar(seguro(base,'src/gerado/pacote.ts'),saida,{verificar});
  exigir(obrigacoes.W1.alerta_inicio_inclusivo===cenario.alert.start_inclusive && obrigacoes.W1.alerta_fim_exclusivo===cenario.alert.end_exclusive,'Janela de alerta divergente entre cenario e obrigacoes');
  const contribution=cenario.monetary.contribution;
  const initialGuarantee=cenario.monetary.initial_guarantee;
  if(contribution===undefined || initialGuarantee===undefined) throw new Error('Valores monetários base ausentes em cenario.monetary');
  exigir(centavos(obrigacoes.F1.valor_usd)===centavos(contribution) && centavos(obrigacoes.G1.cobertura_inicial_usd)===centavos(initialGuarantee),'Valores F1/G1 divergentes entre cenario e obrigacoes');
  exigir(obrigacoes.T1.devedor_atual===obrigacoes.F1.devedor && Boolean(cenario.actors[obrigacoes.T1.devedor_atual]) && Boolean(cenario.actors[obrigacoes.T1.comprador_pretendido]),'Atores de continuidade inválidos');
  const faixaMatch=obrigacoes.W1.envelope_didatico.match(/\[(\d+\.\d+)\*V,\s*(\d+\.\d+)\*V\]/);
  if(!faixaMatch || !faixaMatch[1] || !faixaMatch[2]) throw new Error('Envelope didático de W1 não reconhecido');
  const faixaInferiorPct=centavos(faixaMatch[1]);
  const faixaSuperiorPct=centavos(faixaMatch[2]);
  exigir(faixaInferiorPct===98 && faixaSuperiorPct===102,'Faixa percentual de W1 divergente');
  const offsetInverno=obrigacoes.F1.vencimento.slice(-6);
  if(offsetInverno!=='-05:00') throw new Error('Offset padrão de vencimento incompatível');
  exigir(obrigacoes.F1.vencimento.endsWith('T17:00:00-05:00') && obrigacoes.G1.recomposicao_ate.endsWith('T17:00:00-05:00'),'Hora limite de vencimento incompatível');
  const alertaInicioInstante=instante.parse(`${cenario.alert.start_inclusive}T00:00:00${offsetInverno}`);
  const alertaFimInstante=instante.parse(`${cenario.alert.end_exclusive}T00:00:00${offsetInverno}`);
  const eventoNotificacao=eventos.find(e=>e.action==='issue_financial_notice');
  const eventoHonra=eventos.find(e=>e.event_id===obrigacoes.G1.honra && e.action==='confirm_settlement');
  if(!eventoNotificacao || !eventoHonra) throw new Error('Eventos de notificação/honra ausentes');
  const curaDiasUteis=contarDiasUteisEntre(eventoNotificacao.recorded_at.slice(0,10),obrigacoes.F1.cura_termina.slice(0,10));
  const recomposicaoDiasUteis=contarDiasUteisEntre(eventoHonra.recorded_at.slice(0,10),obrigacoes.G1.recomposicao_ate.slice(0,10));
  const devedorNome=((cenario.actors[obrigacoes.T1.devedor_atual] ?? '').split(' — ')[0] ?? '').trim();
  exigir(devedorNome.length>0,'Nome do devedor vazio');
  const parametros:ParametrosCenario={
    fuso:cenario.timezone,
    agua:{competencia:obrigacoes.W1.mes,ponto:'UM-01',unidade:'m3',alertaInicioInclusivo:cenario.alert.start_inclusive,alertaFimExclusivo:cenario.alert.end_exclusive,alertaInicioInstante,alertaFimInstante,alertaDocumentoFonte:cenario.alert.source_document,alertaBase:cenario.alert.basis,orcamentoDiarioNormalM3:obrigacoes.W1.normal_m3_por_dia_do_bloco,orcamentoDiarioAlertaM3:obrigacoes.W1.alerta_m3_por_dia_do_bloco,faixaInferiorPct,faixaSuperiorPct},
    financeiro:{devidoCentavos:centavos(obrigacoes.F1.valor_usd),garantiaInicialCentavos:centavos(obrigacoes.G1.cobertura_inicial_usd),vencimentoAporte:obrigacoes.F1.vencimento,curaDiasUteis,curaTermina:obrigacoes.F1.cura_termina,recomposicaoDiasUteis,horaLimiteLocal:'17:00:00',offsetPadraoInverno:offsetInverno,instrumentoGarantia:obrigacoes.G1.instrumento,garantiaValidadeAte:obrigacoes.G1.validade_ate,pactoCustodiaRecursos:obrigacoes.G1.pacto_custodia_recursos},
    continuidade:{devedorAtorId:obrigacoes.T1.devedor_atual,devedorNome,compradorPretendidoAtorId:obrigacoes.T1.comprador_pretendido}
  };
  gravar(seguro(base,'src/gerado/parametros.ts'),`// Gerado por ferramentas/compilar_dados.ts. Não editar.\nimport type { ParametrosCenario } from '../dominio/tipos';\nexport const parametros = ${JSON.stringify(parametros,null,2)} satisfies ParametrosCenario;\n`,{verificar});
  // O shell importa somente identificação, E00 e D01, sem montar o conjunto futuro no DOM.
  const doc=porDoc.get('D01')!;
  const abertura={acordo:pacote.id,versao:pacote.versao,instante:eventos[0].recorded_at,fuso:pacote.fuso,hash:hashConteudo,documento:pacote.documentos.find(d=>d.id==='D01')!};
  gravar(seguro(base,'src/gerado/abertura.ts'),`// Gerado; abertura conferida sem snapshots esperados.\nexport const abertura = ${JSON.stringify(abertura,null,2)} as const;\n`,{verificar});
  const tabela=`\n\n## Metadados de navegação\n\nTabela derivada do manifesto; não integra o extrato original.\n\n| Campo | Valor |\n| --- | --- |\n| Referência | ${doc.document_id} |\n| Emissor (chave) | ${doc.issuer} |\n| Disponibilidade | ${doc.available_at} |\n`;
  gravar(seguro(base,'src/gerado/documento-abertura.ts'),`// Extrato intacto seguido de metadados identificados; origem por hash no manifesto.\nexport default ${JSON.stringify(conteudos.get('D01')!+tabela)};\n`,{verificar});
  const idsDocumentos=documentos.map(d=>d.document_id).sort(compararTexto);
  const dirDocumentos=seguro(base,'src/gerado/documentos');
  if(!verificar) fs.mkdirSync(dirDocumentos,{recursive:true});
  for(const id of idsDocumentos) {
    const md=conteudos.get(id);
    if(md===undefined) throw new Error(`Conteúdo do documento ausente: ${id}`);
    gravar(
      seguro(base,`src/gerado/documentos/${id}.ts`),
      `// Gerado por ferramentas/compilar_dados.ts. Não editar.\nexport default ${JSON.stringify(md)};\n`,
      {verificar},
    );
  }
  const entradasIndice=idsDocumentos.map(id=>{
    const chave=/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(id)?id:JSON.stringify(id);
    return `  ${chave}: () => import('./${id}'),`;
  }).join('\n');
  const indiceDocumentos=`// Gerado por ferramentas/compilar_dados.ts. Não editar.\nexport const carregarDocumento: Readonly<Record<string, () => Promise<{ default: string }>>> = {\n${entradasIndice}\n};\n`;
  gravar(seguro(base,'src/gerado/documentos/index.ts'),indiceDocumentos,{verificar});
  if(verificar) {
    const esperados=new Set<string>([...idsDocumentos.map(id=>`${id}.ts`),'index.ts']);
    const sobrando=fs
      .readdirSync(dirDocumentos,{withFileTypes:true})
      .filter(e=>!e.isFile() || !esperados.has(e.name))
      .map(e=>(e.isDirectory()?`${e.name}/`:e.name))
      .sort(compararTexto);
    exigir(sobrando.length===0,`Arquivo(s) sobrando em src/gerado/documentos/: ${sobrando.join(', ')}`);
  }
  const sensibilidades=z.array(sensibilidadeSchema).min(1).parse(csv(ler('dados/sensibilidades.csv')));
  const economiaTresAnos=z.array(economiaTresAnosSchema).min(1).parse(csv(ler('dados/economia_tres_anos.csv')));
  unicos(sensibilidades.map(s=>s.scenario),'Sensibilidades');
  const cenarioBase=sensibilidades.find(s=>s.scenario==='base');
  exigir(cenarioBase,'Cenário base ausente em sensibilidades.csv');
  exigir(cenarioBase.extra_annual_usd===0,'Cenário base possui extraordinários incompatíveis com economia_tres_anos.csv');
  exigir(cenarioBase.discount_rate===0,'Cenário base possui taxa de desconto incompatível com economia_tres_anos.csv');
  exigir(economiaTresAnos.length===cenarioBase.years,'Número de anos de economia_tres_anos.csv diverge do cenário base');
  for(const [i,linha] of economiaTresAnos.entries()) {
    const anoEsperado=i+1;
    exigir(linha.year===anoEsperado,`Ano inesperado em economia_tres_anos.csv: esperado ${anoEsperado}, obtido ${linha.year}`);
    exigir(linha.alternative_usd===cenarioBase.alternative_annual_usd,`Alternativa anual do ano ${anoEsperado} diverge do cenário base`);
    exigir(linha.pacto_recurring_usd===cenarioBase.annual_fee_usd,`Assinatura recorrente do ano ${anoEsperado} diverge do cenário base`);
    exigir(linha.retained_usd===cenarioBase.retained_usd,`Custos retidos do ano ${anoEsperado} divergem do cenário base`);
    const implantacaoEsperada=anoEsperado===1?cenarioBase.setup_usd:0;
    exigir(linha.setup_usd===implantacaoEsperada,`Implantação do ano ${anoEsperado} diverge do cenário base`);
  }
  const cenariosEconomia: readonly { readonly id: string; readonly parametros: ParametrosEconomia }[] = sensibilidades.map(s=>({
    id:s.scenario,
    parametros:{
      implantacaoCentavos:s.setup_usd,
      assinaturaAnualCentavos:s.annual_fee_usd,
      retidosAnualCentavos:s.retained_usd,
      alternativaAnualCentavos:s.alternative_annual_usd,
      anos:s.years,
      taxaDesconto:s.discount_rate,
      extraordinariosAnualCentavos:s.extra_annual_usd,
    },
  }));
  const saidaEconomia=`// Gerado por ferramentas/compilar_dados.ts. Não editar.\nexport interface CenarioEconomiaGerado {\n  readonly id: string;\n  readonly parametros: {\n    readonly implantacaoCentavos: number;\n    readonly assinaturaAnualCentavos: number;\n    readonly retidosAnualCentavos: number;\n    readonly alternativaAnualCentavos: number;\n    readonly anos: number;\n    readonly taxaDesconto: number;\n    readonly extraordinariosAnualCentavos: number;\n  };\n}\nexport const cenariosEconomia: readonly CenarioEconomiaGerado[] = ${JSON.stringify(cenariosEconomia,null,2)};\n`;
  gravar(seguro(base,'src/gerado/economia.ts'),saidaEconomia,{verificar});
  const manifesto={schema:1,cenario:cenario.agreement_id,versao:cenario.version,hashConteudo,entradas,versoesFerramentas:json(seguro(base,'package.json')).devDependencies,capitulos:{origem:'cenario.json scenes S1–S5; roteiro §4; design/branding/DESIGN.md §5',ordem:'índice zero do array canônico'},oraculo:{origem:'estados_esperados.json',uso:'verificação de pacote; ausente da saída de runtime'},selecoes:{leituras:'leituras_completas.csv; disponibilidade por registro; parciais/tardia são exportações redundantes e não são somadas'}};
  gravar(seguro(base,'src/gerado/manifesto-build.json'),serializar(manifesto),{verificar});
  return {pacote,hashConteudo,manifesto,parametros,cenariosEconomia};
}
if(entrada(import.meta.url)){const r=compilar(raiz,process.argv.includes('--verificar'));console.log(`Pacote ${r.pacote.id} validado: 16 eventos, 16 referências de estado, 23 documentos; hash ${r.hashConteudo}`);}
