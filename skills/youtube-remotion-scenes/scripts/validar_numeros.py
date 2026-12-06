#!/usr/bin/env python3
"""Amarra todo NÚMERO escrito no overlay ao que a FALA realmente diz.

POR QUE ISTO EXISTE
-------------------
A conferência do master de "autodidata em IA" achou 19 defeitos e concluiu que 6
MECANISMOS estavam ausentes. Este script é o mecanismo nº6: nenhum passo do
pipeline comparava o texto das cenas contra `transcricao.srt` antes de renderizar.
Foi o buraco por onde passaram:

  · G4 (GRAVE) — `MotionEstoqueDeAnos at 1637`: overlay escrevia
    "~2 h GRAVADAS POR MÊS. 48 MESES SEGUIDOS." (= 96 h) no mesmo segundo em que
    a fala diz "mais de 100 horas". A taxa "2 h por mês" não existe na transcrição
    e o overlay ENCOLHEU o número dele — dentro do pitch da comunidade.
  · M6 — `MotionPrecoDespenca at 70.95`: contador descansando em "R$ 136.111" e
    caption "+R$ 380 MIL", valores que ninguém disse, lidos como finais.
  · histórico do repo — um relógio marcando "02:25" que ninguém disse; "★ 214"
    contra um GitHub mostrando 525.

O padrão é sempre o mesmo: o motion inventa (ou deriva) um número, o espectador
lê como fato dito, e a correção só aparece no laudo do master — depois do render.

O QUE ELE FAZ
-------------
1. Varre as props de VALOR STRING de todas as cenas do EDL (props numéricas são
   parâmetro de layout, não conteúdo) e extrai os números — inteiros, decimais,
   R$/US$/%/h/min, escala ("380 MIL") e por extenso ("sete formas").
2. Para cada número, procura na transcrição dentro de uma janela de ±N segundos
   da cena. Whisper escreve "576" numa hora e "quinhentos e setenta e seis"
   noutra, então a comparação é feita por VALOR, dos dois lados.
3. Classifica: ✅ CONFIRMADO · ⚠️ FORA DA JANELA (pode ser call-back) · 🔴 NÃO DITO.
4. Detecta CONTRADIÇÃO ARITMÉTICA: dois números da mesma cena cujo produto ou
   soma bate de raspão num número dito na janela (o caso G4: 2 × 48 = 96 contra
   "mais de 100 horas" no mesmo segundo).

Uso:
    validar_numeros.py <edl.json> <transcricao.srt> [--janela 8] [--todos]
    validar_numeros.py --check      # self-check embutido (não precisa de arquivo)

Saída: exit 0 = limpo · exit 1 = tem NÃO DITO ou contradição (é gate, trava o render).

Teto conhecido: só enxerga número que está em PROP. Número dentro do PNG de
`MotionProva` (o "234 BRL" da cena 1435,6) continua sendo trabalho de olho humano.
"""
import argparse
import json
import re
import sys
import unicodedata
from collections import defaultdict

# ---------------------------------------------------------------- pt-BR números
UNI = {'zero': 0, 'um': 1, 'uma': 1, 'dois': 2, 'duas': 2, 'tres': 3, 'quatro': 4,
       'cinco': 5, 'seis': 6, 'sete': 7, 'oito': 8, 'nove': 9, 'dez': 10, 'onze': 11,
       'doze': 12, 'treze': 13, 'catorze': 14, 'quatorze': 14, 'quinze': 15,
       'dezesseis': 16, 'dezessete': 17, 'dezoito': 18, 'dezenove': 19, 'vinte': 20,
       'trinta': 30, 'quarenta': 40, 'cinquenta': 50, 'sessenta': 60, 'setenta': 70,
       'oitenta': 80, 'noventa': 90, 'cem': 100, 'cento': 100, 'duzentos': 200,
       'trezentos': 300, 'quatrocentos': 400, 'quinhentos': 500, 'seiscentos': 600,
       'setecentos': 700, 'oitocentos': 800, 'novecentos': 900,
       # femininos: whisper transcreve "quinhentas estrelas", "duzentas horas"
       'duzentas': 200, 'trezentas': 300, 'quatrocentas': 400, 'quinhentas': 500,
       'seiscentas': 600, 'setecentas': 700, 'oitocentas': 800, 'novecentas': 900}
MULT = {'mil': 1_000, 'milhao': 1_000_000, 'milhoes': 1_000_000,
        'bilhao': 1_000_000_000, 'bilhoes': 1_000_000_000, 'k': 1_000, 'mi': 1_000_000}

