#!/usr/bin/env python3
"""Classifica o footage segundo a segundo em CÂMERA vs TELA (screencast).

Para que serve: decide `full` × `partial` e onde a cena pode ocupar o quadro. Em trecho de
CÂMERA vale o teto de ~25% de tela cheia e o overlay tem que ser scrim; em trecho de TELA a
cena vai no canto vazio e nunca repete o que a tela já mostra.

A medição (determinística, não amostragem a olho): fração de pixels quase-brancos e
quase-pretos na METADE ESQUERDA do frame — a direita carrega o PIP da câmera e contaminaria a
leitura. Excalidraw/navegador saturam o branco; terminal satura o preto; o escritório dele
não faz nem um nem outro.

Uso: classificar_footage.py <video.mp4> [passo_s]
"""
import shutil
import subprocess
import sys

W, H = 64, 36  # miniatura em cinza; resolução maior não muda a decisão e custa decode
CLARO, ESCURO = 225, 30
FRAC_TELA_CLARA, FRAC_TELA_ESCURA = 0.30, 0.45


def main():
    video = sys.argv[1]
    passo = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0

    proc = subprocess.run(
        [shutil.which("ffmpeg") or "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", video,
         "-vf", f"fps=1/{passo},crop=iw/2:ih:0:0,scale={W}:{H}",
         "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        capture_output=True)
    if proc.returncode != 0:
        sys.exit(proc.stderr.decode()[:500])

    data, n = proc.stdout, W * H
    marcas = []
    for i in range(len(data) // n):
        f = data[i * n:(i + 1) * n]
        claros = sum(1 for p in f if p >= CLARO) / n
        escuros = sum(1 for p in f if p <= ESCURO) / n
        if claros >= FRAC_TELA_CLARA:
            tipo = "TELA"
        elif escuros >= FRAC_TELA_ESCURA:
            tipo = "TELA-escura"
        else:
            tipo = "camera"
        marcas.append((i * passo, tipo))

    # Colapsa em blocos contínuos — é o que se lê para montar o mapa.
    blocos, ini, atual = [], 0.0, marcas[0][1]
    for t, tipo in marcas[1:]:
        if tipo != atual:
            blocos.append((ini, t, atual))
            ini, atual = t, tipo
    blocos.append((ini, marcas[-1][0] + passo, atual))

    # Bloco de 1 amostra é ruído de transição, não troca de fonte.
    limpos = [b for b in blocos if b[1] - b[0] > passo]
    total = {}
    for a, b, tipo in limpos:
        total[tipo] = total.get(tipo, 0) + (b - a)
    print(f"# {len(limpos)} blocos · passo {passo}s")
    for tipo, seg in sorted(total.items(), key=lambda x: -x[1]):
        print(f"#   {tipo}: {seg/60:.1f} min")

    # ⚠️ ALERTA DE ENCAVALAMENTO — vem PRIMEIRO, antes do mapa.
    # Alternância câmera↔tela a cada 1-3s não existe em gravação real: é sinal de duas gravações
    # SOBREPOSTAS na timeline do editor. A v1 deste script descartava esses blocos como "ruído de
    # transição" e por causa disso 78 trechos encavalados foram ao ar num vídeo de 90min
    # (auditoria procura o que SOBRA, não só o que o filtro já esperava).
    curtos = [b for b in blocos if b[1] - b[0] <= max(3.0, passo * 1.5)]
    if len(curtos) > len(blocos) * 0.15:
        print(f"\n# ⚠️  {len(curtos)} blocos de ≤3s em {len(blocos)} — SUSPEITA DE ENCAVALAMENTO")
        print("#    (duas gravações sobrepostas). Confira estes pontos ANTES de editar:")
        for a, b, tipo in curtos[:40]:
            print(f"#      {int(a)//60:02d}:{int(a)%60:02d} → {int(b)//60:02d}:{int(b)%60:02d}  {b-a:.0f}s de {tipo}")
    print()

    for a, b, tipo in limpos:
        if b - a < 4:
            continue
        print(f"{int(a)//60:02d}:{int(a)%60:02d} → {int(b)//60:02d}:{int(b)%60:02d}  {tipo}  ({b-a:.0f}s)")


if __name__ == "__main__":
    main()
