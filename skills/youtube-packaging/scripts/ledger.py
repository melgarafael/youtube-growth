#!/usr/bin/env python3
"""Fecha o loop de aprendizado do packaging — mecanicamente, não por lembrete.

O LEDGER (packaging/LEDGER.md) só ensina alguma coisa quando a linha FECHA.
Este script não mede CTR: o CTR só existe no YouTube Studio (a Analytics API
devolve "Unknown identifier" para impressions/impressionClickThroughRate).
Ele COBRA o número e grava. Quem lê o Studio é você.

    ledger.py --check            lista abertas, marca vencidas (>14d), sai 1 se houver
    ledger.py --fechar <videoId> pergunta os números do Studio e reescreve a linha
    ledger.py --status           fechadas/abertas/vencidas + mediana de CTR
    ledger.py --demo             auto-checagem em tabela sintética
"""

import argparse
import datetime as dt
import os
import re
import statistics
import sys
import tempfile

LEDGER = os.path.join(os.getcwd(), "packaging", "LEDGER.md")  # roda a partir do vault do canal
PRAZO_DIAS = 14           # fim da janela de Test & Compare
IMPRESSOES_MINIMAS = 500  # abaixo disso o CTR é ruído: grava com ressalva
VAZIO = {"", "—", "-", "–", "?", "(a preencher)", "(a publicar)"}

COLUNAS = [  # (chave, teste no cabeçalho)
    ("data", lambda h: h.startswith("Data")),
    ("id", lambda h: "deo" in h),          # "Vídeo (ID)"
    ("titulo", lambda h: "tulo" in h),
    ("thumb", lambda h: "Conceito" in h),
    ("pbv", lambda h: "P·B·V" in h or "PBV" in h),
    ("ctr", lambda h: h == "CTR"),
    ("descoberta", lambda h: "Descoberta" in h),
    ("tc", lambda h: h.startswith("Test")),
    ("licao", lambda h: "Li" in h and "o" in h),  # "Lição"
]


class LedgerError(Exception):
    """A tabela não bate com o formato esperado. Nada é gravado."""


# ---------------------------------------------------------------- parsing

def _celulas(linha):
    corpo = linha.strip()
    if not (corpo.startswith("|") and corpo.endswith("|")):
        raise LedgerError(f"linha de tabela malformada: {corpo[:60]}")
    return [c.strip() for c in corpo[1:-1].split("|")]


def parse(texto):
    """Devolve (colunas: dict chave->índice, linhas: lista de dicts).

    Cada linha: {'n': nº da linha no arquivo, 'cels': [...]}.
    """
    linhas = texto.split("\n")
    cab_n = None
    for n, l in enumerate(linhas):
        if l.strip().startswith("|") and "CTR" in l and "deo" in l:
            cab_n = n
            break
    if cab_n is None:
        raise LedgerError("cabeçalho da tabela não encontrado (esperava uma "
                          "linha com '| Data | Vídeo (ID) | ... | CTR | ...')")

    cab = _celulas(linhas[cab_n])
    cols = {}
    for chave, teste in COLUNAS:
        achados = [i for i, h in enumerate(cab) if teste(h)]
        if not achados:
            raise LedgerError(f"coluna '{chave}' não encontrada no cabeçalho: {cab}")
        cols[chave] = achados[0]

    sep = linhas[cab_n + 1].strip()
    if not re.fullmatch(r"\|[\s:|-]+\|", sep):
        raise LedgerError(f"separador de tabela ausente após o cabeçalho: {sep[:60]}")

    registros = []
    for n in range(cab_n + 2, len(linhas)):
        bruto = linhas[n]
        if bruto.lstrip().startswith("#"):
            break                      # acabou a seção Registro
        if not bruto.strip().startswith("|"):
            continue                   # linha em branco / prosa entre registros
        cels = _celulas(bruto)
        if len(cels) != len(cab):
            raise LedgerError(
                f"linha {n + 1} tem {len(cels)} colunas, o cabeçalho tem "
                f"{len(cab)}. Corrija a mão antes de rodar de novo.")
        registros.append({"n": n, "cels": cels})

    if not registros:
        raise LedgerError("nenhuma linha de registro encontrada na tabela")
    return cols, registros


