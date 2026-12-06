#!/usr/bin/env python3
"""Detecta CORTES com a BORDA medida no áudio (energia) e a DECISÃO tomada no texto (transcrição).

v2 (19/11/2026). A v1 tirava as bordas do relógio de palavra do whisper + folga fixa; como esse
relógio erra 0,1-0,3 s, ou sobrava silêncio ou comia sílaba, e o editor voltou a cortar à mão.
Agora (adaptado de um fluxo aberto de edição com IA): o som diz ONDE a fala começa e acaba
(energia.py); a transcrição diz O QUE é cada trecho.

  N1 silêncio  — pausa real > --pausa-max (0,40 s) é reduzida a --pausa-alvo (0,26 s). Pausa
                 menor NÃO é tocada (régua medida no corte manual de um editor de referência: 96% das pausas em
                 0,15-0,4 s, mediana 0,24 s). AUTOMÁTICO.
  N2 erros     — hesitação ("é…", "hmm") só quando está ISOLADA por silêncio dos dois lados;
                 colada na fala fica e vira marcador. "tipo/né/aí" nunca saem sozinhos: são
                 palavras. AUTOMÁTICO.
  N3 retakes   — frase que reaparece quase idêntica (regra do parêntese). PROPOSTA: só entra
                 com aprovação. A leitura por frase (.frases.txt) é para achar os que o n-grama
                 não vê.
  marcadores   — o que ficou em dúvida NÃO é cortado: vai listado para conferir.

Uso:  detect_cuts.py <video>.words.json [--video <video>] [--pausa-max 0.40] [--pausa-alvo 0.26]
                     [--respiro 83.2,417.5] [--respiro-max 0.9] [--k 5] [--look 45]
Saída: <video>.cuts.json · <video>.frases.txt · resumo no stdout.
"""
import sys, json, re, os, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from energia import envelope_db, regioes_de_fala, perfil_de_pausas

HESITACOES = {"é", "éé", "ééé", "eh", "ehh", "hmm", "hm", "ãã", "ãhn", "ahn", "uhm", "hum", "ah", "ã"}
PRE, POS = 0.06, 0.10  # folga de borda (antes do ataque / depois da cauda), sobre a borda medida


