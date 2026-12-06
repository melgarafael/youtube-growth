#!/usr/bin/env python3
"""CÂMERA: o movimento do enquadramento sobre o footage JÁ CORTADO, casado com cortes e cenas.

Método de câmera de edição de retenção (aberto↔fechado no corte, deriva, movimentos casados com as cenas). Roda DEPOIS do corte e
com o mapa de cenas definido, ANTES de montar os overlays. Uma passada, subpixel (a aproximação
lenta não treme, ao contrário do crop inteiro do ffmpeg). O áudio é copiado intacto.

  base (automática, só em trecho de CÂMERA):
    · a cada corte o plano alterna aberto ↔ fechado — é o que disfarça o jump cut;
    · deriva: aproximação lenta e contínua dentro de cada plano;
    · no plano fechado os OLHOS ficam a ~35% da altura (YuNet acha o rosto).
  movimentos (do plano, casados com a fala e com as cenas):
    antecipa  acelera para dentro do rosto nos 0,22 s ANTES de uma cena cheia entrar
    chega     depois que a cena sai, a câmera chega ainda andando e freia (0,5 s)
    lateral   leva o rosto ao terço oposto enquanto um cartão lateral está na tela
    punch     entra um pouco acima na palavra de ápice e assenta em 0,3 s
    trava     segue o rosto (ele fica parado, o fundo anda)
    alvo      aproximação suave num ponto da TELA (cx, cy) — para trecho de screencast; olhe o quadro
              antes: gravação do Screen Studio pode já trazer zoom próprio, e os dois somam

Uso:  camera.py <footage_cortado.mp4> <plano.json> <saida.mp4> [--crf 16]
      camera.py --rostos <video.mp4>          # só mede: onde está o rosto, por segundo

plano.json = {
  "cortes":  [12.4, 31.0, ...],        # tempos (s) dos jump cuts no footage cortado
  "camera":  [[0, 95.2], [410, 520]],  # trechos de câmera pura; omitido = o vídeo todo
  "fechado": 1.12, "deriva": 0.03,     # 1.08-1.20 em 1080p (acima amolece); até 1.25 em 4K
  "transicao": 0.5,                    # s neutros em cada borda de trecho quando a troca câmera↔tela é ANIMADA
  "movimentos": [
    {"tipo": "antecipa", "t": 62.4, "ganho": 0.10},
    {"tipo": "chega",    "t": 70.1},
    {"tipo": "lateral",  "a": 80.0, "b": 86.0, "lado": "esq", "escala": 1.25},
    {"tipo": "punch",    "t": 95.3, "ganho": 0.06},
    {"tipo": "trava",    "a": 100.0, "b": 105.0, "escala": 1.2},
    {"tipo": "alvo",     "a": 210.0, "b": 218.0, "cx": 0.5, "cy": 0.4, "escala": 1.15, "rampa": 0.8}
  ]
}
"""
import json, os, subprocess, sys
import numpy as np
import cv2

import shutil
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
# Detector de rosto YuNet (OpenCV Zoo, face_detection_yunet_2023mar.onnx). Baixe uma vez para
# $YTG_CONFIG_DIR/models/yunet.onnx (ver SKILL.md, "Rodar numa VPS Linux") ou aponte YUNET=<arquivo>.
YUNET = os.environ.get("YUNET") or os.path.join(os.environ.get("YTG_CONFIG_DIR", "."), "models", "yunet.onnx")
OLHOS = 0.35  # altura dos olhos no plano fechado (centrar no meio do rosto deixa a cabeça colada no topo)

# curvas (as mesmas do ofício de motion, para a câmera conversar com as cenas)
p4in = lambda u: u ** 4
p2out = lambda u: 1 - (1 - u) ** 2
p2io = lambda u: 2 * u * u if u < 0.5 else 1 - (-2 * u + 2) ** 2 / 2
expo_out = lambda u: 1.0 if u >= 1 else 1 - 2 ** (-10 * u)
u01 = lambda x: min(1.0, max(0.0, x))


def rostos(video, passo=0.2):
    """Posição do rosto (centro x, altura dos olhos, largura), normalizada, a cada `passo` s. Com cache."""
    cache = video + ".rostos.json"
    if os.path.exists(cache) and os.path.getmtime(cache) >= os.path.getmtime(video):
        return json.load(open(cache))
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    w, h = int(cap.get(3)), int(cap.get(4)); tw, th = 640, int(640 * h / w)
    det = cv2.FaceDetectorYN.create(YUNET, "", (tw, th), 0.6)
    pulo, out = max(1, round(passo * fps)), []
    for i in range(n):
        if not cap.grab(): break
        if i % pulo: continue
        ok, im = cap.retrieve()
        if not ok: break
        _, f = det.detect(cv2.resize(im, (tw, th)))
        if f is not None:
            r = max(f, key=lambda r: r[2] * r[3])  # o maior rosto
            out.append({"t": round(i / fps, 3), "x": round(float(r[0] + r[2] / 2) / tw, 4),
                        "y": round(float(r[5] + r[7]) / 2 / th, 4), "w": round(float(r[2]) / tw, 4)})
    cap.release()
    json.dump(out, open(cache, "w"))
    return out


