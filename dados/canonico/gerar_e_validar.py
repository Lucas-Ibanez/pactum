"""Gera e confere SOMENTE material sintetico do case Pacto. Sem rede/banco/sensor."""
from pathlib import Path
from datetime import date, datetime, timedelta
from decimal import Decimal
import csv
import hashlib
import json

ROOT = Path(__file__).resolve().parent
TZ = 'America/New_York'
MONEY_BASIS = 'USD constantes de 2026; narrativa ficticia em 2035'
BANNER = '**CENÁRIO SINTÉTICO — NORTE COMPASS. Não é documento real, assinatura, parecer jurídico ou instrução bancária. Todos os atores do caso são fictícios.**'

def dump(name, data):
    path = ROOT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def csv_write(name, rows):
    path = ROOT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

def add_business_days(start, count):
    """Calendario ficticio: segunda a sexta. Nao e calendario bancario oficial."""
    day = date.fromisoformat(start)
    for _ in range(count):
        day += timedelta(days=1)
        while day.weekday() >= 5:
            day += timedelta(days=1)
    return day.isoformat()

def water_result(rows):
    by_day = {}
    for row in rows:
        d = date.fromisoformat(row['date_local'])
        if d.year != 2035 or d.month != 11 or row['meter_id'] != 'UM-01':
            raise ValueError('Fronteira ou periodo incorreto')
        if d in by_day:
            raise ValueError('Dia duplicado exige revisao, nao soma silenciosa')
        volume = Decimal(str(row['volume_m3']))
        if volume < 0:
            raise ValueError('Volume negativo fora do protocolo')
        by_day[d] = volume
    result = {}
    for block, days, rate in [('normal', list(range(1, 11)) + list(range(21, 31)), 500),
                              ('alert', list(range(11, 21)), 350)]:
        expected = [date(2035, 11, day) for day in days]
        selected = [by_day[d] for d in expected if d in by_day]
        total = sum(selected, Decimal('0'))
        low, high = total * Decimal('.98'), total * Decimal('1.02')
        budget = len(expected) * rate
        complete = len(selected) == len(expected)
        if low > budget:
            status = 'above_rule' if complete else 'above_rule_from_partial_lower_bound'
        elif not complete:
            status = 'insufficient_evidence'
        elif high <= budget:
            status = 'within_rule'
        else:
            status = 'inconclusive_band'
        result[block] = dict(expected_days=len(expected), observed_days=len(selected),
                             observed_m3=float(total), budget_m3=budget,
                             interval_low_m3=float(low), interval_high_m3=float(high),
                             evidence='complete_for_synthetic_test' if complete else 'partial', status=status)
    result['observed_total_m3'] = sum(float(v) for v in by_day.values())
    result['full_month_total_m3'] = result['observed_total_m3'] if len(by_day) == 30 else None
    return result

actors = {
 'owner': 'Campus Horizonte LLC — devedor, pagador da Pacto e responsavel pela correcao',
 'operator': 'Horizonte Operacoes LLC — acesso operacional e apresentacao de contestacao',
 'municipality': 'Municipio ficticio de Vale Horizonte — fiscal do acordo e encaminhamento hidrico',
 'foundation': 'Fundacao Horizonte Comunitario — administra Fundo Horizonte e e beneficiaria da garantia',
 'supplier': 'Servico de Abastecimento de Vale Horizonte (SAVH) — boletim e registros UM-01',
 'pacto': 'Pacto — prepara, calcula, verifica rotina e coordena; nao decide direitos controversos',
 'expert': 'Nucleo Verifica Agua — especialista externo designado para questao tecnica',
 'bank': 'Banco Demonstrativo do Vale — emissor ficticio da garantia e confirmacao de liquidacao',
 'buyer': 'Nova Horizonte LLC — compradora pretendida do ativo, ainda nao devedora',
 'viewer': 'Avaliador — percorre o replay; nao executa atos reais nem representa os atores'
}
permissions = {
 'open_review': ['pacto'], 'communicate_finding': ['pacto'],
 'refresh_guarantee_status': ['bank'],
 'issue_alert': ['supplier'], 'publish_meter_record': ['supplier'],
 'prepare_routine_finding': ['pacto'], 'submit_contestation': ['owner', 'operator'],
 'issue_technical_opinion': ['expert'], 'request_corrective_plan': ['municipality'],
 'submit_corrective_plan': ['owner'], 'acknowledge_plan_receipt': ['municipality'],
 'issue_financial_notice': ['foundation'], 'prepare_draw_package': ['pacto'],
 'authorize_draw': ['foundation'], 'accept_draw_documents': ['bank'],
 'confirm_settlement': ['bank'], 'confirm_beneficiary_credit': ['foundation'], 'prepare_transition_review': ['pacto'],
 'announce_asset_sale': ['owner', 'buyer']
}

