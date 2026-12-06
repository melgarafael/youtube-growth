#!/usr/bin/env python3
"""Checa o RITMO de um mapa de cenas antes de virar EDL.

Três coisas que só aparecem quando se olha a timeline inteira, e que o `validar_edl.py` não vê
porque ele valida cena a cena:

1. SOBREPOSIÇÃO — fim da cena anterior > `at` da próxima.
2. FULLS COLADAS — duas cenas `full` com menos de `GAP_FULL` segundos entre elas.
3. TETO DE TELA CHEIA EM CÂMERA — a doutrina mede ~25% do trecho de câmera (RODADA 10). Em
   screencast a regra se inverte (a tela é o conteúdo), então o teto só vale nos blocos de câmera.

Uso:  checar_ritmo.py <cenas.json> [footage.txt]
      cenas.json = [{"at": 107.0, "durS": 2.6, "mode": "full", "comp": "..."}, ...]

Camada persistente (`mode: "persistente"`) NÃO conta como sobreposição — ela é persistente por
design —, mas o script AVISA quando uma `full` cai dentro dela: foi assim que um clímax de HUD
ficou escondido atrás de um soco (RODADA 10, o ponto cego).
"""
import json
import os
import re
import sys

GAP_FULL = 8.0        # segundos mínimos entre duas fulls
TETO_CAMERA = 0.25    # fração máxima de tela cheia dentro de um bloco de câmera
# O ENXAME de abertura é exceção POR DOUTRINA, não por conveniência: os 0-13s são "tomados" por
# ~6-7 cenas alternando overlay↔full, uma por batida da fala (RODADA 8: a abertura é tomada por um enxame).
# Aplicar o GAP_FULL ali produziria 4 avisos em todo vídeo do canal — aviso que sempre dispara é
# ruído, e ruído treina a gente a ignorar o verificador.
FIM_ENXAME = 13.5
# ...mas o tamanho do enxame é decisão de EDIÇÃO, por vídeo. Neste repo já houve pedido
# explícito de "enxame nos 30 primeiros segundos", e travar 13,5 na constante transformaria
# uma escolha de direção em erro do verificador. Override por env, default intacto:
#   FIM_ENXAME=42 checar_ritmo.py <edl.json>
FIM_ENXAME = float(os.environ.get("FIM_ENXAME", FIM_ENXAME))
# A LINHA. Referência medida: 90% dos planos < 9s, mas 20% do TEMPO em planos > 20s (o respiro
# existe); rajadas só em 14% das janelas. Em screencast a própria tela se mexe, por isso o teto maior.
FROUXA_CAMERA = float(os.environ.get("FROUXA_CAMERA", 30))
FROUXA_TELA = float(os.environ.get("FROUXA_TELA", 75))
FROUXA_ATE = 0.85     # o bloco final (CTA/conexão) é calmo de propósito: na referência cai a 8,8 trocas/min
REBENTADA_30S = 5
COBERTURA_MIN = 0.20


def ler_footage(path):
    """Devolve [(ini_s, fim_s, tipo)] dos blocos de `classificar_footage.py`."""
    blocos = []
    for ln in open(path, encoding="utf-8"):
        m = re.match(r"\s*(\d+):(\d+)\s*→\s*(\d+):(\d+)\s+(\S+)", ln)
        if not m:
            continue
        a = int(m.group(1)) * 60 + int(m.group(2))
        b = int(m.group(3)) * 60 + int(m.group(4))
        blocos.append((a, b, m.group(5)))
    return blocos


def _dur(c, fps=30):
    """Duração em segundos. `props.durF` (frames) vence; senão `durS`; senão 2,5s.
    O mapa deste repo passou a declarar duração em FRAMES dentro de props — sem isto o
    checador estourava KeyError e nenhuma checagem de ritmo rodava."""
    p = c.get("props") or {}
    if "durF" in p:
        return p["durF"] / fps
    return c.get("durS", c.get("duration", 2.5))