def trilha(rs, tempos):
    """Rosto interpolado e suavizado (média móvel de ~0,6 s) nos tempos pedidos; None se não há rosto."""
    if len(rs) < 2: return None
    t = np.array([r["t"] for r in rs])
    k = np.ones(3) / 3
    sx = np.convolve(np.pad([r["x"] for r in rs], 1, mode="edge"), k, "valid")
    sy = np.convolve(np.pad([r["y"] for r in rs], 1, mode="edge"), k, "valid")
    return np.interp(tempos, t, sx), np.interp(tempos, t, sy)


def planejar(plano, n, fps, face):
    """Escala e centro (em fração do quadro de origem) para cada frame."""
    T = np.arange(n) / fps
    S = np.ones(n); CX = np.full(n, 0.5); CY = np.full(n, 0.5)
    fx, fy = face if face else (np.full(n, 0.5), np.full(n, 0.42))
    fechado, deriva = plano.get("fechado", 1.12), plano.get("deriva", 0.03)
    trechos = plano.get("camera") or [[0, n / fps]]
    cortes = sorted(plano.get("cortes", []))
    avisos = []
    # ── base: alterna aberto/fechado a cada corte; cada trecho de câmera começa aberto ──
    for a, b in trechos:
        bordas = [a] + [c for c in cortes if a < c < b] + [b]
        for k, (s, e) in enumerate(zip(bordas, bordas[1:])):
            i0, i1 = int(round(s * fps)), min(n, int(round(e * fps)))
            if i1 <= i0: continue
            prog = (T[i0:i1] - s) / max(1e-6, e - s)
            base = fechado if k % 2 else 1.0
            S[i0:i1] = base * (1 + deriva * prog)
            # enquadramento FIXO por plano (mediana do rosto): seguir o rosto o tempo todo balança
            CX[i0:i1] = np.median(fx[i0:i1]) if base > 1 else 0.5
            CY[i0:i1] = (np.median(fy[i0:i1]) + (0.5 - OLHOS) / base) if base > 1 else 0.5
    # ── movimentos ──
    for m in plano.get("movimentos", []):
        tp = m["tipo"]
        if tp == "antecipa":      # acelera para dentro até o corte para a cena cheia
            d = m.get("dur", 0.22); i0, i1 = int((m["t"] - d) * fps), int(m["t"] * fps)
            for i in range(max(0, i0), min(n, i1)):
                S[i] *= 1 + m.get("ganho", 0.10) * p4in(u01((T[i] - (m["t"] - d)) / d))
        elif tp == "chega":       # volta da cena: chega mais fechado, ainda andando, e freia
            d = m.get("dur", 0.5); i0, i1 = int(m["t"] * fps), int((m["t"] + d) * fps)
            for i in range(max(0, i0), min(n, i1)):
                S[i] *= 1 + m.get("ganho", 0.07) * (1 - expo_out(u01((T[i] - m["t"]) / d)))
        elif tp == "punch":       # entra acima e assenta
            d = m.get("dur", 0.3); i0, i1 = int(m["t"] * fps), int((m["t"] + d) * fps)
            for i in range(max(0, i0), min(n, i1)):
                S[i] *= 1 + m.get("ganho", 0.06) * (1 - p2out(u01((T[i] - m["t"]) / d)))
        elif tp in ("lateral", "trava", "alvo"):
            r = m.get("rampa", 0.7 if tp != "trava" else 0.4)
            esc = m.get("escala", 1.25 if tp == "lateral" else 1.2 if tp == "trava" else 1.15)
            alvo = {"esq": 0.30, "dir": 0.70}.get(m.get("lado"), 0.5)  # onde o ROSTO fica na tela
            i0, i1 = int((m["a"] - 0.3) * fps), int((m["b"] + r) * fps)
            for i in range(max(0, i0), min(n, i1)):
                k = p2io(u01(min((T[i] - (m["a"] - 0.3)) / r, (m["b"] + r - T[i]) / r)))
                s1 = max(S[i], esc)
                jx = fx[i] if tp == "trava" else np.median(fx[max(0, i0):min(n, i1)])
                jy = fy[i] if tp == "trava" else np.median(fy[max(0, i0):min(n, i1)])
                cx1, cy1 = (m["cx"], m["cy"]) if tp == "alvo" else (jx + (0.5 - alvo) / s1, jy + (0.5 - OLHOS) / s1)
                CX[i] += (cx1 - CX[i]) * k; CY[i] += (cy1 - CY[i]) * k; S[i] += (s1 - S[i]) * k
        else:
            avisos.append(f"movimento desconhecido: {tp}")
    # ── transição animada nas bordas do trecho (Screen Studio faz a bolha crescer/encolher em ~0,4 s) ──
    # Plano fechado até o último frame fazia o enquadramento PULAR no meio dessa animação (visto na
    # conferência de um vídeo real). Com "transicao": 0.5 a câmera solta para o plano aberto antes
    # da borda e fica neutra durante a animação, nas duas pontas de cada trecho.
    tr = plano.get("transicao", 0.0)
    if tr > 0:
        for a, b in trechos:
            i0, i1 = int(round(a * fps)), min(n, int(round(b * fps)))
            for i in range(max(0, i0), i1):
                d = min(T[i] - a, b - T[i]) if a > 0.01 else b - T[i]  # o vídeo pode abrir já em câmera
                env = p2io(u01((d - tr) / tr))
                S[i] = 1 + (S[i] - 1) * env; CX[i] = 0.5 + (CX[i] - 0.5) * env; CY[i] = 0.5 + (CY[i] - 0.5) * env
    # ── nunca mostrar a borda do quadro ──
    meia = 0.5 / S
    for m in plano.get("movimentos", []):
        if m["tipo"] == "lateral":  # a margem do zoom pode não bastar para levar o rosto ao terço
            i = min(n - 1, int((m["a"] + m["b"]) / 2 * fps))
            falta = abs(CX[i] - np.clip(CX[i], meia[i], 1 - meia[i]))
            if falta > 0.03:
                avisos.append(f"lateral em {m['a']:.1f}s: o rosto não chega ao terço '{m.get('lado')}' com escala {S[i]:.2f} "
                              f"(faltam {falta*100:.0f}% do quadro) — aumente a escala ou ponha o cartão do outro lado")
    CX = np.clip(CX, meia, 1 - meia); CY = np.clip(CY, meia, 1 - meia)
    # corte que não mudou de plano é jump cut à mostra
    for c in cortes:
        i = int(round(c * fps))
        if 0 < i < n and any(a < c < b for a, b in trechos) and abs(S[i] / S[i - 1] - 1) < 0.05:
            avisos.append(f"corte em {c:.2f}s quase sem mudança de plano ({S[i-1]:.2f} → {S[i]:.2f})")
    return S, CX, CY, avisos