# Documento = titulo, emissor, disponibilidade no replay, conteudo pedagogico.
docs = {
 'D01': ('Extratos do acordo HZ-2031-01', 'owner', '2031-01-01T12:00:00-05:00', '''Partes ficticias: Campus Horizonte LLC, Municipio de Vale Horizonte e Fundacao Horizonte Comunitario. Vigencia de 01/01/2031 a 31/12/2045. O operador esta sujeito ao anexo de acesso, mas o proprietario permanece devedor.

F1. Parcela de US$ 500.000 devida a Fundacao, conta segregada do programa Fundo Horizonte, em 30/11/2035 ate 17h local. O exemplo acompanha principal; nao calcula juros ou outros encargos. Beneficio incondicional ao desempenho hidrico.
F2. Notificacao financeira pela Fundacao; cinco dias uteis do calendario ficticio, contados do dia util seguinte ao recebimento, para cura. Persistindo saldo, titular pode apresentar pedido documental da garantia. Pacto somente prepara o expediente.
F3. Reposicao do valor utilizado da garantia em cinco dias uteis apos a honra informada pelo emissor. Sem recomposicao automatica. A cobertura minima e requisito continuo do acordo para aportes abrangidos pelo instrumento; a demo acompanha apenas a parcela de2035 e nao presume cobertura de qualquer obrigacao fora de sua vigencia.
W1. Uma ligacao UM-01; volumes diarios em m3. Condicao normal: orcamento de 500 m3 por dia normal. Alerta contratual: 350 m3 por dia abrangido. Somar cada categoria separadamente no mes; sem compensar alerta com folga normal. Nao e maximo diario ou limite instantaneo.
W2. Boletim SAVH da zona HZ ativa regra somente prospectivamente e em datas expressas. Nao e decreto estadual nem nova lei. A obrigacao decorre deste acordo ficticio.
W3. Contestacao tecnica ate o segundo dia util seguinte a comunicacao; especialista designado examina a questao. Fiscal encaminha pedido de plano com prazo expresso na comunicacao posterior. Recebimento do plano nao comprova execucao ou eficacia.
T1. Venda do ativo requer documentacao de assuncao e consentimentos previstos, acessos e garantia adequada para atestar condicoes contratuais de transicao. Cadastro nao transfere debito ou libera o anterior. A Pacto nao impede registro ou venda por poder proprio.
G1. Direitos de consulta, licenciamento, reclamacao e acesso a instancias competentes permanecem. Nenhuma declaracao geral de conformidade decorre deste acordo.'''),
 'D02': ('Designacao e competencias', 'municipality', '2035-01-02T10:00:00-05:00', '''As partes do acordo aprovam, no cenario, a Pacto para rotina delimitada e Nucleo Verifica Agua para revisao tecnica. Honorarios fixos por escopo sao financiados pelo proprietario em orcamento separado do beneficio.
Fundacao autoriza pedido da garantia como beneficiaria. Municipio encaminha cumprimento hidrico. Banco examina documentos e confirma liquidacao. Pacto nao tem mandato para movimentar contas ou decidir controversia juridica.
O pagador nao pode suprimir achado adverso. A entidade beneficiaria e o fiscal tem acesso aos documentos pertinentes; visao publica oculta contas e dados protegidos. Assessores de uma parte nao sao apresentados como verificadores neutros. Qualificacao e poderes aqui sao premissas ficticias, nao credenciais verificadas.'''),
 'D03': ('Protocolo sintetico de medicao e qualidade', 'expert', '2035-10-20T10:00:00-04:00', '''UM-01 mede volume fornecido pela unica ligacao abrangida. Exportacao diaria do SAVH com identificacao, data civil local America/New_York, unidade m3 e origem. Dias ausentes nunca sao zeros. Nao ha captaçao alternativa inferida.
Faixa didatica definida para cada total V: [0,98V; 1,02V]. Nao e intervalo estatistico ou incerteza metrologica validada. Dentro: cobertura completa e extremo superior <= orcamento. Acima: extremo inferior > orcamento. Se faltar dia, evidência parcial; so cabe achado limitado de excesso se o limite inferior ja o demonstrar. Caso contrario, insuficiente. Com cobertura completa e faixa cruzando limite, inconclusivo.
O cadastro sintetico indica verificacao do ponto, unidade, periodo e protocolo; nao autentica um sensor real. Se houver fatura mensal ou contador acumulado que permita reconstruir um valor ausente, examinar sua fronteira e suficiência; nao interpolar sem fundamento.
Dias sao civis locais, nao janelas fixas de 24h UTC. Dias com mudanca de horario de verao podem ter outra duracao; o volume de cada dia continua um agregado civil. Examinar timestamps e nao presumir uma janela de 24h para qualquer registro.'''),
 'D04': ('Boletim operacional SAVH HZ-2035-11', 'supplier', '2035-11-10T09:00:00-05:00', '''Emitido em 10/11/2035, sem retroatividade. Zona HZ, incluindo UM-01. Ativa alerta contratual de 11/11/2035 00:00 ate 21/11/2035 00:00, intervalo final exclusivo. Dias 11 a 20 inclusive. Retorno a condicao normal em 21/11.
Este e um boletim ficticio da prestadora local nomeada no acordo. Nao representa alerta estadual real, previsao de seca, decreto do governador ou poder da Pacto para alterar limites.'''),
 'D05': ('Manifesto da exportacao parcial de novembro', 'supplier', '2035-12-03T08:30:00-05:00', '''Arquivo dados/leituras_parciais.csv: 29 dias, UM-01; o dia 15/11 esta ausente por falha de exportacao. Volume observado 12.420 m3; total mensal completo desconhecido. Normal: 20 dias, 9.000 m3. Alerta: nove dias, 3.420 m3.
Sem acumulados de fronteira, fatura mensal ou arquivo completo disponiveis nesta etapa. A falta e de evidencia recebida, nao prova de que nao houve consumo nem de falha fisica do medidor.'''),
 'D06': ('Confirmacao de recebimento parcial', 'bank', '2035-11-30T15:10:00-05:00', '''Referencia SIM-TX-350. Liquidacao sintetica de US$ 350.000 em 30/11/2035, 15h10, da Campus Horizonte LLC para Fundacao Horizonte Comunitario, conta mascarada DEMO-***-01, finalidade parcela F1.
Beneficio recebido: US$ 350.000 de US$ 500.000. Nenhum honorario da Pacto esta nesta transferencia. Dinheiro recebido pela Fundacao nao comprova distribuicao a moradores ou impacto social.'''),
 'D07': ('Registro tardio UM-01 de 15/11', 'supplier', '2035-12-03T11:00:00-05:00', '''Registro SIM-UM01-20351115. Medicao de 15/11/2035 00:00 -05:00 a 16/11/2035 00:00 -05:00. Contador inicial 106.020 m3; final 106.600 m3; diferenca 580 m3. Janela de 24h, sem sobreposicao declarada no cenario.
Extrato de origem disponibilizado em 03/12 as 11h. A camada de evidencia recebida ganhou um registro; nao se alterou o valor medido de um registro anterior. Reexportacao completa v2 preserva o manifesto v1. Hash local verifica integridade do arquivo sintetico, nao autenticidade externa ou assinatura real.'''),
 'D08A': ('Comunicacao do achado hidrico', 'pacto', '2035-12-03T14:00:00-05:00', '''Com base no acordo W1-W3, boletim D04, protocolo D03 e registro D07, comunicar achado preliminar: bloco de alerta 4.000 m3, faixa sintetica 3.920-4.080, orcamento 3.500. Diferenca nominal 500 m3. Resultado nao equivale a dano causal.
Contestacao tecnica admitida ate 05/12/2035, 17h, segundo calendario ficticio. Nenhuma multa, corte ou suspensao financeira e executada por esta comunicacao.'''),
 'D08F': ('Notificacao financeira e recebimento', 'foundation', '2035-12-03T14:05:00-05:00', '''A Fundacao notifica saldo principal de US$ 150.000 da parcela vencida em 30/11, com base em F1-F2 e SIM-TX-350. Recebimento da notificacao pelo proprietario registrado em 03/12/2035 as 14h05.
Cura: cinco dias uteis do calendario ficticio, de 04/12 a 10/12, vencendo 10/12/2035 as 17h. Sem novo pagamento confirmado ate a autorizacao de 11/12. Esse prazo e inventado, nao regra geral da Pensilvania. A controvérsia hidrica nao suspende esta obrigacao financeira no cenario.'''),
 'D09': ('Contestacao da janela de leitura', 'operator', '2035-12-04T10:00:00-05:00', '''Operador, autorizado a apresentar questao tecnica por D02, questiona se os 580 m3 de D07 abrangem 48h em vez de 24h. Pede revisao da janela e eventual sobreposicao. E uma alegacao; nao e dado corrigido.
Resultado nominal permanece registrado, procedimento muda para contestado/em revisao. Pedidos financeiros relativos a F1 seguem independentes.'''),
 'D10': ('Parecer tecnico sobre a contestacao', 'expert', '2035-12-06T15:00:00-05:00', '''O especialista designado verifica intervalo D07: 24h, contador 106.020 a 106.600, variacao 580. Os demais dias tem identificadores distintos. No conjunto sintetico nao ha evidencia de duplicidade ou janela de 48h. Mantem-se 4.000 m3 no bloco de alerta e faixa 3.920-4.080 perante 3.500.
Parecer responde apenas a questao de medicao. Nao decide dano, multa, licenca ou controversia juridica. Assinatura e qualificacao nao sao reais.'''),
 'D11': ('Encaminhamento contratual apos revisao', 'municipality', '2035-12-07T10:00:00-05:00', '''O fiscal do acordo registra D10 e mantem o achado para o procedimento contratual sintetico. Solicita ao proprietario um plano para investigar causa e prevenir repeticao em futuros periodos, ate 12/12/2035 as 17h. Direitos de recurso permanecem.
Nao e ordem estadual de suspensao nem decisao judicial. A Pacto prepara e acompanha; o municipio atua apenas na competencia presumida pelo instrumento ficticio. O excesso de novembro nao desaparece com a entrega do plano.'''),
 'D12': ('Plano corretivo apresentado', 'owner', '2035-12-12T16:00:00-05:00', '''Proprietario apresenta plano: investigar causa operacional; revisar avisos internos associados ao boletim; definir responsavel por resposta; conferir exportacao diaria; apresentar evidencia de implementacao e proposta de nova verificacao ate 15/01/2036.
O documento nao afirma que equipamentos foram modificados, que a causa foi provada ou que os limites sao seguros. Nenhuma reducao retroativa do consumo e alegada.'''),
 'D13': ('Recebimento do plano e acompanhamento', 'municipality', '2035-12-13T10:00:00-05:00', '''Fiscal registra recebimento tempestivo de D12, anterior a 12/12 as 17h. Estado: plano apresentado; implementacao e eficacia pendentes. Novembro continua com achado acima da regra.
A proxima evidencia fica prevista para 15/01/2036, fora do replay principal. Receber o documento nao e aprovar engenharia, concluir remediacao ou emitir selo ambiental.'''),
 'D14': ('Autorizacao e expediente de acionamento', 'foundation', '2035-12-11T10:00:00-05:00', '''Titular Fundacao autoriza pedido SIM-REQ-150 por US$ 150.000. Base: D01 F1-F2, D06 recebido350, D08F notificado e prazo encerrado, D20 situacao atualizada. Declaracao sintetica: nenhum novo recebimento da parcela apos SIM-TX-350; saldo150 permanece devido. Nenhum outro pedido da mesma parcela esta aberto.
Pacto preparou o expediente e seus anexos. Autorizacao e da Fundacao. Destino: mesma conta segregada DEMO-***-01. Nao autoriza debito pela Pacto nem pagamento condicionado a silencio comunitario. Pedido nao e recebimento.'''),
 'D15': ('Aceite documental pelo banco', 'bank', '2035-12-12T11:00:00-05:00', '''Banco informa aceite documental sintetico de SIM-REQ-150 e processamento. Nenhum credito ao beneficiario foi confirmado nesta etapa.
Saldo formal remanescente do instrumento antes da liquidacao: US$ 500.000. Exposicao do pedido em curso: US$ 150.000. Controle interno para impedir novo pedido concorrente: US$ 350.000. Esse controle nao e atestado de reserva ou disponibilidade bancaria real.'''),
 'D16': ('Honra da garantia e credito a confirmar', 'bank', '2035-12-14T11:00:00-05:00', '''Referencia SIM-TX-GAR-150, vinculada a SIM-REQ-150. Banco informa honra por US$150.000 e baixa do instrumento. A Fundacao ainda nao confirmou credito. Recebido confirmado continua350.000;150.000 estao em conciliacao, sem novo acionamento sobre a mesma exposicao.
Cobertura remanescente350.000; pedido em exame zero; pagamento a confirmar150.000. Recomposicao150.000 ate21/12/2035 as17h, cinco dias uteis apos a honra informada. Nao inferir extincao juridica ou novo saldo cobravel de uma etapa de conciliacao. Banco honrar e Fundacao confirmar sao duas evidencias do mesmo fluxo, nao duas parcelas.'''),
 'D22': ('Confirmacao de credito pela beneficiaria', 'foundation', '2035-12-14T16:00:00-05:00', '''A Fundacao confirma credito sintetico de150.000 na conta segregada DEMO-***-01, referencia SIM-TX-GAR-150 e pedido SIM-REQ-150. Total confirmado da parcela:350.000 +150.000 =500.000. Saldo sem recebimento confirmado zero; pagamento em conciliacao zero.
A referencia e a mesma de D16; nao somar duas vezes. Cobertura permanece350.000; recomposicao150.000 no prazo ate21/12. Novembro segue com achado hidrico e plano em acompanhamento. Este recibo nao comprova distribuicao aos moradores.'''),
 'D17': ('Dossie de continuidade para venda anunciada', 'owner', '2035-12-17T09:00:00-05:00', '''Venda do ativo pretendida a Nova Horizonte LLC; ainda nao e mudanca concluida. Minuta de assuncao nao assinada; anuencias e novo acesso a dados pendentes; cobertura350 perante requisito500. Recomposicao de150 ainda esta no prazo ate21/12.
Estado: condicoes do acordo nao atestadas para transicao. Campus Horizonte LLC continua devedora no replay. Fundo recebeu500, achado de novembro permanece e plano esta em acompanhamento. A Pacto nao bloqueia venda, licenca ou registro por poder proprio.'''),
 'D18': ('Memoria economica ilustrativa', 'owner', '2035-01-02T11:00:00-05:00', '''Todas as entradas sao hipoteses, em USD constantes de 2026. Nao houve estudo de tempos, cotacao ou compra real.
Alternativa anual equivalente: responsabilidades retidas/assessores proprios50.000; coordenacao80.000; evidencia/reporte60.000; verificacao rotineira40.000; documentacao financeira20.000. Total250.000.
Com Pacto: assinatura120.000 + responsabilidades retidas50.000 anuais; implantacao60.000 uma vez. Tres anos: 60.000 +3x170.000=570.000 ante750.000. Diferenca180.000, equivalente60.000/ano, ou24%. Primeiro ano230.000; seguintes170.000. Sem desconto financeiro. Run rate economiza80.000/ano, diferente do equivalente60.000.
Custos diretos anuais hipoteticos da Pacto90.000: operacao/reconciliacao35.000; revisao tecnica25.000; dados/integracoes15.000; apoio e acesso10.000; seguranca/responsabilidade5.000. Contribuicao30.000 antes de fixos e tributos. Custo da implantacao nao foi orcado. Nao comparar margem de contribuicao com lucro liquido.'''),
 'D19': ('Ficha tecnica e achado preliminar', 'pacto', '2035-12-03T11:30:00-05:00', '''Fichas F1 e W1 estao aprovadas por D01-D03. Fonte recebida D05, complemento D07 e boletim D04. Dados suficientes para o teste sintetico: normal9.000/orcamento10.000; alerta4.000/orcamento3.500. Faixas:8.820-9.180 e3.920-4.080.
O total mensal13.000 nao basta para testar a regra especial; limite mensal normal15.000 e somente comparacao didatica, nao outro criterio alternativo de conformidade. Regra e resultado permanecem ligados a versoes. A Pacto nao concede quitacao geral.'''),
 'D20': ('Situacao atualizada antes do pedido', 'bank', '2035-12-11T08:45:00-05:00', '''Instrumento ficticio SIM-GAR-500, emitido em02/01/2035, vigente ate31/03/2036; beneficiaria Fundacao; devedor Campus Horizonte LLC. Cobertura remanescente500.000, sem outro pedido pendente informado no universo fechado do cenario.
Documentos exigidos: identificacao do titular, obrigacao e saldo, notificacao recebida, prazo de cura encerrado, declaracao atualizada de nao recebimento e autorizacao. Banco pode recusar documentacao insuficiente. O instrumento nao cobre dano hidrico nem garante solvencia ilimitada.'''),
 'D21': ('Extrato do instrumento de garantia SIM-GAR-500', 'bank', '2035-01-02T10:00:00-05:00', '''Emissao ficticia de 02/01/2035, cobertura inicial US$500.000, vigencia ate31/03/2036. Devedor Campus Horizonte LLC; beneficiaria Fundacao Horizonte Comunitario, conta segregada DEMO-***-01. Cobre saldo principal de F1 no acordo HZ-2031-01, nao dano hidrico.
Pedido exige titular e poderes, identificacao da obrigacao e saldo, notificacao recebida, prazo de cura encerrado e declaracao atual de nao recebimento, com anexos. Banco examina documentos e comunica aceite ou recusa; nao paga por resultado de um dashboard. Cada liquidacao reduz a cobertura, sem reposicao automatica. Confirmacao atualizada deve preceder o pedido.
Este extrato didatico nao especifica todas as clausulas que um banco real exigiria nem constitui instrumento executavel.''')
}