def main():
    cenas = json.load(open(sys.argv[1], encoding="utf-8"))
    foot = ler_footage(sys.argv[2]) if len(sys.argv) > 2 else []
    # Aceita tanto a lista crua quanto o formato do EDL/mapa ({"scenes": [...]}) — passar
    # o edl-stack.json direto estourava AttributeError, e ferramenta que quebra na 1a
    # tentativa é ferramenta que ninguém roda de novo.
    if isinstance(cenas, dict):
        cenas = cenas.get("scenes", [])
    for c in cenas:   # EDL de assets prontos (id/type/duration) não traz `comp`
        c.setdefault("comp", c.get("id") or c.get("type") or "?")
    cenas.sort(key=lambda c: c["at"])
    erros, avisos = [], []

    episodicas = [c for c in cenas if c.get("mode") != "persistente"]
    persistentes = [c for c in cenas if c.get("mode") == "persistente"]

    # 1 — sobreposição entre cenas episódicas
    for a, b in zip(episodicas, episodicas[1:]):
        fim = a["at"] + _dur(a)
        if fim > b["at"] + 1 / 60:  # meio frame: at e durF vivem no grid de 30 fps; 1e-6 acusava cenas ADJACENTES por erro de float
            erros.append(
                f"SOBREPOSIÇÃO: {a['comp']} @{a['at']:.2f} termina em {fim:.2f}, "
                f"mas {b['comp']} entra em {b['at']:.2f}  (−{fim - b['at']:.2f}s)")

    # 2 — fulls coladas
    fulls = [c for c in episodicas if c.get("mode") == "full"]
    for a, b in zip(fulls, fulls[1:]):
        if b["at"] < FIM_ENXAME:          # dentro do enxame: saturação é o projeto
            continue
        gap = b["at"] - (a["at"] + _dur(a))
        if gap < GAP_FULL:
            avisos.append(
                f"FULLS COLADAS: {a['comp']} @{a['at']:.2f} e {b['comp']} @{b['at']:.2f} "
                f"com {gap:.2f}s de intervalo (mínimo {GAP_FULL}s)")

    # 3 — teto de tela cheia por bloco de CÂMERA
    for ini, fim, tipo in foot:
        if not tipo.startswith("camera"):
            continue
        dur = fim - ini
        if dur < 6:
            continue
        # soma a INTERSEÇÃO de cada full com o bloco — cena que cruza a borda conta só o que cabe
        ocupado = sum(
            max(0.0, min(c["at"] + _dur(c), fim) - max(c["at"], ini)) for c in fulls)
        if ocupado / dur > TETO_CAMERA:
            erros.append(
                f"TETO DE CÂMERA: bloco {ini // 60:02d}:{ini % 60:02d}→{fim // 60:02d}:{fim % 60:02d} "
                f"({dur:.0f}s) tem {ocupado:.1f}s de tela cheia = {ocupado / dur:.0%} (máx {TETO_CAMERA:.0%})")

    # 4 — full cobrindo momento-chave de camada persistente
    for p in persistentes:
        pi, pf = p["at"], p["at"] + p["durS"]
        dentro = [c for c in fulls if c["at"] < pf and c["at"] + _dur(c) > pi]
        for c in dentro:
            avisos.append(
                f"PONTO CEGO: full {c['comp']} @{c['at']:.2f} cai dentro da camada persistente "
                f"{p['comp']} ({pi:.1f}→{pf:.1f}). Conferir à mão se cobre entrada/salto/clímax.")

    # 5-8 — A LINHA (references/direcao-cinematografica.md): nem frouxa, nem rebentada.
    # Réguas medidas no vídeo de referência LK1GKHCdNAA (medir_edicao.py), não opinião.
    if episodicas:
        fim_video = foot[-1][1] if foot else episodicas[-1]["at"] + _dur(episodicas[-1])

        def tipo_em(t):
            for ini, fim, tipo in foot:
                if ini <= t < fim:
                    return "camera" if tipo.startswith("camera") else "tela"
            return "tela"

        # 5 — LINHA FROUXA: tempo demais sem nenhum estímulo novo. Sem footage.txt não dá para
        # saber se é câmera ou tela: vale o teto de tela (o mais tolerante) e o aviso diz isso.
        marcos = [(0.0, 0.0)] + [(c["at"], c["at"] + _dur(c)) for c in episodicas] + [(fim_video, fim_video)]
        frouxos = []
        for (_, fim_a), (ini_b, _) in zip(marcos, marcos[1:]):
            vao = ini_b - fim_a
            onde = tipo_em(fim_a + vao / 2)
            if vao > (FROUXA_CAMERA if onde == "camera" else FROUXA_TELA) and fim_a < fim_video * FROUXA_ATE:
                frouxos.append((vao, fim_a, onde))
        if frouxos:
            piores = ", ".join(f"{int(t) // 60:02d}:{int(t) % 60:02d} ({v:.0f}s {o})"
                               for v, t, o in sorted(frouxos, reverse=True)[:6])
            avisos.append(
                f"LINHA FROUXA: {len(frouxos)} vãos sem estímulo novo acima do teto "
                f"(câmera {FROUXA_CAMERA:.0f}s · tela {FROUXA_TELA:.0f}s"
                f"{'' if foot else ' · sem footage.txt, tudo medido como tela'}), somando "
                f"{sum(v for v, _, _ in frouxos):.0f}s. Piores: {piores}. "
                f"Cura barata: zoom de tela, troca de fonte ou prova — não cena cara")

        # 6 — LINHA REBENTADA: rajada fora do enxame
        pos = [c for c in episodicas if c["at"] >= FIM_ENXAME]
        ultimo = -1e9
        for i, c in enumerate(pos):
            n = sum(1 for d in pos[i:] if d["at"] < c["at"] + 30)
            if n > REBENTADA_30S and c["at"] - ultimo > 30:
                ultimo = c["at"]
                avisos.append(
                    f"LINHA REBENTADA: {n} cenas em 30s a partir de {int(c['at']) // 60:02d}:{int(c['at']) % 60:02d} "
                    f"(máx {REBENTADA_30S} fora do enxame) — depois de rajada vem respiro")

        # 7 — MONOTONIA: o mesmo arquétipo em sequência não reseta a atenção
        seq = 1
        for a, b in zip(episodicas, episodicas[1:]):
            seq = seq + 1 if a["comp"] == b["comp"] and a.get("mode") == b.get("mode") else 1
            if seq == 3:
                avisos.append(
                    f"MONOTONIA: 3 cenas seguidas de {b['comp']} ({b.get('mode')}) terminando em "
                    f"{int(b['at']) // 60:02d}:{int(b['at']) % 60:02d} — alterne o TIPO de estímulo")

        # 9 — PISO do dono do canal (densidade de motion é medida, não sentida): cobertura e enxame
        cob = sum(_dur(c) for c in episodicas) / fim_video if fim_video else 0
        enx = sum(1 for c in episodicas if c["at"] < FIM_ENXAME)
        print(f"cobertura {cob:.0%} do vídeo (meta 30%; punch-ins contam e não estão no EDL) · "
              f"{enx} cenas no enxame 0-{FIM_ENXAME:.0f}s (lei 6-7)"
              f"{'' if foot else ' · duração estimada pela última cena'}")
        if cob < COBERTURA_MIN:
            avisos.append(f"COBERTURA BAIXA: {cob:.0%} (abaixo de {COBERTURA_MIN:.0%} o mapa não está pronto)")
        if enx < 5 and episodicas[0]["at"] < FIM_ENXAME:
            avisos.append(f"ENXAME RALO: {enx} cenas em 0-{FIM_ENXAME:.0f}s (lei 6-7)")

        # 8 — DENSIDADE NA FRENTE
        t1 = sum(1 for c in episodicas if c["at"] < fim_video / 3)
        t3 = sum(1 for c in episodicas if c["at"] >= fim_video * 2 / 3)
        if len(episodicas) >= 9 and t3 > t1:
            avisos.append(f"DENSIDADE INVERTIDA: {t1} cenas no 1º terço × {t3} no último — o esforço vai na frente")

    print(f"{len(cenas)} cenas · {len(fulls)} full · "
          f"{len(episodicas) - len(fulls)} partial · {len(persistentes)} persistente(s)")
    for e in erros:
        print(f"  ❌ {e}")
    for a in avisos:
        print(f"  ⚠️  {a}")
    if not erros and not avisos:
        print("  ✅ sem sobreposição, sem fulls coladas, teto de câmera respeitado")
    return 1 if erros else 0


