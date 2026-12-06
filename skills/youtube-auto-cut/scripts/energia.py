#!/usr/bin/env python3
"""Mapa de FALA pela energia do áudio — a fonte das BORDAS de corte.

Por que existe: o relógio de palavra do whisper erra 0,1-0,3 s (marca o início atrasado, inventa
palavra em silêncio). Cortar por ele obrigava a chutar uma folga fixa: folga grande deixa
silêncio, folga pequena come sílaba — foi o que levou o editor a cortar à mão. Aqui a borda sai
do próprio som (janela de 10 ms); a transcrição só diz QUAL trecho é fala e O QUE foi dito.

regioes_de_fala(video, palavras) -> lista de (inicio, fim) em segundos, já com a folga de borda.
"""
import subprocess
import numpy as np

import os, shutil
FFMPEG = "/opt/homebrew/bin/ffmpeg" if os.path.exists("/opt/homebrew/bin/ffmpeg") else shutil.which("ffmpeg")
SR, HOP = 16000, 160  # 10 ms por janela


def envelope_db(video):
    pcm = subprocess.run([FFMPEG, "-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", str(SR),
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
    n = len(x) // HOP
    rms = np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(rms)


def _trechos(mask):
    """índices [a, b) dos trechos True de um vetor booleano."""
    d = np.diff(np.concatenate(([0], mask.astype(np.int8), [0])))
    return list(zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)))


def regioes_de_fala(video, palavras, pre=0.06, pos=0.10, db=None):
    """Regiões de fala com borda medida no som.

    piso  = ruído de fundo (percentil 10) · teto = fala (percentil 95).
    Um trecho é SOM se passa do limiar alto; a borda se estende enquanto o som fica acima do
    limiar BAIXO — é o que preserva ataque e cauda fracos ("s", "f", vogal morrendo).
    Som sem palavra por perto (teclado, clique, respiração) não é fala.
    `pre`/`pos` são a folga final de segurança, agora sobre uma borda de verdade.
    """
    db = envelope_db(video) if db is None else db
    junto = trechos_de_som(db)
    t = lambda i: i * HOP / SR
    ini = np.array([w["start"] for w in palavras])
    fim = np.array([w["end"] for w in palavras])
    fala, ruido = [], []
    for a, b in junto:
        s, e = t(a), t(b)
        tem_palavra = bool(np.any((ini < e + 0.25) & (fim > s - 0.25)))
        if tem_palavra:
            fala.append([max(0.0, s - pre), e + pos])
        elif e - s >= 1.0:
            ruido.append((s, e))  # som longo SEM palavra: pode ser take que a transcrição engoliu
    # a folga pode ter encostado vizinhas
    out = []
    for s, e in fala:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return [(round(s, 3), round(e, 3)) for s, e in out], ruido


def trechos_de_som(db):
    """Trechos [a, b) em janelas de 10 ms onde há som (fala ou não), com borda por histerese."""
    # Percentis só sobre o que tem som: trecho de silêncio DIGITAL (-91 dB, gravação com buraco)
    # puxava o piso para baixo e fazia qualquer chiado virar "fala" — e sem fala nenhuma o whisper
    # alucina texto por cima ("Legenda Adriana Zanotto"), que validava o trecho inteiro.
    vivo = db[db > -80]
    if len(vivo) < 100 or np.percentile(vivo, 95) - np.percentile(vivo, 10) < 15:
        return []
    piso, teto = np.percentile(vivo, 10), np.percentile(vivo, 95)
    alto = piso + 0.35 * (teto - piso)
    baixo = piso + 0.15 * (teto - piso)
    regs = []
    for a, b in _trechos(db > alto):
        while a > 0 and db[a - 1] > baixo:
            a -= 1
        while b < len(db) and db[b] > baixo:
            b += 1
        if regs and a <= regs[-1][1]:
            regs[-1][1] = max(regs[-1][1], b)
        else:
            regs.append([a, b])
    # fecha buracos curtos (oclusiva dentro da palavra: "p", "t", "k" dão ~50-110 ms de quase-silêncio)
    junto = []
    for a, b in regs:
        if junto and a - junto[-1][1] <= 13:
            junto[-1][1] = b
        else:
            junto.append([a, b])
    return junto


def perfil_de_pausas(regs):
    g = np.array([b[0] - a[1] for a, b in zip(regs, regs[1:])])
    if len(g) == 0:
        return {"n": 0}
    return {"n": int(len(g)), "mediana": round(float(np.median(g)), 2), "p90": round(float(np.percentile(g, 90)), 2),
            "max": round(float(g.max()), 2), "soma_acima_0.4": round(float(g[g > 0.4].sum()), 1),
            "acima_0.4": int((g > 0.4).sum())}