def norm(w): return re.sub(r"[^\wà-ú]", "", w.lower())
def mmss(t): return f"{int(t // 60):02d}:{t % 60:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words")
    ap.add_argument("--video")
    ap.add_argument("--pausa-max", type=float, default=0.40)
    ap.add_argument("--pausa-alvo", type=float, default=0.26)
    ap.add_argument("--k", type=int, default=5)
    ap.add_argument("--look", type=float, default=45.0)
    ap.add_argument("--respiro", default="")
    ap.add_argument("--respiro-max", type=float, default=0.9)
    # flags da v1: aceitas para comando antigo não quebrar; a folga agora é fixa e medida.
    ap.add_argument("--sil", type=float); ap.add_argument("--keep", type=float)
    ap.add_argument("--keep-start", type=float); ap.add_argument("--keep-end", type=float)
    ap.add_argument("--maxrep", type=int)
    a = ap.parse_args()
    if a.sil is not None: a.pausa_max = a.sil
    if any(v is not None for v in (a.keep, a.keep_start, a.keep_end)):
        print("  (aviso: --keep* é da v1 e foi ignorado — a borda agora vem do áudio)")

    base = a.words.replace(".words.json", "")
    video = a.video or next((base + e for e in (".mp4", ".mov", ".mkv", ".m4v") if os.path.exists(base + e)), None)
    if not video:
        sys.exit("!! não achei o vídeo ao lado do words.json — passe --video <arquivo>")
    data = json.load(open(a.words)); W = data["words"]
    norms = [norm(w["w"]) for w in W]
    db = envelope_db(video)
    regs, ruido = regioes_de_fala(video, W, PRE, POS, db=db)
    if not regs:
        sys.exit("!! nenhuma fala detectada no áudio")
    D = len(db) * 0.01

    # palavra -> região (pelo meio da palavra; whisper erra a borda, raramente o meio)
    def regiao_de(t):
        for r, (s, e) in enumerate(regs):
            if s - 0.15 <= t <= e + 0.15: return r
        return min(range(len(regs)), key=lambda r: min(abs(regs[r][0] - t), abs(regs[r][1] - t)))
    w_reg = [regiao_de((w["start"] + w["end"]) / 2) for w in W]
    por_reg = {}
    for i, r in enumerate(w_reg): por_reg.setdefault(r, []).append(i)

    cuts, marcas = [], []
    fora = set()  # regiões removidas inteiras (N2)

    # ── N2: hesitação ISOLADA (a região inteira é só hesitação) e repetição isolada ──────────
    def isolada(r, minimo=0.25):  # silêncio de verdade dos DOIS lados
        antes = regs[r][0] - regs[r - 1][1] + PRE + POS if r > 0 else 9
        depois = regs[r + 1][0] - regs[r][1] + PRE + POS if r + 1 < len(regs) else 9
        return antes >= minimo and depois >= minimo
    for r, idx in por_reg.items():
        dur = regs[r][1] - regs[r][0] - PRE - POS
        txt = [norms[i] for i in idx if norms[i]]
        if txt and all(t in HESITACOES for t in txt) and dur >= 0.25 and isolada(r):
            fora.add(r)
            cuts.append({"start": regs[r][0], "end": regs[r][1], "level": 2,
                         "reason": f"hesitação isolada '{' '.join(W[i]['w'] for i in idx)}'", "confidence": 0.85})
        elif len(txt) == 1 and idx[-1] + 1 < len(W) and txt[0] == norms[idx[-1] + 1] and w_reg[idx[-1] + 1] != r and isolada(r, 0.15):
            fora.add(r)
            cuts.append({"start": regs[r][0], "end": regs[r][1], "level": 2,
                         "reason": f"repetição isolada '{W[idx[0]]['w']}'", "confidence": 0.8})
    # Hesitação COLADA na fala fica, e sem marcador: "é" é quase sempre o verbo, e marcar cada um
    # deu 467 avisos em 15 min — aviso que ninguém lê esconde o que importa.

    # ── N1: pausas (entre regiões que ficam) ─────────────────────────────────────────────────
    respiros = [float(x) for x in a.respiro.split(",") if x.strip()]
    extra = max(0.0, a.pausa_alvo - PRE - POS)
    ficam = [r for r in range(len(regs)) if r not in fora]
    candidatos, protegidos, pausas_finais = [], 0, []
    if regs[ficam[0]][0] > 0.30:
        cuts.append({"start": 0.0, "end": round(regs[ficam[0]][0] - 0.10, 3), "level": 1,
                     "reason": "silêncio inicial", "confidence": 1.0})
    for ra, rb in zip(ficam, ficam[1:]):
        fim_a, ini_b = regs[ra][1], regs[rb][0]
        real = ini_b - fim_a + PRE + POS  # silêncio de verdade, de cauda a ataque
        if real <= a.pausa_max:
            pausas_finais.append(real); continue
        # Som sem palavra dentro da pausa (teclado, clique, respiração): a transcrição ouviu esse
        # trecho isolado e não achou fala, então sai junto — mas fica registrado para conferir.
        for s_, e_ in ruido:
            if s_ >= fim_a - 0.2 and e_ <= ini_b + 0.2 and e_ - s_ >= 1.5:
                marcas.append({"t": s_, "tipo": "alerta", "txt": f"{e_-s_:.1f}s de som SEM fala transcrita foram cortados com a pausa — confira se não era um take"})
        alvo = a.pausa_alvo
        if any(fim_a - 0.5 <= t <= ini_b + 0.5 for t in respiros):
            protegidos += 1
            alvo = min(real, a.respiro_max)
            motivo = f"pausa {real:.2f}s → respiro de {alvo:.2f}s"
        else:
            motivo = f"pausa {real:.2f}s → {alvo:.2f}s"
            ult = W[por_reg[ra][-1]]["w"].strip() if ra in por_reg else ""
            if 0.7 <= real <= 2.5 and ult and ult[-1] in "?:":  # ("" in "?:" é True — derrubou o 1º vídeo real)
                i0 = por_reg[ra][-1]
                candidatos.append((fim_a, real, " ".join(w["w"].strip() for w in W[max(0, i0-5):i0+1]),
                                   " ".join(w["w"].strip() for w in W[i0+1:i0+7])))
        sobra = max(0.0, alvo - PRE - POS)
        s, e = fim_a + 0.3 * sobra, ini_b - 0.7 * sobra  # o ar fica mais do lado do ataque seguinte
        if e - s > 0.04:
            cuts.append({"start": round(s, 3), "end": round(e, 3), "level": 1, "reason": motivo, "confidence": 1.0})
            pausas_finais.append(alvo)
        else:
            pausas_finais.append(real)
    if D - regs[ficam[-1]][1] > 0.6:
        cuts.append({"start": round(regs[ficam[-1]][1] + 0.30, 3), "end": round(D, 3), "level": 1,
                     "reason": "silêncio final", "confidence": 1.0})

    # ── N3: retakes (regra do parêntese) — bordas encostadas no INÍCIO da região de fala ──────
    def borda(i):
        r = w_reg[i]
        if por_reg[r][0] == i: return regs[r][0], True  # a palavra abre a região: borda limpa
        return round(W[i]["start"] - 0.03, 3), False     # no meio da fala: borda do whisper (confira)
    K = a.k; MIN_LIT = K + 3; used = [False] * len(W)
    for i in range(len(W) - K):
        if used[i]: continue
        sh = norms[i:i + K]
        if sum(1 for x in sh if x) < K - 1 or len(set(sh)) < 3: continue  # laço de 1 palavra não é retake
        for j in range(i + K, len(W) - K):
            if W[j]["start"] - W[i]["start"] > a.look: break
            if sum(1 for x, y in zip(sh, norms[j:j + K]) if x and x == y) < K - 1: continue
            litlen, miss = 0, 0
            while i + litlen < j and j + litlen < len(W):
                if norms[i + litlen] and norms[i + litlen] == norms[j + litlen]: litlen += 1
                else:
                    miss += 1
                    if miss > 1: break
                    litlen += 1
            if litlen < MIN_LIT: continue
            (s, limpa_s), (e, limpa_e) = borda(i), borda(j)
            if e - s < 0.5: continue
            conf = round(min(1.0, litlen / (K + 6)) * (1.0 if limpa_s and limpa_e else 0.7), 2)
            frase = " ".join(w["w"] for w in W[i:i + min(litlen, 8)])
            cuts.append({"start": s, "end": e, "level": 3, "confidence": conf,
                         "reason": f"retake ({litlen} palavras literais) — '{frase}...' ({e - s:.1f}s)"
                                   + ("" if limpa_s and limpa_e else " ⚠️ borda no meio da fala")})
            for k in range(i, j): used[k] = True
            break

    # ── consolida por nível (N3 fica separado: é proposta, não se funde ao automático) ────────
    auto = sorted((c for c in cuts if c["level"] < 3), key=lambda c: c["start"])
    merged = []
    for c in auto:
        if merged and c["start"] <= merged[-1]["end"] + 0.02:
            merged[-1]["end"] = max(merged[-1]["end"], c["end"])
            merged[-1]["level"] = min(merged[-1]["level"], c["level"])
            merged[-1]["reason"] += " + " + c["reason"]
        else:
            merged.append(dict(c))
    n3 = sorted((c for c in cuts if c["level"] == 3), key=lambda c: c["start"])
    todos = sorted(merged + n3, key=lambda c: c["start"])
    marcas.sort(key=lambda m: m["t"])

    # ── transcrição POR FRASE (o que se lê para escolher take; uma linha por bloco de fala) ───
    linhas, bloco = [], []
    def fecha(prox_ini=None):
        if not bloco: return
        s, e = regs[bloco[0]][0], regs[bloco[-1]][1]
        txt = " ".join(W[i]["w"].strip() for r in bloco for i in por_reg.get(r, []))
        pausa = f"  ‖ pausa {prox_ini - e + PRE + POS:.1f}s" if prox_ini is not None else ""
        linhas.append(f"[{mmss(s)}–{mmss(e)}] {txt}{pausa}")
    for r in range(len(regs)):
        if bloco and regs[r][0] - regs[bloco[-1]][1] + PRE + POS > a.pausa_max:
            fecha(regs[r][0]); bloco = []
        bloco.append(r)
    fecha()
    frases = base + ".frases.txt"
    open(frases, "w").write("\n".join(linhas) + "\n")

    out = base + ".cuts.json"
    total = sum(c["end"] - c["start"] for c in merged)
    import numpy as np
    pf = np.array(pausas_finais) if pausas_finais else np.array([0.0])
    json.dump({"cuts": todos, "marcadores": marcas, "total_removido_s": round(total, 1), "duration": round(D, 2),
               "metodo": "energia-v2"}, open(out, "w"), ensure_ascii=False, indent=1)
    antes = perfil_de_pausas(regs)
    print(f"CUTS: {out}\nFRASES: {frases}  ({len(linhas)} blocos de fala — leia para escolher takes)")
    print(f"  automático: {sum(1 for c in merged if c['level']==1)} pausas · {sum(1 for c in merged if c['level']==2)} erros"
          f"  →  remove {total:.0f}s ({total/60:.1f}min) de {D/60:.1f}min")
    print(f"  pausas ANTES : mediana {antes.get('mediana')}s · p90 {antes.get('p90')}s · {antes.get('acima_0.4')} acima de 0,4s (somam {antes.get('soma_acima_0.4')}s)")
    print(f"  pausas DEPOIS: mediana {np.median(pf):.2f}s · p90 {np.percentile(pf, 90):.2f}s · {int((pf > 0.4).sum())} acima de 0,4s"
          f"   (régua de referência: mediana 0,24 · p90 0,34)")
    if n3:
        print(f"  — {len(n3)} RETAKE(S) propostos (N3, só com aprovação):")
        for c in n3: print(f"    [{mmss(c['start'])}→{mmss(c['end'])}] conf {c['confidence']} · {c['reason']}")
    if marcas:
        print(f"  — {len(marcas)} MARCADOR(ES) (em dúvida, NÃO cortei):")
        for m in marcas[:40]: print(f"    {mmss(m['t'])} [{m['tipo']}] {m['txt']}")
        if len(marcas) > 40: print(f"    … +{len(marcas)-40} no cuts.json")
    if respiros:
        print(f"  respiros protegidos: {protegidos} de {len(respiros)} pedidos"
              + ("  ⚠️ algum --respiro não caiu em pausa" if protegidos < len(respiros) else ""))
    if candidatos:
        teto = max(1, round(D / 150))
        print(f"  — CANDIDATAS A RESPIRO (escolha no máx. ~{teto}, as que antecedem a fala mais forte):")
        for t, gap, antes_, depois in candidatos:
            print(f"    --respiro {t:.1f}  ({gap:.1f}s)  …{antes_} ‖ {depois}…")


if __name__ == "__main__":
    main()