def _vazio(cel):
    return cel.strip().strip("*").strip() in VAZIO


def ctr_num(cel):
    """'**6,9%**' -> 6.9 ; vazio -> None."""
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*%", cel)
    return float(m.group(1).replace(",", ".")) if m else None


def data_de(cel):
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", cel)
    return dt.date(*map(int, m.groups())) if m else None


def classificar(cols, registros, hoje=None):
    """Anota cada registro com aberto/vencida/idade/faltando."""
    hoje = hoje or dt.date.today()
    for r in registros:
        c = r["cels"]
        r["data"] = data_de(c[cols["data"]])
        r["idade"] = (hoje - r["data"]).days if r["data"] else None
        r["ctr"] = None if _vazio(c[cols["ctr"]]) else ctr_num(c[cols["ctr"]])
        # ⚠️ fecha só com CTR **e** Descoberta: sem isso o gate nunca cobra a métrica
        # que a própria skill define como meta (>25%), e a linha fica meia-fechada para sempre.
        r["aberto"] = _vazio(c[cols["ctr"]]) or _vazio(c[cols["descoberta"]])
        r["vencida"] = bool(r["aberto"] and r["idade"] is not None
                            and r["idade"] > PRAZO_DIAS)
        r["falta"] = [nome for nome, chave in
                      (("CTR", "ctr"), ("Descoberta", "descoberta"),
                       ("Test&Compare", "tc"), ("Lição", "licao"))
                      if _vazio(c[cols[chave]])]
    return registros


def rotulo(cols, r):
    c = r["cels"]
    vid = c[cols["id"]].strip("`") or "?"
    titulo = c[cols["titulo"]]
    if len(titulo) > 58:
        titulo = titulo[:55] + "..."
    data = c[cols["data"]] or "sem data"
    return f"{data} · {vid} · {titulo}"


# ---------------------------------------------------------------- escrita

def aplicar_fechamento(texto, video_id, ctr, impressoes, veredito=None):
    """Reescreve APENAS a linha daquele vídeo. Puro — o resto do arquivo intacto."""
    cols, registros = parse(texto)
    alvo = [r for r in registros if video_id in r["cels"][cols["id"]]]
    if not alvo:
        raise LedgerError(f"nenhuma linha com o vídeo `{video_id}` no LEDGER. "
                          f"Crie a linha no lançamento antes de fechar.")
    if len(alvo) > 1:
        raise LedgerError(f"`{video_id}` aparece em {len(alvo)} linhas. "
                          f"Desambigue a mão.")
    r = alvo[0]
    cels = list(r["cels"])

    ressalva = " ⚠️ amostra baixa" if impressoes < IMPRESSOES_MINIMAS else ""
    cels[cols["ctr"]] = (f"**{ctr:.1f}%**".replace(".", ",")
                         + f" ({fmt_int(impressoes)} imp.){ressalva}")
    if veredito:
        cels[cols["tc"]] = veredito

    linhas = texto.split("\n")
    linhas[r["n"]] = "| " + " | ".join(cels) + " |"
    novo = "\n".join(linhas)
    parse(novo)  # se a reescrita quebrou o formato, estoura ANTES de gravar
    return novo