def make_event(eid, when, actor, action, documents):
    return dict(event_id=eid, recorded_at=when, actor=actor, action=action, documents=documents, synthetic=True)

events = [
 make_event('E00','2035-12-03T09:00:00-05:00','pacto','open_review',['D01','D02','D03','D04','D05','D06','D18','D21']),
 make_event('E01','2035-12-03T11:00:00-05:00','supplier','publish_meter_record',['D07']),
 make_event('E02','2035-12-03T11:30:00-05:00','pacto','prepare_routine_finding',['D19']),
 make_event('E03','2035-12-03T14:00:00-05:00','pacto','communicate_finding',['D08A']),
 make_event('E04','2035-12-03T14:05:00-05:00','foundation','issue_financial_notice',['D08F']),
 make_event('E05','2035-12-04T10:00:00-05:00','operator','submit_contestation',['D09']),
 make_event('E06','2035-12-06T15:00:00-05:00','expert','issue_technical_opinion',['D10']),
 make_event('E07','2035-12-07T10:00:00-05:00','municipality','request_corrective_plan',['D11']),
 make_event('E08','2035-12-11T08:45:00-05:00','bank','refresh_guarantee_status',['D20']),
 make_event('E09','2035-12-11T10:00:00-05:00','foundation','authorize_draw',['D14']),
 make_event('E10','2035-12-12T11:00:00-05:00','bank','accept_draw_documents',['D15']),
 make_event('E11','2035-12-12T16:00:00-05:00','owner','submit_corrective_plan',['D12']),
 make_event('E12','2035-12-13T10:00:00-05:00','municipality','acknowledge_plan_receipt',['D13']),
 make_event('E13','2035-12-14T11:00:00-05:00','bank','confirm_settlement',['D16']),
 make_event('E13B','2035-12-14T16:00:00-05:00','foundation','confirm_beneficiary_credit',['D22']),
 make_event('E14','2035-12-17T09:00:00-05:00','owner','announce_asset_sale',['D17'])
]

