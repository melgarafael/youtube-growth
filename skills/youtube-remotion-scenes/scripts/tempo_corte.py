#!/usr/bin/env python3
"""Relógio do BRUTO → relógio do CORTE.

As cenas e as caixas de PII são achadas no bruto (é onde a transcrição e o OCR rodam), mas
entram no vídeo cortado. Este módulo faz a conversão do mesmo jeito que o corte foi aplicado:
tira os trechos removidos (cortes.json = {"cuts": [{"start", "end"}, ...]}, no relógio do bruto)
e divide pela velocidade final (1.0 = sem acelerar; 1.2 = corte acelerado 1,2x).

Uso como módulo:  from tempo_corte import Relogio;  r = Relogio("cortes.json", 1.2);  r.corte(t)
Uso na linha:     tempo_corte.py <cortes.json> <velocidade> <t_bruto> [...]
Self-check:       tempo_corte.py --check
"""
import json
import sys


class Relogio:
    def __init__(self, cortes=None, velocidade=1.0):
        cuts = json.load(open(cortes))["cuts"] if isinstance(cortes, str) else (cortes or [])
        self.cuts = sorted((float(c["start"]), float(c["end"])) for c in cuts)
        self.v = float(velocidade)

    def corte(self, t):
        """Tempo no bruto → tempo no corte. Ponto dentro de um trecho removido cai na emenda."""
        rem, cur = 0.0, 0.0
        for s, e in self.cuts:
            s = max(s, cur)
            if e <= s:
                continue
            if t <= s:
                break
            rem += min(t, e) - s
            cur = e
        return (t - rem) / self.v


def _check():
    r = Relogio([{"start": 10, "end": 20}, {"start": 30, "end": 35}], 1.0)
    assert r.corte(5) == 5 and r.corte(15) == 10 and r.corte(25) == 15 and r.corte(40) == 25
    assert Relogio([], 2.0).corte(10) == 5
    print("check ok")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--check"]:
        _check()
    else:
        r = Relogio(sys.argv[1], sys.argv[2])
        for t in sys.argv[3:]:
            print(f"{float(t):.3f} → {r.corte(float(t)):.3f}")