def _selfcheck():
    """Menor teste que falha se a lógica quebrar. Roda com: checar_ritmo.py --check"""
    import tempfile, os
    cenas = [
        {"at": 10.0, "durS": 3.0, "mode": "full", "comp": "A"},
        {"at": 12.0, "durS": 2.0, "mode": "full", "comp": "B"},      # sobrepõe A e cola com A
        {"at": 40.0, "durS": 2.0, "mode": "partial", "comp": "C"},
        {"at": 30.0, "durS": 20.0, "mode": "persistente", "comp": "H"},
    ]
    d = tempfile.mkdtemp()
    fj, ff = os.path.join(d, "c.json"), os.path.join(d, "f.txt")
    json.dump(cenas, open(fj, "w"))
    open(ff, "w").write("00:08 → 00:20  camera  (12s)\n")
    sys.argv = ["x", fj, ff]
    rc = main()
    assert rc == 1, "deveria ter achado erro (sobreposição + teto de câmera)"

    # A LINHA: vão de 60s em câmera (frouxa), 6 cenas em 30s (rebentada), 3× o mesmo comp (monotonia)
    import io, contextlib
    linha = [{"at": 20.0 + i * 4, "durS": 2.0, "mode": "partial", "comp": "R"} for i in range(6)]
    linha += [{"at": 110.0, "durS": 2.0, "mode": "partial", "comp": "Z"}]
    json.dump(linha, open(fj, "w"))
    open(ff, "w").write("00:00 → 02:00  camera  (120s)\n")
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        rc = main()
    out = buf.getvalue()
    assert rc == 0, out
    for marca in ("LINHA FROUXA", "LINHA REBENTADA", "MONOTONIA"):
        assert marca in out, f"faltou {marca}:\n{out}"
    print("selfcheck ok")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        _selfcheck()
    else:
        sys.exit(main())