RE_NUM = re.compile(r'(?<![\w.,])(\d{1,3}(?:[.\s]\d{3})+|\d+(?:[,.]\d+)?)(?![\w])')
RE_HEX = re.compile(r'^#[0-9A-Fa-f]{3,8}$')
RE_ASSET = re.compile(r'\.(png|jpe?g|mp4|mov|svg|webp|gif|wav|mp3|ttf|otf)\b', re.I)
RE_TIMECODE = re.compile(r'\b\d{1,2}:\d{2}(?::\d{2})?\b')   # "06:17" = rótulo de capítulo
RE_ESCALA = re.compile(r'^[\s.]*(mil|milhoes|milhao|bilhoes|bilhao|mi|k)\b', re.I)
RE_ORDINAL = re.compile(r'(n[º°o]\.?|#)\s*$', re.I)   # "ERRO Nº 3" = índice, não quantidade
RE_UNIDADE = re.compile(
    r'^\s*(%|h\b|hs?\b|hora|horas|min|minuto|minutos|seg|segundos|dia|dias|semana|semanas'
    r'|mes|meses|ano|anos|kwh|kw|gb|mb|tb|x\b|mil|mi\b|k\b|milhoes|milhao)', re.I)
RE_MOEDA = re.compile(r'(r\$|us\$|u\$|\$|€)\s*$', re.I)


def sem_acento(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower())
                   if unicodedata.category(c) != 'Mn')


def _val(tok):
    """'1.200' -> 1200 · '5,5' -> 5.5 · '197,00' -> 197.0"""
    tok = tok.strip()
    if re.fullmatch(r'\d{1,3}(?:[.\s]\d{3})+', tok):
        return float(tok.replace('.', '').replace(' ', ''))
    return float(tok.replace(',', '.'))


def por_extenso(texto):
    """'quinhentos e setenta e seis' -> [576.0] · 'mais de sete formas' -> [7.0]"""
    vals, corrente, parcial, aberto = [], 0, 0, False
    for w in re.findall(r'[a-z]+', sem_acento(texto)):
        if w in UNI:
            parcial += UNI[w]
            aberto = True
        elif w in MULT and w not in ('k', 'mi'):
            corrente += (parcial or 1) * MULT[w]
            parcial, aberto = 0, True
        elif w == 'e' and aberto:
            continue
        else:
            if aberto and (corrente + parcial):
                vals.append(float(corrente + parcial))
            corrente = parcial = 0
            aberto = False
    if aberto and (corrente + parcial):
        vals.append(float(corrente + parcial))
    return vals


def numeros_ditos(texto):
    """Todo valor que esta fala carrega — em dígito, em escala e por extenso."""
    out = set()
    for m in RE_NUM.finditer(texto):
        v = _val(m.group(1))
        out.add(v)
        esc = RE_ESCALA.match(sem_acento(texto[m.end():m.end() + 12]))
        if esc:
            out.add(v * MULT[esc.group(1)])
    out.update(por_extenso(texto))
    return out


def numeros_do_overlay(texto):
    """[(valor, {candidatos}, é_contador)] do texto de uma prop. Só conteúdo."""
    achados = []
    limpo = RE_TIMECODE.sub(' ', texto)
    for m in RE_NUM.finditer(limpo):
        bruto = m.group(1)
        # índice/ordinal não é quantidade medida: "ERRO Nº 3", "03" de uma lista.
        if RE_ORDINAL.search(limpo[:m.start()]) or re.fullmatch(r'0\d+', bruto):
            continue
        v = _val(bruto)
        cands = {v}
        depois = sem_acento(limpo[m.end():m.end() + 14])
        esc = RE_ESCALA.match(depois)
        if esc:
            cands.add(v * MULT[esc.group(1)])
        # 0 e 1 pelados são retórica de overlay ("1 MAPA", "0 ENTREGUE"), não dado.
        if max(cands) <= 1:
            continue
        tem_unidade = bool(esc or RE_UNIDADE.match(depois)
                           or RE_MOEDA.search(limpo[:m.start()]))
        # Inteiro < 10 sem unidade é CONTADOR de overlay ("OS 3 ERROS", "5 GANHOS"):
        # o valor "3" aparece na fala o tempo todo por acaso, então ele vai para uma
        # lista à parte e não reprova o gate. Com unidade ("~2 h") continua sendo dado.
        contador = (not tem_unidade) and v < 10 and v == int(v)
        achados.append((max(cands) if esc else v, cands, contador))
    return achados


