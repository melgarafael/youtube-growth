#!/usr/bin/env python3
"""Mede a LUMINÂNCIA nas bordas de cada cena `full` do master. Determinístico.

Por que existe: o pisca-preto de cena cheia já foi ao ar duas vezes, por duas causas
diferentes — entrada atrelada a um `impactFrame` alto (o conteúdo só nascia depois do
pico) e fade de saída numa composição h264, que **não tem alfa**: o fade dissolve para
PRETO, não para o footage. Nos dois casos o render da cena isolada parecia bom e o
defeito só existia no master.

Olho humano cansa e uma tira de 4 frames some no meio de 15 cenas. Isto não cansa.

Uso:  checar_pretos.py <edl.json> <master.mp4> [--limiar 12]
"""
import json
import os
import shutil
import subprocess
import sys

FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FPS = 30
# Abaixo disto o quadro lê como preto para o espectador. O footage do canal nunca chega
# perto: mesmo o terminal escuro fica acima de 20.
LIMIAR = 12.0


def luma(video, t):
    """Luminância média do frame em `t`, via signalstats do próprio ffmpeg.

    SEEK EM DUAS ETAPAS. `-ss` antes do `-i` é rápido mas pousa no keyframe anterior —
    e em codec all-intra sem índice (qtrle) chega a devolver sempre o frame 0, o que já
    me fez concluir que uma cena "não aparecia" quando ela estava lá. `-ss` depois do
    `-i` é exato mas decodifica desde o começo (inviável num master de 21 min). A soma
    dos dois dá exatidão a custo baixo: pula para 2 s antes e avança decodificando."""
    grosso = max(0.0, t - 2.0)
    fino = t - grosso
    r = subprocess.run(
        [FF, "-hide_banner", "-ss", f"{grosso:.3f}", "-i", video, "-ss", f"{fino:.3f}",
         "-frames:v", "1",
         "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG",
         "-f", "null", "-"],
        capture_output=True, text=True)
    for ln in r.stderr.splitlines():
        if "YAVG" in ln:
            return float(ln.split("=")[-1])
    return None


def main():
    edl, master = sys.argv[1], sys.argv[2]
    lim = float(sys.argv[sys.argv.index("--limiar") + 1]) if "--limiar" in sys.argv else LIMIAR
    cenas = [c for c in json.load(open(edl))["scenes"] if c["mode"] == "full"]
    print(f"{len(cenas)} cenas `full` no master · limiar {lim} "
          f"(acusa só se a borda for < {lim} E < 50% do meio)\n")

    achados = []
    for c in cenas:
        dur = c["props"].get("durF", 120) / FPS
        # As bordas são o que importa: é lá que a entrada tardia e o fade-para-preto batem.
        # O meio entra como CONTROLE — se o meio também está escuro, a cena é escura de
        # propósito e as bordas não são defeito.
        pts = {"entrada": c["at"] + 0.10, "meio": c["at"] + dur / 2, "saida": c["at"] + dur - 0.10}
        vals = {k: luma(master, t) for k, t in pts.items()}
        if any(v is None for v in vals.values()):
            print(f"  ?? {c.get('_id','?'):9} {c['comp']}: não consegui medir")
            continue
        # DOIS critérios, e a borda precisa falhar nos DOIS. O absoluto sozinho não
        # distingue "fade dissolveu para preto" de "a cena TERMINA escura porque o
        # apagão é o argumento" — foi assim que a cena da máquina que desliga acusou
        # com meio 12,1 e saída 11,9 (razão 0,98: nada dissolveu, a cena é escura).
        # O relativo resolve: fade-para-preto derruba a borda para uma fração do meio.
        ruins = [k for k in ("entrada", "saida")
                 if vals[k] < lim and vals["meio"] > 0
                 and vals[k] / vals["meio"] < 0.5]
        marca = "🔴" if ruins else "ok"
        print(f"  {marca} {c.get('_id','?'):9} {c['at']:8.2f} {c['comp'][:30]:30} "
              f"entrada {vals['entrada']:6.1f} · meio {vals['meio']:6.1f} · saída {vals['saida']:6.1f}"
              + (f"   ← PRETO na {'/'.join(ruins)}" if ruins else ""))
        if ruins:
            achados.append((c.get("_id"), c["comp"], ruins))

    print(f"\n{len(achados)} cena(s) com borda preta.")
    for i, comp, r in achados:
        print(f"  • {i} ({comp}): {'/'.join(r)}")
    sys.exit(1 if achados else 0)


if __name__ == "__main__":
    main()
