#!/usr/bin/env python3
"""
Aquisição de transcrição do vídeo AGENDADO do canal, com timestamps do vídeo
PUBLICADO (não do bruto). Fluxo:

  1. (Se o vídeo JÁ tem legenda no YouTube, use <plugin>/scripts/transcript.py — este script
     não tenta.) Vídeo agendado quase nunca tem legenda ainda, então o caminho normal é:
  2. descobre o master local que foi subido, casando pela
     DURAÇÃO reportada pela API (± tolerância), extrai o áudio e transcreve com mlx_whisper.
  3. Limpa os erros sistemáticos de nome próprio do whisper para ESTE canal
     (lista do canal em transcript-fixes.json no vault; ver load_fixes).

Saída: um .srt limpo + um .txt em janelas de ~45s (para achar as viradas de assunto/chapters).

Uso:
  get_transcript.py <videoId> [--out-dir DIR] [--search DIR ...] [--master ARQUIVO] [--fixes ARQ.json]
  get_transcript.py --autoteste

Dependências:
  - $YTG_CONFIG_DIR/.venv com google-api-python-client (yt.py do plugin, para pegar a duração)
  - $YTG_CONFIG_DIR/.venv/bin/mlx_whisper   (pip install mlx-whisper; Apple Silicon)
  - ffmpeg/ffprobe no PATH
"""
import argparse, json, os, re, subprocess, sys, glob

BASE = os.environ.get("YTG_CONFIG_DIR", "")  # setado pela skill connect
VENV = os.path.join(BASE, ".venv", "bin")
# yt.py vive em <plugin>/scripts/ (esta skill fica em <plugin>/skills/youtube-launch-ready/scripts/).
YT_PY = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "scripts", "yt.py"))
MLX = os.path.join(VENV, "mlx_whisper")
PY = os.path.join(VENV, "python")

# Correções universais (seguras em qualquer canal pt-BR). As do NICHO do canal ficam em
# transcript-fixes.json no vault: lista de [regex, substituição], aplicadas ANTES destas.
# Lições de ordem (valem para a lista do canal também):
#  - Composto ANTES do genérico: se existir a regra "cloud"->"Claude", a regra composta
#    "cloud coach"->"Claude Code" tem que vir antes, senão o genérico gera "Claude coach".
#  - Palavra comum só com âncora: "ia"->"IA" solto converte o VERBO ("ele ia voltar" virou
#    "ele IA voltar"); por isso a regra abaixo exige artigo/preposição antes.
#  - Apelido/piada do criador NÃO se corrige: faz parte da voz do canal.
FIXES = [
    (r"\bchat\s*gpt\b", "ChatGPT"),
    (r"\bchat\s+de\s+(?:EPT|PT)\b", "ChatGPT"),
    (r"\bopen\s+ai\b", "OpenAI"),
    (r"\bopen\s*router\b", "OpenRouter"),
    (r"\banth?r[oó]pi[ck]\b", "Anthropic"),
    (r"\bsuper\s*base\b", "Supabase"),
    (r"\bplay\s*write\b", "Playwright"),
    (r"\byotube\b", "YouTube"),
    (r"\b(?:living|link)\s+page\b", "landing page"),
    (r"\b(a|à|da|de|do|na|no|com|uma|um|pra|para|essa|esse|nossa|nosso|sua|seu|minha|meu)\s+ia\b", r"\1 IA"),
]


