"""Pacto — gerador e verificador do cenário sintético do MVP (Campus Horizonte, 2035).
Tudo aqui é FICTÍCIO. Gera CSVs e confere invariantes (somas, blocos, dias úteis, contas financeiras).
Uso: python3 gerar_cenario.py  → escreve CSVs em ./dados e imprime checagens.
"""
import csv, datetime as dt, os
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/New_York")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dados")
os.makedirs(OUT, exist_ok=True)

# ---------------- Calendário contratual (definição fictícia do Acordo) ----------------
# "Dia Útil": segunda a sexta, exceto feriados federais dos EUA (lista fixada no anexo do Acordo fictício).
FERIADOS = {dt.date(2035, 11, 12),  # Veterans Day observado (11/11 cai no domingo)
            dt.date(2035, 11, 22),  # Thanksgiving
            dt.date(2035, 12, 25),  # Natal
            dt.date(2036, 1, 1),    # Ano-Novo
            dt.date(2036, 1, 21)}   # MLK Day (3ª segunda de jan/2036)

def util(d): return d.weekday() < 5 and d not in FERIADOS

def prox_util(d):
    while not util(d): d += dt.timedelta(days=1)
    return d

def mais_dias_uteis(inicio, n):
    """n-ésimo dia útil contado a partir do dia seguinte a 'inicio'."""
    d, k = inicio, 0
    while k < n:
        d += dt.timedelta(days=1)
        if util(d): k += 1
    return d

# MLK 2036: terceira segunda de janeiro
jan = [dt.date(2036, 1, i) for i in range(1, 32) if dt.date(2036, 1, i).weekday() == 0]
assert jan[2] == dt.date(2036, 1, 21), jan

# ---------------- Água: UM-01, novembro de 2035 ----------------
ALERTA = set(range(11, 21))          # 11 a 20 inclusive
ORC_NORMAL, ORC_ALERTA = 500, 350
FAIXA = 0.02
leituras = []
for dia in range(1, 31):
    data = dt.date(2035, 11, dia)
    bloco = "alerta" if dia in ALERTA else "normal"
    if bloco == "normal": v = 450
    else: v = 580 if dia == 15 else 380
    disponivel = dt.datetime.combine(data + dt.timedelta(days=1), dt.time(9, 0), TZ)
    if dia == 15:
        leituras.append(dict(data=data.isoformat(), medidor="UM-01", bloco=bloco, versao=1, valor_m3="",
                             estado="ausente", origem="feed diário AAVH", disponivel_em=disponivel.isoformat(),
                             motivo="registrador sem dados do dia (falha de comunicação)", doc="DOC-05"))
        leituras.append(dict(data=data.isoformat(), medidor="UM-01", bloco=bloco, versao=2, valor_m3=v,
                             estado="recuperado-validado", origem="registro recuperado do datalogger, validado pela AAVH",
                             disponivel_em=dt.datetime(2035, 12, 7, 11, 0, tzinfo=TZ).isoformat(),
                             motivo="recuperação do registrador; substitui ausência da v1", doc="DOC-07"))
    else:
        leituras.append(dict(data=data.isoformat(), medidor="UM-01", bloco=bloco, versao=1, valor_m3=v,
                             estado="válido", origem="feed diário AAVH", disponivel_em=disponivel.isoformat(),
                             motivo="", doc="DOC-05"))

