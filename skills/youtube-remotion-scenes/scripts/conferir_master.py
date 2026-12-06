#!/usr/bin/env python3
"""Extrai 1 frame do MASTER por cena do EDL e monta tiras para conferência visual.

Fecha a FASE 5. O defeito que importa não existe na cena isolada — ele nasce quando as duas
camadas se encontram: overlay cobrindo a BOCA, cena repetindo o que a TELA já mostra, dois pontos
focais brigando. Nada disso aparece no render da cena; só no frame do master.

São TRÊS frames por cena (35%, 60% e 85% da janela), não um.

Por que três: na RODADA 18 dois "defeitos" foram reportados e morreram na reextração — uma
tecla que parecia apagada (Δ27 no meio) fazia **Δ211** um segundo depois, e uma cena que
parecia entregar 1 nó em vez de 7 tinha os 7 logo adiante. Os dois foram pegos **no meio da
construção**. Cena que se monta ao longo da janela não se julga por um instante.

E em RESOLUÇÃO PLENA por padrão: os 480px de antes não permitem julgar traço fino, corpo de
texto nem aresta de scrim — o conferente tinha de reextrair tudo, e reextrair é onde o erro
de seek entra.

Uso: conferir_master.py <edl.json> <master.mp4> <out_dir> [--full] [--largura N]
     (por padrão só as cenas `partial`, que são as de risco; --full inclui todas)
"""
import json
import os
import shutil
import subprocess
import sys

FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FPS = 30
POR_TIRA = 4


def main():
    edl_path, master, out = sys.argv[1], sys.argv[2], sys.argv[3]
    todas = "--full" in sys.argv
    os.makedirs(out, exist_ok=True)
    cenas = json.load(open(edl_path))["scenes"]
    alvo = [c for c in cenas if todas or c["mode"] == "partial"]

    larg = (int(sys.argv[sys.argv.index("--largura") + 1])
            if "--largura" in sys.argv else 1920)
    frames = []
    for c in alvo:
        dur = c["props"].get("durF", 120) / FPS
        for marca in (0.35, 0.60, 0.85):
            t = c["at"] + dur * marca
            p = os.path.join(out, f"f_{int(t):05d}_{int(marca*100)}_{c['comp']}.jpg")
            # seek em duas etapas: rápido até 2 s antes, depois preciso decodificando.
            # `-ss` só antes do `-i` pousa no keyframe anterior e o frame conferido não é o
            # frame pedido — num master com GOP longo isso desloca a conferência em ~1 s.
            g = max(0.0, t - 2.0)
            subprocess.run([FF, "-y", "-ss", f"{g:.3f}", "-i", master, "-ss", f"{t - g:.3f}",
                            "-frames:v", "1", "-vf", f"scale={larg}:-1", "-q:v", "2", p],
                           capture_output=True)
            if os.path.exists(p):
                frames.append((t, c["comp"], c["mode"], p))
        print(f"  {int(c['at'])//60:02d}:{int(c['at'])%60:02d}  {c['comp']} ({c['mode']}) — 3 frames")

    for i in range(0, len(frames), POR_TIRA):
        lote = frames[i:i + POR_TIRA]
        tira = os.path.join(out, f"TIRA_{i//POR_TIRA + 1}.png")
        cmd = [FF, "-y"]
        for _, _, _, p in lote:
            cmd += ["-i", p]
        cmd += ["-filter_complex", f"hstack=inputs={len(lote)}", tira]
        subprocess.run(cmd, capture_output=True)
        print(f"→ {tira}")

    print(f"\n{len(frames)} frames. Em cada um, checar as três:")
    print("  1. cobre a BOCA dele?   2. repete o que a TELA já mostra?   3. dois pontos focais?")


if __name__ == "__main__":
    main()