def load_fixes(path=None):
    """Lista do canal (vault) + universais. Formato do JSON: [["regex", "substituição"], ...]."""
    path = path or "transcript-fixes.json"
    canal = []
    if os.path.exists(path):
        canal = [tuple(x) for x in json.load(open(path, encoding="utf-8"))]
    return canal + FIXES


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def api_duration_seconds(video_id):
    """Duração do vídeo via API (yt.py get imprime PT#M#S no campo? não — usa recent).
    Estratégia robusta: ler a duração pelo 'recent' que já lista PTxMyS, ou pedir o master."""
    # yt.py get devolve só snippet; a duração vem do 'recent'. Parseia a linha do vídeo.
    r = run([PY, YT_PY, "recent", "25"])
    for line in r.stdout.splitlines():
        if line.startswith(video_id):
            m = re.search(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", line)
            if m:
                h, mn, s = (int(x) if x else 0 for x in m.groups())
                return h * 3600 + mn * 60 + s
    return None


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", path])
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None


def find_local_master(target_s, search_dirs, tol=8):
    """Acha o mp4 local cuja duração casa com a do vídeo publicado (± tol segundos)."""
    cands = []
    for d in search_dirs:
        for ext in ("mp4", "mov", "m4v"):
            cands += glob.glob(os.path.join(os.path.expanduser(d), f"**/*.{ext}"), recursive=True)
    best = None
    for p in cands:
        if "/node_modules/" in p:
            continue
        dur = probe(p)
        if dur and abs(dur - target_s) <= tol:
            # prefere o de menor diferença
            diff = abs(dur - target_s)
            if best is None or diff < best[1]:
                best = (p, diff)
    return best[0] if best else None


def clean_srt(text, fixes=FIXES):
    for pat, repl in fixes:
        text = re.sub(pat, repl, text, flags=re.IGNORECASE)
    return text


def windows(srt_text, win=45):
    blocks = re.findall(r"\d+\n(\d+:\d+:\d+),\d+ --> .*?\n(.*?)(?=\n\n|\Z)", srt_text, re.S)
    out, buf, start = [], [], None

    def sec(t):
        h, m, s = t.split(":")
        return int(h) * 3600 + int(m) * 60 + int(s)

    for t, txt in blocks:
        s = sec(t)
        if start is None:
            start = s
        if s - start >= win:
            out.append(f"[{start//60:02d}:{start%60:02d}] " + " ".join(" ".join(buf).split()))
            buf, start = [], s
        buf.append(txt.replace("\n", " ").strip())
    if buf:
        out.append(f"[{start//60:02d}:{start%60:02d}] " + " ".join(" ".join(buf).split()))
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser()
    if "--autoteste" in sys.argv:
        autoteste(); return
    ap.add_argument("video_id")
    ap.add_argument("--out-dir", default="drafts/lancamento")
    ap.add_argument("--search", action="append",
                    default=["~/Downloads", "~/Desktop", "~/Movies", "drafts/renders"])
    ap.add_argument("--fixes", help="JSON de correções do canal (padrão: ./transcript-fixes.json)")
    ap.add_argument("--tol", type=int, default=8)
    ap.add_argument("--master", help="caminho do master; pula a varredura (que roda ffprobe em todo vídeo das pastas)")
    args = ap.parse_args()
    if not BASE:
        sys.exit("ERRO: YTG_CONFIG_DIR não está setado — rode a skill connect (ou exporte a variável).")
    os.makedirs(args.out_dir, exist_ok=True)

    dur = api_duration_seconds(args.video_id)
    if not dur and args.master:
        # ponytail: vídeo recém-subido ainda processando devolve P0D; com --master o arquivo responde
        dur = int(probe(os.path.expanduser(args.master)) or 0)
    if not dur:
        print("ERRO: não achei a duração do vídeo via API (confere bin/yt whoami).", file=sys.stderr)
        sys.exit(1)
    print(f"[ylr] duração do vídeo publicado: {dur}s ({dur//60}:{dur%60:02d})")

    master = args.master or find_local_master(dur, args.search, tol=args.tol)
    if not master:
        print(f"ERRO: nenhum master local casou com {dur}s (± {args.tol}s) em {args.search}.\n"
              f"Aponte a pasta certa com --search, ou passe o arquivo com --master.", file=sys.stderr)
        sys.exit(2)
    print(f"[ylr] master local: {master}")

    wav = os.path.join(args.out_dir, f"{args.video_id}.wav")
    r = run(["ffmpeg", "-y", "-i", master, "-vn", "-ac", "1", "-ar", "16000",
             "-c:a", "pcm_s16le", wav, "-loglevel", "error"])
    if r.returncode != 0:
        print("ERRO no ffmpeg:", r.stderr, file=sys.stderr)
        sys.exit(3)

    print("[ylr] transcrevendo com mlx_whisper (large-v3-turbo)... pode levar alguns minutos")
    r = run([MLX, wav, "--model", "mlx-community/whisper-large-v3-turbo",
             "--language", "pt", "--output-dir", args.out_dir, "--output-format", "srt"])
    raw_srt = os.path.join(args.out_dir, f"{args.video_id}.srt")
    if not os.path.exists(raw_srt):
        # mlx nomeia pelo basename do wav
        alt = os.path.join(args.out_dir, os.path.splitext(os.path.basename(wav))[0] + ".srt")
        raw_srt = alt if os.path.exists(alt) else raw_srt
    if not os.path.exists(raw_srt):
        print("ERRO: mlx_whisper não gerou o .srt.", r.stderr[-500:], file=sys.stderr)
        sys.exit(4)

    text = open(raw_srt, encoding="utf-8").read()
    cleaned = clean_srt(text, load_fixes(args.fixes))
    clean_path = os.path.join(args.out_dir, f"{args.video_id}.clean.srt")
    open(clean_path, "w", encoding="utf-8").write(cleaned)
    win_path = os.path.join(args.out_dir, f"{args.video_id}.windows.txt")
    open(win_path, "w", encoding="utf-8").write(windows(cleaned))

    print("[ylr] OK. Releia o .clean.srt atrás de nome próprio errado e acrescente o par em transcript-fixes.json.")
    print(f"[ylr] SRT limpo:   {clean_path}")
    print(f"[ylr] Janelas 45s: {win_path}  (use pra cravar os chapters nas viradas)")


def autoteste():
    srt = "1\n00:00:01,000 --> 00:00:03,000\nabre o chat gpt e a ia\n\n2\n00:00:50,000 --> 00:00:52,000\nele ia voltar\n"
    out = clean_srt(srt, [(r"\\bfoo\\b", "Foo")] + FIXES)
    assert "ChatGPT" in out and "a IA" in out and "ele ia voltar" in out, out
    w = windows(out)
    assert w.count("[") == 2 and w.startswith("[00:01]"), w
    print("autoteste OK")


if __name__ == "__main__":
    main()