def replay(last_index):
    selected = events[:last_index+1]
    seen = {doc for event in selected for doc in event['documents']}
    rows = complete if 'D07' in seen else partial
    received, remaining, pending, transit = 350000, 500000, 0, 0
    if 'D14' in seen:
        pending = 150000
    if 'D16' in seen:
        remaining, pending, transit = 350000, 0, 150000
    if 'D22' in seen:
        received, transit = 500000, 0
    procedure = 'not_communicated'
    for doc, status in [('D08A','communicated'),('D09','contested'),('D10','technical_review_complete'),
                        ('D11','corrective_plan_requested'),('D12','plan_submitted'),('D13','implementation_pending')]:
        if doc in seen:
            procedure = status
    financial = 'partial_receipt'
    for doc,status in [('D08F','cure_period'),('D14','draw_authorized_not_received'),
                       ('D15','bank_documents_accepted_not_received'),('D16','bank_honored_credit_pending'),
                       ('D22','benefit_received')]:
        if doc in seen:
            financial = status
    if financial == 'cure_period' and selected[-1]['recorded_at'] > '2035-12-10T17:00:00-05:00':
        financial = 'cure_expired_balance_open'
    return dict(through_event=selected[-1]['event_id'],as_of=selected[-1]['recorded_at'],
                available_documents=sorted(seen), water=water_result(rows), water_procedure=procedure,
                routine_finding_issued='D19' in seen,
                financial_status=financial, benefit_due=500000, benefit_received=received,
                benefit_open=500000-received, guarantee_remaining=remaining, draw_pending=pending,
                payment_in_reconciliation=transit,
                financial_exposure_for_new_draw=max(0,500000-received-transit-pending),
                guarantee_control_for_new_requests=remaining-pending,
                guarantee_replenishment_due=max(0,500000-remaining),
                replenishment_deadline='2035-12-21T17:00:00-05:00' if 'D16' in seen else None,
                replenishment_overdue=False,
                transition='conditions_not_attested' if 'D17' in seen else 'not_announced',
                debtor='Campus Horizonte LLC', pacto_holds_community_money=False)