# ---------------------------------------------------------------------- entrada
def ler_srt(caminho):
    txt = open(caminho, encoding='utf-8-sig').read().replace('\r\n', '\n')
    blocos = re.findall(
        r'(\d\d:\d\d:\d\d[,.]\d+)\s*-->\s*(\d\d:\d\d:\d\d[,.]\d+)\n(.*?)(?=\n\s*\n|\Z)',
        txt, re.S)

    def seg(t):
        h, m, resto = t.split(':')
        s, ms = re.split(r'[,.]', resto)
        return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000

    return [(seg(a), seg(b), ' '.join(c.split())) for a, b, c in blocos]


def props_string(cena):
    for k, v in (cena.get('props') or {}).items():
        if isinstance(v, str) and RE_NUM.search(v):
            alvo = v.strip()
            if RE_HEX.match(alvo) or RE_ASSET.search(alvo):
                continue          # cor e caminho de asset não são conteúdo
            yield k, v


# ------------------------------------------------------------------- validação
def validar(edl, cues, janela=8.0):
    fps = edl.get('fps', 30) or 30
    falado_em = defaultdict(list)          # valor -> [instantes]
    for t0, _, txt in cues:
        for v in numeros_ditos(txt):
            falado_em[round(v, 6)].append(t0)

    laudo = []
    for cena in edl.get('scenes', []):
        at = float(cena.get('at', 0))
        dur = float((cena.get('props') or {}).get('durF', 60)) / fps
        lo, hi = at - janela, at + dur + janela
        na_janela, fala_janela = set(), []
        for t0, t1, txt in cues:
            if t1 >= lo and t0 <= hi:
                na_janela |= numeros_ditos(txt)
                fala_janela.append((t0, txt))

        vistos, itens = {}, []
        for prop, texto in props_string(cena):
            for valor, cands, contador in numeros_do_overlay(texto):
                if valor in vistos:                     # mesmo número, 2 props
                    if prop not in vistos[valor]['props']:
                        vistos[valor]['props'].append(prop)
                    continue
                item = {'valor': valor, 'cands': cands, 'props': [prop],
                        'texto': texto, 'contador': contador}
                if cands & na_janela:
                    item['status'] = 'CONFIRMADO'
                else:
                    quando = [t for c in cands for t in falado_em.get(round(c, 6), [])]
                    if quando:
                        item['status'] = 'FORA'
                        item['quando'] = min(quando, key=lambda t: abs(t - at))
                    else:
                        item['status'] = 'NAO_DITO'
                vistos[valor] = item
                itens.append(item)

        contradicoes = contradicao_aritmetica(
            [i['valor'] for i in itens if not i['contador']], na_janela, fala_janela)
        if itens or contradicoes:
            laudo.append({'at': at, 'comp': cena.get('comp', '?'),
                          'itens': itens, 'contradicoes': contradicoes})
    return laudo


def contradicao_aritmetica(valores, na_janela, fala_janela, tol=0.25):
    """2 h × 48 meses = 96 h contra "mais de 100 horas" dito no mesmo segundo."""
    out = []
    vals = sorted({v for v in valores if v > 1})
    for i, a in enumerate(vals):
        for b in vals[i + 1:]:
            for sinal, r in (('×', a * b), ('+', a + b)):
                if r in na_janela:
                    continue        # bate com a fala = confirmação, não conflito
                if abs(r - a) / a <= tol or abs(r - b) / b <= tol:
                    continue        # r ≈ um dos operandos: a conta não diz nada
                for dito in na_janela:
                    if dito <= 0 or dito in (a, b):
                        continue
                    desvio = abs(r - dito) / dito
                    if 0 < desvio <= tol:
                        onde = next((f'{t:.1f}s · "{tx}"' for t, tx in fala_janela
                                     if dito in numeros_ditos(tx)), '')
                        out.append((a, sinal, b, r, dito, desvio, onde))
    return out