def main():
    if len(sys.argv) >= 3 and sys.argv[1] == "--rostos":
        rs = rostos(sys.argv[2])
        if not rs: sys.exit("nenhum rosto detectado")
        x = np.array([r["x"] for r in rs]); y = np.array([r["y"] for r in rs]); w = np.array([r["w"] for r in rs])
        print(f"{len(rs)} amostras · rosto em x {np.median(x):.2f} (lado {'direito' if np.median(x) > 0.5 else 'esquerdo'}) · "
              f"olhos em y {np.median(y):.2f} · largura {np.median(w):.2f} do quadro "
              f"({'câmera' if np.median(w) > 0.12 else 'bolha/PIP — cartão lateral vai do lado oposto'})")
        return
    src, plano_f, out = sys.argv[1:4]
    crf = sys.argv[sys.argv.index("--crf") + 1] if "--crf" in sys.argv else "16"
    plano = json.load(open(plano_f))
    cap = cv2.VideoCapture(src)
    fps = cap.get(cv2.CAP_PROP_FPS); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); w, h = int(cap.get(3)), int(cap.get(4))
    S, CX, CY, avisos = planejar(plano, n, fps, trilha(rostos(src), np.arange(n) / fps))
    for a in avisos: print("  ⚠️", a)
    enc = subprocess.Popen([FFMPEG, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
                            "-r", f"{fps}", "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", "-c:a", "copy",
                            "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-pix_fmt", "yuv420p", out],
                           stdin=subprocess.PIPE)
    for i in range(n):
        ok, im = cap.read()
        if not ok: break
        s = S[i]
        if s > 1.0005:
            M = np.float32([[s, 0, w / 2 - s * CX[i] * w], [0, s, h / 2 - s * CY[i] * h]])
            im = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        enc.stdin.write(im.tobytes())
    enc.stdin.close(); cap.release()
    if enc.wait() != 0: sys.exit("!! ffmpeg falhou")
    print(f"PRONTO: {out} · {n} frames · escala de {S.min():.2f} a {S.max():.2f} · {len(avisos)} aviso(s)")


if __name__ == "__main__":
    main()