if __name__ == '__main__':
    (ROOT/'dados').mkdir(parents=True, exist_ok=True)
    (ROOT/'documentos').mkdir(parents=True, exist_ok=True)
    complete = []
    for day in range(1,31):
        alert = 11 <= day <= 20
        volume = 580 if day == 15 else (380 if alert else 450)
        complete.append(dict(record_id=f'SIM-UM01-203511{day:02d}', date_local=f'2035-11-{day:02d}',
                             meter_id='UM-01', volume_m3=volume, unit='m3', source_id='SAVH-DEMO',
                             evidence_id='D07' if day == 15 else 'D05',
                             available_at='2035-12-03T11:00:00-05:00' if day==15 else '2035-12-03T08:30:00-05:00',
                             synthetic=True))
    partial=[row for row in complete if row['date_local']!='2035-11-15']
    csv_write('dados/leituras_parciais.csv',partial)
    csv_write('dados/leitura_tardia.csv',[row for row in complete if row['date_local']=='2035-11-15'])
    csv_write('dados/leituras_completas.csv',complete)
    csv_write('dados/economia_tres_anos.csv',[
        dict(year=i,alternative_usd=250000,pacto_recurring_usd=120000,retained_usd=50000,
             setup_usd=60000 if i==1 else 0,total_with_pacto_usd=230000 if i==1 else 170000,
             difference_usd=20000 if i==1 else 80000,money_basis='constant_2026',synthetic=True)
        for i in range(1,4)])
    sensitivities=[]
    for label,setup,fee,retained,alternative,years,rate,extra in [
        ('base',60000,120000,50000,250000,3,0,0),
        ('alternativa190',60000,120000,50000,190000,3,0,0),
        ('alternativa130',60000,120000,50000,130000,3,0,0),
        ('retidos80',60000,120000,80000,250000,3,0,0),
        ('implantacao120',120000,120000,50000,250000,3,0,0),
        ('dois_anos',60000,120000,50000,250000,2,0,0),
        ('desconto10',60000,120000,50000,250000,3,.10,0),
        ('extra30',60000,120000,50000,250000,3,0,30000),
        ('preco150_retidos70',60000,150000,70000,250000,3,0,0),
        ('conjunto_desfavoravel',120000,120000,80000,220000,3,0,0)]:
        factor=sum((1+rate)**(-t) for t in range(1,years+1))
        annual=fee+retained+extra+setup/factor
        sensitivities.append(dict(scenario=label,setup_usd=setup,annual_fee_usd=fee,
             retained_usd=retained,alternative_annual_usd=alternative,years=years,
             discount_rate=rate,extra_annual_usd=extra,annual_equivalent_usd=round(annual,2),
             difference_annual_equivalent_usd=round(alternative-annual,2),synthetic=True))
    csv_write('dados/sensibilidades.csv',sensitivities)
    inference=dict(kind='optional_counterfactual_not_main_timeline',synthetic=True,
        compatible_boundaries_assumed=True,monthly_nominal_m3=13000,normal_nominal_m3=9000,
        observed_29_days_m3=12420,alert_nominal_inferred_m3=4000,
        alert_conservative_low_m3=3560,alert_conservative_high_m3=4440,
        missing_day_nominal_residual_m3=580,missing_day_conservative_low_m3=71.6,
        missing_day_conservative_high_m3=1088.4,
        notice_rule='Se houver fonte suficiente em04/12, tres dias uteis levam a07/12; nao reiniciar em07/12 so porque chegou evidencia direta.',
        limitations='Nao e medicao independente nem dado diario recuperado; nao faz parte do replay principal.')
    dump('dados/inferencia_opcional.json',inference)
    doc_manifest=[]
    for doc,(title,issuer,available,body) in docs.items():
        rel=f'documentos/{doc}.md'
        content=f'# {doc} — {title}\n\n{BANNER}\n\n**Emissor fictício:** {actors[issuer]}  \n**Disponível no replay:** {available}  \n**Fuso:** {TZ}  \n**Base monetária:** {MONEY_BASIS}\n\n{body}\n'
        (ROOT/rel).write_text(content,encoding='utf-8')
        doc_manifest.append(dict(document_id=doc,title=title,issuer=issuer,available_at=available,
                                 path=rel,sha256=hashlib.sha256(content.encode()).hexdigest(),synthetic=True))
    scenario=dict(version='2.0',synthetic=True,legal_validation=False,production_software=False,
                  geography={'country':'USA','state':'Pennsylvania','county_reference':'Lancaster',
                             'municipality':'Vale Horizonte — ficticio','coordinates':None},
                  timezone=TZ,money_basis=MONEY_BASIS,agreement_id='HZ-2031-01',actors=actors,
                  permissions=permissions,alert={'start_inclusive':'2035-11-11','end_exclusive':'2035-11-21',
                                               'source_document':'D04','basis':'express_synthetic_contract'},
                  monetary={'contribution':500000,'initial_receipt':350000,'draw_request':150000,
                            'initial_guarantee':500000,'implementation_fee':60000,'annual_fee':120000,
                            'client_retained_annual':50000,'comparison_annual':250000,
                            'pacto_direct_annual_hypothesis':90000},
                  scenes=[{'scene':'S0','events':[],'topic':'empresa e comprador'},
                          {'scene':'S1','events':['E00'],'topic':'fecho com evidencia incompleta'},
                          {'scene':'S2','events':['E01','E02','E03','E04'],'topic':'regra e achado'},
                          {'scene':'S3','events':['E05','E06','E07'],'topic':'contestacao e encaminhamento'},
                          {'scene':'S4','events':['E08','E09','E10','E11','E12','E13','E13B'],'topic':'beneficio e garantia'},
                          {'scene':'S5','events':['E14'],'topic':'continuidade pendente'},
                          {'scene':'S6','events':[],'topic':'economia e dependencias'}])
    dump('cenario.json',scenario)
    dump('eventos.json',events)
    dump('documentos_manifesto.json',doc_manifest)
    states=[replay(i) for i in range(len(events))]
    dump('estados_esperados.json',states)
    checks={}
    def check(name,condition):
        checks[name]=bool(condition)
        if not condition:
            raise AssertionError(name)
    p,f=states[0]['water'],states[-1]['water']
    check('29_dias_iniciais_30_finais',len(partial)==29 and len(complete)==30)
    check('sem_total_mensal_antes_evidencia',p['observed_total_m3']==12420 and p['full_month_total_m3'] is None)
    check('alerta_inicial_inconclusivo',p['alert']['status']=='insufficient_evidence' and p['alert']['observed_m3']==3420)
    check('total_final_13000',f['full_month_total_m3']==13000)
    check('normal_9000_10000',f['normal']['observed_m3']==9000 and f['normal']['budget_m3']==10000)
    check('alerta_4000_3500',f['alert']['observed_m3']==4000 and f['alert']['budget_m3']==3500)
    check('faixa_alerta_acima',f['alert']['interval_low_m3']==3920 and f['alert']['interval_high_m3']==4080)
    check('contestacao_nao_apaga_resultado',states[5]['water']['alert']['status']=='above_rule' and states[5]['water_procedure']=='contested')
    check('calculo_nao_equivale_a_ficha_emitida',not states[1]['routine_finding_issued'] and states[2]['routine_finding_issued'])
    check('cura_expirada_antes_pedido',states[8]['financial_status']=='cure_expired_balance_open')
    check('pedido_nao_e_recebimento',states[9]['benefit_received']==350000 and states[9]['draw_pending']==150000)
    check('aceite_nao_e_recebimento',states[10]['benefit_received']==350000 and states[10]['guarantee_remaining']==500000)
    check('controle_pedido_em_curso',states[10]['guarantee_control_for_new_requests']==350000)
    check('honra_nao_e_credito_confirmado',states[13]['benefit_received']==350000 and states[13]['payment_in_reconciliation']==150000)
    check('transito_impede_novo_pedido_mesma_exposicao',states[13]['financial_exposure_for_new_draw']==0)
    check('credito_soma_uma_vez',states[14]['benefit_received']==500000 and states[14]['benefit_open']==0)
    check('garantia_baixa150',states[13]['guarantee_remaining']==350000 and states[13]['guarantee_replenishment_due']==150000)
    check('prazos_cura_reposicao',add_business_days('2035-12-03',5)=='2035-12-10' and add_business_days('2035-12-14',5)=='2035-12-21')
    check('venda_nao_transfere_devedor',states[-1]['transition']=='conditions_not_attested' and states[-1]['debtor']=='Campus Horizonte LLC')
    check('recomposicao_em_prazo',states[-1]['as_of']<states[-1]['replenishment_deadline'] and not states[-1]['replenishment_overdue'])
    check('plano_nao_e_remediacao',states[-1]['water_procedure']=='implementation_pending' and f['alert']['status']=='above_rule')
    check('economia_3anos',60000+3*(120000+50000)==570000 and 3*250000-570000==180000)
    check('equivalente_anual_24porcento',180000/3==60000 and 60000/250000==.24)
    check('margem_apenas_contribuicao',(120000-90000)/120000==.25)
    check('inferencia_bloco_envelope',13000*Decimal('.98')-9000*Decimal('1.02')==3560 and 13000*Decimal('1.02')-9000*Decimal('.98')==4440)
    check('residuo_nominal_nao_exato',13000*Decimal('.98')-12420*Decimal('1.02')==Decimal('71.60') and 13000*Decimal('1.02')-12420*Decimal('.98')==Decimal('1088.40'))
    check('inferencia_sensivel_a_faixa',13000*Decimal('.97')-9000*Decimal('1.03')==3340)
    check('primeira_evidencia_suficiente_inicia_prazo',add_business_days('2035-12-04',3)=='2035-12-07')
    check('sensibilidade_desfavoravel',sensitivities[-1]['difference_annual_equivalent_usd']==-20000)
    check('anuidade_com_desconto',abs(sensitivities[6]['annual_equivalent_usd']-194126.89)<.01)
    check('ordem_temporal',all(a['recorded_at']<b['recorded_at'] for a,b in zip(events,events[1:])))
    registry={d['document_id']:d for d in doc_manifest}
    check('referencias_existentes',all(d in registry for e in events for d in e['documents']))
    check('sem_documento_futuro_no_evento',all(registry[d]['available_at']<=e['recorded_at'] for e in events for d in e['documents']))
    check('papeis_autorizados',all(e['actor'] in permissions.get(e['action'],[]) for e in events))
    # Guardas de casos adversos relevantes; nao sao prova de producao.
    almost=[dict(r) for r in complete]
    for row in almost:
        if 11<=int(row['date_local'][-2:])<=20:
            row['volume_m3']=350
    check('faixa_cruza_limite_inconclusiva',water_result(almost)['alert']['status']=='inconclusive_band')
    excessive=[dict(r) for r in partial]
    for row in excessive:
        if 11<=int(row['date_local'][-2:])<=20:
            row['volume_m3']=500
    check('falta_nao_impede_achado_ja_demonstravel',water_result(excessive)['alert']['status']=='above_rule_from_partial_lower_bound')
    try:
        water_result(complete+[complete[0]])
        duplicate_rejected=False
    except ValueError:
        duplicate_rejected=True
    check('dia_duplicado_rejeitado',duplicate_rejected)
    settlement_ids=set(); credited=350000
    for tx_id in ['SIM-TX-GAR-150','SIM-TX-GAR-150']:
        if tx_id not in settlement_ids:
            credited+=150000
            settlement_ids.add(tx_id)
    check('mensagem_credito_duplicada_nao_duplica',credited==500000)
    dump('validacao.json',{'synthetic':True,'checks':checks,'passed':sum(checks.values()),'total':len(checks),
                          'limits':'Verifica aritmetica e coerencia do material; nao prova validade juridica, origem real ou mercado.'})
    (ROOT/'README.md').write_text('''# Pacto — pacote sintético do roteiro consolidado v2

**Somente cenário do case Norte Compass. Não contém dados, documentos, assinaturas ou integrações reais.**

Leia `pacto_roteiro-mvp_consolidado_v2.md` para narrativa, criterios, analise cruzada e limites. Este pacote substitui os arquivos do roteiro v1 para construir o percurso consolidado.

## Conteúdo

- `cenario.json`: definições e permissões sem usuários reais.
- `eventos.json`: 16 eventos em ordem de conhecimento, incluindo honra e credito confirmado separados.
- `estados_esperados.json`: resultado por etapa do replay.
- `dados/leituras_parciais.csv`: 29 dias; não contém 15/11 nem contador acumulado.
- `dados/leitura_tardia.csv`: registro disponível somente em E01.
- `dados/leituras_completas.csv`: 30 dias; não usar para renderizar o estado inicial.
- `dados/economia_tres_anos.csv`: custos hipotéticos, em USD constantes de 2026.
- `documentos/`: extratos didáticos com marcação sintética em todos os arquivos.
- `documentos_manifesto.json`: IDs, disponibilidade, autores fictícios e hashes locais; hash não prova autenticidade.
- `gerar_e_validar.py`: gerador e verificações, somente Python padrão, sem rede.
- `validacao.json`: resultado das verificações executadas.

Execute `python3 gerar_e_validar.py` nesta pasta para reproduzir dados, documentos e conferências. Não executa qualquer transação. O calendário é fictício, de segunda a sexta, sem feriados nos intervalos usados. A data civil e o fuso são America/New_York; a base monetária é constante de 2026.

O replay é determinístico e seus atores são fictícios. Avançar a história revela ações predefinidas; o avaliador não ganha permissão para autorizar recursos. Regras de permissão aqui são especificação e validação de conteúdo, não autenticação de produção.
''',encoding='utf-8')
    print(json.dumps({'checks_passed':sum(checks.values()),'checks_total':len(checks),
                      'documents':len(docs),'events':len(events),'root':str(ROOT)},ensure_ascii=False))