# ---------------------------------------------------------------------- relatório
def imprimir(laudo, janela, todos=False, aceitos=None):
    """`aceitos` = {"<at>:<valor>": "por que este número pode ficar"}.

    Existe porque um gate que grita para sempre é um gate que todo mundo aprende a ignorar.
    Crédito de fonte ("entrevista de 2012") e eixo temporal ("2022→2026") são atribuição, não
    afirmação inventada — mas o validador não tem como saber isso sozinho. Em vez de baixar a
    régua, a exceção fica ESCRITA, com autor e motivo, e continua aparecendo no laudo como
    🟡 ACEITO. Assim o número some do bloqueio sem sumir da vista.
    """
    aceitos = aceitos or {}
    nao_dito = fora = conf = 0
    n_aceito = [0]
    contras = []
    linhas = []
    cauda = []          # contadores (int < 10 sem unidade): não bloqueiam
    cauda_ok = 0
    for cena in laudo:
        buf = []
        for it in sorted(cena['itens'], key=lambda i: i['valor']):
            st = it['status']
            if it['contador']:
                if st == 'NAO_DITO':
                    cauda.append(f"   {_fmt(it['valor']):>10}  [{cena['at']:.2f}s "
                                 f"{cena['comp']}] “{it['texto'][:52]}”")
                else:
                    cauda_ok += 1
                continue
            chave = f"{cena['at']:.2f}:{_fmt(it['valor'])}"
            if st == 'NAO_DITO' and chave in aceitos:
                buf.append(f"   🟡 ACEITO      {_fmt(it['valor']):>10}  "
                           f"[{'/'.join(it['props'])}] “{it['texto'][:44]}”  "
                           f"→ {aceitos[chave]}")
                n_aceito[0] += 1
                continue
            conf += st == 'CONFIRMADO'
            fora += st == 'FORA'
            nao_dito += st == 'NAO_DITO'
            if st == 'CONFIRMADO' and not todos:
                continue
            marca = {'CONFIRMADO': '✅ CONFIRMADO ', 'FORA': '⚠️  FORA DA JANELA',
                     'NAO_DITO': '🔴 NÃO DITO   '}[st]
            extra = f"  (dito em {it['quando']:.1f}s, {abs(it['quando']-cena['at']):.0f}s de distância)" \
                    if st == 'FORA' else ''
            buf.append(f"   {marca} {_fmt(it['valor']):>10}  "
                       f"[{'/'.join(it['props'])}] “{it['texto'][:56]}”{extra}")
        for a, s, b, r, dito, dv, onde in cena['contradicoes']:
            contras.append((cena['at'], cena['comp']))
            buf.append(f"   🔴 CONTRADIÇÃO ARITMÉTICA  {_fmt(a)} {s} {_fmt(b)} = "
                       f"{_fmt(r)}, mas a fala diz {_fmt(dito)} "
                       f"({dv*100:.0f}% de desvio) — {onde}")
        if buf:
            linhas.append(f"\n{cena['at']:8.2f}s  {cena['comp']}")
            linhas.extend(buf)

    print(f"NÚMEROS DO OVERLAY × TRANSCRIÇÃO   (janela ±{janela:g}s + duração da cena)")
    print("=" * 78)
    print('\n'.join(linhas) if linhas else '\n  (nada a reportar)')
    if cauda:
        print("\n" + "-" * 78)
        print("CONTADORES sem amarra (inteiro < 10 sem unidade — não bloqueiam o gate,"
              "\nmas confira se o rótulo é honesto):")
        print('\n'.join(cauda))
    print("\n" + "=" * 78)
    print(f"{conf} confirmado(s) · {fora} fora da janela · {nao_dito} não dito(s) · "
          f"{n_aceito[0]} aceito(s) com justificativa · "
          f"{len(contras)} contradição(ões) aritmética(s) · "
          f"{len(cauda)} contador(es) sem amarra ({cauda_ok} ancorado[s])")
    if nao_dito or contras:
        print("GATE: REPROVADO — corrija a prop, prove o número, ou documente a exceção "
              "em numeros-aceitos.json (--aceitos).")
        return 1
    print("GATE: OK — todo número do overlay tem amarra na fala"
          + (" (ou exceção escrita)." if n_aceito[0] else "."))
    return 0


def _fmt(v):
    if v != int(v):
        return f'{v:g}'
    return f'{int(v):,}'.replace(',', '.') if v >= 10_000 else str(int(v))