with open(f"{OUT}/leituras_um01_nov2035.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(leituras[0].keys())); w.writeheader(); w.writerows(leituras)

def blocos(ate_versao_15):
    soma = {"normal": [0, 0], "alerta": [0, 0]}  # [volume, dias com dado]
    for r in leituras:
        if r["data"] == "2035-11-15" and r["versao"] != ate_versao_15: continue
        if r["valor_m3"] == "": continue
        soma[r["bloco"]][0] += r["valor_m3"]; soma[r["bloco"]][1] += 1
    return soma

def teste(vol, orc, completo):
    lo, hi = vol * (1 - FAIXA), vol * (1 + FAIXA)
    if not completo:
        # dados presentes só demonstram excesso se o mínimo já superar o orçamento (dia faltante >= 0)
        return ("acima (achado limitado)" if lo > orc else "inconclusivo — evidência insuficiente"), lo, hi
    if hi <= orc: return "dentro da regra", lo, hi
    if lo > orc: return "acima da regra", lo, hi
    return "inconclusivo — revisão", lo, hi

print("== ÁGUA ==")
s1 = blocos(1)
assert s1["normal"] == [9000, 20] and s1["alerta"] == [3420, 9]
print("Antes do registro (29 dias):", s1, "total observado", s1["normal"][0] + s1["alerta"][0])
assert s1["normal"][0] + s1["alerta"][0] == 12420
print("  normal:", teste(9000, 20 * ORC_NORMAL, True))
print("  alerta:", teste(3420, 10 * ORC_ALERTA, False))
# Inferência pela leitura mensal do ciclo (fatura) = 13.000 m³, ciclo alinhado ao mês (premissa fictícia)
FATURA = 13000
inferido_15 = FATURA - 12420
alerta_lo = FATURA * (1 - FAIXA) - 9000 * (1 + FAIXA)   # combinação conservadora
alerta_hi = FATURA * (1 + FAIXA) - 9000 * (1 - FAIXA)
print(f"Inferência via fatura: 15/11 = {inferido_15}; bloco alerta conservador [{alerta_lo:.0f}; {alerta_hi:.0f}] vs 3500")
assert inferido_15 == 580 and alerta_lo > 3500
s2 = blocos(2)
assert s2["alerta"] == [4000, 10] and s2["normal"][0] + s2["alerta"][0] == FATURA
print("Depois do registro:", s2)
print("  normal:", teste(9000, 10000, True))
print("  alerta:", teste(4000, 3500, True), "excesso nominal", 4000 - 3500)
print("  mês só com regra normal (erro de escopo):", 13000, "vs", 30 * ORC_NORMAL)

# ---------------- Cronologia ----------------
ev = []
def E(id_, quando, ator, acao, doc, obrig, antes, depois, obs=""):
    ev.append(dict(id=id_, quando=quando.isoformat(), ator=ator, acao=acao, doc=doc, obrigacao=obrig,
                   estado_antes=antes, estado_depois=depois, observacao=obs))

T = lambda y, m, d, h=9, mi=0: dt.datetime(y, m, d, h, mi, tzinfo=TZ)
cura_fim = mais_dias_uteis(dt.date(2035, 12, 3), 10)
contest_fim = mais_dias_uteis(dt.date(2035, 12, 10), 10)
parecer_fim = mais_dias_uteis(dt.date(2035, 12, 14), 15)
pagto_banco_lim = mais_dias_uteis(dt.date(2035, 12, 18), 3)
recompor_lim = prox_util(dt.date(2035, 12, 20) + dt.timedelta(days=30))
plano_lim = prox_util(dt.date(2036, 1, 10) + dt.timedelta(days=30))
achado_lim = mais_dias_uteis(dt.date(2035, 12, 7), 3)
print("\n== PRAZOS ==")
for k, v in [("fim da cura (10 DU após 03/12)", cura_fim), ("fim da contestação (10 DU após 10/12)", contest_fim),
             ("prazo do parecer (15 DU após 14/12)", parecer_fim), ("limite de pagamento do banco (3 DU após 18/12)", pagto_banco_lim),
             ("limite da recomposição (30 dias corridos após 20/12, prorrogado a dia útil)", recompor_lim), ("limite do plano corretivo (30 dias corridos após 10/01, prorrogado a dia útil)", plano_lim),
             ("limite para comunicar achado (3 DU após 07/12)", achado_lim)]:
    print(f"  {k}: {v} ({v.strftime('%a')})")
assert cura_fim == dt.date(2035, 12, 17) and contest_fim == dt.date(2035, 12, 24)
assert pagto_banco_lim == dt.date(2035, 12, 21) and recompor_lim == dt.date(2036, 1, 22)
assert dt.date(2036, 1, 8) <= parecer_fim and util(recompor_lim) and util(plano_lim)

E("E01", T(2035, 11, 9, 16), "AAVH (fornecedora de água)", "publica Aviso de Período de Conservação AC-2035-03 (11/11 00:00–20/11 23:59)", "DOC-04", "B", "regra normal", "regra de alerta agendada para dias 11–20")
E("E02", T(2035, 11, 11, 0), "Sistema (regra do Acordo)", "inicia bloco de alerta conforme cláusula 7.3", "DOC-01", "B", "bloco normal", "bloco de alerta ativo")
E("E03", T(2035, 11, 16, 9), "AAVH", "feed diário chega sem o valor de 15/11", "DOC-05", "B", "9 dias esperados", "15/11 ausente")
E("E04", T(2035, 11, 16, 10), "Pacto", "registra ausência e solicita recuperação à AAVH", "DOC-05", "B", "ausente", "ausente — recuperação solicitada")
E("E05", T(2035, 11, 21, 9), "Pacto", "fecha leitura do bloco de alerta com 9/10 dias", "DOC-05", "B", "em apuração", "inconclusivo — evidência insuficiente (3.420 m³ em 9 dias)")
E("E06", T(2035, 11, 30, 15, 10), "Campus Horizonte LLC", "transfere US$ 350 mil ao Fundo (parcela de US$ 500 mil vencida hoje)", "DOC-08", "A", "devido 500.000; recebido 0", "pagamento informado (ainda não confirmado)")
E("E07", T(2035, 11, 30, 17), "Fundo Horizonte", "confirma recebimento de US$ 350 mil", "DOC-08", "A", "recebido 0", "recebido 350.000; saldo aberto 150.000")
E("E08", T(2035, 12, 3, 10), "Fundo Horizonte", "envia notificação de inadimplemento; cura até 17/12", "DOC-09", "A", "saldo aberto", "em prazo de cura (até 17/12/2035)")
E("E09", T(2035, 12, 4, 14), "AAVH", "emite leitura de ciclo/fatura de novembro: 13.000 m³", "DOC-06", "B", "inconclusivo", "achado limitado por inferência (bloco alerta ≥ 3.560 m³ conservador)", "inferência: 13.000 − 12.420 = 580 m³ em 15/11")
E("E10", T(2035, 12, 7, 11), "AAVH", "entrega registro recuperado de 15/11 = 580 m³ (v2)", "DOC-07", "B", "inferido", "evidência direta completa: alerta 4.000 m³ (faixa 3.920–4.080)")
E("E11", T(2035, 12, 10, 10), "Pacto", "emite Comunicação de Achado Técnico CAT-2035-11-B", "DOC-10", "B", "acima da regra (não comunicado)", "comunicado; prazo de contestação até 24/12")
E("E12", T(2035, 12, 14, 15), "Campus Horizonte LLC (devedor)", "contesta validade do registro recuperado, com dados do operador", "DOC-11", "B", "comunicado", "contestado — em revisão técnica")
E("E13", T(2035, 12, 17, 23, 59), "Sistema (regra do Acordo)", "prazo de cura termina sem pagamento do saldo", "DOC-09", "A", "em prazo de cura", "inadimplemento persistente — titular pode decidir acionar garantia")
E("E14", T(2035, 12, 18, 10), "Fundo Horizonte (titular)", "assina autorização e demanda de saque parcial de US$ 150 mil (minuta preparada pela Pacto)", "DOC-13", "A", "saldo aberto 150.000", "pedido autorizado e apresentado ao banco")
E("E15", T(2035, 12, 20, 11), "Banco Exemplar (emissor)", "honra a demanda e paga US$ 150 mil ao Fundo; reduz cobertura", "DOC-14", "A", "cobertura 500.000", "cobertura 350.000; pagamento informado pelo banco")
E("E16", T(2035, 12, 20, 16), "Fundo Horizonte", "confirma crédito de US$ 150 mil", "DOC-15", "A", "recebido 350.000", "recebido 500.000; saldo 0; recomposição de 150.000 até 22/01/2036")
E("E17", T(2036, 1, 8, 12), "Perito do Painel Técnico", "emite parecer: registro válido; excesso de 500 m³ no bloco de alerta segundo a regra", "DOC-12", "B", "contestado — em revisão", "parecer técnico emitido (não é decisão jurídica)")
E("E18", T(2036, 1, 10, 10), "Fiscal do Acordo (Município)", "determina plano corretivo em 30 dias e nova verificação no próximo período de conservação", "DOC-16", "B", "parecer emitido", "decidido — plano corretivo pendente (até 11/02/2036)")
E("E19", T(2036, 1, 14, 9), "Campus Horizonte LLC", "notifica assinatura de contrato de venda do ativo à Ponte Alta Infra LLC (fictícia)", "DOC-17", "Continuidade", "devedor: Campus Horizonte LLC", "mudança anunciada; devedor inalterado")
E("E20", T(2036, 1, 15, 17), "Pacto", "entrega Pacote de Continuidade às partes", "DOC-18", "Continuidade", "mudança anunciada", "transição pendente: 3 documentos e 2 pendências")
with open(f"{OUT}/eventos.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(ev[0].keys())); w.writeheader(); w.writerows(ev)
assert [e["quando"] for e in ev] == sorted(e["quando"] for e in ev), "eventos fora de ordem"

# ---------------- Contas financeiras (duas contas, sem dupla contagem) ----------------
ledger = []
def L(ev_id, conta, tipo, valor, confirmado):
    ledger.append(dict(evento=ev_id, conta=conta, tipo=tipo, valor_usd=valor, confirmado=confirmado))
L("E06", "beneficio", "pagamento informado pelo devedor", 350000, "não")
L("E07", "beneficio", "recebimento confirmado pelo Fundo", 350000, "sim")
L("E14", "garantia", "pedido de saque apresentado", 150000, "não")
L("E15", "garantia", "saque honrado pelo emissor", 150000, "sim")
L("E16", "beneficio", "recebimento confirmado pelo Fundo (origem: garantia)", 150000, "sim")
with open(f"{OUT}/lancamentos.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(ledger[0].keys())); w.writeheader(); w.writerows(ledger)
recebido = sum(l["valor_usd"] for l in ledger if l["conta"] == "beneficio" and l["tipo"].startswith("recebimento confirmado"))
cobertura = 500000 - sum(l["valor_usd"] for l in ledger if l["conta"] == "garantia" and l["tipo"] == "saque honrado pelo emissor")
print("\n== FINANCEIRO ==")
print("recebido confirmado:", recebido, "| saldo devido:", 500000 - recebido, "| cobertura:", cobertura, "| a recompor:", 500000 - cobertura)
assert recebido == 500000 and cobertura == 350000

# ---------------- Economia do comprador ----------------
print("\n== ECONOMIA (US$ mil, constantes de 2026) ==")
def anual(sub=120, ret=50, impl=60, h=3, r=0.0):
    fator = (r / (1 - (1 + r) ** -h)) if r else 1 / h
    return sub + ret + impl * fator
base = anual()
print(f"base: {base:.1f} anual equivalente; ano 1 caixa = {60+120+50}; anos 2–3 = {120+50}; 3 anos = {60+3*170}")
casos = [("Base", dict(), 250), ("Alternativa custa 190", dict(), 190), ("Alternativa custa 130", dict(), 130),
         ("Custos retidos 80", dict(ret=80), 250), ("Implantação 120", dict(impl=120), 250),
         ("Horizonte 2 anos", dict(h=2), 250), ("Desconto 10% a.a.", dict(r=0.10), 250),
         ("Assinatura 150 + retidos 70", dict(sub=150, ret=70), 250), ("Extraordinário 30/ano", dict(sub=150), 250)]
for nome, kw, alt in casos:
    a = anual(**kw); print(f"  {nome:30s} Pacto {a:6.1f} | alternativa {alt} | diferença {alt - a:+6.1f}")
print("teto de assinatura com alternativa 250:", 250 - 50 - 60 / 3)
a = anual(ret=80, impl=120); print(f"  {'Conjunto desfavorável':30s} Pacto {a:6.1f} | alternativa 220 | diferença {220 - a:+6.1f}")