def gravar(caminho, texto):
    """Temporário + os.replace: ou grava inteiro, ou não grava."""
    pasta = os.path.dirname(os.path.abspath(caminho))
    fd, tmp = tempfile.mkstemp(dir=pasta, suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(texto)
        os.replace(tmp, caminho)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def fmt_int(n):
    return f"{n:,}".replace(",", ".")


# ---------------------------------------------------------------- perguntas

def perguntar(rotulo_campo, parser, obrigatorio=True):
    while True:
        try:
            bruto = input(rotulo_campo).strip()
        except EOFError:
            if obrigatorio:
                print("\nEntrada encerrada sem resposta. Nada foi gravado.")
                sys.exit(2)
            return None
        if not bruto and not obrigatorio:
            return None
        try:
            return parser(bruto)
        except ValueError as e:
            print(f"  ↳ {e}")


def le_ctr(bruto):
    m = re.fullmatch(r"(\d{1,2}(?:[.,]\d{1,2})?)\s*%?", bruto)
    if not m:
        raise ValueError("formato inválido. Escreva como no Studio: 6,9 ou 6,9%")
    v = float(m.group(1).replace(",", "."))
    if not 0 < v <= 40:
        raise ValueError("CTR fora da faixa plausível (0-40%). Confira no Studio.")
    return v


def le_impressoes(bruto):
    b = bruto.lower().replace(" ", "").replace(".", "").replace(",", ".")
    mult = 1
    if b.endswith("mil"):
        b, mult = b[:-3], 1000
    elif b.endswith("k"):
        b, mult = b[:-1], 1000
    try:
        v = int(float(b) * mult)
    except ValueError:
        raise ValueError("formato inválido. Ex.: 14200, 14.200 ou 14,2k")
    if v <= 0:
        raise ValueError("impressões têm que ser > 0")
    return v


# ---------------------------------------------------------------- comandos

def cmd_check(caminho):
    texto = open(caminho, encoding="utf-8").read()
    cols, regs = parse(texto)
    classificar(cols, regs)
    abertas = [r for r in regs if r["aberto"]]
    vencidas = [r for r in abertas if r["vencida"]]

    print(f"LEDGER: {len(regs)} linhas · {len(regs) - len(abertas)} fechadas · "
          f"{len(abertas)} abertas · {len(vencidas)} VENCIDAS (>{PRAZO_DIAS}d)\n")

    if vencidas:
        print(f"🔴 VENCIDAS — o loop não fechou. Rode: "
              f"scripts/ledger.py --fechar <videoId>")
        for r in sorted(vencidas, key=lambda x: -x["idade"]):
            print(f"   [{r['idade']:>3}d] {rotulo(cols, r)}")
            print(f"          falta: {', '.join(r['falta'])}")
        print()

    outras = [r for r in abertas if not r["vencida"]]
    if outras:
        print("🟡 ABERTAS (dentro do prazo ou sem data):")
        for r in outras:
            prazo = (f"D+{r['idade']}" if r["idade"] is not None else "sem data")
            print(f"   [{prazo:>7}] {rotulo(cols, r)}")
            print(f"          falta: {', '.join(r['falta'])}")
        print()

    if not abertas:
        print("✅ Nenhuma linha aberta. O placar está em dia.")

    if vencidas:
        print(f"❌ {len(vencidas)} linha(s) vencida(s). "
              f"Feche antes de começar vídeo novo — o CTR vem do Studio "
              f"(Alcance → CTR de impressões, janela de 28d).")
        return 1
    return 0


def cmd_fechar(caminho, video_id):
    texto = open(caminho, encoding="utf-8").read()
    cols, regs = parse(texto)
    alvo = [r for r in regs if video_id in r["cels"][cols["id"]]]
    if not alvo:
        print(f"❌ Nenhuma linha com `{video_id}`. Linhas existentes:")
        for r in regs:
            print(f"   {rotulo(cols, r)}")
        return 2
    if len(alvo) > 1:
        print(f"❌ `{video_id}` casa com {len(alvo)} linhas. Seja mais específico.")
        return 2
    r = alvo[0]
    classificar(cols, [r])

    print(f"Fechando: {rotulo(cols, r)}")
    print("Os números abaixo NÃO vêm da API — abra o YouTube Studio:")
    print("  Analytics → Alcance → 'CTR de impressões' e 'Impressões' (28 dias)\n")

    ctr = perguntar("CTR de impressões (ex.: 6,9): ", le_ctr)
    imps = perguntar("Impressões (ex.: 14.200): ", le_impressoes)
    veredito = perguntar("Veredito do Test & Compare (Enter se não rodou): ",
                         lambda s: s, obrigatorio=False)

    novo = aplicar_fechamento(texto, video_id, ctr, imps, veredito)
    gravar(caminho, novo)

    cols2, regs2 = parse(open(caminho, encoding="utf-8").read())
    linha = [x for x in regs2 if video_id in x["cels"][cols2["id"]]][0]
    print(f"\n✅ Gravado: {linha['cels'][cols2['ctr']]}")
    if imps < IMPRESSOES_MINIMAS:
        print(f"⚠️  {fmt_int(imps)} impressões é amostra baixa — "
              f"esse CTR não é base de decisão, e a linha ficou marcada.")
    print("Agora a pergunta que fecha o loop: qual régua isso CONFIRMA ou DERRUBA?")
    print("Se derruba, a correção vai para packaging/REGUAS.md (e, se for mecanismo geral, para <plugin>/docs/doutrina/metodo-packaging.md) — não fica só aqui.")
    return 0


def cmd_status(caminho):
    texto = open(caminho, encoding="utf-8").read()
    cols, regs = parse(texto)
    classificar(cols, regs)
    fechadas = [r for r in regs if not r["aberto"]]
    abertas = [r for r in regs if r["aberto"]]
    vencidas = [r for r in abertas if r["vencida"]]
    ctrs = [r["ctr"] for r in fechadas if r["ctr"] is not None]

    print(f"Linhas:    {len(regs)}")
    print(f"Fechadas:  {len(fechadas)}")
    print(f"Abertas:   {len(abertas)}")
    print(f"Vencidas:  {len(vencidas)}  (>{PRAZO_DIAS} dias)")
    if ctrs:
        med = statistics.median(ctrs)
        print(f"CTR mediano das fechadas: {med:.1f}%".replace(".", ",")
              + f"  (n={len(ctrs)}, faixa {min(ctrs):.1f}–{max(ctrs):.1f}%)"
              .replace(".", ","))
    else:
        print("CTR mediano: sem linha fechada com CTR.")
    return 1 if vencidas else 0


# ---------------------------------------------------------------- demo

DEMO = """# Ledger sintético

| Data | Vídeo (ID) | Título publicado | Conceito de thumb | P·B·V | CTR | Descoberta | Test&Compare | Lição |
|---|---|---|---|---|---|---|---|---|
| 2026-08-18 | `AAAAAAAAAAA` | fechada | tech | ✅·✅·✅ | **6,9%** | 21% | não rodou | ok |

| 2026-08-16 | `BBBBBBBBBBB` | aberta no prazo | tech | ✅·?·? | — | — | — | — |
| 2026-07-01 | `CCCCCCCCCCC` | vencida | clean | ⚠️·?·? |  | — | — | — |
| — | (a preencher) | sem data | humor | ✅·?·? | **10%** | — | — | ok |

### Rodapé que não é tabela
texto solto
"""


def cmd_demo():
    hoje = dt.date(2026, 8, 20)
    cols, regs = parse(DEMO)
    assert len(regs) == 4, len(regs)
    assert cols["ctr"] == 5 and cols["id"] == 1, cols

    classificar(cols, regs, hoje)
    fechada, aberta, vencida, sem_data = regs
    assert not fechada["aberto"] and fechada["ctr"] == 6.9
    assert aberta["aberto"] and not aberta["vencida"] and aberta["idade"] == 4
    assert vencida["aberto"] and vencida["vencida"] and vencida["idade"] == 50
    assert sem_data["idade"] is None and not sem_data["vencida"], "sem data não vence"
    assert aberta["falta"] == ["CTR", "Descoberta", "Test&Compare", "Lição"]

    # fechamento reescreve SÓ a linha do alvo
    novo = aplicar_fechamento(DEMO, "CCCCCCCCCCC", 4.2, 12800, "A venceu B")
    c2, r2 = parse(novo)
    classificar(c2, r2, hoje)
    # regra nova: só CTR NÃO fecha — a Descoberta também é obrigatória
    assert r2[2]["aberto"], "com Descoberta vazia a linha tem de continuar ABERTA"
    assert r2[2]["ctr"] == 4.2, r2[2]["cels"]
    assert "Descoberta" in r2[2]["falta"] and "CTR" not in r2[2]["falta"], r2[2]["falta"]
    assert r2[2]["cels"][c2["ctr"]] == "**4,2%** (12.800 imp.)", r2[2]["cels"][c2["ctr"]]
    assert r2[2]["cels"][c2["tc"]] == "A venceu B"
    intactas = [l for l in DEMO.split("\n") if "CCCCCCCCCCC" not in l]
    assert [l for l in novo.split("\n") if "CCCCCCCCCCC" not in l] == intactas
    assert "Rodapé que não é tabela" in novo

    # amostra baixa é marcada, não silenciada
    baixa = aplicar_fechamento(DEMO, "CCCCCCCCCCC", 4.2, 120)
    assert "⚠️ amostra baixa" in baixa
    assert parse(baixa)[1][2]["cels"][c2["tc"]] == "—", "veredito vazio não sobrescreve"

    # alvo inexistente / ambíguo não grava
    for alvo in ("ZZZZZZZZZZZ", "`"):
        try:
            aplicar_fechamento(DEMO, alvo, 5.0, 1000)
            raise AssertionError(f"deveria ter falhado em {alvo!r}")
        except LedgerError:
            pass

    # tabela quebrada falha ANTES de qualquer escrita
    for quebrada in (DEMO.replace("| 2026-08-16 | `BBBBBBBBBBB` | aberta no prazo |",
                                  "| 2026-08-16 | `BBBBBBBBBBB` |"),
                     DEMO.replace("|---|---|---|---|---|---|---|---|---|", ""),
                     "# sem tabela nenhuma\n"):
        try:
            parse(quebrada)
            raise AssertionError("deveria ter falhado numa tabela quebrada")
        except LedgerError:
            pass

    # parsers de entrada
    assert le_ctr("6,9") == 6.9 and le_ctr("6.9%") == 6.9
    assert le_impressoes("14.200") == 14200 and le_impressoes("14,2k") == 14200
    for ruim, fn in (("abc", le_ctr), ("99,9", le_ctr), ("0", le_ctr),
                     ("-3", le_impressoes), ("x", le_impressoes)):
        try:
            fn(ruim)
            raise AssertionError(f"{ruim!r} deveria ser rejeitado")
        except ValueError:
            pass

    # mediana das fechadas
    # com a regra nova (CTR + Descoberta), só a linha completa conta como fechada
    ctrs = [r["ctr"] for r in regs if not r["aberto"]]
    assert ctrs == [6.9], ctrs
    assert statistics.median(ctrs) == 6.9, ctrs

    print("OK — parsing, vencimento, fechamento, ressalva de amostra, "
          "recusa de tabela quebrada e validação de entrada.")
    return 0


# ---------------------------------------------------------------- cli

def main():
    p = argparse.ArgumentParser(
        description="Placar de packaging: cobra o fechamento em vez de lembrar dele. "
                    "O CTR vem do YouTube Studio — este script pede, não busca.")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--check", action="store_true",
                   help="lista abertas e vencidas; sai 1 se houver vencida")
    g.add_argument("--fechar", metavar="VIDEO_ID",
                   help="pergunta os números do Studio e fecha a linha")
    g.add_argument("--status", action="store_true", help="resumo do placar")
    g.add_argument("--demo", action="store_true", help="auto-checagem")
    p.add_argument("--arquivo", default=LEDGER, help="caminho do LEDGER.md")
    a = p.parse_args()

    try:
        if a.demo:
            return cmd_demo()
        if a.check:
            return cmd_check(a.arquivo)
        if a.status:
            return cmd_status(a.arquivo)
        return cmd_fechar(a.arquivo, a.fechar)
    except LedgerError as e:
        print(f"❌ LEDGER fora do formato — nada foi gravado.\n   {e}", file=sys.stderr)
        return 3
    except FileNotFoundError:
        print(f"❌ LEDGER não encontrado: {a.arquivo}", file=sys.stderr)
        return 3
    except KeyboardInterrupt:
        print("\nCancelado. Nada foi gravado.")
        return 130


if __name__ == "__main__":
    sys.exit(main())