# ------------------------------------------------------------------- self-check
def self_check():
    import tempfile, os
    edl = {'fps': 30, 'scenes': [
        # (a) número inventado + (c) contradição aritmética — o caso G4 literal
        {'at': 1637.0, 'comp': 'MotionEstoqueDeAnos', 'props': {
            'densidade': '~2 h GRAVADAS POR MÊS. 48 MESES SEGUIDOS.',
            'color': '#FFC24B', 'durF': 150}},
        # (b) número dito dentro da janela, em dígito e por extenso
        {'at': 100.0, 'comp': 'MotionProva', 'props': {
            'gravacao': 'US$ 600 /kWh', 'src': 'prints/prova-600-80.png', 'durF': 60}},
        {'at': 200.0, 'comp': 'MotionNumero', 'props': {
            'caption': '576 ESTRELAS', 'durF': 60}},
        # ruído que NÃO pode virar achado: cor, asset, n8n, timecode, 0/1 retórico
        {'at': 300.0, 'comp': 'MotionGrade', 'props': {
            'names': 'n8n|Make', 'eyebrow': 'ERRO Nº 3 · 06:17',
            'veredito': '0 ENTREGUE', 'payload': '1 MAPA', 'durF': 60}},
    ]}
    srt = """1
00:27:15,000 --> 00:27:22,000
Eu documentei essa jornada e já são mais de 100 horas de conteúdo gravados.

2
00:01:38,000 --> 00:01:44,000
uma afirmação de que a bateria custa uns 600 dólares por kilowatt hora.

3
00:03:18,000 --> 00:03:24,000
eu atingi mais de quinhentas e setenta e seis estrelas em menos de um mês.

4
00:05:00,000 --> 00:05:06,000
Então vamos lá, do que é feito o dinheiro? Papel.
"""
    with tempfile.TemporaryDirectory() as d:
        pe, ps = os.path.join(d, 'e.json'), os.path.join(d, 't.srt')
        json.dump(edl, open(pe, 'w'))
        open(ps, 'w').write(srt)
        laudo = validar(json.load(open(pe)), ler_srt(ps), 8.0)

    por_at = {c['at']: c for c in laudo}
    st = {(c['at'], i['valor']): i['status'] for c in laudo for i in c['itens']}

    # (a) número que ninguém disse
    assert st[(1637.0, 2.0)] == 'NAO_DITO', st
    assert st[(1637.0, 48.0)] == 'NAO_DITO', st
    # (b) dito na janela — dígito e por extenso
    assert st[(100.0, 600.0)] == 'CONFIRMADO', st
    assert st[(200.0, 576.0)] == 'CONFIRMADO', st
    # (c) 2 × 48 = 96 contra "mais de 100 horas"
    c = por_at[1637.0]['contradicoes']
    assert any(x[3] == 96 and x[4] == 100 for x in c), c
    # ruído: nada de n8n, timecode, 0/1 pelado; e nenhuma contradição inventada
    assert 300.0 not in por_at or not por_at[300.0]['itens'], por_at.get(300.0)
    assert not por_at[100.0]['contradicoes'] and not por_at[200.0]['contradicoes']
    # a prova negativa da janela: 600 dito em 98s vira FORA se a cena for longe
    edl2 = {'fps': 30, 'scenes': [{'at': 900.0, 'comp': 'X',
                                   'props': {'g': 'US$ 600 /kWh', 'durF': 60}}]}
    with tempfile.TemporaryDirectory() as d:
        ps = os.path.join(d, 't.srt')
        open(ps, 'w').write(srt)
        l2 = validar(edl2, ler_srt(ps), 8.0)
    assert l2[0]['itens'][0]['status'] == 'FORA', l2
    print('self-check OK — pega número não dito, confirma o dito (dígito e extenso), '
          'acha a contradição 2 × 48 = 96 vs 100, e não inventa achado no ruído.')
    return 0


def main():
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('edl', nargs='?')
    p.add_argument('srt', nargs='?')
    p.add_argument('--janela', type=float, default=8.0,
                   help='segundos de tolerância em volta da cena (default 8)')
    p.add_argument('--todos', action='store_true', help='mostra também os CONFIRMADOs')
    p.add_argument('--aceitos', metavar='JSON',
                   help='exceções documentadas: {"<at>:<valor>": "por que pode ficar"}')
    p.add_argument('--check', action='store_true', help='roda o self-check e sai')
    a = p.parse_args()
    if a.check:
        return self_check()
    if not (a.edl and a.srt):
        p.error('informe <edl.json> <transcricao.srt> (ou use --check)')
    aceitos = json.load(open(a.aceitos, encoding='utf-8')) if a.aceitos else {}
    laudo = validar(json.load(open(a.edl, encoding='utf-8')), ler_srt(a.srt), a.janela)
    return imprimir(laudo, a.janela, a.todos, aceitos)


if __name__ == '__main__':
    sys.exit(main())
